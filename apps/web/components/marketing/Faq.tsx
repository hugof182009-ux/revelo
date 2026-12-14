import { IconChevron } from "@/components/ui/icons";
import { FAQ } from "@/lib/faq";

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="border-t border-line bg-[#161615] py-22">
      <div className="mx-auto grid max-w-[1240px] gap-10 px-5 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="mono m-0 mb-3 text-sig">Questions</p>
          <h2 id="faq-title" className="display m-0 text-[clamp(38px,5.5vw,64px)] leading-[1.08]">Les vraies questions des artisans</h2>
        </div>
        <div className="border-t border-line-2">
          {FAQ.map(({ q, a }) => (
            <details key={q} name="faq" className="group border-b border-line-2">
              <summary className="grid min-h-16 cursor-pointer list-none grid-cols-[1fr_auto] items-center gap-3 py-4 text-lg font-extrabold hover:text-sig [&::-webkit-details-marker]:hidden">
                {q}
                <IconChevron width={18} height={18} className="shrink-0 text-sig transition-transform group-open:rotate-180" />
              </summary>
              <p className="m-0 max-w-[62ch] pb-5 text-soft">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
