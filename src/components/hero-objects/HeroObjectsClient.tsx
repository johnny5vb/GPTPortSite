"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Link, useTransitionRouter } from "next-view-transitions";
import HeroWordmark from "./HeroWordmark";

export type HeroItem = {
  /** Which 3D piece to build (see PIECES in scene.js). */
  key: string;
  name: string;
  meta: string;
  href: string;
};

/**
 * The home hero: a chain of 3D client pieces on a Chalk ground, the stacked
 * wordmark behind them and the headline at bottom left. The three.js scene is
 * loaded after first paint (scene.js plus a traced-marks JSON), so the
 * headline and wordmark render on the server and never wait on WebGL. Without
 * WebGL the scene mounts nothing and the section still reads.
 *
 * The wordmark is tonal (Chalk shade), an embossed watermark that lets the
 * chain and headline lead; the full-color mark lives in the nav. The headline's
 * second line is Seafoam: display size, so #3b9a7e clears 3:1 on Chalk.
 */
export default function HeroObjectsClient({ items }: { items: HeroItem[] }) {
  const host = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLDivElement>(null);
  const wordmark = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const router = useTransitionRouter();
  const routerRef = useRef(router);
  const itemsRef = useRef(items);

  useEffect(() => {
    let destroy: (() => void) | undefined;
    let cancelled = false;
    (async () => {
      const [{ mountHeroScene }, logos] = await Promise.all([
        import("./scene"),
        fetch("/hero/logos-v1.json").then((r) => r.json()),
      ]);
      if (cancelled || !host.current) return;
      const fontDisplay =
        getComputedStyle(document.documentElement)
          .getPropertyValue("--font-newsreader")
          .trim() || "Newsreader";
      const list = itemsRef.current;
      destroy = mountHeroScene({
        host: host.current,
        label: label.current,
        items: list,
        logos,
        assets: {
          frpLogo: "/hero/frp-logo-v1.jpg",
          colonyLogo: "/hero/colony-logo-v1.jpg",
          portrait: "/brand/portrait-hero-v3.jpg",
          mark: "/brand/logo-mark.svg",
        },
        fontDisplay,
        onOpen: (i: number) => {
          const href = list[i]?.href;
          if (href) routerRef.current.push(href);
        },
        onReady: () => setReady(true),
      });
    })()
      .catch(() => {})
      .finally(() => !cancelled && setReady(true));
    return () => {
      cancelled = true;
      destroy?.();
    };
  }, []);

  const focusPiece = (i: number) =>
    host.current?.dispatchEvent(new CustomEvent("hero:focus", { detail: i }));

  return (
    <section
      id="top"
      className="relative h-[min(100svh,calc(92vw+10rem))] md:h-[min(100svh,max(40rem,92vw))] overflow-hidden bg-chalk"
    >
      <div
        ref={wordmark}
        aria-hidden
        className={`pointer-events-none absolute left-1/2 top-[47%] z-0 w-[86vw] -translate-x-1/2 -translate-y-1/2 transition-[opacity,transform] duration-[1400ms,600ms] ease-[cubic-bezier(0.16,1,0.3,1)] md:top-[43%] md:w-[min(60vw,104vh)] ${
          ready ? "opacity-100" : "opacity-0"
        }`}
      >
        <HeroWordmark className="block h-auto w-full" />
      </div>

      <div
        ref={host}
        className="absolute inset-0 z-0 [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full [&>canvas]:touch-pan-y"
      />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 container-x pb-8 md:pb-12">
        <h1 className="font-display text-[clamp(1.5rem,7.2vw,2.75rem)] md:text-[clamp(2.4rem,5.6vw,5rem)] leading-[1.04] tracking-[-0.04em] text-bone [font-variation-settings:'opsz'_60]">
          <Line delay={0.5}>Brands built to last.</Line>
          <Line delay={0.6}>
            <span className="text-seafoam">Creative built to deliver.</span>
          </Line>
        </h1>
      </div>

      {/* Follows the cursor over a piece; scene.js fills both lines. */}
      <div
        ref={label}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-30 opacity-0 transition-opacity duration-200 [text-shadow:0_0_10px_rgba(245,244,239,0.95),0_0_2px_rgba(245,244,239,0.9)] [&.on]:opacity-100"
      >
        <span className="block font-display text-xl leading-tight tracking-[-0.02em] text-bone [font-variation-settings:'opsz'_60]" />
        <span className="t-label-sm mt-1 block text-bone/70" />
      </div>

      <nav aria-label="Pieces in the hero" className="sr-only">
        <ul>
          {items.map((it, i) => (
            <li key={it.key}>
              <Link
                href={it.href}
                onFocus={() => focusPiece(i)}
                onBlur={() => focusPiece(-1)}
              >
                {it.name}, {it.meta}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}

function Line({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <span className="block overflow-hidden pb-[0.06em]">
      <motion.span
        initial={reduce ? false : { y: "110%" }}
        animate={{ y: "0%" }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay }}
        className="inline-block"
      >
        {children}
      </motion.span>
    </span>
  );
}
