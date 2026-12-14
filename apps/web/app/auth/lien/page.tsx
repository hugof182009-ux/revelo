import type { Metadata } from "next";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { LinkSession } from "./LinkSession";

export const metadata: Metadata = { title: "Connexion", robots: { index: false } };

export default function LinkPage() {
  return (
    <>
      <SiteHeader />
      <main id="contenu" className="mx-auto grid min-h-[60vh] max-w-[480px] content-center px-5 py-16">
        <h1 className="display m-0 mb-4 text-[clamp(40px,8vw,60px)] leading-[1.1]">Connexion</h1>
        <LinkSession />
      </main>
    </>
  );
}
