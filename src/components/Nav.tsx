"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { usePathname } from "next/navigation";
import { ArrowDownToLine } from "lucide-react";
import CCMark from "./CCMark";
import CCWordmark from "./CCWordmark";

const links = [
  { href: "/#work", label: "Work", num: "01" },
  { href: "/leadership", label: "Leadership", num: "02" },
  { href: "/#about", label: "About", num: "03" },
  { href: "/#contact", label: "Contact", num: "04" },
];

export default function Nav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [overLight, setOverLight] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      // Is a light band sitting under the nav's top band? If so the nav flips
      // to dark text on a cream scrim so it reads seamlessly over the band
      // instead of dropping a dark bar across it.
      let light = false;
      document.querySelectorAll(".section-light").forEach((s) => {
        const r = (s as HTMLElement).getBoundingClientRect();
        if (r.top <= 72 && r.bottom >= 0) light = true;
      });
      setOverLight(light);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <header
      // `no-print` rather than relying on a bare `header` rule in the print
      // stylesheet: /resume uses a semantic <header> for the résumé's own
      // masthead, and a blanket rule was hiding the name and contact block
      // from every printed copy.
      className={`no-print fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled ? "py-3" : "py-5"
      }`}
    >
      <div
        className={`mx-auto flex items-center justify-between container-x transition-all duration-500 ${
          scrolled
            ? overLight
              ? "bg-[#f1ede4]/85 backdrop-blur-md border-b border-[#e2dccf]"
              : "bg-ink/70 backdrop-blur-md border-b border-line"
            : "bg-transparent"
        }`}
      >
        {/* On the home page this is an in-page jump (smooth via Lenis); on
            every other route it is a real navigation home. `#top` alone only
            exists on the home page, so elsewhere it scrolled the current page
            to its top and went nowhere. */}
        <a
          href={pathname === "/" ? "#top" : "/"}
          className="flex items-center gap-3 group py-3"
          data-cursor="home"
          aria-label="Carman Creative, home"
        >
          <motion.span
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="block h-8 w-8 md:hidden"
          >
            <CCMark className="h-full w-full" />
          </motion.span>
          <motion.span
            initial={{ y: 8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className={`hidden md:block transition-colors duration-500 ${
              overLight ? "text-ink" : "text-bone"
            }`}
          >
            <CCWordmark
              variant="horiz"
              className="h-5 w-auto"
            />
          </motion.span>
        </a>

        <nav className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <MagneticNavLink key={l.href} {...l} overLight={overLight} />
          ))}
          <a
            href="/resume"
            data-cursor="resume"
            className={`ml-3 inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors ${
              overLight
                ? "border-[#276b56]/50 bg-[#276b56]/10 text-[#276b56] hover:bg-[#276b56] hover:text-[#f1ede4]"
                : "border-green/60 bg-green/10 text-green hover:bg-green hover:text-ink"
            }`}
          >
            Résumé
            <ArrowDownToLine className="h-3.5 w-3.5" />
          </a>
        </nav>

        <button
          aria-label="Toggle menu"
          onClick={() => setOpen((v) => !v)}
          className="md:hidden p-3 -mr-3"
          data-cursor="menu"
        >
          <span className={`block h-px w-6 mb-1.5 ${overLight ? "bg-ink" : "bg-bone"}`} />
          <span className={`block h-px w-6 ${overLight ? "bg-ink" : "bg-bone"}`} />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="md:hidden container-x"
          >
            <div className="mt-2 rounded-xl border border-line bg-ink-2 p-3">
              {links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between px-3 py-3 font-mono text-xs uppercase tracking-[0.18em] text-bone/80 hover:text-green"
                >
                  <span>
                    <span className="text-mute mr-3">{l.num}</span>
                    {l.label}
                  </span>
                  <span className="text-mute">↗</span>
                </a>
              ))}
              <a
                href="/resume"
                onClick={() => setOpen(false)}
                className="mt-2 flex items-center justify-between rounded-lg border border-green/50 bg-green/10 px-3 py-3 font-mono text-xs uppercase tracking-[0.18em] text-green"
              >
                <span>
                  <span className="text-green/60 mr-3">06</span>
                  Résumé
                </span>
                <ArrowDownToLine className="h-3.5 w-3.5" />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ────────────────────────────────────────────────────────────────────── */
/* Magnetic nav link — slight cursor-follow for tactility                 */
/* ────────────────────────────────────────────────────────────────────── */

function MagneticNavLink({
  href,
  label,
  num,
  overLight,
}: {
  href: string;
  label: string;
  num: string;
  overLight: boolean;
}) {
  const pathname = usePathname();
  const ref = useRef<HTMLAnchorElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 22, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 260, damping: 22, mass: 0.5 });

  // A route-link (e.g. /leadership, /lab) is "current" when its path matches.
  // Anchor links (/#…) belong to the home page.
  const isRoute = href.startsWith("/") && !href.startsWith("/#");
  const isActive = isRoute
    ? pathname === href
    : pathname === "/";

  const handleMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    x.set(dx * 0.25);
    y.set(dy * 0.25);
  };
  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.a
      ref={ref}
      href={href}
      data-cursor={label.toLowerCase()}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x: sx, y: sy }}
      className={`group relative px-4 py-3 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors ${
        overLight ? "text-ink/70 hover:text-ink" : "text-bone/70 hover:text-bone"
      }`}
    >
      <span className={`mr-2 ${overLight ? "text-[#6f685d]" : "text-mute"}`}>{num}</span>
      {label}
      <span
        className={`pointer-events-none absolute left-4 right-4 bottom-2 h-px origin-left ${
          overLight ? "bg-[#276b56]" : "bg-green"
        } transition-transform duration-500 ${
          isActive && isRoute
            ? "scale-x-100"
            : "scale-x-0 group-hover:scale-x-100"
        }`}
      />
    </motion.a>
  );
}
