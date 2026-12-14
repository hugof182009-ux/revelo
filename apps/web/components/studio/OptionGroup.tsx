"use client";

interface Option<T extends string> { value: T; label: string; locked?: boolean }

/** Groupe de boutons radio présenté en segments. */
export function OptionGroup<T extends string>({ legend, name, options, value, onChange }: {
  legend: string;
  name: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="m-0 mb-5 border-0 p-0">
      <legend className="mb-2 text-sm font-extrabold text-soft">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="relative">
            <input type="radio" name={name} value={o.value} checked={value === o.value} disabled={o.locked}
              onChange={() => onChange(o.value)} className="peer absolute inset-0 opacity-0" />
            <span className="flex min-h-11 cursor-pointer items-center rounded border border-line-2 bg-panel-2 px-4 text-[15px] font-bold text-soft transition-colors hover:border-ink peer-disabled:cursor-not-allowed peer-disabled:opacity-50 peer-disabled:hover:border-line-2 peer-checked:border-sig peer-checked:bg-sig peer-checked:text-noir peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sig">
              {o.label}
              {o.locked && <small className="ml-1.5 rounded bg-sig px-1.5 text-[11px] font-extrabold text-noir">PRO</small>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
