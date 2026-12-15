import { describe, expect, it } from "vitest";
import { isCheckoutSessionId, sessionActivates } from "./sync";

const WS = "dbe11cec-e13b-4584-a2ab-cae36c1ff4ca";
const paid = { id: "cs_test_abc", status: "complete", payment_status: "paid", client_reference_id: WS };

describe("retour de paiement", () => {
  it("active l'offre pour une session payée de cet espace", () => {
    expect(sessionActivates(paid, WS)).toBe(true);
  });
  it("refuse la session d'un autre espace", () => {
    expect(sessionActivates(paid, "11111111-1111-1111-1111-111111111111")).toBe(false);
  });
  it("refuse une session non terminée ou non payée", () => {
    expect(sessionActivates({ ...paid, status: "open" }, WS)).toBe(false);
    expect(sessionActivates({ ...paid, payment_status: "unpaid" }, WS)).toBe(false);
  });
  it("n'accepte qu'un identifiant de session Checkout", () => {
    expect(isCheckoutSessionId("cs_test_b0izUUXUzZSQSPhuk88gBSXMXpuDcv1W7FybzPLqjrCziYbQccYkYiR06Q")).toBe(true);
    expect(isCheckoutSessionId("../../etc")).toBe(false);
    expect(isCheckoutSessionId(undefined)).toBe(false);
  });
});
