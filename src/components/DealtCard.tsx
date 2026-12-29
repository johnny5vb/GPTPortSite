"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { motion, useScroll, useTransform, type MotionStyle } from "framer-motion";

/**
 * Dealt-card section transitions (DESIGN.md, Motion).
 *
 * At a chapter break where the ground changes, the outgoing section holds
 * still once its bottom reaches the bottom of the screen (`Pin`), and the
 * incoming section slides over it as a card (`DealtCard`): rounded top
 * corners, a soft shadow, the section underneath dimming a little, and from
 * 768px a small tilt that settles flat as the card arrives. It carries the
 * hero's idea, a portrait card with the work dealt onto it, down the page.
 *
 * All of the look lives in globals.css under prefers-reduced-motion:
 * no-preference, so with reduced motion these wrappers are plain divs and
 * the page reads exactly as it did before. The scroll-linked values are
 * handed to CSS as variables (--tilt in degrees, --shade from 0 to 1, --wc
 * for the GPU layer); the server renders their starting values, so
 * hydration matches whatever the visitor's motion setting is.
 *
 * Pins stick only inside their parent, so the page groups each pinned
 * section with the card that covers it; anything after a pin inside that
 * parent must have an opaque ground.
 */

/**
 * Where an element sits in the page, ignoring pins and tilts. A pinned
 * section reports where it is held, and a tilted card reports its raised
 * corner, so anchor jumps measure with both switched off (`.dealt-measure`
 * in globals.css). The class goes on and off within one task, so no frame is
 * ever painted without them.
 */
export function flowTop(el: Element): number {
  const root = document.documentElement;
  root.classList.add("dealt-measure");
  const y = el.getBoundingClientRect().top + window.scrollY;
  root.classList.remove("dealt-measure");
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
    <div ref={ref} className="dealt-pin relative">
      {children}
    </div>
  );
}

/**
 * Slides its section in over the one above as a card. `pin` also holds it
 * still afterwards, for a card that is itself covered by the next one.
 */
export function DealtCard({
  children,
  pin = false,
}: {
  children: ReactNode;
  pin?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  usePinHeight(ref);
  // 0 when the card's top edge enters at the bottom of the screen, 1 when it
  // reaches the top. The tilt is gone by three quarters of the way.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start start"],
  });
  const tilt = useTransform(scrollYProgress, [0, 0.75], [-2.5, 0]);
  const shade = useTransform(scrollYProgress, [0, 1], [0, 1]);
  // Hold a GPU layer only while the card is turning.
  const wc = useTransform(tilt, (t) => (t < 0 ? "rotate" : "auto"));

  return (
    <motion.div
      ref={ref}
      className={`dealt-card relative${pin ? " dealt-pin" : ""}`}
      style={
        { "--tilt": tilt, "--shade": shade, "--wc": wc } as unknown as MotionStyle
      }
    >
      <div aria-hidden="true" className="dealt-shade" />
      <div className="dealt-face">{children}</div>
    </motion.div>
  );
}
