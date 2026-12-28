import type { Metadata, Viewport } from "next";
import { Newsreader, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import CustomCursor from "@/components/CustomCursor";
import RouteChrome from "@/components/RouteChrome";
import SmoothScroll from "@/components/SmoothScroll";
import { ViewTransitions } from "next-view-transitions";
import { HOME_DESCRIPTION } from "@/lib/seo";

// One serif family for display *and* body. Its optical-size axis does the
// work Fraunces' SOFT/WONK axes used to — tight and dramatic at 60pt, open
// and readable at 14pt — so there is no pairing left to get wrong.
const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  axes: ["opsz"],
  style: ["normal", "italic"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Carman Creative",
    template: "%s",
  },
  description:
    HOME_DESCRIPTION,
  metadataBase: new URL("https://www.carmancreative.com"),
  applicationName: "Carman Creative",
  authors: [{ name: "John Carman", url: "https://www.carmancreative.com" }],
  creator: "John Carman",
  publisher: "Carman Creative",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Carman Creative",
    description:
      HOME_DESCRIPTION,
    url: "https://www.carmancreative.com",
    siteName: "Carman Creative",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Carman Creative",
    description:
      HOME_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: "#0c0b09",
};

/** Person structured data for search. Descriptive, no availability signal. */
const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "John Carman",
  // Anchored to Carman Creative, where the title is current and his own
  // (see career.ts). The employment history states Design Manager at
  // Elevance separately, so this does not contradict the record.
  jobTitle: "Creative leadership & systems",
  description:
    HOME_DESCRIPTION,
  knowsAbout: [
    "Creative direction",
    "Brand strategy and identity systems",
    "Creative operations",
    "Design systems",
    "Integrated campaigns",
    "Team leadership",
    "AI-enabled creative workflow",
  ],
  url: "https://www.carmancreative.com",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Virginia Beach",
    addressRegion: "VA",
    addressCountry: "US",
  },
  sameAs: [
    "https://www.linkedin.com/in/johncarman/",
    "https://www.instagram.com/jbcarms",
  ],
};

/**
 * The home hero's portrait card drops in with a CSS animation from first
 * paint. On a slow connection its picture can still be arriving then, and the
 * card would pop into view partway down. So when the drop starts and the
 * picture isn't ready, hold the drop at its start (out of sight) and play it
 * from the top once the picture is decoded, or failed. Registered first thing
 * in the body, it works before the page's scripts load and when the hero is
 * shown again after an in-site navigation. Without JavaScript the card simply
 * drops as before.
 */
const holdCardForPicture = `document.addEventListener("animationstart",function(e){var i=e.target;if(!i.hasAttribute||!i.hasAttribute("data-poster-img")||(i.complete&&i.naturalWidth)||!i.decode)return;var a=i.getAnimations()[0];if(!a)return;a.pause();a.currentTime=0;var g=function(){a.play()};i.decode().then(g,g)},true)`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${jetbrains.variable}`}
    >
      <body className="noise-fixed antialiased">
        <script dangerouslySetInnerHTML={{ __html: holdCardForPicture }} />
        <ViewTransitions>
          <a href="#main-content" className="skip-link">
            Skip to content
          </a>
          <SmoothScroll />
          <CustomCursor />
          <RouteChrome />
          {children}
        </ViewTransitions>
        {/* Person JSON-LD. Rendered last so React 19 script handling can't
            shift the interactive chrome above during hydration. Static data. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }}
        />
      </body>
    </html>
  );
}
