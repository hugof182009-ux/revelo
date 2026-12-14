import { IconCheck } from "@/components/ui/icons";
import { BeforeAfterSlider } from "./BeforeAfterSlider";
import { TryPhotos } from "./TryPhotos";

const POINTS = ["Vos photos de téléphone suffisent", "Aucun détail inventé par une IA", "Vos couleurs, votre logo, votre numéro"];

export function Example() {
  return (
    <section id="exemple" aria-labelledby="ex-title" className="py-22">
      <div className="mx-auto grid max-w-[1240px] items-start gap-12 px-5 md:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)]">
        <div>
          <p className="mono m-0 mb-3 text-sig">Exemple · essai sans inscription</p>
          <h2 id="ex-title" className="display mb-4 text-[clamp(38px,5.5vw,64px)] leading-[1.12]">Faites glisser : voici ce que vos clients vont voir</h2>
          <p className="m-0 max-w-[60ch] text-lg text-[#c9c5bc]">Avec vos photos, c'est votre chantier qui s'affiche. Révélo ne retouche rien : il met en scène vos vraies photos.</p>
          <ul className="mt-6 grid list-none gap-3 p-0">
            {POINTS.map((p) => (<li key={p} className="flex items-start gap-3 text-[17px]"><IconCheck width={22} height={22} className="mt-0.5 shrink-0 text-sig" />{p}</li>))}
          </ul>
          <TryPhotos />
        </div>
        <div className="crop relative">
          <BeforeAfterSlider before="/images/exemple-avant.webp" after="/images/exemple-apres.webp" />
        </div>
      </div>
    </section>
  );
}
