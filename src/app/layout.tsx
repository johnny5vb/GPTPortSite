import type { Metadata, Viewport } from "next";
import { Newsreader, JetBrains_Mono, Instrument_Sans } from "next/font/google";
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

// A sans for interface copy that sits beside display type: the home hero's
// buttons. Body text, including the hero's line, stays in Newsreader.
const instrument = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${instrument.variable} ${jetbrains.variable}`}
    >
      <body className="noise-fixed antialiased">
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
