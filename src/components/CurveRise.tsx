"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import {
  motion,
  useScroll,
  useTransform,
  type MotionStyle,
} from "framer-motion";

/**
 * Curved-edge section transitions (DESIGN.md, Components).
 *
 * At a chapter break where the ground changes, the outgoing section holds
 * still once its bottom reaches the bottom of the screen (`Pin`), and the
 * incoming section rises over it (`CurveRise`) with its top edge pulled up
 * in the middle: a tall, narrow hill as it enters, which widens and flattens
 * until the edge is straight as it reaches the top of the screen. The held
 * section dims a little underneath.
 *
 * All of the look lives in globals.css under prefers-reduced-motion:
 * no-preference, so with reduced motion these wrappers are plain divs, the
 * curve is hidden and the page reads exactly as it did before. The curve's
 * shape and the dimming come from scroll position; the server renders their
 * starting values, so hydration matches whatever the visitor's motion
 * setting is.
 *
 * Pins stick only inside their parent, so the page groups each pinned
 * section with the one that covers it; anything after a pin inside that
 * parent must have an opaque ground.
 */

export type Ground = "chalk" | "oat" | "carbon";

/**
 * Where an element sits in the page, ignoring pins. A pinned section reports
 * where it is held, so anchor jumps measure with pins switched off
 * (`.rise-measure` in globals.css). The class goes on and off within one
 * task, so no frame is ever painted without them.
 */
export function flowTop(el: Element): number {
  const root = document.documentElement;
  root.classList.add("rise-measure");
  const y = el.getBoundingClientRect().top + window.scrollY;
  root.classList.remove("rise-measure");
  return Math.round(y);
}

/** Publishes the element's height as --pin-h, which the sticky offset reads. */
function usePinHeight(ref: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = () => el.style.setProperty("--pin-h", `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
}

/** Holds a section still once its bottom meets the bottom of the screen. */
export function Pin({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  usePinHeight(ref);
  return (
    <div ref={ref} className="rise-pin relative">
      {children}
    </div>
  );
}

/**
 * The curve's outline for progress p (0 entering, 1 arrived), in a 100 x 100
 * box stretched over the cap: the hill's height falls from the full cap to
 * nothing while its half-width grows from 30% to 75% of the page, so it
 * starts tall and narrow and ends broad and flat. Both handles of each
 * half sit at the same x, level with the crest and the feet, which gives a
 * soft, rounded hill rather than a pointed bell, and no corner anywhere.
 */
export function curvePath(p: number): string {
  const t = Math.min(1, Math.max(0, p));
  const a = 100 * Math.pow(1 - t, 1.4);
  const s = 30 + 45 * t;
  const y = (100 - a).toFixed(2);
  const r = (n: number) => n.toFixed(2);
  const L = r(50 - s * 0.5);
  const R = r(50 + s * 0.5);
  return (
    `M0 100L${r(50 - s)} 100` +
    `C${L} 100 ${L} ${y} 50 ${y}` +
    `C${R} ${y} ${R} 100 ${r(50 + s)} 100` +
    `L100 100Z`
  );
}

/**
 * Raises its section over the one above with a curved top edge. `ground`
 * is the section's own background, which the curve is filled with. `pin`
 * also holds it still afterwards, for a section that is itself covered by
 * the next one.
 */
export function CurveRise({
  children,
  ground,
  pin = false,
}: {
  children: ReactNode;
  ground: Ground;
  pin?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  usePinHeight(ref);
  // 0 when the section's top edge enters at the bottom of the screen, 1 when
  // it reaches the top. The crest leads, so it shows a little before 0.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start start"],
  });
  const d = useTransform(scrollYProgress, curvePath);
  const shade = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <motion.div
      ref={ref}
      className={`rise relative${pin ? " rise-pin" : ""}`}
      style={{ "--shade": shade } as unknown as MotionStyle}
    >
      <div aria-hidden="true" className="rise-shade" />
      <svg
        aria-hidden="true"
        focusable="false"
        className={`rise-curve rise-${ground}`}
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <motion.path d={d} />
      </svg>
      {children}
    </motion.div>
  );
}
