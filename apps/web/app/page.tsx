import { Example } from "@/components/marketing/Example";
import { Facts } from "@/components/marketing/Facts";
import { Faq } from "@/components/marketing/Faq";
import { FinalCta } from "@/components/marketing/FinalCta";
import { Hero } from "@/components/marketing/Hero";
import { HowItWorks } from "@/components/marketing/HowItWorks";
import { MobileCta } from "@/components/marketing/MobileCta";
import { Pricing } from "@/components/marketing/Pricing";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { Statement } from "@/components/marketing/Statement";
import { Why } from "@/components/marketing/Why";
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
        <Facts />
        <Statement />
        <HowItWorks />
        <Example />
        <div aria-hidden className="hazard" />
        <Why />
        <Pricing />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
      <MobileCta />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
