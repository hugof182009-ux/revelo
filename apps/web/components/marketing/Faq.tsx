import { IconChevron } from "@/components/ui/icons";
import { FAQ } from "@/lib/faq";

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="bg-[#161615] py-22">
      <div className="mx-auto max-w-[860px] px-5">
        <h2 id="faq-title" className="display mb-8 text-center text-[clamp(38px,5.5vw,64px)] leading-[1.12]">Les vraies questions des artisans</h2>
        <div className="grid gap-2.5">
          {FAQ.map(({ q, a }) => (
            <details key={q} name="faq" className="group rounded border border-line bg-panel open:border-line-2">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3.5 text-[17px] font-extrabold [&::-webkit-details-marker]:hidden">
                {q}
                <IconChevron width={18} height={18} className="shrink-0 text-sig transition-transform group-open:rotate-180" />
              </summary>
              <p className="m-0 px-5 pb-5 text-soft">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
