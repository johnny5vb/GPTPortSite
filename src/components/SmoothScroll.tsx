"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { useReducedMotion } from "framer-motion";
import { flowTop } from "./DealtCard";

/**
 * Inertial smooth scrolling via Lenis. Mounted once globally (in layout).
 *
 * Lenis drives the real window scroll position (not a transform), so
 * framer-motion's `useScroll` / IntersectionObserver continue to work — they
 * just receive smoothed, RAF-synced values instead of raw, steppy wheel deltas.
 *
 * - Respects `prefers-reduced-motion`: when reduced, we don't initialize Lenis
 *   at all and the browser's native scroll is used.
 * - In-page hash links (#manifesto, SectionRail dots, etc.) and same-page
 *   links like the nav's "/#about" are routed through `lenis.scrollTo` so
 *   anchored jumps glide instead of teleport.
 * - Jump targets come from flowTop(), which ignores the home page's pinned
 *   and tilted sections (DealtCard.tsx); measuring them as they appear would
 *   land 30px short of a tilted card, or far off for a pinned one. Arriving
 *   with a #hash, or moving back and forward between hashes, is corrected
 *   the same way.
 *
 * Renders nothing.
 */
export default function SmoothScroll() {
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;

    const lenis = new Lenis({
      lerp: 0.1,
      duration: 1.1,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
    });

    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const targetFor = (hash: string) => {
      if (!hash || hash.length < 2) return null;
      try {
        return document.getElementById(decodeURIComponent(hash.slice(1)));
      } catch {
        return null;
      }
    };

    // Smooth in-page anchor navigation: "#id" links, and "/#id" links that
    // point at the page already open.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest<HTMLAnchorElement>("a[href*='#']");
      if (!anchor || anchor.target === "_blank") return;
      const samePage =
        anchor.getAttribute("href")?.startsWith("#") ||
        (anchor.origin === location.origin &&
          anchor.pathname === location.pathname);
      if (!samePage) return;
      const el = targetFor(anchor.hash);
      if (!el) return;
      e.preventDefault();
      // "/#id" links used to change the address as the browser jumped; keep
      // that, and keep "#id" links (the rail dots) leaving it alone as before.
      if (!anchor.getAttribute("href")?.startsWith("#")) {
        history.pushState(null, "", anchor.hash);
      }
      lenis.scrollTo(flowTop(el), { duration: 1.2 });
    };
    document.addEventListener("click", onClick);

    // Arriving with a #hash, or back and forward between hashes: the
    // browser's own jump measures pinned and tilted sections as they appear.
    // Only when the page is actually off: an instant scrollTo that doesn't
    // move the page leaves Lenis waiting to skip the next native scroll
    // event, so it would miss the visitor's next scroll (Home key,
    // scrollbar) and later pull the page back here.
    const correct = () => {
      const el = targetFor(location.hash);
      if (!el) return;
      const y = Math.min(flowTop(el), lenis.limit);
      if (Math.abs(y - window.scrollY) >= 1) {
        lenis.scrollTo(y, { immediate: true });
      }
    };
    const onLoad = () => requestAnimationFrame(correct);
    if (location.hash) {
      if (document.readyState === "complete") onLoad();
      else window.addEventListener("load", onLoad, { once: true });
    }
    window.addEventListener("hashchange", correct);
    window.addEventListener("popstate", correct);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("click", onClick);
      window.removeEventListener("load", onLoad);
      window.removeEventListener("hashchange", correct);
      window.removeEventListener("popstate", correct);
      lenis.destroy();
    };
  }, [reduce]);

  return null;
}
