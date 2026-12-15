import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { IconCheck } from "@/components/ui/icons";
import { getAccount } from "@/lib/account";
import { syncCheckoutReturn } from "@/lib/billing/sync-server";
import { billingEnabled } from "@/lib/billing/config";
import { formatEur, getPlan } from "@/lib/plans";
import { listProjects } from "@/lib/projects-server";
import { getServerSupabase } from "@/lib/supabase/server";
import { renameWorkspace } from "./actions";
import { openPortal, startCheckout } from "./billing-actions";
import { DeleteProjectButton } from "./DeleteProjectButton";

export const metadata: Metadata = { title: "Mon compte", robots: { index: false } };

const PAYMENT_MESSAGES: Record<string, string> = {
  ok: "Paiement reçu, merci ! Votre offre Pro s'active dans quelques secondes : rechargez la page si besoin.",
  annule: "Paiement annulé. Rien n'a été débité.",
  erreur: "Le paiement n'a pas pu démarrer. Réessayez dans un instant.",
  indisponible: "Le paiement en ligne est momentanément indisponible. Rien n'a été débité : réessayez plus tard.",
};

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ paiement?: string; session?: string }> }) {
  const { paiement, session } = await searchParams;
  let account = await getAccount();
  // Retour de Stripe : on active l'offre tout de suite, puis on relit le compte à jour.
  if (account && paiement === "ok" && (await syncCheckoutReturn(account, session))) account = await getAccount();
  if (!account) redirect("/connexion?suite=/compte");
  const plan = getPlan(account.workspace.plan);
  const supabase = await getServerSupabase();
  const [projects, { data: quota }] = await Promise.all([
    listProjects(account),
    supabase.rpc("video_quota", { ws: account.workspace.id }),
  ]);
  const used = (quota as { used?: number } | null)?.used ?? 0;
  const date = new Intl.DateTimeFormat("fr-BE", { day: "numeric", month: "long", year: "numeric" });

  return (
    <>
      <SiteHeader />
      <main id="contenu" className="mx-auto max-w-[900px] px-5 py-12">
        {paiement && PAYMENT_MESSAGES[paiement] && (
          <p role="status" className="mb-6 mt-0 rounded border border-sig/40 bg-sig/10 p-4">{PAYMENT_MESSAGES[paiement]}</p>
        )}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="display m-0 text-[clamp(40px,7vw,64px)] leading-[1.1]">Mon compte</h1>
            <p className="m-0 mt-1 text-mute">{account.email}</p>
          </div>
          <form action="/auth/deconnexion" method="post">
            <button type="submit" className="btn btn-sm">Se déconnecter</button>
          </form>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <section aria-labelledby="ws-title" className="rounded border border-line bg-panel p-5">
            <h2 id="ws-title" className="display m-0 mb-4 text-2xl">Entreprise</h2>
            {account.role === "owner" ? (
              <form action={renameWorkspace} className="grid gap-3">
                <label className="grid gap-1.5 text-sm font-extrabold text-soft">
                  Nom de l'entreprise
                  <input name="name" defaultValue={account.workspace.name} maxLength={80} required
                    className="min-h-12 rounded border border-line-2 bg-[#121211] px-3.5 text-base font-normal text-ink focus:border-sig focus:outline-none" />
                </label>
                <button type="submit" className="btn btn-sm justify-self-start">Enregistrer</button>
              </form>
            ) : (
              <p className="m-0 text-lg font-bold">{account.workspace.name}</p>
            )}
          </section>

          <section aria-labelledby="plan-title" className="rounded border border-line bg-panel p-5">
            <h2 id="plan-title" className="display m-0 mb-1 text-2xl">Offre {plan.name}</h2>
            <p className="m-0 mb-4 text-mute">{plan.forWho}</p>
            <ul className="m-0 grid list-none gap-2 p-0">
              <li className="flex gap-2"><IconCheck width={20} height={20} className="shrink-0 text-sig" />
                {plan.videosPerMonth === null
                  ? `Vidéos illimitées (${used} ce mois-ci)`
                  : `${used} vidéo${used > 1 ? "s" : ""} sur ${plan.videosPerMonth} ce mois-ci`}</li>
              <li className="flex gap-2"><IconCheck width={20} height={20} className="shrink-0 text-sig" />
                {plan.watermark ? "Petit filigrane Révélo" : "Sans filigrane"}</li>
            </ul>
            <Billing account={account} />
          </section>
        </div>

        <section aria-labelledby="projects-title" className="mt-4 rounded border border-line bg-panel p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="projects-title" className="display m-0 text-2xl">Mes chantiers</h2>
            <Link href="/studio" className="btn btn-primary btn-sm">Nouveau chantier</Link>
          </div>
          {projects.length === 0 ? (
            <p className="m-0 text-soft">Aucun chantier pour l'instant. Ouvrez le studio, ajoutez vos photos et cliquez sur « Enregistrer le chantier ».</p>
          ) : (
            <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
              {projects.map((p) => (
                <li key={p.id} className="flex items-center gap-3 rounded border border-line-2 bg-[#121211] p-2.5">
                  <Link href={`/studio?chantier=${p.id}`} className="flex min-w-0 flex-1 items-center gap-3 hover:text-sig">
                    {p.thumbUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element -- lien signé temporaire du stockage privé
                      <img src={p.thumbUrl} alt="" className="size-16 shrink-0 rounded object-cover" />
                    ) : (
                      <span aria-hidden className="size-16 shrink-0 rounded bg-panel-2" />
                    )}
                    <span className="min-w-0">
                      <strong className="block truncate">{p.title}</strong>
                      <small className="text-mute">{p.rooms} pièce{p.rooms > 1 ? "s" : ""} · {date.format(new Date(p.updatedAt))}</small>
                    </span>
                  </Link>
                  <DeleteProjectButton id={p.id} title={p.title} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="next-title" className="mt-4 rounded border border-line bg-panel p-5">
          <h2 id="next-title" className="display m-0 mb-2 text-2xl">Votre kit de marque</h2>
          <p className="m-0 mb-4 text-soft">
            {account.brandKit?.company_name ? `${account.brandKit.company_name}, ${account.brandKit.phone || "téléphone à ajouter"}.` : "À remplir une fois."}{" "}
            Il est enregistré dans votre compte et repris dans toutes vos vidéos.
          </p>
          <Link href="/studio" className="btn btn-primary">Ouvrir le studio</Link>
        </section>
      </main>
    </>
  );
}

const dateFr = new Intl.DateTimeFormat("fr-BE", { day: "numeric", month: "long", year: "numeric" });

/** Passage en Pro ou gestion de l'abonnement, selon l'état de l'espace. */
function Billing({ account }: { account: NonNullable<Awaited<ReturnType<typeof getAccount>>> }) {
  const pro = getPlan("pro");
  const ws = account.workspace;
  const subscribed = Boolean(ws.subscription_status && ws.subscription_status !== "canceled");

  if (!billingEnabled) {
    return ws.plan === "gratuit"
      ? <p className="mb-0 mt-4 text-sm text-mute">Le paiement en ligne arrive bientôt.</p>
      : null;
  }
  if (account.role !== "owner") {
    return <p className="mb-0 mt-4 text-sm text-mute">Seul le propriétaire de l'espace gère l'abonnement.</p>;
  }
  if (subscribed) {
    const end = ws.current_period_end ? dateFr.format(new Date(ws.current_period_end)) : null;
    return (
      <div className="mt-4">
        {ws.subscription_status === "past_due" && (
          <p className="mb-3 mt-0 text-sm text-sig">Le dernier paiement a échoué. Mettez à jour votre carte pour garder l'offre Pro.</p>
        )}
        {end && (
          <p className="mb-3 mt-0 text-sm text-soft">
            {ws.cancel_at_period_end ? `Se termine le ${end}.` : `Prochain renouvellement le ${end}.`}
          </p>
        )}
        <form action={openPortal}>
          <button type="submit" className="btn btn-sm">Gérer mon abonnement</button>
        </form>
      </div>
    );
  }
  return (
    <div className="mt-5 grid gap-2">
      <form action={startCheckout}>
        <input type="hidden" name="periode" value="month" />
        <button type="submit" className="btn btn-primary btn-sm w-full">Passer en Pro · {formatEur(pro.monthlyEur)} HTVA / mois</button>
      </form>
      <form action={startCheckout}>
        <input type="hidden" name="periode" value="year" />
        <button type="submit" className="btn btn-sm w-full">Ou {formatEur(pro.yearlyEur)} HTVA / an (2 mois offerts)</button>
      </form>
      <p className="m-0 mt-1 text-xs text-mute">
        Paiement sécurisé par Stripe. En passant en Pro, vous acceptez les <Link href="/conditions" className="underline">conditions de vente</Link>.
      </p>
    </div>
  );
}
