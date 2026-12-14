import { Example } from "@/components/marketing/Example";
import { Faq } from "@/components/marketing/Faq";
import { FinalCta } from "@/components/marketing/FinalCta";
import { Hero } from "@/components/marketing/Hero";
import { MobileCta } from "@/components/marketing/MobileCta";
import { Panneau } from "@/components/marketing/Panneau";
import { Pricing } from "@/components/marketing/Pricing";
import { ScrollFilm } from "@/components/marketing/ScrollFilm";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { billingEnabled } from "@/lib/billing/config";
import { FAQ } from "@/lib/faq";
import { PLANS } from "@/lib/plans";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE_NAME,
    url: SITE_URL,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Web",
    description: SITE_DESCRIPTION,
    inLanguage: "fr-BE",
    offers: PLANS.map((p) => ({ "@type": "Offer", name: p.name, price: p.monthlyEur, priceCurrency: "EUR" })),
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  },
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="contenu">
        <Hero />
        <ScrollFilm />
        <Example />
        <Pricing paymentsOpen={billingEnabled} />
        <Panneau />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
      <MobileCta />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
