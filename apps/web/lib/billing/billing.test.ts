import Stripe from "stripe";
import { describe, expect, it, vi } from "vitest";
import { planForPrice, priceFor, stateFromSubscription, type PriceIds, type SubscriptionLike } from "./plans";
import { handleStripeEvent, type WebhookDeps } from "./webhook";

const prices: PriceIds = {
  pro: { month: "price_pro_m", year: "price_pro_y" },
  equipe: { month: "price_eq_m", year: "price_eq_y" },
};
const WS = "0f9a4b1c-2d3e-4f50-8a6b-7c8d9e0f1a2b";

const sub = (over: Partial<SubscriptionLike> & { price?: string } = {}): SubscriptionLike => ({
  id: "sub_1",
  status: "active",
  cancel_at_period_end: false,
  items: { data: [{ price: { id: over.price ?? "price_pro_m" }, current_period_end: 1_800_000_000 }] },
  ...over,
});

function deps(subscription = sub()) {
  const updates: unknown[] = [];
  const d: WebhookDeps = {
    prices,
    retrieveSubscription: vi.fn(async () => subscription),
    updateWorkspace: vi.fn(async (target, patch) => { updates.push({ target, patch }); return 1; }),
  };
  return { d, updates };
}

describe("prix et offres", () => {
  it("ne vend en ligne que l'offre Pro pour l'instant", () => {
    expect(priceFor(prices, "pro", "year")).toBe("price_pro_y");
    expect(priceFor(prices, "equipe", "month")).toBeNull();
  });
  it("retrouve l'offre d'un prix", () => {
    expect(planForPrice(prices, "price_eq_y")).toBe("equipe");
    expect(planForPrice(prices, "price_inconnu")).toBeNull();
  });
});

describe("stateFromSubscription", () => {
  it("active Pro pour un abonnement payé", () => {
    expect(stateFromSubscription(sub(), prices)).toEqual({
      plan: "pro", stripe_subscription_id: "sub_1", subscription_status: "active",
      current_period_end: new Date(1_800_000_000 * 1000).toISOString(), cancel_at_period_end: false,
    });
  });
  it("garde l'accès pendant un retard de paiement", () => {
    expect(stateFromSubscription(sub({ status: "past_due" }), prices).plan).toBe("pro");
  });
  it("revient au gratuit si l'abonnement est annulé, impayé ou incomplet", () => {
    for (const status of ["canceled", "unpaid", "incomplete", "incomplete_expired", "paused"]) {
      expect(stateFromSubscription(sub({ status }), prices).plan).toBe("gratuit");
    }
    expect(stateFromSubscription(sub({ status: "canceled" }), prices).stripe_subscription_id).toBeNull();
  });
  it("ne donne rien pour un prix inconnu", () => {
    expect(stateFromSubscription(sub({ price: "price_pirate" }), prices).plan).toBe("gratuit");
  });
});

describe("handleStripeEvent", () => {
  it("relie l'espace au client et active Pro après le paiement", async () => {
    const { d, updates } = deps();
    const out = await handleStripeEvent({ id: "evt_1", type: "checkout.session.completed",
      data: { object: { client_reference_id: WS, customer: "cus_1", subscription: "sub_1" } } }, d);
    expect(out).toEqual({ handled: true, plan: "pro" });
    expect(updates[0]).toMatchObject({ target: { id: WS }, patch: { plan: "pro", stripe_customer_id: "cus_1" } });
  });

  it("refuse une session sans espace valide", async () => {
    const { d } = deps();
    const out = await handleStripeEvent({ id: "evt_2", type: "checkout.session.completed",
      data: { object: { client_reference_id: "../autre", customer: "cus_1", subscription: "sub_1" } } }, d);
    expect(out.handled).toBe(false);
    expect(d.updateWorkspace).not.toHaveBeenCalled();
  });

  it("relit l'abonnement chez Stripe plutôt que de croire l'événement", async () => {
    const { d, updates } = deps(sub({ status: "canceled" }));
    await handleStripeEvent({ id: "evt_3", type: "customer.subscription.updated",
      data: { object: { id: "sub_1", customer: "cus_1", status: "active" } } }, d);
    expect(d.retrieveSubscription).toHaveBeenCalledWith("sub_1");
    expect(updates[0]).toMatchObject({ target: { stripeCustomerId: "cus_1" }, patch: { plan: "gratuit" } });
  });

  it("repasse en gratuit à la suppression de l'abonnement", async () => {
    const { d, updates } = deps();
    const deleted = sub({ status: "canceled" });
    const out = await handleStripeEvent({ id: "evt_4", type: "customer.subscription.deleted",
      data: { object: { ...deleted, customer: "cus_1" } as unknown as Record<string, unknown> } }, d);
    expect(out).toEqual({ handled: true, plan: "gratuit" });
    expect(updates[0]).toMatchObject({ patch: { plan: "gratuit", stripe_subscription_id: null } });
  });

  it("donne le même résultat si Stripe renvoie deux fois l'événement", async () => {
    const { d, updates } = deps();
    const event = { id: "evt_5", type: "customer.subscription.updated", data: { object: { id: "sub_1", customer: "cus_1" } } };
    await handleStripeEvent(event, d);
    await handleStripeEvent(event, d);
    expect(updates[0]).toEqual(updates[1]);
  });

  it("ignore les autres événements", async () => {
    const { d } = deps();
    expect(await handleStripeEvent({ id: "evt_6", type: "invoice.created", data: { object: {} } }, d)).toEqual({ handled: false, reason: "événement ignoré" });
  });
});

describe("signature du webhook", () => {
  const stripe = new Stripe("sk_test_factice");
  const secret = "whsec_test_secret";
  const payload = JSON.stringify({ id: "evt_7", object: "event", type: "invoice.created", data: { object: {} } });

  it("accepte un événement signé par Stripe", () => {
    const header = stripe.webhooks.generateTestHeaderString({ payload, secret });
    expect(stripe.webhooks.constructEvent(payload, header, secret).id).toBe("evt_7");
  });

  it("vérifie aussi la signature avec Web Crypto (comme dans Cloudflare)", async () => {
    const crypto = Stripe.createSubtleCryptoProvider();
    const header = await stripe.webhooks.generateTestHeaderStringAsync({ payload, secret, cryptoProvider: crypto });
    const event = await stripe.webhooks.constructEventAsync(payload, header, secret, undefined, crypto);
    expect(event.id).toBe("evt_7");
    await expect(stripe.webhooks.constructEventAsync(payload.replace("evt_7", "evt_8"), header, secret, undefined, crypto)).rejects.toThrow();
  });

  it("refuse un événement modifié ou mal signé", () => {
    const header = stripe.webhooks.generateTestHeaderString({ payload, secret });
    expect(() => stripe.webhooks.constructEvent(payload.replace("evt_7", "evt_8"), header, secret)).toThrow();
    expect(() => stripe.webhooks.constructEvent(payload, header, "whsec_autre")).toThrow();
  });
});
