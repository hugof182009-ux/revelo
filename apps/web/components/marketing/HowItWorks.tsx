import Image from "next/image";
import Link from "next/link";
import { IconCamera } from "@/components/ui/icons";

const STEPS = [
  { n: "1", title: "Les photos", text: "Une photo avant, une photo après, pour chaque pièce. Directement depuis votre téléphone." },
  { n: "2", title: "Les détails", text: "Touchez la douche, le joint, le meuble sur mesure. La vidéo zoome dessus et les nomme." },
  { n: "3", title: "La publication", text: "Enregistrez la vidéo, ajoutez un son tendance dans Instagram ou TikTok, publiez." },
] as const;

function MockPhotos() {
  return (
    <div className="grid h-full grid-cols-2 gap-2.5">
      <div className="relative overflow-hidden rounded">
        <Image src="/images/exemple-avant.webp" alt="" fill sizes="160px" className="object-cover" />
        <span className="absolute inset-0 grid place-items-center text-[13px] font-extrabold uppercase [text-shadow:0_1px_6px_rgba(0,0,0,.8)]">Avant</span>
      </div>
      <div className="relative grid place-items-center overflow-hidden rounded border-2 border-dashed border-line-2 text-[13px] font-extrabold uppercase text-mute">
        <Image src="/images/exemple-apres.webp" alt="" fill sizes="160px" className="object-cover motion-safe:animate-[fill-photo_3.2s_ease-in-out_infinite]" />
        <span className="relative flex flex-col items-center gap-1"><IconCamera width={28} height={28} className="text-sig" />Après</span>
      </div>
    </div>
  );
}

function MockDetail() {
  return (
    <div className="relative h-full overflow-hidden rounded">
      <Image src="/images/exemple-apres.webp" alt="" fill sizes="320px" className="object-cover object-[40%_36%]" />
      <span className="absolute left-[44%] top-[42%] -m-[18px] size-9 border-4 border-sig outline outline-3 outline-white motion-safe:animate-[pulse-box_3s_ease-in-out_infinite]" />
      <span className="absolute bottom-[10%] left-[8%] border-l-[5px] border-sig bg-noir px-2.5 py-1.5 text-[13px] font-extrabold uppercase">Douche à l'italienne</span>
    </div>
  );
}

function MockPublish() {
  return (
    <div className="flex h-full flex-col justify-center gap-3">
      <strong className="text-[15px]">Vidéo prête · MP4 · 0:18</strong>
      <div className="h-2.5 overflow-hidden rounded bg-line"><i className="block h-full w-full bg-sig motion-safe:animate-[bar-loop_3.2s_cubic-bezier(.22,1,.36,1)_infinite]" /></div>
      <div className="flex flex-wrap gap-1.5">
        {["Instagram", "TikTok", "Facebook"].map((n) => (<span key={n} className="rounded border border-line px-2 py-0.5 text-[13px] text-soft">{n}</span>))}
      </div>
    </div>
  );
}

const MOCKS = [MockPhotos, MockDetail, MockPublish];

export function HowItWorks() {
  return (
    <section id="comment" aria-labelledby="how-title" className="bg-panel py-22">
      <div className="mx-auto max-w-[1240px] px-5">
        <h2 id="how-title" className="display mb-4 max-w-[22ch] text-[clamp(38px,5.5vw,64px)] leading-[1.12]">Trois minutes entre la fin du chantier et la publication</h2>
        <p className="m-0 max-w-[60ch] text-lg text-[#c9c5bc]">Pas besoin de savoir monter une vidéo. Si vous savez prendre une photo, vous savez utiliser Révélo.</p>
        <ol className="mt-11 grid list-none gap-5 p-0 md:grid-cols-3">
          {STEPS.map((s, i) => {
            const Mock = MOCKS[i]!;
            return (
              <li key={s.n} className="flex flex-col gap-3.5 rounded border border-line bg-bg p-6">
                <span aria-hidden className="display text-[80px] leading-[.8] text-sig">{s.n}</span>
                <h3 className="display m-0 text-[28px]">{s.title}</h3>
                <p className="m-0 text-mute">{s.text}</p>
                <div aria-hidden className="h-[170px] rounded border border-line bg-[#0b0b0a] p-3.5"><Mock /></div>
              </li>
            );
          })}
        </ol>
        <Link href="/studio" aria-label="Ouvrir le studio" className="mt-11 block overflow-hidden rounded-md border border-line transition-transform duration-200 [mask-image:linear-gradient(#000_62%,transparent)] hover:-translate-y-0.5">
          <Image src="/images/studio-apercu.webp" alt="Le studio Révélo : les pièces et les détails à gauche, l'aperçu de la vidéo à droite" width={1240} height={760} sizes="(max-width: 1280px) 100vw, 1240px" className="block h-auto w-full" />
        </Link>
      </div>
    </section>
  );
}
