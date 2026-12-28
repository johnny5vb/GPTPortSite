import type { Metadata } from "next";
import HeroObjects from "@/components/hero-objects/HeroObjects";
import Work from "@/components/Work";
import About from "@/components/About";
import ResumePreview from "@/components/ResumePreview";
import Services from "@/components/Services";
import ContactCTA from "@/components/ContactCTA";
import Footer from "@/components/Footer";
import { DealtCard, Pin } from "@/components/DealtCard";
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
      {/* Dealt-card transitions at the three chapter breaks where the ground
          changes: About over the end of Work, Practice over the résumé panel,
          Contact over Practice. A pin only holds still inside its parent, so
          each held section is grouped with the card that covers it; the
          groups clip sideways so a tilted card never makes the page scroll
          horizontally. See DealtCard.tsx. */}
      <div className="relative overflow-x-clip">
        <Pin>
          <Work />
        </Pin>
        <DealtCard>
          <About />
        </DealtCard>
      </div>
      <div className="relative overflow-x-clip">
        <Pin>
          <ResumePreview />
        </Pin>
        <DealtCard pin>
          <Services />
        </DealtCard>
        <DealtCard>
          <ContactCTA />
        </DealtCard>
        <Footer />
      </div>
    </main>
  );
}
