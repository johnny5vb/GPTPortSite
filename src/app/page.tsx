import type { Metadata } from "next";
import HeroObjects from "@/components/hero-objects/HeroObjects";
import Work from "@/components/Work";
import About from "@/components/About";
import ResumePreview from "@/components/ResumePreview";
import Services from "@/components/Services";
import ContactCTA from "@/components/ContactCTA";
import Footer from "@/components/Footer";
import { CurveRise, Pin } from "@/components/CurveRise";
import { HOME_DESCRIPTION, HOME_TITLE } from "@/lib/seo";

// A page-level openGraph replaces the layout's whole object, so every field
// is listed here.
export const metadata: Metadata = {
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: "https://www.carmancreative.com",
    siteName: "Carman Creative",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
};

export default function Home() {
  return (
    <main id="main-content" className="relative">
      <HeroObjects />
      {/* Curved-edge transitions at the three chapter breaks where the ground
          changes: About rises over the end of Work, Practice over the résumé
          panel, Contact over Practice, each with its top edge pulled up in
          the middle. A pin only holds still inside its parent, so each held
          section is grouped with the one that covers it. See CurveRise.tsx. */}
      <div className="relative">
        <Pin>
          <Work />
        </Pin>
        <CurveRise ground="chalk">
          <About />
        </CurveRise>
      </div>
      <div className="relative">
        <Pin>
          <ResumePreview />
        </Pin>
        <CurveRise ground="oat" pin>
          <Services />
        </CurveRise>
        <CurveRise ground="carbon">
          <ContactCTA />
        </CurveRise>
        <Footer />
      </div>
    </main>
  );
}
