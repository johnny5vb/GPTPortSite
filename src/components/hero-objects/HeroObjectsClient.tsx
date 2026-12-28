"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Link, useTransitionRouter } from "next-view-transitions";
import { PROFILE } from "@/lib/profile";

export type HeroItem = {
  /** Which 3D piece to build (see PIECES in scene.js and SLOTS in stage.mjs). */
  key: string;
  name: string;
  meta: string;
  href: string;
};

/**
 * The home hero on Carbon: the headline, a line about John and two buttons,
 * beside (or, below 960px, under) a stage where his portrait card sits in a
 * pile of 3D client pieces. The stage is an 800 by 740 drawing scaled as one
 * piece (stage.mjs); the canvas bleeds 8% past it on every side so pieces can
 * hang over its edge, and the section clips that bleed.
 *
 * First paint shows the portrait card alone (public/hero/poster-card-v2.webp,
 * made by scripts/hero-poster.cjs), dropping into place with a bounce (plain
 * CSS, .hero-card). Once it has landed, the live scene (scene.js, loaded after
 * first paint) fades in over it, matching it exactly, and drops the pieces in
 * from above; the scene's clock is held until then. When the scene can't run (no WebGL, Save-Data, a
 * lost GL context) or hasn't arrived after 4 s, a still of the whole pile
 * (poster-v3.webp) is revealed top down instead; a scene that arrives after
 * that takes over already settled. Reduced motion turns both into fades.
 */
export default function HeroObjectsClient({ items }: { items: HeroItem[] }) {
  const host = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLDivElement>(null);
  // wait: card alone, scene loading. live: the scene, entrance and all.
  // still: the still pile stands in. late: the scene took over from the still.
  const [mode, setMode] = useState<"wait" | "live" | "still" | "late">("wait");
  const [pileOn, setPileOn] = useState(false);
  const [pileDone, setPileDone] = useState(false);
  // the portrait card has dropped into place: the pieces wait for it
  const [cardIn, setCardIn] = useState(false);
  const cardInRef = useRef(false);
  const cardImg = useRef<HTMLImageElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  // the same as pileOn, read by the scene when it is ready: once the still
  // pile has started closing in, the scene skips its entrance
  const pileStarted = useRef(false);
  const live = mode === "live" || mode === "late";
  const layerIn = (mode === "live" && cardIn) || (mode === "late" && pileDone);
  const router = useTransitionRouter();
  const routerRef = useRef(router);
  const itemsRef = useRef(items);
  const reduce = useReducedMotion();

  // The card's drop is a CSS animation that starts with first paint, so it may
  // be over before this runs: then the card is already in.
  useEffect(() => {
    const land = () => {
      if (cardInRef.current) return;
      cardInRef.current = true;
      if (stage.current) stage.current.dataset.cardIn = String(Math.round(performance.now()));
      setCardIn(true);
    };
    const drop = cardImg.current?.getAnimations?.()[0];
    if (!drop || drop.playState === "finished") land();
    else drop.finished.then(land, land);
  }, []);

  // the still pile counts as started once it is actually closing in
  useEffect(() => {
    if (pileOn && cardIn) pileStarted.current = true;
  }, [pileOn, cardIn]);

  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    // the still pile: at once with Save-Data, or if the scene isn't ready in 4 s
    const slow = setTimeout(
      () => setMode((m) => (m === "wait" ? "still" : m)),
      conn?.saveData ? 0 : 4000,
    );
    if (conn?.saveData) return () => clearTimeout(slow);
    let destroy: (() => void) | undefined;
    let cancelled = false;
    const toStill = () => !cancelled && setMode("still");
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
        poster: new URLSearchParams(location.search).get("poster"),
        entrance: () => !pileStarted.current,
        held: () => !cardInRef.current,
        onOpen: (i: number) => {
          const href = list[i]?.href;
          if (href) routerRef.current.push(href);
        },
        onReady: () => !cancelled && setMode(pileStarted.current ? "late" : "live"),
        onLost: toStill,
        onFail: toStill,
      });
    })().catch(toStill);
    return () => {
      cancelled = true;
      clearTimeout(slow);
      destroy?.();
    };
  }, []);

  const focusPiece = (i: number) =>
    host.current?.dispatchEvent(new CustomEvent("hero:focus", { detail: i }));

  // The focused piece link when the still poster stands in for the live pile:
  // undoes sr-only and sets it on the same Carbon plate as the label.
  const chip =
    "focus:left-3 focus:top-3 focus:z-20 focus:m-0 focus:h-auto focus:w-auto focus:overflow-visible focus:[clip:auto] focus:whitespace-nowrap focus:rounded-lg focus:border focus:border-line focus:bg-carbon/95 focus:px-3.5 focus:py-2.5 focus:font-display focus:text-lg focus:text-chalk";

  const btn =
    "inline-block whitespace-nowrap rounded-full px-[22px] py-[15px] font-sans text-[16.5px] font-medium leading-none max-[420px]:px-[18px] min-[960px]:max-[1180px]:px-4 min-[960px]:max-[1180px]:py-[13px] min-[960px]:max-[1180px]:text-[15.5px]";

  return (
    <section id="top" className="section-dark relative overflow-hidden bg-carbon">
      {/* From 960px both columns sit on the site's shared gutter (--gutter in
          globals.css), so the copy lines up with the nav logo and every
          section below on any screen. Like the rest of the page the hero
          stops growing at 1440px: the gap (2vw), the stage (56vw) and the
          headline (4.6vw) all hold their 1440 sizes past it, so a wider
          screen shows the same composition with wider margins. */}
      <div className="grid grid-cols-1 items-center pb-9 pt-[76px] min-[960px]:grid-cols-[minmax(0,1fr)_auto] min-[960px]:gap-[min(2vw,28.8px)] min-[960px]:pb-10 min-[960px]:px-[var(--gutter)] min-[960px]:pt-24">
        <div
          data-copy
          className="relative z-10 w-full max-w-[640px] justify-self-center px-6 min-[600px]:px-10 min-[960px]:max-w-none min-[960px]:justify-self-stretch min-[960px]:px-0"
        >
          <h1 className="mb-[0.4em] max-w-[9.5em] text-balance font-display text-[clamp(38px,4.6vw,66px)] font-medium leading-[1.04] tracking-[-0.01em] text-bone">
            <motion.span
              className="block"
              initial={reduce ? false : { y: 24 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
            >
              The idea, the design and the system behind it
            </motion.span>
          </h1>
          <p className="mb-[1.5em] max-w-[24em] text-pretty font-display text-[clamp(17px,1.45vw,21px)] leading-[1.5] text-bone/80">
            Work that holds up, from logo to launch. I&rsquo;m John Carman, a
            creative director and designer in Virginia Beach making brand
            identities, campaigns, websites and the systems behind them.
          </p>
          <div className="flex flex-wrap gap-3 min-[960px]:max-[1180px]:gap-2">
            <a href="#work" className={`btn-brand ${btn}`}>
              See the work
            </a>
            <a
              href={PROFILE.resumePdf ?? "/resume"}
              className={`${btn} border border-bone/35 text-bone transition-colors duration-300 hover:border-bone`}
            >
              Download résumé
            </a>
          </div>
        </div>

        {/* Below 600px the pile sits over the copy and takes what the first
            screen has left, so "See the work" shows without a scroll: 100svh
            (the screen with the browser's bars up) less 427px, which is the
            76px under the nav, the copy's 335px (headline, line, buttons;
            309px from 430px wide) and 16px to spare. It never drops under
            200px wide, so on the shortest phones the button needs a scroll. */}
        <div
          ref={stage}
          data-stage
          className="relative order-first aspect-[800/740] w-[min(100vw,640px,max(200px,calc((100svh_-_427px)*800/740)))] justify-self-center [container-type:inline-size] min-[600px]:w-[min(86vw,620px)] min-[960px]:order-none min-[960px]:w-[min(56vw,806px,calc((100svh_-_130px)*800/740))]"
        >
          {/* The stills, under the live layer; hidden once it has faded in. */}
          <div
            aria-hidden
            className={`pointer-events-none absolute inset-[-8cqw] transition-opacity duration-0 ${
              layerIn ? "opacity-0 delay-700" : "opacity-100"
            }`}
          >
            <Image
              ref={cardImg}
              data-poster-img
              className="hero-card"
              src="/hero/poster-card-v2.webp"
              alt=""
              fill
              priority
              sizes="(min-width: 960px) 65vw, 116vw"
            />
            {(mode === "still" || mode === "late") && (
              <Image
                data-poster-pile
                src="/hero/poster-v3.webp"
                alt=""
                fill
                sizes="(min-width: 960px) 65vw, 116vw"
                className={pileOn && cardIn ? "hero-pile" : "opacity-0"}
                onLoad={() => setPileOn(true)}
                onAnimationEnd={() => setPileDone(true)}
                onError={() => setPileDone(true)}
              />
            )}
            <noscript>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/hero/poster-v3.webp" alt="" className="absolute inset-0 h-full w-full" />
            </noscript>
          </div>
          <div
            ref={host}
            data-live-layer
            className={`absolute inset-[-8cqw] transition-opacity duration-200 [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full [&>canvas]:touch-pan-y ${
              layerIn ? "opacity-100" : "opacity-0"
            }`}
          />

          {/* A hidden link per piece. They sit at the stage's top-left so that
              tabbing to one keeps the pile on screen. With the live pile, focus
              lifts the piece and labels it; with the still poster, the focused
              link itself shows, as a chip. */}
          <nav aria-label="Pieces in the hero" className="absolute left-0 top-0">
            <ul>
              {items.map((it, i) => (
                <li key={it.key}>
                  <Link
                    href={it.href}
                    onFocus={() => focusPiece(i)}
                    onBlur={() => focusPiece(-1)}
                    className={`sr-only ${live ? "" : chip}`}
                  >
                    {it.name}, {it.meta}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      {/* Names the piece under the cursor or with keyboard focus; scene.js
          fills both lines and places it. A Carbon plate, so it reads over the
          Chalk card as well as the dark ground. */}
      <div
        ref={label}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-30 rounded-lg border border-line bg-carbon/95 px-3.5 py-2.5 opacity-0 shadow-[0_10px_30px_rgba(0,0,0,0.35)] transition-opacity duration-200 [&.on]:opacity-100"
      >
        <span className="block font-display text-xl leading-tight tracking-[-0.02em] text-chalk [font-variation-settings:'opsz'_60]" />
        <span className="t-label-sm mt-1 block text-chalk/75" />
      </div>

    </section>
  );
}
