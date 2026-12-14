import type { InputHTMLAttributes } from "react";

export function Field({ label, ...input }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="grid gap-1.5 text-sm font-extrabold text-soft">
      {label}
      <input {...input} className="min-h-12 w-full rounded border border-line-2 bg-[#121211] px-3.5 text-base font-normal text-ink placeholder:text-mute focus:border-sig focus:outline-none" />
    </label>
  );
}

export function Panel({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="mb-4 rounded border border-line bg-panel p-5">
      <h2 className="display m-0 mb-1 text-2xl">{title}</h2>
      {hint && <p className="m-0 mb-4 text-sm text-mute">{hint}</p>}
      <div className={hint ? "" : "mt-4"}>{children}</div>
    </div>
  );
}
