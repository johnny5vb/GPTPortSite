# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People evaluating John Carman's work: prospective clients, collaborators and peers, and anyone reading the site alongside his résumé and LinkedIn profile to check that the three agree. They arrive from a shared link or a search, often on a phone, and decide within a scroll or two whether the work is senior and real. Some go deep into a single case study; most skim the Work section and the About band.

## Product Purpose

The personal portfolio of John Carman and the practice he runs, Carman Creative (brand, creative direction and design systems), live at carmancreative.com. It presents the work and lets the work carry the argument. Success is a reader who leaves knowing the level he works at, what he has led and built, and how to reach him, without the site ever having asked them for anything.

## Positioning

Creative direction, and the systems that make it repeatable. The site pairs enterprise programs (a rebrand carried through an acquisition, a self-serve marketing platform, a Times Square campaign) with tools and films he built himself (CQAP, Pathway, Carman OS, Mara, A Visual History of Graphic Design, Field Day, The Pirate Coast). That pairing is the claim: taste plus the operational systems behind it. AI is a supporting advantage, the third descriptor, and never the headline.

## Operating Context

The site is read cold, from a link, and checked against the résumé (`/resume`, print-friendly) and LinkedIn. `/leadership` carries career context for anyone who goes looking. `/capabilities` (a six-slide deck) and `/lab` (demos on fictional brands) are unlinked and shared by URL only. Every push to `main` deploys to Netlify, so the repository is the live site.

## Capabilities and Constraints

Next.js 16 App Router (with breaking changes from earlier versions; read `node_modules/next/dist/docs/` before new patterns), Tailwind v4 CSS-first tokens in `src/app/globals.css`, framer-motion, Lenis, browser View Transitions. Identity and contact come only from `src/lib/profile.ts`; employment history and every career figure come only from `src/lib/career.ts` (`SCALE`); projects come from `src/lib/projects.ts`, where `tier` (leadership, independent, systems) sets the shelf and `draft: true` unpublishes a project completely. No surface types a career number or contact detail by hand. The title wording, where "Creative Director" may and may not appear, is governed by the rules in `PROJECT.md`; follow those rather than restating them. The repository is public, so nothing about John's employment situation is recorded in it.

## Brand Commitments

Name: Carman Creative, with the CC mark and wordmark in `public/brand/`. Voice: quiet authority, confident, senior, direct, never hustle or swagger. The site describes the work and does not solicit: no availability, no "open to," no hire-me language, and contact is one plain `mailto:` with no pre-filled subject. Visible copy uses US spelling, `/` as the separator (never `·` or `•`), en dashes for date ranges, and no em dashes. Visual commitments live in `DESIGN.md`.

## Evidence on Hand

Case studies with real assets in `public/work/<slug>/`: four leadership flagships (Beacon to Carelon, Marketing Bench, Stamp Out Stigma, CQAP), three independent client projects (Friends Rehab, Colony Coffee, Special Forces Trust) and seven self-initiated systems and films (Pathway, Premier Friends Club, Carman OS, Mara, A Visual History of Graphic Design, Field Day, The Pirate Coast). Four more case studies are written and held back with `draft: true`. Two verified testimonials, stored verbatim in `src/lib/testimonials.ts`; entries marked `verified: false` never render. Career figures in `SCALE`, each published with its label. A résumé PDF at `public/john-carman-resume.pdf`, printed from `/resume` so the two match. Absent, and not to be fabricated: any metric John has not confirmed (these sit behind visible `TODO: Confirm` placeholders), any testimonial or quote not supplied by the person quoted, and the `john@carmancreative.com` mailbox, which must not be published until it exists.

## Product Principles

1. The work carries the argument. Show the artifact; don't assert what a case study can prove.
2. Describe, never solicit. The site is a record of the work, not a pitch for more of it.
3. Nothing unverified ships as fact. A number without confirmation stays a visible TODO.
4. One source of truth per fact, so the site, the résumé and LinkedIn can never disagree.
5. Judge every image by what is legible in it: real work, real events, nothing confidential, nothing generated standing in for something that happened.

## Accessibility & Inclusion

WCAG 2.1 AA as the floor, last audited at zero axe violations on `/` and `/leadership`. Every motion has a reduced-motion end state, contrast is measured on the composited page where text sits over the hero canvas, each page's `<main>` is `#main-content` behind a skip link, and decorative type inside mockups uses `<p role="presentation">`, never `h4` or `h5`. The accessibility section of `PROJECT.md` records the decisions behind these.
