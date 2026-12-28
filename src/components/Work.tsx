"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { Link } from "next-view-transitions";
import {
  LEADERSHIP_PROJECTS,
  INDEPENDENT_PROJECTS,
  SYSTEMS_PROJECTS,
  SECONDARY_PROJECTS,
  type Project,
} from "@/lib/projects";
import VelocityHeading from "./VelocityHeading";

export default function Work() {
  return (
    <section id="work" className="relative">
      {/* Carbon band: the section heading and the featured leadership work.
          Portfolio imagery stays the focal point; the palette frames it. */}
      <div className="section-dark container-x py-16 sm:py-24 md:py-36">
      {/* Left-anchored, not a 4/8 label split — see the note in Intro.tsx. */}
      <header className="mb-16 md:mb-20">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-green mb-5">
          <span className="sec-num">{"// 01"}</span> – Work
        </p>
        <div>
          <VelocityHeading className="origin-left">
            <motion.h2
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="t-display-lg"
            >
              Selected{" "}
              work.
            </motion.h2>
          </VelocityHeading>
          <p className="mt-6 text-mute max-w-[70ch] leading-relaxed">
            Enterprise brand and creative-operations work leads, followed by
            independent client projects. Each case study states what I
            personally led and who I led it with.
          </p>
        </div>
      </header>

      {/* ── Featured leadership work ──────────────────────────────────────
          Every flagship gets the same card and the same weight — no single
          feature. The grid takes its column count from the published count
          (five lay out 3-up). Everything lower on the page still reads a notch
          quieter through its lighter treatment, not by shrinking these. */}
      <div className="mb-8 flex items-baseline justify-between border-t border-line pt-6">
        <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-bone">
          Featured leadership work
        </h3>
        <Link
          href="/leadership"
          data-cursor="leadership"
          className="font-mono text-[11px] uppercase tracking-[0.22em] text-mute hover:text-green transition-colors inline-flex items-center gap-2"
        >
          Leadership overview <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div
        className={`grid grid-cols-1 gap-4 md:gap-6 ${
          LEADERSHIP_THREE_UP ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2"
        }`}
      >
        {LEADERSHIP_PROJECTS.map((p, i) => (
          <LeadershipCard key={p.slug} project={p} index={i} />
        ))}
      </div>
      </div>

      <div className="container-x py-16 sm:py-24 md:py-28">

      {/* Selected independent work — real client engagements, deliberately a
          lighter weight than the leadership feature above. */}
      <h3 className="mb-2 font-mono text-[11px] uppercase tracking-[0.22em] text-bone border-t border-line pt-6">
        Independent work
      </h3>
      <div className="space-y-2">
        {INDEPENDENT_PROJECTS.map((p, i) => (
          <ProjectRow key={p.slug} project={p} index={i} />
        ))}
      </div>
      </div>

      {/* Oat band: self-initiated and secondary work, a warmer, slightly more
          expressive shelf that never competes with the leadership band. */}
      {(SYSTEMS_PROJECTS.length > 0 || SECONDARY_PROJECTS.length > 0) && (
      <div className="section-light container-x py-16 sm:py-24 md:py-28">

      {/* Systems & side projects — self-initiated. A compact shelf at the foot
          of the section so nothing built for myself reads as a client
          engagement or competes with the leadership work. */}
      {SYSTEMS_PROJECTS.length > 0 && (
        <>
          <div className="border-t border-line pt-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 mb-6">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-mute">
              Self-initiated
            </h3>
            <p className="text-sm text-mute">
              Products I&apos;m building, and things I made out of curiosity.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            {SYSTEMS_PROJECTS.map((p, i) => (
              <SystemCard key={p.slug} project={p} index={i} />
            ))}
          </div>
        </>
      )}

      {/* Secondary / smaller production work */}
      {SECONDARY_PROJECTS.length > 0 && (
        <>
          <h3 className="mt-20 mb-6 font-mono text-[11px] uppercase tracking-[0.22em] text-mute border-t border-line pt-6">
            More work
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
            {SECONDARY_PROJECTS.map((p) => (
              <SecondaryCard key={p.slug} project={p} />
            ))}
          </div>
        </>
      )}
      </div>
      )}
    </section>
  );
}

/* ── Leadership card — a neutral plate that morphs into the case-study hero
      via a shared view-transition name. Every published flagship renders one,
      all carrying the same weight. ── */
// Leadership cards run three across only when they fill whole rows; otherwise
// two. The covers' `sizes` hint follows the same rule: next/image picks the
// file from it, so a hint narrower than the real card stretches a small file.
const LEADERSHIP_THREE_UP =
  LEADERSHIP_PROJECTS.length % 3 === 0 || LEADERSHIP_PROJECTS.length >= 5;
const LEADERSHIP_COVER_SIZES = LEADERSHIP_THREE_UP
  ? "(min-width: 1024px) 34vw, (min-width: 640px) 50vw, 100vw"
  : "(min-width: 640px) 50vw, 100vw";

function LeadershipCard({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      className="group relative rounded-xl border border-line bg-ink-2 overflow-hidden"
    >
      <Link
        href={`/work/${project.slug}`}
        data-cursor="open case"
        className="block p-6 md:p-7 h-full"
      >
        <div
          style={{ viewTransitionName: `project-${project.slug}` }}
          className="relative aspect-[4/3] rounded-lg border border-line/60 mb-6 overflow-hidden flex items-end p-3 bg-ink-2"
        >
          {project.cover && (
            <Image
              src={project.cover}
              alt={`${project.title} preview`}
              fill
              quality={90}
              sizes={LEADERSHIP_COVER_SIZES}
              className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
          )}
          {/* Name over a scrim so it reads on any artwork underneath. */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/70 to-transparent p-3 pt-10">
            <span className="font-display text-xl leading-none tracking-[-0.03em] text-bone">
              {project.display}
            </span>
          </div>
          <span className="absolute top-3 right-3 font-mono text-[10px] uppercase tracking-[0.22em] text-bone/70">
            {project.num}
          </span>
        </div>

        <h4 className="font-display text-2xl leading-[1.08] tracking-[-0.03em] text-bone group-hover:text-green transition-colors duration-500">
          {project.title}
        </h4>
        <p className="mt-2 text-sm text-mute leading-relaxed">
          {project.roleSummary ?? project.blurb}
        </p>

        <div className="mt-5 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-green">
            Read case study <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </Link>
    </motion.article>
  );
}

/* ── System card — compact, self-built tools. Deliberately lighter than the
      independent rows so the shelf reads as a different class of work. ── */
function SystemCard({ project, index }: { project: Project; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
    >
      <Link
        href={`/work/${project.slug}`}
        data-cursor="open case"
        className="group flex gap-5 rounded-lg border border-line bg-ink-2 p-4 hover:border-line-2 transition-colors h-full"
      >
        <div
          style={{ viewTransitionName: `project-${project.slug}` }}
          className="relative w-28 sm:w-36 shrink-0 self-start aspect-[4/3] overflow-hidden rounded-md border border-line bg-ink"
        >
          {project.cover && (
            <Image
              src={project.cover}
              alt={`${project.title} preview`}
              fill
              quality={90}
              sizes="160px"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
            />
          )}
        </div>
        <div className="min-w-0 flex flex-col">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-mute">
              {project.num}
            </span>
            <h4 className="font-display text-xl leading-tight tracking-[-0.02em] text-bone group-hover:text-green transition-colors">
              {project.title}
            </h4>
          </div>
          <p className="mt-2 text-sm text-mute leading-relaxed line-clamp-3">
            {project.blurb}
          </p>
          <span className="mt-auto pt-3 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-green">
            Open <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}

function SecondaryCard({ project }: { project: Project }) {
  return (
    <Link
      href={`/work/${project.slug}`}
      data-cursor="open case"
      className="group flex items-center gap-4 rounded-lg border border-line bg-ink-2 p-4 hover:border-line-2 transition-colors"
    >
      <div
        style={{ viewTransitionName: `project-${project.slug}` }}
        className="relative h-16 w-24 shrink-0 overflow-hidden rounded-md border border-line bg-ink"
      >
        <Image
          src={project.cover}
          alt={`${project.title} preview`}
          fill
          quality={90}
          sizes="96px"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
        />
      </div>
      <div className="min-w-0">
        <div className="font-display text-lg leading-tight tracking-[-0.02em] text-bone group-hover:text-green transition-colors truncate">
          {project.title}
        </div>
        <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
          {project.category}
        </div>
      </div>
      <ArrowUpRight className="ml-auto h-4 w-4 text-mute group-hover:text-green transition-colors shrink-0" />
    </Link>
  );
}

function ProjectRow({ project, index }: { project: Project; index: number }) {
  const [hover, setHover] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  // Small on purpose: the artwork fills the plate (object-cover), so a big
  // parallax would show the crop edge sliding through.
  const previewY = useTransform(scrollYProgress, [0, 1], [8, -8]);

  return (
    <motion.article
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, delay: index * 0.04, ease: [0.16, 1, 0.3, 1] }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="group relative border-t border-line"
    >
      <Link
        href={`/work/${project.slug}`}
        data-cursor="open case"
        className="grid grid-cols-12 gap-4 md:gap-6 items-center py-6 md:py-7"
      >
        {/* Hover sweep */}
        <motion.span
          aria-hidden
          initial={false}
          animate={{ scaleX: hover ? 1 : 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 -z-10 origin-left"
          style={{
            background:
              "linear-gradient(90deg, rgba(59,154,126,0.06), rgba(59,154,126,0))",
          }}
        />

        <div className="col-span-2 md:col-span-1 font-mono text-xs uppercase tracking-[0.22em] text-mute">
          {project.num}
        </div>

        <div className="col-span-10 md:col-span-4">
          <h4 className="font-display text-2xl md:text-3xl leading-[1.08] tracking-[-0.03em] text-bone group-hover:text-green transition-colors duration-500">
            {project.title}
          </h4>
          <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-mute">
            {project.client && !project.client.startsWith("TODO")
              ? project.client
              : project.category}
            {project.year ? ` – ${project.year}` : ""}
          </p>
        </div>

        {/* Image thumbnail — morphs into the case-study cover via View Transitions.
            The work runs from tall posters to 2:1 screenshots, so nothing is
            cropped to a fixed ratio: each piece sits whole on a neutral plate,
            which keeps the site's colour out of the work. */}
        <div
          style={{ viewTransitionName: `project-${project.slug}` }}
          className="hidden md:block col-span-3 relative aspect-[4/3] overflow-hidden rounded-md border border-line bg-ink-2"
        >
          {project.cover ? (
            <motion.div style={{ y: previewY }} className="absolute inset-0">
              <Image
                src={project.cover}
                alt={`${project.title} preview`}
                fill
                quality={90}
                sizes="(min-width: 768px) 25vw, 320px"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
            </motion.div>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-mute">
                visuals coming
              </span>
            </div>
          )}
          <motion.div
            initial={false}
            animate={{ opacity: hover ? 1 : 0 }}
            transition={{ duration: 0.45 }}
            className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent"
          />
          <motion.div
            initial={false}
            animate={{ y: hover ? 0 : 10, opacity: hover ? 1 : 0 }}
            transition={{ duration: 0.4 }}
            className="absolute bottom-2 left-2 right-2 flex items-end justify-between"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-bone">
              view case →
            </span>
            <span className="flex gap-1">
              {project.palette.slice(0, 4).map((c, i) => (
                <span
                  key={i}
                  style={{ background: c }}
                  className="h-3 w-3 rounded-full border border-ink/50"
                />
              ))}
            </span>
          </motion.div>
        </div>

        <div className="col-span-12 md:col-span-4 lg:col-span-3 text-sm text-mute leading-relaxed">
          {project.blurb}
        </div>

        <div className="col-span-12 lg:col-span-1 flex lg:justify-end gap-1.5 flex-wrap mt-3 lg:mt-0 lg:pr-9">
          {project.tags.map((t) => (
            <span
              key={t}
              className="inline-flex items-center font-mono text-[9px] uppercase tracking-[0.18em] text-bone/70 border border-line rounded-full px-2 py-1"
            >
              {t}
            </span>
          ))}
        </div>

        <motion.div
          animate={{ x: hover ? 0 : -8, opacity: hover ? 1 : 0.4 }}
          transition={{ duration: 0.4 }}
          className="absolute right-0 top-1/2 -translate-y-1/2 hidden md:flex items-center text-green"
        >
          <ArrowUpRight className="h-5 w-5" />
        </motion.div>
      </Link>
    </motion.article>
  );
}
