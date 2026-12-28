"use client";

import { motion } from "framer-motion";

type Service = {
  num: string;
  title: string;
  pitch: string;
  bullets: string[];
};

const SERVICES: Service[] = [
  {
    num: "S/01",
    title: "Design Systems",
    pitch:
      "Defined, documented, governed. The system that lets a team ship for years without losing the plot.",
    bullets: [
      "Color, type, space, and motion, defined and documented",
      "Component libraries built to be adopted",
      "Accessibility in the system, not added after",
    ],
  },
  {
    num: "S/02",
    title: "Brand Identity",
    pitch:
      "Strategy, mark, voice, application. The whole identity built to scale across product, marketing, and partnerships.",
    bullets: [
      "Strategy and positioning",
      "Marks, type, and color systems",
      "Voice, naming, and the launch toolkit",
    ],
  },
  {
    num: "S/03",
    title: "Creative Direction",
    pitch:
      "Setting the standard, keeping the work honest, and helping teams do their best work.",
    bullets: [
      "Campaign and launch direction",
      "Stakeholder translation",
      "Critique that makes teams better",
    ],
  },
  {
    num: "S/04",
    title: "AI-Enabled Workflow",
    pitch:
      "Modern tools, classical taste. AI for the repetitive work, human judgment for the part that decides whether it's any good.",
    bullets: [
      "Prompt systems and custom tools a team can share",
      "Review and governance that keep output on-system",
      "Workflow design, then enablement",
    ],
  },
];

export default function Services() {
  return (
    <section id="services" className="relative band container-x section-light">
      {/* Left-anchored like every section heading: the label sits above the
          heading, not in a column beside it. */}
      <header className="mb-12 md:mb-16">
        <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.22em] text-green">
          <span className="sec-num">{"// 03"}</span> – Practice
        </p>
        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="t-display-lg"
        >
          How I{" "}
          work.
        </motion.h2>
        <p className="mt-6 text-mute max-w-[54ch] leading-relaxed">
          Brand, digital, and creative-systems work, across four disciplines
          that usually overlap.
        </p>
      </header>

      {/* Four rows split by hairlines. These were a boxed 2x2 grid whose "+"
          suggested something opened, and the bullets only appeared on mouse
          hover, so keyboard and touch readers never saw them. Now every line
          is on the page and nothing pretends to be a control. */}
      <ol className="border-b border-line">
        {SERVICES.map((s, i) => (
          <ServiceRow key={s.num} service={s} index={i} />
        ))}
      </ol>
    </section>
  );
}

function ServiceRow({ service, index }: { service: Service; index: number }) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.7, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      className="grid grid-cols-12 gap-x-6 gap-y-3 border-t border-line py-8 md:py-10"
    >
      <span className="col-span-12 md:col-span-1 font-mono text-[11px] uppercase tracking-[0.22em] text-mute md:pt-3">
        {service.num}
      </span>
      <h3 className="col-span-12 md:col-span-4 t-display-md">{service.title}</h3>
      <p className="col-span-12 md:col-span-7 lg:col-span-4 text-bone/80 leading-relaxed md:pt-2">
        {service.pitch}
      </p>
      <ul className="col-span-12 md:col-span-7 md:col-start-6 lg:col-span-3 lg:col-start-auto space-y-1 text-sm text-mute leading-relaxed lg:pt-2.5">
        {service.bullets.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
    </motion.li>
  );
}
