-- Abonnements Stripe. Ces colonnes ne sont écrites que par le serveur (webhook Stripe, rôle service_role) :
-- les comptes peuvent les lire, jamais les modifier (seul « name » leur est ouvert en écriture).
alter table public.workspaces
  add column stripe_customer_id text unique,
  add column stripe_subscription_id text,
  add column subscription_status text,
  add column current_period_end timestamptz,
  add column cancel_at_period_end boolean not null default false;
