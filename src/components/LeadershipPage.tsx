"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Link } from "next-view-transitions";
import { ArrowUpLeft, ArrowUpRight, ArrowDownToLine } from "lucide-react";
import { LEADERSHIP_PROJECTS } from "@/lib/projects";
import { PROFILE } from "@/lib/profile";
import { SCALE } from "@/lib/career";
import Testimonials from "./Testimonials";
import { PUBLISHED_TESTIMONIALS } from "@/lib/testimonials";

const EXPERIENCE = [
  "Creative Manager, Eleos Health, a behavioral health AI company (current)",
  "Design Manager, Elevance Health Studio Production (all lines of business, 2023 – 2026)",
  "Creative Director, Beacon Health Options, held through the 2023 Carelon transition",
  "Manager of Creative Services, Beacon Health Options: team, budget, vendors, standards",
  "Co-managed a ten-person studio production team",
  "Led a five-person creative team as Creative Director, four designers and creatives reporting to me",
  "Hiring, onboarding, and developing designers, five hired across those teams",
  "Managing teams at both ends of the scale, solo and shared",
  "Liaison between the creative team and leadership",
  "Executive and cross-functional stakeholder collaboration",
  "Agency and vendor direction: Sway (design) and WebbMason (production, ten years)",
  "High-volume production operations",
  "Led the creative transition through the Beacon → Carelon rebrand",
  "Creative review and quality control",
  "Campaign and brand-system development",
];

const CAN_LEAD = [
  "Brand creative",
  "Integrated campaigns",
  "Creative services",
  "Design teams",
  "Creative operations",
  "People management",
  "Brand systems",
  "Content design",
  "AI-enabled creative workflows",
  "AI-enabled video development",
];

const PRINCIPLES = [
  {
    title: "Give clear direction",
    body: "Translate business goals into focused creative briefs, useful feedback, and decisions teams can act on.",
  },
  {
    title: "Protect the idea",
    body: "Keep creative work strategically focused while navigating executive feedback, compliance, timelines, and competing priorities.",
  },
  {
    title: "Build stronger teams",
    body: "Create an environment where designers understand expectations, receive meaningful critique, and gain confidence and ownership.",
  },
  {
    title: "Improve the system",
    body: "Identify the operational friction that slows teams down and build workflows, templates, governance, and tools that improve quality and speed.",
  },
];

// Verified, qualitative proof leads. Specific figures stay clearly labeled as
// TODO until confirmed — they are not presented as facts.
const PROOF = [
  "Led creative through an enterprise acquisition and rebrand: Beacon Health Options → Carelon / Elevance Health (2022–2023)",
  // A tilde and a plus together hedge the same number twice; SCALE already
  // carries the leading "~", so the "+" comes off. "Rebranded", not
  // "migrated", and no longer paired with the ~85,000 headcount: the asset
  // count is the claim, and hanging it on an org size John is leaving made it
  // read as borrowed scale. See change #85.
  `Rebranded ${SCALE.assets} brand assets from Beacon to Carelon`,
  "Built the Marketing Bench creative-support model so sales and field teams could produce on-brand materials without waiting on a designer, launched March 2023",
  `Part of the team that rebuilt Workfront intake, review, and approval across ${SCALE.throughput} projects a month`,
  "Grew the Beacon creative team from one person to five, with four designers and creatives reporting to me",
  "Mentored an intern into a full-time junior designer, now a senior designer at the company twelve years on",
  "Owned creative review and quality control across high-volume output",
  "Built templates, systems, and governance so quality scaled with the team",
  // Breadth, which the case studies cannot show on their own: the site
  // publishes six Carman Creative engagements, so without this line a reader
  // sizes twenty years of independent practice at six clients.
  `${SCALE.clients} clients through Carman Creative since 2006, across retail, hospitality, real estate, legal, financial services, education, and nonprofits`,
];

const isTodo = (s: string) => s.trim().toUpperCase().startsWith("TODO");

// Same column rule as the home page's featured cards: three across when the
// count divides by three or reaches five, otherwise two. The cover's `sizes`
// follows the column count, so a two-up card never gets a third-width image.
const FEATURED_THREE_UP =
  LEADERSHIP_PROJECTS.length % 3 === 0 || LEADERSHIP_PROJECTS.length >= 5;
const FEATURED_COVER_SIZES = FEATURED_THREE_UP
  ? "(min-width: 1024px) 34vw, (min-width: 640px) 50vw, 100vw"
  : "(min-width: 640px) 50vw, 100vw";

export default function LeadershipPage() {
  return (
    <>
      <section className="container-x pt-28 md:pt-32 pb-12">
        <Link
          href="/"
          data-cursor="back"
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-mute hover:text-green transition-colors"
        >
          <ArrowUpLeft className="h-3.5 w-3.5" />
          back to home
        </Link>

        {/* The label sits above the headline and everything starts at the
            first column, like every heading on the home page. The headline
            used to start a third of the way in, beside a narrow label column. */}
        <div className="mt-10">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-5 font-mono uppercase tracking-[0.22em]"
          >
            <span className="block text-[11px] text-green">{"// Leadership"}</span>
            <span className="mt-3 block text-[10px] text-mute">
              {PROFILE.titleShort} / {PROFILE.yearsExperience} years
            </span>
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="t-display-xl max-w-[17ch]"
          >
            <span className="hl-lead">Creative leadership built inside</span>{" "}
            complex organizations.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="mt-6 text-bone/85 text-lg leading-relaxed max-w-[58ch]"
          >
            My experience spans brand transformation, integrated campaigns,
            creative operations, digital experiences, team leadership,
            stakeholder alignment, and AI-enabled workflow improvement.
          </motion.p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/resume"
              data-cursor="resume"
              className="group inline-flex items-center gap-2 rounded-full btn-brand px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors"
            >
              View Résumé
              <ArrowDownToLine className="h-3.5 w-3.5" />
            </Link>
            <a
              href={`mailto:${PROFILE.contact.email}`}
              data-cursor="email"
              className="inline-flex items-center gap-2 rounded-full border border-line-2 px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] text-bone hover:border-green hover:text-green transition-colors"
            >
              Get in touch
            </a>
          </div>
        </div>
      </section>

      {/* Leadership experience */}
      <Block
        eyebrow="Leadership experience"
        heading="Where the experience comes from."
        spacing="follow"
      >
        {/* Short lines, so they run in newspaper columns (top to bottom, then
            across): two from 640px, three from 1024px. */}
        <ul className="gap-x-10 sm:columns-2 lg:columns-3">
          {EXPERIENCE.map((e) => (
            <li
              key={e}
              className="group/row flex break-inside-avoid items-start gap-3 py-2.5 border-b border-line/60 leading-relaxed"
            >
              <span className="text-green mt-1.5 shrink-0 transition-transform duration-300 group-hover/row:translate-x-1">
                ↳
              </span>
              <span className={isTodo(e) ? "text-mute-2 italic" : "text-bone/85"}>
                {e}
              </span>
            </li>
          ))}
        </ul>
      </Block>

      {/* What John can lead */}
      <Block
        eyebrow="What John can lead"
        heading="What I can take ownership of."
        spacing="follow"
      >
        {/* Eight mono-uppercase pills in a row read as eight labels shouting at
            equal volume. Sentence case lets them read as a list of disciplines. */}
        <div className="flex flex-wrap gap-2">
          {CAN_LEAD.map((c) => (
            <span
              key={c}
              className="inline-flex items-center text-[15px] md:text-base text-bone/85 border border-line rounded-full px-4 py-2 md:px-5 md:py-2.5 transition-colors duration-300 hover:border-green/60 hover:text-bone"
            >
              {c}
            </span>
          ))}
        </div>
      </Block>

      {/* Featured leadership case studies */}
      {/* Heading and column count both stay count-agnostic — the flagship set
          changes as examples are curated in and out. */}
      <Block
        eyebrow="Featured leadership work"
        heading="Programs led, and tools built."
        tone="dark"
      >
        <div
          className={`grid grid-cols-1 gap-4 md:gap-6 ${
            FEATURED_THREE_UP ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2"
          }`}
        >
          {LEADERSHIP_PROJECTS.map((p) => (
            <Link
              key={p.slug}
              href={`/work/${p.slug}`}
              data-cursor="open case"
              className="group rounded-xl border border-line bg-ink-2 p-6 transition-all duration-500 hover:border-line-2 hover:-translate-y-1 flex flex-col"
            >
              {/* The piece fills the plate edge to edge (object-cover), with the
                  project name over a scrim so it stays legible on any artwork. */}
              <div className="relative aspect-[4/3] rounded-lg border border-line/60 bg-ink-2 mb-5 overflow-hidden">
                {p.cover ? (
                  <Image
                    src={p.cover}
                    alt={`${p.title} preview`}
                    fill

                    quality={90}
                    sizes={FEATURED_COVER_SIZES}
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                ) : null}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/70 to-transparent p-3 pt-8">
                  <span className="font-display text-lg leading-none tracking-[-0.03em] text-bone">
                    {p.display}
                  </span>
                </div>
              </div>
              {p.client.startsWith("Self-initiated") ? (
                <span className="mb-2 inline-flex self-start rounded-full border border-line-2 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-mute-2">
                  Self-initiated
                </span>
              ) : null}
              <h3 className="font-display text-xl leading-[1.1] tracking-[-0.03em] text-bone group-hover:text-green transition-colors">
                {p.title}
              </h3>
              <p className="mt-2 text-sm text-mute leading-relaxed">
                {p.roleSummary}
              </p>
              <span className="mt-4 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-green">
                Read case study <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </Block>

      {/* Leadership proof */}
      <Block eyebrow="Leadership proof" heading="The record behind it." tone="oat">
        {/* Full sentences, set a step larger than the experience lines and
            split by hairlines: one column at a reading measure, two from
            1024px, where each column still holds a comfortable line. */}
        <ul className="max-w-[68ch] gap-x-10 lg:max-w-none lg:columns-2">
          {PROOF.map((p) => (
            <li
              key={p}
              className="group/row flex break-inside-avoid items-start gap-3 border-b border-line py-3.5 text-[1.0625rem] leading-relaxed md:text-lg"
            >
              <span className="text-green mt-1.5 shrink-0 transition-transform duration-300 group-hover/row:translate-x-1">
                ↳
              </span>
              <span className={isTodo(p) ? "text-mute-2 italic" : "text-bone/85"}>
                {p}
              </span>
            </li>
          ))}
        </ul>
      </Block>

      {/* References — renders only when a verified testimonial exists */}
      <Testimonials />

      {/* Leadership philosophy */}
      <Block
        eyebrow="Leadership philosophy"
        heading="How I think about leading."
        spacing={PUBLISHED_TESTIMONIALS.length ? "follow" : "band"}
      >
        <p className="text-bone/85 text-lg leading-relaxed max-w-[62ch] mb-10 md:mb-14">
          Strong creative leadership isn&apos;t only about producing good ideas.
          It&apos;s about setting a clear standard, helping people improve,
          aligning stakeholders, protecting the work from unnecessary
          complexity, and building systems that make quality repeatable.
        </p>
        <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {PRINCIPLES.map((pr) => (
            <div key={pr.title} className="border-t border-line pt-4">
              <h3 className="font-display text-xl tracking-[-0.025em] text-bone">
                {pr.title}
              </h3>
              <p className="mt-2 text-bone/80 leading-relaxed max-w-[46ch]">
                {pr.body}
              </p>
            </div>
          ))}
        </div>
      </Block>

      {/* Closing CTA */}
      <section className="container-x band section-dark">
        <div className="grid grid-cols-12 gap-6 items-end">
          <div className="col-span-12 md:col-span-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-green mb-4">
              {"// Contact"}
            </p>
            <h2 className="t-display-lg">
              <span className="hl-lead">Happy to talk about</span>
              <br />
              any of it.
            </h2>
          </div>
          <div className="col-span-12 md:col-span-4 md:text-right flex flex-wrap md:justify-end gap-3">
            <Link
              href="/resume"
              data-cursor="resume"
              className="inline-flex items-center gap-2 rounded-full btn-brand px-6 py-4 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors"
            >
              View Résumé
              <ArrowDownToLine className="h-3.5 w-3.5" />
            </Link>
            <a
              href={`mailto:${PROFILE.contact.email}`}
              data-cursor="email"
              className="inline-flex items-center gap-2 rounded-full border border-line-2 px-6 py-4 font-mono text-[11px] uppercase tracking-[0.2em] text-bone hover:border-green hover:text-green transition-colors"
            >
              Email me
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

/**
 * A section of the page: the label and the heading on top, starting at the
 * first column, with the content below at full width. The heading used to sit
 * in a narrow sticky column beside the content, the layout DESIGN.md's First
 * Column Rule retires. Spacing is one of the named steps: `band` when the
 * ground changes, `follow` (a step less on top, plus a hairline) when this
 * section sits on the same ground as the one above it.
 */
function Block({
  eyebrow,
  heading,
  tone,
  spacing = "band",
  children,
}: {
  eyebrow: string;
  heading: string;
  /* Optional ground: Carbon for featured moments, Oat for supporting ones. */
  tone?: "dark" | "oat";
  spacing?: "band" | "follow";
  children: React.ReactNode;
}) {
  const ground =
    tone === "dark" ? "section-dark" : tone === "oat" ? "section-light" : "";
  const rhythm = spacing === "follow" ? "band-follow rule-top" : "band";
  return (
    <section className={`container-x ${rhythm} ${ground}`}>
      <motion.header
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.6 }}
        className="mb-10 md:mb-14"
      >
        <p className="mb-5 t-label text-green">{`// ${eyebrow}`}</p>
        <h2 className="t-display-lg max-w-[22ch]">{heading}</h2>
      </motion.header>
      {children}
    </section>
  );
}
