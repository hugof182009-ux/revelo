"use client";

import { useActionState } from "react";
import { sendMagicLink, signInWithGoogle, type LoginState } from "./actions";

const INITIAL: LoginState = { status: "idle", message: "" };

export function LoginForm({ suite, google }: { suite: string; google: boolean }) {
  const [state, action, pending] = useActionState(sendMagicLink, INITIAL);

  if (state.status === "sent") {
    return (
      <div role="status" className="rounded border border-line bg-panel p-5">
        <p className="m-0 text-lg font-extrabold">Regardez vos e-mails.</p>
        <p className="mb-0 mt-2 text-soft">{state.message} Le lien est valable une heure. Pensez aux courriers indésirables.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <form action={action} className="grid gap-3" noValidate>
        <input type="hidden" name="suite" value={suite} />
        <label className="grid gap-1.5 text-sm font-extrabold text-soft">
          Adresse e-mail
          <input type="email" name="email" required autoComplete="email" inputMode="email" defaultValue={state.email}
            aria-invalid={state.status === "error"} aria-describedby="login-msg"
            className="min-h-13 rounded border border-line-2 bg-[#121211] px-3.5 text-base font-normal text-ink focus:border-sig focus:outline-none" />
        </label>
        <button type="submit" disabled={pending} className="btn btn-primary min-h-13">
          {pending ? "Envoi…" : "Recevoir mon lien de connexion"}
        </button>
        <p id="login-msg" role="alert" className="m-0 min-h-5 text-sm text-sig">{state.status === "error" ? state.message : ""}</p>
      </form>
      {google && (
        <form action={signInWithGoogle}>
          <input type="hidden" name="suite" value={suite} />
          <button type="submit" className="btn w-full">Continuer avec Google</button>
        </form>
      )}
    </div>
  );
}
