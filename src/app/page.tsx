import HeroObjects from "@/components/hero-objects/HeroObjects";
import Work from "@/components/Work";
import About from "@/components/About";
import ResumePreview from "@/components/ResumePreview";
import Services from "@/components/Services";
import ContactCTA from "@/components/ContactCTA";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main id="main-content" className="relative">
      <HeroObjects />
      <Work />
      <About />
      <ResumePreview />
      <Services />
      <ContactCTA />
      <Footer />
    </main>
  );
}
