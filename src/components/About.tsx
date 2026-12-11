"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Link } from "next-view-transitions";
import { ArrowDownToLine, ArrowUpRight } from "lucide-react";
import CountUp from "./CountUp";
import { PROFILE } from "@/lib/profile";
import { EMPLOYERS, SCALE } from "@/lib/career";

/**
 * Employment history comes from `src/lib/career.ts` so this column, the
 * résumé, the Leadership page and the LinkedIn profile all state the same
 * titles and dates. Each employer renders its titles as separate stints —
 * the Creative Director title is a role that was held, not a footnote under
 * the current one.
 */

const STRENGTHS = [
  "Creative direction",
  "Brand strategy & systems",
  "Team leadership & critique",
  "Hiring & developing talent",
  "Stakeholder communication",
  "Creative operations",
  "Digital experience",
  "Campaign development",
  "AI-enabled workflow",
  "AI-enabled video development",
];

const STACK = [
  "Adobe Creative Cloud",
  // Named separately from Creative Cloud on purpose. Video is a format
  // people screen for explicitly, and a reader scanning for it will not
  // expand "Adobe Creative Cloud" into the applications inside it.
  "Premiere Pro",
  "Figma",
  "Workfront",
  "Claude",
  "GPT-5",
  "Midjourney",
  "Next.js",
];

export default function About() {
  return (
    <section
      id="about"
      className="relative py-16 sm:py-24 md:py-40 container-x rule-top section-light"
    >
      <div className="grid grid-cols-12 gap-6 md:gap-10">
        <div className="col-span-12 md:col-span-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-green">
            // 02 – About
          </p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 relative overflow-hidden rounded-md border border-line"
          >
            {/* The studio scene, not the engraved portrait — that one carries
                the hero, and running it twice on one page made the page feel
                like it was repeating itself. */}
            <Image
              src="/brand/studio.jpg"
              alt="John Carman at his desk"
              width={2048}
              height={1716}
              sizes="(max-width: 768px) 92vw, 40vw"
              priority={false}
              className="w-full h-auto block"
            />
            <motion.div
              aria-hidden
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
              className="absolute left-0 right-0 bottom-0 h-px bg-green origin-left"
            />
          </motion.div>

          <motion.blockquote
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="mt-6 font-display text-2xl md:text-[1.65rem] leading-[1.15] tracking-[-0.02em] text-bone"
          >
            &ldquo;Most of my career has been making good work possible
            inside complicated organizations.&rdquo;
          </motion.blockquote>
          <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.22em] text-mute">
 – John Carman
          </p>
        </div>

        <div className="col-span-12 md:col-span-8 md:pl-10">
          <motion.h2
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="t-display-lg"
          >
            Creative direction,
            <br />
            <em className="font-display-wonk text-green">
              built for complexity.
            </em>
          </motion.h2>

          {/* Proof row — only numbers that are defensible from the record, and
              all three now read from `SCALE` in `src/lib/career.ts` rather than
              being typed here. They had been hardcoded: the same values the
              hero renders, but with no link to them, so changing the team size
              in one place would have left the two rows quietly disagreeing —
              exactly the drift career.ts exists to prevent.

              The third stat shows `SCALE.studioTeam` (10), the Studio
              Production team John CO-manages — and `studioTeamLabel` carries
              that qualifier, because an unqualified 10 would claim sole
              management of a shared team. `SCALE.team` (4) is the Beacon team
              he ran solo; it is still correct and still published, but in
              prose — the paragraph below, the résumé preview and the Creative
              Director stint — where the distinction has room to be made.

              Enterprise-scale figures (assets migrated, org headcount, monthly
              volume) live in the same file and are published as approximations
              with a leading "~". Anything still unconfirmed belongs in a
              visible `TODO: Confirm` placeholder, never here. */}
          <div className="mt-10 grid grid-cols-3 gap-4 md:gap-8 border-t border-line pt-6">
            <Stat to={SCALE.years} suffix="" label={SCALE.yearsLabel} />
            <Stat
              to={SCALE.enterpriseYears}
              suffix="+"
              label={SCALE.enterpriseYearsLabel}
            />
            <Stat to={SCALE.studioTeam} label={SCALE.studioTeamLabel} />
          </div>

          <div className="mt-10 grid grid-cols-12 gap-6">
            <div className="col-span-12 md:col-span-7 space-y-5 text-bone/85 leading-relaxed">
              <p>
                I lead creative work and build the systems that make it repeatable, across brand, creative direction, and creative operations, with{" "}
                {PROFILE.yearsExperience} years helping organizations turn
                complex goals into clear, useful, and distinctive creative work.
                Most of that career has been inside enterprise healthcare, and{" "}
                {SCALE.behavioralYears} of those years in behavioral health,
                where the brand is large, the stakeholders are many, and the
                work has to hold up under compliance, scale, and scrutiny.
              </p>
              <p>
                I held the Creative Director title at Beacon Health Options from
                2018, leading brand, campaign, digital, and creative-operations work
                and managing a five-person creative team (four designers and
                creatives reporting to me). When Beacon became
                Carelon Behavioral Health inside Elevance Health, I led the
                creative transition: roughly 1,500 brand assets rebranded to the
                new identity. From there the remit widened to Elevance Health&apos;s
                Studio Production team, co-managing ten designers across every
                line of business rather than one company. I&apos;m now Creative
                Manager at Eleos Health, a behavioral health AI company, back in
                the field where most of my enterprise career has been spent.
              </p>
              <p>
                Alongside that, I run Carman Creative (brand, digital, and
                design-systems work) and spend real time modernizing how
                creative teams work with AI. The through-line is the same
                wherever the work happens: shape the work, strengthen the team,
                and improve how creative moves through an organization.
              </p>
              <p>
                The independent work I take on is for people
                building something they believe in: a veteran starting a coffee
                company, a nonprofit getting families into homes, a fund for
                military spouses and veterans. I&apos;m drawn to problems where
                the brand has to carry real weight, and to building systems that
                let good work keep happening after I&apos;ve stepped away. Modern
                tools, classical taste: I&apos;ll use whatever gets the idea
                made, AI included, but human judgment still decides
                what&apos;s any good.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  href="/resume"
                  data-cursor="resume"
                  className="group inline-flex items-center gap-2 rounded-full bg-green text-ink px-5 py-3 font-mono text-[11px] uppercase tracking-[0.2em] hover:bg-green-bright transition-colors"
                >
                  View Résumé
                  <ArrowDownToLine className="h-3.5 w-3.5" />
                </Link>
                <a
                  href={`mailto:${PROFILE.contact.email}`}
                  data-cursor="email"
                  className="inline-flex items-center gap-2 rounded-full border border-line-2 px-5 py-3 font-mono text-[11px] uppercase tracking-[0.2em] text-bone hover:border-green hover:text-green transition-colors"
                >
                  Contact John
                </a>
                <a
                  href={PROFILE.contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="linkedin"
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-mute hover:text-bone transition-colors"
                >
                  LinkedIn
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="pt-4">
                <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-mute mb-3">
                  // strengths
                </div>
                <ul className="flex flex-wrap gap-1.5">
                  {STRENGTHS.map((s) => (
                    <li
                      key={s}
                      className="inline-flex items-center text-[13px] text-bone/80 border border-line rounded-full px-3 py-1"
                    >
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="col-span-12 md:col-span-5">
              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-mute mb-3">
                // experience
              </div>
              <ul className="border-t border-line">
                {EMPLOYERS.map((role, i) => (
                  <motion.li
                    key={role.company}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: 0.5, delay: i * 0.05 }}
                    className="py-3 border-b border-line/70"
                  >
                    {/* Company and title were both mono uppercase, which gave
                        the column ~20 shouting lines and no rank. The display
                        face carries the employer; the roles sit under it in
                        sentence case. Only the dates stay mono — they're data. */}
                    <div className="grid grid-cols-[1fr_auto] gap-2 items-baseline">
                      <div className="t-display-sm">{role.company}</div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-mute text-right">
                        {role.range}
                      </span>
                    </div>
                    <ul className="mt-1.5 space-y-0.5">
                      {role.stints.map((stint) => (
                        <li
                          key={`${stint.title}-${stint.range}`}
                          className="grid grid-cols-[1fr_auto] gap-2 items-baseline"
                        >
                          <span className="text-sm text-mute leading-snug">
                            {stint.title}
                            {stint.org && stint.org !== role.company && (
                              <span className="text-mute-2">, {stint.org}</span>
                            )}
                          </span>
                          {role.stints.length > 1 && (
                            <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-mute-2 text-right whitespace-nowrap">
                              {stint.range}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </motion.li>
                ))}
              </ul>

              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-mute mt-10 mb-3">
                // tools in rotation
              </div>
              <ul className="flex flex-wrap gap-1.5">
                {STACK.map((s) => (
                  <li
                    key={s}
                    className="inline-flex items-center text-[13px] text-bone/80 border border-line rounded-full px-3 py-1 transition-colors duration-300 hover:border-green hover:text-green"
                  >
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Stat — either an animated count-up number or a static display string
 * (e.g. "∞"). Provide `to` for numeric counting; provide `display` for a
 * symbol or static value that wouldn't animate meaningfully.
 */
function Stat({
  to,
  suffix,
  label,
  display,
}: {
  to?: number;
  suffix?: string;
  label: string;
  display?: string;
}) {
  return (
    <div>
      <div className="font-display text-[clamp(2rem,5vw,3.6rem)] leading-none tracking-[-0.035em] text-green">
        {display !== undefined ? (
          <span aria-label={display}>{display}</span>
        ) : (
          <CountUp to={to ?? 0} suffix={suffix} />
        )}
      </div>
      <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.22em] text-mute leading-snug">
        {label}
      </div>
    </div>
  );
}
