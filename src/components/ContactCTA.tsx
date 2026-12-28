"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import VelocityHeading from "./VelocityHeading";
import { PROFILE } from "@/lib/profile";

/**
 * One way in, not two. This used to split into a hiring path and a project
 * path; the neutral repositioning replaces both with a single open invitation
 * and a plain mailto — no pre-filled intake, because pre-filling the fields
 * implies a transaction is being solicited.
 * TODO: If a real form is wanted, wire Netlify Forms (the site is on Netlify)
 * and swap this mailto for a posted form.
 */

const MAILTO = `mailto:${PROFILE.contact.email}`;

export default function ContactCTA() {
  return (
    <section
      id="contact"
      className="relative band container-x overflow-hidden section-dark"
    >
      {/* Practice strip. This was an availability strip ("open to senior
          creative leadership roles / remote / select hybrid"); it now names
          the disciplines instead of a posture. */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.6 }}
        className="flex flex-wrap items-center gap-x-6 gap-y-2 mb-16 md:mb-24 font-mono text-[10px] uppercase tracking-[0.22em]"
      >
        <span className="text-bone/80">Carman Creative</span>
        <span className="text-mute-2">/</span>
        <span className="text-bone/80">Brand</span>
        <span className="text-mute-2">/</span>
        <span className="text-bone/80">Creative direction</span>
        <span className="text-mute-2">/</span>
        <span className="text-bone/80">Design systems</span>
      </motion.div>

      <div className="relative">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="font-mono text-[11px] uppercase tracking-[0.22em] text-green mb-8"
        >
          <span className="sec-num">{"// 04"}</span>{" "}– Let&apos;s talk
        </motion.p>

        <VelocityHeading className="origin-left" maxSkew={1}>
          <motion.h2
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="t-display-lg"
          >
            <span className="hl-lead">Let&apos;s make the work,</span>
            <br />
            and the team, better<span className="text-vermilion">.</span>
          </motion.h2>
        </VelocityHeading>

        {/* One invitation */}
        <div className="mt-10 max-w-[54ch]">
          <p className="t-lede text-bone/85">
            Brand, creative direction, design systems, or just to say hello, my
            inbox is open.
          </p>
          <div className="mt-8">
            <a
              href={MAILTO}
              data-cursor="email"
              className="group inline-flex items-center gap-3 rounded-full btn-brand px-6 py-4 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors"
            >
              Email me
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
        </div>

        {/* Contact meta */}
        <dl className="mt-14 grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-5 border-t border-line pt-6">
          <ContactBlock label="Based in" value={PROFILE.location.base} />
          <ContactBlock label="Email" value={PROFILE.contact.email} href={MAILTO} />
          <ContactBlock
            label="LinkedIn"
            value="linkedin.com/in/johncarman"
            href={PROFILE.contact.linkedin}
          />
        </dl>
      </div>
    </section>
  );
}

function ContactBlock({
  label,
  value,
  href,
}: {
  label: string;
  value: string;
  href?: string;
}) {
  // No box: label over value, on one hairline shared by the row. Values break
  // only at word boundaries (the email used to split mid-word on phones).
  const external = href?.startsWith("http");
  return (
    <div className="min-w-0">
      <dt className="font-mono text-[9.5px] uppercase tracking-[0.22em] text-mute mb-2">
        {label}
      </dt>
      <dd className="break-words text-sm leading-snug text-bone">
        {href ? (
          <a
            href={href}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="underline decoration-line-2 underline-offset-4 transition-colors hover:text-green hover:decoration-green"
          >
            {value}
          </a>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}
