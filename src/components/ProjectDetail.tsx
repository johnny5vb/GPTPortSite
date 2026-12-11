"use client";

import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
  useMotionValueEvent,
  cubicBezier,
  type MotionValue,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Link } from "next-view-transitions";
import { ArrowUpLeft, ArrowUpRight, ArrowDown } from "lucide-react";
import type { Project, WorkMoment, WorkImage } from "@/lib/projects";

type Props = {
  project: Project;
  prev: Project | null;
  next: Project | null;
};

const isTodo = (s: string) => s.trim().toUpperCase().startsWith("TODO");

/** Renders a string, styling TODO placeholders so they never read as a claim. */
function Body({ text, className = "" }: { text: string; className?: string }) {
  if (isTodo(text)) {
    return <span className={`text-mute-2 italic ${className}`}>{text}</span>;
  }
  return <span className={className}>{text}</span>;
}

export default function ProjectDetail({ project, prev, next }: Props) {
  const isCaseStudy = !!project.caseStudy;
  const isFlagship = !!project.flagship && isCaseStudy;
  const backHref = isFlagship ? "/leadership" : "/#work";
  const backLabel = isFlagship ? "back to leadership" : "back to work";

  return (
    <article className="relative">
      {/* Hero */}
      <header className="container-x pt-28 pb-8 md:pt-32 md:pb-10">
        <Link
          href={backHref}
          data-cursor="back"
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-mute hover:text-green transition-colors"
        >
          <ArrowUpLeft className="h-3.5 w-3.5" />
          {backLabel}
        </Link>

        <div className="mt-8 grid grid-cols-12 gap-6">
          <div className="col-span-12 md:col-span-8">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="font-mono text-[11px] uppercase tracking-[0.22em] text-green"
            >
              // {project.num} – {project.category}
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 font-display text-[clamp(2.5rem,7vw,7rem)] leading-[1.05] tracking-[-0.04em] text-bone"
            >
              {project.title}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.1 }}
              className="mt-4 font-display text-2xl md:text-3xl leading-[1.2] tracking-[-0.02em] text-mute max-w-[40ch]"
            >
              <em className="font-display-wonk text-green">
                {project.oneLiner}
              </em>
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="col-span-12 md:col-span-4 mt-6 md:mt-0 md:pt-3 font-mono text-[11px] uppercase tracking-[0.22em] space-y-3"
          >
            {isCaseStudy ? (
              project.caseStudy!.overview.map((o) => (
                <Meta key={o.label} label={o.label} value={o.value} />
              ))
            ) : (
              <>
                <Meta label="Client" value={project.client} />
                <Meta label="Year" value={project.year} />
                {project.duration && (
                  <Meta label="Duration" value={project.duration} />
                )}
                <Meta label="Tags" value={project.tags.join(" / ")} />
              </>
            )}
          </motion.div>
        </div>

        <motion.a
          href="#cover"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          data-cursor="scroll"
          className="mt-10 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-bone/70 hover:text-green"
        >
          Scroll / Case study
          <motion.span
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </motion.span>
        </motion.a>
      </header>

      {/* Cover — the piece presented whole on a neutral plate, so the work
          supplies the colour and the site stays out of its way. */}
      <section id="cover" className="container-x">
        {isFlagship ? (
          <div
            style={{
              viewTransitionName: `project-${project.slug}`,
              aspectRatio: project.coverAspect ?? "16 / 9",
              // A 4/3 plate across a 1400px container is a 1000px-tall hero.
              // Capping it keeps the cover a statement, not a whole screenful.
              maxHeight: "min(74vh, 760px)",
            }}
            className="relative overflow-hidden rounded-lg border border-line bg-ink-2 flex items-end p-6 md:p-8"
          >
            {/* A flagship with a cleared cover features the piece itself,
                centered and uncropped; without one, the wordmark carries it. */}
            {project.cover ? (
              <Image
                src={project.cover}
                alt={`${project.title} – cover`}
                fill

                quality={90}
                sizes="(max-width: 1400px) 100vw, 1400px"
                className="object-contain p-3 md:p-5"
                priority
              />
            ) : (
              <span
                aria-hidden
                className="font-display text-[clamp(2.5rem,10vw,7rem)] tracking-[-0.04em] text-bone/25"
              >
                {project.display}
              </span>
            )}
          </div>
        ) : project.coverVideo ? (
          // A muted excerpt of the piece itself, looping. Poster is the same
          // frame the Work thumbnail uses, so the morph lands on the video.
          <div
            style={{
              viewTransitionName: `project-${project.slug}`,
              aspectRatio: project.coverAspect ?? "16 / 9",
              maxHeight: "min(74vh, 760px)",
            }}
            className="relative overflow-hidden rounded-lg border border-line bg-ink-2"
          >
            <video
              src={project.coverVideo.src}
              poster={project.coverVideo.poster ?? project.cover}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-label={`${project.title} – excerpt, muted`}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        ) : project.cover ? (
          // Covers range from tall documents to 2:1 screenshots, so the hero
          // presents the piece whole rather than cropping everything to one ratio.
          <div
            style={{
              viewTransitionName: `project-${project.slug}`,
              aspectRatio: project.coverAspect ?? "16 / 10",
              maxHeight: "min(74vh, 760px)",
            }}
            className="relative overflow-hidden rounded-lg border border-line bg-ink-2"
          >
            <Image
              src={project.cover}
              alt={`${project.title} – cover`}
              fill

              quality={90}
              sizes="(max-width: 1400px) 100vw, 1400px"
              className="object-contain p-4 md:p-8"
              priority
            />
          </div>
        ) : (
          <div
            style={{ viewTransitionName: `project-${project.slug}` }}
            className="relative aspect-[16/9] overflow-hidden rounded-lg border border-dashed border-line-2 bg-ink-2 flex flex-col items-center justify-center gap-3 text-center px-6"
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-mute">
              // Visuals in progress
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-mute-2">
              Final assets being gathered
            </span>
          </div>
        )}
      </section>

      {isCaseStudy ? (
        <CaseStudyBody project={project} />
      ) : (
        <StandardBody project={project} />
      )}

      {/* Footer nav */}
      <section className="container-x pt-12 pb-24 rule-top">
        <div className="grid grid-cols-12 gap-6 items-center">
          <div className="col-span-12 md:col-span-3">
            {prev && (
              <Link
                href={`/work/${prev.slug}`}
                data-cursor="prev"
                className="group inline-flex items-center gap-3"
              >
                <ArrowUpLeft className="h-5 w-5 text-mute group-hover:text-green transition-colors" />
                <span>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.22em] text-mute">
                    previous
                  </span>
                  <span className="block font-display text-xl tracking-[-0.025em] text-bone group-hover:text-green transition-colors">
                    {prev.title}
                  </span>
                </span>
              </Link>
            )}
          </div>

          <div className="col-span-12 md:col-span-6 text-center">
            <Link
              href={backHref}
              data-cursor="all"
              className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-bone hover:text-green transition-colors"
            >
              {isFlagship ? "All leadership work" : "All projects"}
            </Link>
          </div>

          <div className="col-span-12 md:col-span-3 md:text-right">
            {next && (
              <Link
                href={`/work/${next.slug}`}
                data-cursor="next"
                className="group inline-flex items-center gap-3 md:justify-end"
              >
                <span className="md:text-right">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.22em] text-mute">
                    next
                  </span>
                  <span className="block font-display text-xl tracking-[-0.025em] text-bone group-hover:text-green transition-colors">
                    {next.title}
                  </span>
                </span>
                <ArrowUpRight className="h-5 w-5 text-mute group-hover:text-green transition-colors" />
              </Link>
            )}
          </div>
        </div>
      </section>
    </article>
  );
}

/* ── Leadership case-study body ──────────────────────────────────────────── */
function CaseStudyBody({ project }: { project: Project }) {
  const cs = project.caseStudy!;

  const workSection =
    cs.work && cs.work.length > 0 ? (
      <section className="container-x py-10 md:py-14 rule-top">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-green mb-6 md:mb-8">
          // The work
        </p>
        {cs.workFlow ? (
          <ScreenFlow moments={cs.work} palette={project.palette} />
        ) : (
          <WorkMoments moments={cs.work} palette={project.palette} />
        )}
      </section>
    ) : !project.flagship ? (
      <Block eyebrow="The work">
        <div className="rounded-lg border border-dashed border-line-2 bg-ink-2 p-10 md:p-14 text-center max-w-[62ch]">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-mute">
            Visuals in progress
          </p>
          <p className="mt-3 text-mute-2 italic">
            Final case-study images are being gathered and will land here with
            captions explaining what each artifact demonstrates.
          </p>
        </div>
      </Block>
    ) : null;

  return (
    <>
      <Block eyebrow="The brief" wide>
        <p className="font-display text-[clamp(1.35rem,2.4vw,1.95rem)] leading-[1.3] tracking-[-0.02em] text-bone max-w-[54ch]">
          {project.brief}
        </p>
      </Block>

      {/* Challenge and context read as one problem statement. They were two
          near-identical prose blocks, and splitting them only added scrolling. */}
      <Block eyebrow="The challenge">
        <Prose>
          <Body text={cs.challenge} />
        </Prose>
        <Prose className="mt-4 !text-mute">
          <Body text={cs.context} />
        </Prose>
      </Block>

      {/* The work sits here rather than after seven blocks of prose — a
          portfolio should show before it explains. */}
      {workSection}

      <Block eyebrow="The mandate">
        <Prose>
          <Body text={cs.mandate} />
        </Prose>
      </Block>

      {/* Role and team together: what John did, and who he did it with. */}
      <Block eyebrow="John's role">
        <List items={cs.role} />
        <p className="mt-6 mb-2 font-mono text-[10px] uppercase tracking-[0.22em] text-mute">
          {project.flagship ? "Worked with" : "The people behind the work"}
        </p>
        <List items={cs.team} />
      </Block>

      <Block eyebrow="Key decisions">
        <div className="space-y-6">
          {cs.decisions.map((d, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6, delay: i * 0.05 }}
              className="grid grid-cols-12 gap-4"
            >
              <span className="col-span-2 font-mono text-[11px] uppercase tracking-[0.22em] text-mute pt-1">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="col-span-10">
                <h3 className="font-display text-xl md:text-2xl tracking-[-0.025em] text-bone">
                  <Body text={d.title} />
                </h3>
                <p className="mt-2 leading-relaxed max-w-[60ch] text-bone/85">
                  <Body text={d.body} />
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </Block>

      <Block eyebrow="The outcome">
        <List items={cs.outcomes} />
      </Block>

      <Block eyebrow="Reflection">
        <Prose>
          <Body text={cs.reflection} />
        </Prose>
      </Block>

      {cs.credits && cs.credits.items.length > 0 && (
        <Block eyebrow="Image credits">
          {cs.credits.note && (
            <p className="mb-6 leading-relaxed text-bone/85 max-w-[62ch]">
              {cs.credits.note}
            </p>
          )}
          <ul className="space-y-2.5 max-w-[72ch] text-sm leading-relaxed text-mute">
            {cs.credits.items.map((c, i) => (
              <li key={i}>
                <span className="text-bone/85">{c.work}</span>
                {" / "}
                {c.href ? (
                  <a
                    href={c.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-line-2 underline-offset-[3px] hover:text-green hover:decoration-green transition-colors"
                  >
                    {c.source}
                  </a>
                ) : (
                  c.source
                )}
                {" / "}
                {c.license}
              </li>
            ))}
          </ul>
        </Block>
      )}
    </>
  );
}

function Prose({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={`text-lg leading-relaxed text-bone/85 max-w-[62ch] ${className}`}>
      {children}
    </p>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3 max-w-[62ch]">
      {items.map((it, i) => (
        <li key={i} className="flex items-start gap-3 leading-relaxed">
          <span className="text-green mt-1.5 shrink-0">↳</span>
          <span className="text-bone/85">
            <Body text={it} />
          </span>
        </li>
      ))}
    </ul>
  );
}

function Block({
  eyebrow,
  children,
  wide,
}: {
  eyebrow: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <section className="container-x py-10 md:py-14 rule-top">
      <div className="grid grid-cols-12 gap-4 md:gap-8">
        {/* Narrow label column: at col-span-4 a one-line eyebrow left a third of
            every band empty, which read as the page having nothing to say. */}
        <div className="col-span-12 md:col-span-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-green md:sticky md:top-24">
            // {eyebrow}
          </p>
        </div>
        <div className={wide ? "col-span-12 md:col-span-9" : "col-span-12 md:col-span-9"}>
          {children}
        </div>
      </div>
    </section>
  );
}

/* ── Standard (client) case-study body — original layout ─────────────────── */
function StandardBody({ project }: { project: Project }) {
  return (
    <>
      {/* Brief */}
      <section className="container-x py-14 sm:py-20 md:py-32 rule-top mt-24">
        <div className="grid grid-cols-12 gap-6 md:gap-10">
          <div className="col-span-12 md:col-span-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-green">
              // The brief
            </p>
          </div>
          <div className="col-span-12 md:col-span-8">
            <p className="font-display text-[clamp(1.6rem,3.4vw,2.6rem)] leading-[1.25] tracking-[-0.02em] text-bone max-w-[44ch]">
              {project.brief}
            </p>
          </div>
        </div>
      </section>

      {/* Process */}
      {project.process.length > 0 && (
        <section className="container-x pb-24 md:pb-32 rule-top pt-24 md:pt-32">
          <div className="grid grid-cols-12 gap-6 md:gap-10 mb-12 md:mb-16">
            <div className="col-span-12 md:col-span-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-green">
                // Process
              </p>
            </div>
            <div className="col-span-12 md:col-span-8">
              <h2 className="font-display text-[clamp(2rem,5vw,4rem)] leading-[1.08] tracking-[-0.035em] text-bone">
                How the work
                <br />
                <em className="font-display-wonk text-green">came together.</em>
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-6 md:gap-10">
            <div className="col-span-12 md:col-span-4">
              <ul className="font-mono text-[11px] uppercase tracking-[0.22em] space-y-1 border-t border-line">
                {project.services.map((s) => (
                  <li
                    key={s}
                    className="flex items-center justify-between py-3 border-b border-line/70 text-bone"
                  >
                    <span className="text-mute">↳</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="col-span-12 md:col-span-8 space-y-10">
              {project.process.map((step, i) => (
                <motion.div
                  key={step.label}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.7, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className="grid grid-cols-12 gap-4 items-start"
                >
                  <span className="col-span-2 font-mono text-[11px] uppercase tracking-[0.22em] text-mute pt-2">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="col-span-10">
                    <h3 className="font-display text-2xl md:text-3xl leading-[1.05] tracking-[-0.025em] text-bone">
                      {step.label}
                    </h3>
                    <p className="mt-3 text-bone/85 leading-relaxed max-w-[60ch]">
                      {step.body}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Gallery */}
      {project.gallery.length > 0 && (
        <section className="container-x pb-24 md:pb-32 rule-top pt-24 md:pt-32">
          <div className="grid grid-cols-12 gap-6 md:gap-10 mb-12 md:mb-16">
            <div className="col-span-12 md:col-span-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-green">
                // Selected stills
              </p>
            </div>
            <div className="col-span-12 md:col-span-8">
              <h2 className="font-display text-[clamp(2rem,5vw,4rem)] leading-[1.08] tracking-[-0.035em] text-bone">
                A few <em className="font-display-wonk text-green">favorites.</em>
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-4 md:gap-6">
            {project.gallery.map((img, i) => {
              const wide = i % 3 === 0;
              const aspect = img.aspect ?? (wide ? "3 / 2" : "4 / 3");
              return (
                <motion.figure
                  key={img.src}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.9,
                    delay: (i % 2) * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`relative overflow-hidden rounded-lg border border-line bg-ink-2 ${
                    wide ? "col-span-12" : "col-span-12 md:col-span-6"
                  }`}
                  style={{ aspectRatio: aspect }}
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill

                    quality={90}
                    sizes={
                      wide
                        ? "(max-width: 1400px) 100vw, 1400px"
                        : "(max-width: 768px) 100vw, 50vw"
                    }
                    className="object-cover object-top"
                  />
                </motion.figure>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}

/* ── "The work" — editorial image moments ────────────────────────────────
   Each moment is a deliberate way to present a piece, with a caption on what
   it demonstrates. An empty image src renders a labeled placeholder in the
   correct frame, so the layout can be designed before assets arrive. */
function WorkMoments({
  moments,
  palette,
}: {
  moments: WorkMoment[];
  palette: string[];
}) {
  return (
    <div className="space-y-10 md:space-y-14">
      {moments.map((m, i) => (
        <WorkMomentView key={i} m={m} palette={palette} />
      ))}
    </div>
  );
}

/* ── Screen flow — a pinned sequence where single-image screens cross-dissolve
      one into the next on scroll, with a step rail. Opt in via caseStudy.workFlow.
      The incoming screen fades in over the opaque screen still beneath it (stacked
      by z-index), so the dark frame is never exposed mid-dissolve (that dip read
      as a flash). SSR, narrow viewports and reduced motion get the static stack. */
function ScreenFlow({
  moments,
  palette,
}: {
  moments: WorkMoment[];
  palette: string[];
}) {
  const reduce = useReducedMotion();
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const check = () => setWide(window.innerWidth >= 1024);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const screens = moments.flatMap((m) =>
    m.kind === "browser" || m.kind === "full" || m.kind === "detail"
      ? [{ src: m.image.src, alt: m.image.alt, caption: m.caption, label: m.image.flowLabel }]
      : [],
  );

  // The readable stack: server render, phones, and reduced motion. The scroll
  // hooks live in FlowStage so useScroll only ever runs with a mounted ref.
  if (reduce || !wide || screens.length < 2) {
    return <WorkMoments moments={moments} palette={palette} />;
  }
  return <FlowStage screens={screens} />;
}

function FlowStage({
  screens,
}: {
  screens: { src: string; alt: string; caption?: string; label?: string }[];
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ["start start", "end end"],
  });
  const n = screens.length;
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setActive(Math.max(0, Math.min(n - 1, Math.round(v * (n - 1)))));
  });
  const seg = 1 / (n - 1);

  return (
    <div ref={wrapRef} style={{ height: `${n * 84}vh` }} className="relative">
      <div className="sticky top-0 flex h-screen flex-col justify-center">
        {/* step rail */}
        <div className="mx-auto mb-6 flex w-full max-w-[940px] border-t border-line">
          {screens.map((s, i) => (
            <div key={i} className="relative flex-1 pt-3">
              <motion.span
                aria-hidden
                initial={false}
                animate={{ scaleX: i === active ? 1 : 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="absolute -top-px left-0 h-px w-full origin-left bg-green"
              />
              <div
                className={`font-mono text-[10px] tracking-[0.2em] transition-colors ${
                  i === active ? "text-green" : "text-mute-2"
                }`}
              >
                {String(i + 1).padStart(2, "0")}
              </div>
              {s.label && (
                <div
                  className={`mt-1 hidden font-mono text-[10px] uppercase tracking-[0.14em] transition-colors sm:block ${
                    i === active ? "text-bone" : "text-mute"
                  }`}
                >
                  {s.label}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* stacked screens — only the incoming one's opacity animates */}
        <div
          className="relative mx-auto w-full max-w-[940px] overflow-hidden rounded-xl border border-line bg-ink-2 shadow-[0_40px_90px_-45px_rgba(0,0,0,0.9)]"
          style={{ aspectRatio: "16 / 10" }}
        >
          {screens.map((s, i) => (
            <ScreenLayer
              key={i}
              src={s.src}
              alt={s.alt}
              index={i}
              seg={seg}
              progress={scrollYProgress}
            />
          ))}
        </div>

        {/* caption — switches with the active screen */}
        <div className="relative mx-auto mt-5 min-h-[4.4em] w-full max-w-[940px]">
          {screens.map((s, i) => (
            <motion.p
              key={i}
              aria-hidden={i !== active}
              initial={false}
              animate={{ opacity: i === active ? 1 : 0, y: i === active ? 0 : 6 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 max-w-[80ch] font-mono text-[11px] uppercase leading-relaxed tracking-[0.16em] text-mute"
            >
              {s.caption}
            </motion.p>
          ))}
        </div>
      </div>
    </div>
  );
}

function ScreenLayer({
  src,
  alt,
  index,
  seg,
  progress,
}: {
  src: string;
  alt: string;
  index: number;
  seg: number;
  progress: MotionValue<number>;
}) {
  // Screen 0 is the opaque base. Each later screen ARRIVES over the one beneath:
  // a small rise + ease-out "landing" (not a pure fade), with opacity only as a
  // fast helper — the measured pro-motion grammar (land decelerates; almost
  // nothing purely fades).
  const base = index === 0;
  const start = (index - 1) * seg;
  const land = cubicBezier(0.16, 1, 0.3, 1);
  const posRange = base ? [0, seg * 0.6] : [start, start + seg * 0.6];
  const y = useTransform(progress, posRange, base ? [0, 0] : [14, 0], { ease: land });
  const scale = useTransform(progress, posRange, base ? [1, 1] : [1.02, 1], { ease: land });
  const opRange = base ? [0, seg * 0.35] : [start, start + seg * 0.35];
  const opacity = useTransform(progress, opRange, base ? [1, 1] : [0, 1]);
  return (
    <motion.div className="absolute inset-0" style={{ opacity, scale, y, zIndex: index }}>
      <Image
        src={src}
        alt={alt}
        fill
        quality={90}
        sizes="(max-width: 1100px) 100vw, 1000px"
        className="object-cover object-top"
      />
    </motion.div>
  );
}

function Caption({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <figcaption className="mt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-mute max-w-[72ch] leading-relaxed">
      {text}
    </figcaption>
  );
}

function Frame({
  image,
  palette,
  aspect = "16 / 9",
  rounded = "rounded-xl",
  sizes = "(max-width: 1200px) 100vw, 1200px",
}: {
  image: WorkImage;
  palette: string[];
  aspect?: string;
  rounded?: string;
  sizes?: string;
}) {
  if (image.src) {
    return (
      <div
        className={`relative overflow-hidden ${rounded} border border-line bg-ink-2`}
        style={{ aspectRatio: aspect }}
      >
        <Image
          src={image.src}
          alt={image.alt}
          fill

          quality={90}
          sizes={sizes}
          className="object-contain p-2 sm:p-3"
        />
      </div>
    );
  }
  return (
    <div
      className={`relative overflow-hidden ${rounded} border border-dashed border-line-2 bg-ink-2 flex items-center justify-center p-6 text-center`}
      style={{ aspectRatio: aspect }}
    >
      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-mute leading-relaxed">
        {image.alt}
      </span>
    </div>
  );
}

const revealProps = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.25 },
  transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const },
};

function WorkMomentView({
  m,
  palette,
}: {
  m: WorkMoment;
  palette: string[];
}) {
  if (m.kind === "full") {
    return (
      <motion.figure {...revealProps}>
        <Frame
          image={m.image}
          palette={palette}
          aspect={m.aspect ?? (m.tall ? "4 / 5" : "16 / 9")}
          sizes="(max-width: 1400px) 100vw, 1400px"
        />
        <Caption text={m.caption} />
      </motion.figure>
    );
  }

  if (m.kind === "browser") {
    return (
      <motion.figure {...revealProps}>
        <div className="rounded-xl border border-line bg-ink-2 overflow-hidden shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)]">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-line bg-ink">
            <span className="h-2.5 w-2.5 rounded-full bg-line-2" />
            <span className="h-2.5 w-2.5 rounded-full bg-line-2" />
            <span className="h-2.5 w-2.5 rounded-full bg-line-2" />
            {m.url && (
              <span className="ml-3 font-mono text-[10px] tracking-[0.1em] text-mute truncate">
                {m.url}
              </span>
            )}
          </div>
          <Frame
            image={m.image}
            palette={palette}
            aspect={m.aspect ?? "16 / 10"}
            rounded="rounded-none"
            sizes="(max-width: 1400px) 100vw, 1400px"
          />
        </div>
        <Caption text={m.caption} />
      </motion.figure>
    );
  }

  if (m.kind === "pair") {
    const cols = [
      { img: m.a, label: m.labelA },
      { img: m.b, label: m.labelB },
    ];
    return (
      <motion.figure {...revealProps}>
        <div className="grid md:grid-cols-2 gap-4 md:gap-6">
          {cols.map((c, i) => (
            <div key={i}>
              {c.label && (
                <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-mute">
                  {c.label}
                </div>
              )}
              <Frame
                image={c.img}
                palette={palette}
                aspect={m.aspect ?? "16 / 10"}
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
          ))}
        </div>
        <Caption text={m.caption} />
      </motion.figure>
    );
  }

  if (m.kind === "detail") {
    return (
      <motion.figure {...revealProps}>
        <div className="rounded-xl border border-line bg-ink-2 p-5 sm:p-8 md:p-12 flex items-center justify-center">
          <div className="w-full max-w-[42rem]">
            <Frame
              image={m.image}
              palette={palette}
              aspect="4 / 3"
              sizes="(max-width: 768px) 100vw, 620px"
            />
          </div>
        </div>
        <Caption text={m.caption} />
      </motion.figure>
    );
  }

  if (m.kind === "video") {
    return (
      <motion.figure {...revealProps}>
        <div
          className="relative overflow-hidden rounded-xl border border-line bg-ink-2 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)]"
          style={{ aspectRatio: m.aspect ?? "16 / 9" }}
        >
          {/* preload="none": the poster carries the frame until someone
              presses play, so an 11 MB film costs nothing on page load. */}
          <video
            src={m.src}
            poster={m.poster}
            controls
            playsInline
            preload="none"
            aria-label={m.alt}
            className="absolute inset-0 h-full w-full object-contain bg-ink-2"
          >
            {m.captions && (
              <track kind="captions" src={m.captions} srcLang="en" label="English" />
            )}
          </video>
        </div>
        <Caption text={m.caption} />
      </motion.figure>
    );
  }

  // gallery
  return (
    <motion.figure {...revealProps}>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
        {m.images.map((img, i) => (
          <Frame
            key={i}
            image={img}
            palette={palette}
            aspect="1 / 1"
            sizes="(max-width: 768px) 50vw, 33vw"
          />
        ))}
      </div>
      <Caption text={m.caption} />
    </motion.figure>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] gap-3 border-t border-line pt-3">
      <span className="text-mute">{label}</span>
      <span className={isTodo(value) ? "text-mute-2 italic normal-case" : "text-bone"}>
        {value}
      </span>
    </div>
  );
}
