"use client";

import { motion } from "framer-motion";
import { Link } from "next-view-transitions";
import { ArrowDownToLine } from "lucide-react";
import { PROFILE } from "@/lib/profile";
import { SCALE } from "@/lib/career";

/**
 * The career at a glance. Order matters: a reader screening for senior
 * creative leadership needs the scale and the people-led numbers next to the
 * titles, not two rows below them. Figures come from `src/lib/career.ts` so
 * this block cannot drift from the résumé or the About section.
 */
const SUMMARY = [
  { label: "Now", value: "Creative Manager, Eleos Health" },
  { label: "Recent", value: "Design Manager, Elevance Health Studio Production (2023 – 2026)" },
  { label: "Held", value: "Creative Director, Beacon Health Options (2018 – 2023)" },
  { label: "Before", value: "Graphic Designer, then Manager of Creative Services, ValueOptions → Beacon" },
  {
    label: "Experience",
    value: `${PROFILE.yearsExperience}+ years, mostly enterprise healthcare, ${SCALE.behavioralYears} in behavioral health`,
  },
  { label: "Team", value: `Co-managed ${SCALE.studioTeam} designers at Elevance; led a five-person creative team at Beacon (${SCALE.team} reporting)` },
  { label: "Scale", value: `${SCALE.assets} assets rebranded, Beacon to Carelon` },
  { label: "Leads", value: "Brand, campaigns, creative operations, teams" },
  { label: "Systems", value: "Workfront, brand governance, vendor management, AI-enabled workflow" },
  { label: "Also", value: "Founder, Carman Creative" },
];

export default function ResumePreview() {
  return (
    <section className="relative container-x band-follow rule-top">
      <div className="section-brand rounded-2xl p-6 sm:p-8 md:p-10">
        <div className="grid grid-cols-12 gap-6 md:gap-10 items-start">
          <div className="col-span-12 lg:col-span-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-green">
              {"// Résumé"}
            </p>
            <h2 className="mt-4 t-display-md">
              The short version.
            </h2>
            <p className="mt-4 text-mute text-base leading-relaxed max-w-[36ch]">
              The career at a glance, no digging through the About page.
            </p>
            <div className="mt-6">
              <Link
                href={PROFILE.resumeHref}
                data-cursor="resume"
                className="group inline-flex items-center gap-2 rounded-full btn-brand px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors"
              >
                View Résumé
                <ArrowDownToLine className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-8">
            {/* The list sits on a Chalk card (.brand-card in globals.css) so its
                small text reads at 14:1 instead of 4.5:1 on the Seafoam. */}
            <dl className="brand-card grid grid-cols-1 sm:grid-cols-2 gap-x-8 rounded-xl px-4 py-1 sm:px-6">
              {SUMMARY.map((row, i) => (
                <motion.div
                  key={row.label}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.5, delay: i * 0.04 }}
                  className="grid grid-cols-[5.75rem_1fr] sm:grid-cols-[7rem_1fr] gap-3 py-3.5 border-b border-line items-baseline last:border-b-0 sm:[&:nth-last-child(2)]:border-b-0"
                >
                  <dt className="font-mono text-[10px] uppercase tracking-[0.22em] text-mute">
                    {row.label}
                  </dt>
                  <dd className="text-sm text-bone leading-snug">
                    {row.value}
                  </dd>
                </motion.div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
