# Carman Creative — Project Context

Single source of truth for the carmancreative.com portfolio. Read this first
when picking up the project in a new session. Update it as the site changes.

---

## What this is

The personal portfolio + career site for **John Carman**, a **Creative
Director and Brand & Creative Operations Leader** based in Virginia Beach.
Site lives at **https://www.carmancreative.com**.

**Primary purpose (neutral, as of the copy-deck pass):** present John as a
working creative director and the practice he runs — **brand, creative
direction, and design systems** — and let the work carry the argument. The
site **does not solicit**: no availability posture, no "open to roles," no
"hire the practice." An earlier pass had positioned it employment-first
(Director-level in-house, with consulting secondary); that framing was
replaced. `/leadership` and `/resume` remain, linked and neutral in tone, as
career context for anyone who goes looking. The positioning hierarchy is
still: (1) Creative Director, (2) Brand & Creative Operations Leader,
(3) AI-Enabled Creative Strategist — AI is a supporting advantage, never the
lead.

**The "Creative Director" rule (#81), settled — do not re-litigate.** The
term states the *level* John works at, and it is anchored to a current,
verifiable role: he is **Founder & Creative Director of Carman Creative**
(2006 — Present), where he directs the creative on every engagement. So:
**title form ("Creative Director") wherever it labels John** — the hero
kicker, the résumé header and summary, the About opening, `/leadership`,
the capabilities credits, the OG image, `PROFILE.titleShort` / `titleLine`,
and the Person JSON-LD `jobTitle`. **Discipline form ("creative direction")
only inside a list of practice areas** — the hero chip, the footer line and
the "// what I do" strip, which the owner specifically worded that way.
The employment history is untouched and exact: **Elevance is Design
Manager**, Beacon is Creative Director (2018 — 2023). Nothing on the site
contradicts the LinkedIn record, because the title points at his own
practice rather than at an employer.

The product is a single-page narrative on `/` plus deeper subpages: a
**Leadership** page (`/leadership`), a print-friendly **Résumé** (`/resume`),
an AI & Systems lab (`/lab`), a capabilities deck (`/capabilities`), and case
studies at `/work/[slug]` (three **leadership** flagships + independent
client work + a **systems** shelf of self-initiated tools). The home page is a long-scroll story with a sticky
section rail and framer-motion choreography.

Voice and tone target: **quiet authority** — confident, senior, direct. Not
"swagger," not hustle. Modern tools, classical taste. Specific things to
avoid: any solicitation or availability language at all (the neutral pass
removed the last of it — see the sweep list in the change log); the old
`carman • creative`
dot treatment (dots are out, slashes are in); leading with "AI Strategist";
fabricated metrics (see the TODO discipline below).

**Single source of truth for identity/contact:** `src/lib/profile.ts`
(`PROFILE`) — name, title stack, email, socials, location, practice line,
résumé href. Import from it; don't hard-code contact/positioning again. There
is deliberately **no availability field**; don't add one back.

**Honesty / TODO discipline:** never publish unverified metrics as facts.
Numbers awaiting confirmation (e.g. ~1,500+ assets, ~70,000+ employees,
~75+ projects/month, ~60% faster, ~30% engagement) live as visible
`TODO: Confirm …` placeholders that render in a muted italic style — never as
claims. The flagship leadership case studies are scaffolded this way.

---

## Stack

| Layer | Choice |
| --- | --- |
| Framework | **Next.js 16** (App Router, Turbopack) — note: this version has breaking changes from anything in pretraining. Always check `node_modules/next/dist/docs/` before writing new patterns. |
| Language | TypeScript |
| Styling | Tailwind v4 (CSS-first, `@theme` block in `globals.css` — there is no `tailwind.config.js`) |
| Motion | framer-motion |
| Fonts | **Newsreader** for display *and* body (one family; its `opsz` axis does the work — 60 for display rungs, 14 for text), JetBrains Mono for labels — via `next/font/google`. Fraunces + Instrument Sans were retired in change #44; Instrument Sans briefly came back for the two home hero buttons and is retired again: the hero is Newsreader throughout. |
| Hosting | Netlify (`@netlify/plugin-nextjs`) |
| Registrar / DNS | WordPress.com (domain `carmancreative.com`) |

Brand mark + wordmark SVGs are in `/public/brand/`. The favicon, apple-touch
icon, and Open Graph image are all dynamically generated via Next.js App Router
file conventions: `src/app/icon.svg`, `apple-icon.tsx`, `opengraph-image.tsx`.

---

## Brand tokens

Defined in `src/app/globals.css` under `@theme {}`; DESIGN.md has the full
rules. Don't redefine these — use the existing custom properties / Tailwind
class names everywhere.

```
chalk          #f5f4ef   (page ground)
carbon         #202524   (primary text, dark bands)
seafoam        #3b9a7e   (brand green, owner-confirmed; never alter)
vermilion      #f46b43   (expressive accent: numbers, punctuation, hover, arrows)
oat            #e8dcc8   (secondary bands, supporting panels)
white          #ffffff   (raised cards on chalk)
seafoam-ink    #2f7b65   (AA text variant on chalk; exposed as `green`; #4fb593 on carbon)
vermilion-ink  #c8370c   (AA text variant on chalk; exposed as `accent`, `.sec-num`)
```

The older names (`ink`, `ink-2`, `surface`, `bone`, `mute`, `line`, `green`)
are now **contextual**: their values follow the ground. Light (Chalk) is the
default; `.section-dark` flips a subtree to Carbon, `.section-light` to Oat,
`.section-brand` to a Seafoam panel. So `text-bone` is Carbon on Chalk and
Chalk on Carbon, with no markup change. Semantic aliases for new work: `bg`,
`fg`, `brand`, `expressive`, `inverse`, `border`, `hover`, `focus` (and
`-2` / `-ink` / `-strong` variants). The primary button is `.btn-brand`.

History: the CC mark artwork uses `#1cb791`; it was muted to `#3b9a7e` in
change #47, and the owner confirmed `#3b9a7e` as the brand green (the artwork
value reads too bright). It is used everywhere: tokens, `CCMark`/`CCWordmark`
fills, `public/brand/*.svg`, favicon, apple icon, OG image. Fonts via CSS vars: `--font-display` and `--font-sans` both
point at `--font-newsreader`; `--font-mono` is JetBrains Mono. **Headlines
carry emphasis by tone, not hue (#93):** `.hl-lead` dims the setup clause
(bone at 58%, which clears 3:1 as large text on Chalk). Demo palettes and
`projects.ts` palettes are **data**, not chrome, and stay put.

---

## Site map

| Route | Component | Purpose |
| --- | --- | --- |
| `/` | `Hero, Intro, Manifesto, Work, Showpiece, AISystemsTeaser, About, ResumePreview, Services, ContactCTA, Footer` | The main narrative |
| `/leadership` | `LeadershipPage` | Career context: experience, what John can lead, flagship case studies, leadership proof, testimonials, philosophy, résumé/contact CTAs. Neutral in tone since the copy-deck pass — it's background, not a pitch |
| `/resume` | `ResumePage` | Print-friendly on-page résumé ("Print / Save as PDF"). No PDF committed yet — `PROFILE.resumePdf` is `null` with a TODO |
| `/lab` | `LabPage` (renders all 4 AI systems with sticky tab nav) | AI & Creative Systems — status-labeled demos on *fictional* brands. **Unlinked since #79**: off the nav, out of the sitemap, and no longer in the footer either. The route still serves for anyone sent the link. The real AI work is the Systems shelf in Work |
| `/work/[slug]` | `ProjectDetail` (branches: flagship leadership template vs. standard client layout) | Leadership flagships — `beacon-carelon-transformation` (L01), `creative-operations-marketing-bench` (L02), `stamp-out-stigma` (L03, display label `SOS`), **`cqap` (L04, promoted off the systems shelf in #79)**; `workfront-workflow-transformation` (L05) is drafted out. Independent 01–05 — `friends-rehab`, `colony-coffee`, `special-forces-trust`, `spikes-k9-fund`, `atromitos`; `evermark` is drafted out. **`important-colorado` was removed from the array outright** (not drafted), though its 33 files remain under `public/work/important-colorado/`. **Systems S01–S07** (self-initiated, own shelf) — `pathway-dental` (moved off the leadership shelf), `premier-friends-club`, `carman-os`, `mara` (added in #88), `visual-history` (added in #89), `field-day` (added in #93), `pirate-coast` (added in #57 of the later log). **No `secondary` project exists any more** — the tier and its helper stay in the code, but `harrison-bounds` and `beacon-van` are gone |
| `/capabilities` | `CapabilitiesDeck` | Snap-scrolling capabilities deck, **six slides since #83** (cover, hello, services, selected work, process, contact). Unlinked from the site since #79; share the URL directly |

Project data is sourced from `src/lib/projects.ts` (note: **`src/lib/`**, not
`src/data/`). Each project carries a `tier` (`leadership` / `independent` / `systems` /
`secondary`); flagships add `flagship: true` + a `caseStudy` object (overview,
challenge, mandate, context, role, team, decisions, outcomes, reflection). All
flagship carries a real `cover`; a flagship without one falls back to the
`display` wordmark. **Thumbnails fill their 4:3 plate edge to edge (`object-cover`) since
change #55** — the owner rejected letterbox bars; the case-study hero and the
frames inside "The work" still present the piece whole (`object-contain`),
so size those crops to the frame's aspect. Plates are neutral — never a colour
wash. A project may carry a `coverVideo` (muted loop in the hero) and a work
moment may be `kind: "video"` (full film with controls, `preload="none"`). A `draft: true` project is written but unpublished: filtered from every
listing, no route, unreachable via `getProject`, out of the sitemap. Helpers:
`PUBLISHED_PROJECTS`, `LEADERSHIP_PROJECTS`, `INDEPENDENT_PROJECTS`,
`SYSTEMS_PROJECTS`, `SECONDARY_PROJECTS`, `projectsByTier`, `tierOf`. `getAdjacentProjects` stays
within a tier.

Section numbers come from `SectionRail.tsx` and must stay in sync with the
eyebrow labels inside each section component.

### Home section numbering (eyebrows)
`ResumePreview` is an un-numbered band between About and Practice.
```
00  Intro     (Hero)
01  Work      (Work — Featured leadership work + Selected independent work + Systems)
02  About     (About)
03  Practice  (Services — the four disciplines, described not offered)
04  Contact   (ContactCTA — one invitation, one plain mailto)
```
Retired from the home page in #64 (files kept, unimported): `Intro.tsx`,
`Manifesto.tsx` (How I Lead — its four principles live on `/leadership` as
"Leadership Philosophy"), `Showpiece.tsx` (In Focus), `AISystemsTeaser.tsx`.

---

## Major components

- **`hero-objects/`** — Section 00, the live home hero (`HeroObjects` →
  `HeroObjectsClient.tsx` → `scene.js`). On Carbon: the headline "The idea,
  the design and the system behind it", one line about John, and two buttons
  (See the work / Download résumé) beside a stage where his portrait card
  (`card.js`) sits in a pile of 3D client pieces in fixed slots
  (`stage.mjs`), some tucked behind the card. First paint is the card
  alone (`/hero/poster-card-v1.webp`); the scene fades in over it and the
  pieces drop in from above the stage, bounce and settle. A still of the
  whole pile (`/hero/poster-v2.webp`) stands in, revealed top down, without WebGL,
  with Save-Data on, if WebGL is lost, or if the scene isn't ready in 4 s.
  Reduced motion: the pieces fade in, no movement. Both stills come from
  `scripts/hero-poster.cjs`; regenerate them after visual changes and bump
  the version. The pieces'
  outlines (`data-rects`) are written only under automation, for the
  checks. Checks: `npm run test:hero`
  (stage math) and `node tests/hero/hero.e2e.cjs` (browser, against
  `next start -p 3100`).
- **`Hero.tsx`** — On disk, unused since the 3D hero (#35). Two-column portrait hero: headline
  ("Creative direction, and the systems that *make it repeatable.*"), a
  proof row (20+ / 15+ / 5), work-first CTAs, and the engraved portrait
  (`/brand/portrait-hero-v3.jpg` — versioned, see #50) framed as a print, stretched to meet the
  headline cap and the CTA baseline. `HeroIsolines` (the live contour field)
  is the background. Neutral copy — no availability posture.
- **`HeroMonogram.tsx`** — On disk, unimported. Superseded twice: first by
  the contour field (change #39), then the portrait layout (change #44).
- **`Manifesto.tsx`** — On disk, unimported since #64. Compact interactive
  slider of four leadership principles; the same four are on `/leadership`.
- **`Work.tsx`** — Section 01. Three bands: Featured leadership work (cards,
  count-agnostic grid), Selected independent work (rows 01–06) and Systems &
  side projects (rows S01–S03), all linking to `/work/[slug]`. Thumbnails
  are `object-cover` on a 4:3 plate (#55).
- **`Showpiece.tsx`** — On disk, unimported since #64. The Colony editorial
  moment; Colony is row 01 in Work, so it appeared twice.
- **`StyleGuideTalksBack.tsx`** — `/lab` only now. Still accepts a `featured`
  boolean (the home-page mode with the `LabCTA` block) but nothing passes it
  since #64.
- **`Services.tsx`** — Section 03, "Practice". The four disciplines,
  described, not offered (#41); three plain bullets each since #64.
- **`About.tsx`** — Section 02. The studio scene (`/brand/studio.jpg` —
  generated, not photographic; the owner's call), animated stat counters via
  `CountUp.tsx`, current roles list, tools-in-rotation pills. It used to
  repeat the hero portrait; that duplicate is gone.
- **`ContactCTA.tsx`** — Section 04. One "Email me" button on a bare
  `mailto:` and three detail cards: Based in / Email / LinkedIn (#41).
- **`Footer.tsx`** — Functional footer row only (no closing wordmark moment
  — that was removed). CC mark, copyright, connect list (Email / LinkedIn /
  Instagram), and a `// practice` block naming the
  disciplines (this replaced a `// status` availability block).
- **`Nav.tsx`** — Top nav: Work / Leadership / About / Contact + Résumé
  chip. Uses `MagneticNavLink` for subtle spring-physics
  cursor follow. Underlines the current route.
- **`SectionRail.tsx`** — Sticky right-edge dot rail with 5 sections,
  animated active pill via `layoutId`. Each dot has an `aria-label` for the
  accessibility audit.
- **`CustomCursor.tsx`** + **`RouteChrome.tsx`** — Cursor + route-aware
  global chrome (Nav, SectionRail, scroll progress).
- **Route transitions** — Handled by the browser View Transitions API, not
  framer. Client navigations use `next-view-transitions` (`<ViewTransitions>`
  provider in `layout.tsx`, and its `Link` swapped in for `next/link` across
  Work, ProjectDetail, StyleGuideTalksBack, Showpiece, LabPage,
  CapabilitiesDeck). Full-page `<a>` navigations (top nav, footer) get a free
  cross-document crossfade from `@view-transition { navigation: auto }`. The
  Work thumbnail and the case-study cover share `view-transition-name:
  project-<slug>` so the thumbnail morphs into the cover. CSS for the root
  crossfade + reduced-motion lives at the bottom of `globals.css`.
  `src/app/template.tsx` is now a passthrough; the old framer `PageTransition`
  was removed (it double-animated against the view transition).
- **`SmoothScroll.tsx`** — Inertial smooth scrolling via Lenis, mounted once in
  `layout.tsx`. Drives the real window scroll (so framer `useScroll` /
  IntersectionObserver keep working) and routes in-page hash links through
  `lenis.scrollTo`. Skipped entirely under `prefers-reduced-motion`.
- **`DealtCard.tsx`** — `Pin` and `DealtCard`, the home page's dealt-card
  section transitions (see DESIGN.md). Also exports `flowTop()`, which
  measures a section's place in the page with pins and turns switched off;
  `SmoothScroll` uses it for every anchor jump.
- **`LabPage.tsx`** — `/lab` shell. Sticky tab navigator + IntersectionObserver
  for scroll-spy. Stacks `DesignSystemLab`, `StyleGuideTalksBack`,
  `CampaignFactory`, `Atelier`.

### Lab demos (all `/lab`-only)
- **`DesignSystemLab.tsx`** — Brand-in-a-Day OS
- **`CampaignFactory.tsx`** — Campaign Factory
- **`Atelier.tsx`** — Atelier
- (Style Guide That Talks Back is shared with home via `featured` prop)

---

## Content & data

### Projects
Single source of truth: `src/lib/projects.ts`. Each project has its own
image folder under `/public/work/<slug>/`, and **every replaced image gets a
new filename** (#50). `duration` is **optional** (#79) — Stamp Out Stigma
carries none, and the three surfaces that render it guard on it. Friends Rehab shows the **rebuilt** site (the v4 static
build at `~/frp-website-preview/v4`, in final client review — not the old
WordPress site). Screenshots of animated sites are captured under reduced
motion with every reveal, counter and lazy image settled first (#58).

### Contact info (now centralized in `src/lib/profile.ts` → `PROFILE`)
- Email: `johnbcarman@gmail.com` (kept live because it works). **TODO:**
  provision `john@carmancreative.com`, then set `PROFILE.contact.email` to it
  and demote the Gmail address. Do **not** ship the custom-domain address
  before the mailbox exists — a bouncing address is a credibility leak. The
  target is recorded as `PROFILE.contact.emailPreferredTodo`.
- LinkedIn: `https://www.linkedin.com/in/johncarman/`
- Instagram: `https://www.instagram.com/jbcarms` (display `@jbcarms`)
- Capabilities deck: `/capabilities` is **not linked from anywhere** (#79).
  Share the URL directly. Same for `/lab`.

### Positioning strips (no availability anywhere)
- Contact section strip: `Carman Creative / Brand / Creative direction /
  Design systems`.
- Footer `// practice`: `Carman Creative — brand, creative direction, and
  design systems.` (`PROFILE.practiceLine`).
- Hero meta strip: `Virginia Beach / Brand / Design Systems`.
- Contact has **one** path — a plain `mailto:` behind "Email me", with no
  pre-filled subject or body (pre-filling an intake form implies a
  transaction is being solicited). TODO: wire Netlify Forms if a real form is
  wanted.

### Stat rows — all three read from `SCALE` in `career.ts` (#77)
There are **three** places a career figure renders, and none of them types a
number any more:
- **Hero proof row** — `20` years in creative & brand / `10` designers
  co-managed on the studio team / `~1,500` brand assets migrated.
- **About** — `20` years / `15+` years in enterprise healthcare / `10`
  designers co-managed.
- **`/capabilities`** — four figures, all from `SCALE` since #83: years,
  enterprise years, studio team, and assets migrated. The old fourth fact
  counted the `/lab` demos and went with those slides.

**Every stat row shows `SCALE.studioTeam` (10), never `SCALE.team` (4)** —
see #78. The two numbers are different claims and each keeps its own label:
`studioTeamLabel` says **co-managed** and `teamLabel` says *led as a creative
lead*. The 4 is the Beacon team John ran solo (corrected from 5 in #84: the
team was five people *including him*, so four designers reported) and it
belongs in prose — the
About paragraph, the résumé preview's Team row and the Creative Director
stint — where the qualifier can sit beside it. **Never show either number
without its label**: an unqualified 10 claims sole management of a shared
team, and a bare 5 understates the current one.

`CountUp` renders the **final** value in server HTML (so screen readers,
crawlers, and no-JS visitors never see `0+`), and only counts up once the stat
scrolls into view. The enterprise figures carry a leading `~` and are published
as approximations, not gated behind TODOs — anything genuinely unconfirmed
belongs behind a visible `TODO: Confirm` instead. Never write `~1,500+`: a
tilde and a plus hedge the same number twice. The old vanity stat
`175+ projects shipped` was dropped.

### Employment history (About + Résumé) — corrected & non-defensive
Four employers in `career.ts`, enterprise first (see #67, #72, #73, #74):
- **Elevance Health — 2023 — Present.** **Design Manager** (renamed from
  Creative Manager in #79) on the **Studio
  Production team** — the in-house studio serving **all** Elevance Health
  lines of business, on point to produce a high volume of work accurately.
  **Co-manages ten designers** (not sole manager, and not five — five was
  Beacon). Owns the **WebbMason** external production and event-support
  relationship, a ten-year account that began in the Manager of Creative
  Services era and has run continuously since. Was **part of the team** that
  rebuilt Workfront — not its author.
- **Beacon Health Options — 2010 — 2023.** One company, three titles through
  one merger: Creative Director (2018 — 2023) · Manager of Creative Services
  (2016 — 2018) · Graphic Designer / ValueOptions → Beacon Health Options
  (2010 — 2016). Elevance did not employ John from 2010 — it acquired the
  company that did; the dates butt up, so the run from 2010 is unbroken.
  The function was named **Creative Services**, which is why the 2016 title
  is Manager of Creative Services and not "Manager of Design."
  **Two outside partners** sit on these stints: **Sway**, the external design
  agency, from the Manager years through the Creative Director years, ending
  at the 2023 Carelon rebrand; and **WebbMason**, production and event
  support, which began here and continues today. Sway therefore belongs on
  the Beacon stints only — never on the current role.
- Carman Creative — Founder — 2006 — Present (was 2020; corrected in #79
  to match the `EST. 2006` hero strip and `SCALE.years`)
- ASAP Printing & Graphics — Graphic Designer — 2009 — 2010 (deliberately
  lean: it closes the record, nothing more).
- **Education:** Virginia Commonwealth University, BFA Graphic Design,
  cum laude, 2008 (`EDUCATION` in `career.ts`).

The About copy explains the Beacon → Carelon transition once, plainly, without
sounding bitter — and says John **led** the creative transition, which is the
claim the flagship case study supports. Do not weaken it back to "was a
creative lead through" or "participated in."

Jumping Fish was removed from the employment history (see #66). It is still
named inside the Important! Colorado case study as the agency of hire, which
is a project credit rather than an employment claim.

Do not hide the current Manager title; do not erase the prior Creative
Director title; keep the transition explanation sparse and forward-looking.

### Tools in rotation (About)
`Adobe Creative Cloud · Framer · Claude · GPT-5 · Midjourney · VS Code · Next.js`

### Locations
"Based in Virginia Beach." — and nothing about availability (the earlier
"Available for remote and select hybrid opportunities" line went with the
neutral pass, #41). The three-city (Virginia Beach / Philadelphia / Brooklyn)
"studio" framing was removed as a proof point — it read as a freelance-agency
flex. The hero meta strip is `Virginia Beach / Brand / Design Systems`.
**Never** Newport Beach (early LLM hallucination). Separators are `/`, not
`·` or `•`.

---

## Accessibility status

Audited via accessibilitychecker.org + axe-core directly. Started at 65%
(11 issues across contrast / heading order / discernible link text). Now
clean: **0 violations, 0 incomplete, 40-42 passes** across `/` and `/lab`.

Key decisions worth preserving:
- `text-mute-2` is `#808080` (4.9:1 on ink). Don't push it darker.
- Decorative typography inside design-mockup cards (Style Guide, Campaign
  Factory, Atelier, BIAD OS) uses `<p role="presentation">`, **not** `<h4>`.
  Real document headings inside demos stay `<h3>`. Don't reintroduce h4/h5.
- All animated icon-only links need `aria-label` (SectionRail dots, etc.).
- `CountUp` spans use `role="img"` + `aria-label` (full value) + inner
  `aria-hidden="true"` wrapper for the animated digits.
- Grid-column `<aside>` wrappers in CampaignFactory / Atelier /
  DesignSystemLab are now `<div>` — they were being flagged as
  complementary landmarks nested inside `<main>`.
- Each page's `<main>` has `id="main-content"` and the skip link in
  `src/app/layout.tsx` targets `#main-content`.
- The Hero kicker line uses `initial={{ x: -16 }}` (no `opacity: 0`) so
  axe-core can read its contrast — opacity-0 reads as invisible to scanners.

---

## Deployment

- Netlify site: `carman-creative` (ID `789dda90-4c0c-472e-a183-1f1fc5a37c70`)
- Build command: `npm run build`. Publish dir: `.next`. Node 22.
- `netlify.toml` at root sets long-cache headers for `/_next/static/*`,
  `/brand/*`, `/work/*` plus basic security headers.
- Custom domain `carmancreative.com` (apex A → `75.2.60.5`, www CNAME →
  `carman-creative.netlify.app`). DNS is at WordPress.com.
- SSL via Let's Encrypt, auto-provisioned by Netlify.

### Deploy flow
```
git push origin main
```
That's it. Since change #53 the Netlify site is linked to
`github.com/johnny5vb/GPTPortSite` (branch `main`): every push builds on
Netlify (~40 s) and publishes itself. Nothing on the Mac deploys any more —
`npx netlify deploy --build --prod` still works for a one-off, but it isn't
the flow and it isn't needed. Pull requests get deploy previews automatically.
Git pushes as `johnny5vb` via `gh auth login` + `gh auth setup-git` (keyring);
the repo is public, so fetches never needed auth — only pushes did.

The old `min-h-[&!]` CSS warning is **fixed**. Root cause: Tailwind v4
auto-scans content including Markdown, and this very file documented the token
in prose — so Tailwind generated a broken utility from it (a warning under
`next build`, a hard parse error under the Turbopack dev server). Fix:
`@source not "../../**/*.md"` in `globals.css` tells Tailwind not to scan docs
for class names. (This sentence is now safe because md is excluded.)

Don't run `netlify deploy` and a foreground build at the same time — start
fresh.

### Hand-off and auto-deploy (standing authorization, set with the owner)

The owner wants to hand over a project and have it go live with no extra
clicks. So, **when he hands you work for the site, wire it in, run
`npx tsc --noEmit` and `npm run build`, and if both pass, `git push origin
main` (which deploys) without stopping to ask.** This is durable
authorization, not a per-push go-ahead.

Guardrails that still hold:
- **Build gate.** Never push a red build. If `tsc` or `build` fails, stop,
  say what broke, and fix it before pushing — "frictionless" never means
  "ship broken."
- **Always report what went live** (commit + what changed), and verify the
  Netlify deploy (`get-project` → `get-deploy-for-site`: `state: ready`,
  `commit_ref` matches, secret scan empty). The apex `carmancreative.com`
  is on the env allowlist for a live `curl` check.
- **Stop and ask only** when something is genuinely ambiguous (a real
  content/positioning judgment, a confidentiality call, a destructive or
  hard-to-reverse change) or a standing "do not" rule is in play. The copy
  and confidentiality rules in this file are not waived by this authorization.
- **Merge, don't clobber.** If a push is rejected because `main` moved,
  follow the fetch + `git merge --no-edit origin/main` protocol, rebuild,
  push again, and say so.

Routine commands (git add/commit/push/fetch/merge/checkout, `npm run build`,
`npx tsc`, `npm run lint`, fetching `carmancreative.com`) are pre-approved in
`.claude/settings.json` so they don't re-prompt each session. A brand-new
external host (e.g. a client site to screenshot) still needs a one-time
network-allowlist approval — that one can't be pre-authorized.

---

## Critical "do not" list

- **Do not** reintroduce availability or solicitation language. No "open
  to", "available for", "seeking", "for hiring teams", "hire me". The site
  describes the work; it does not ask for any. (This reverses the earlier
  employment-first rule — see change #41.)
- **Do not** lead with "AI Strategist." AI is the third descriptor, a
  supporting advantage — never the headline.
- **Do not** attach "Creative Director" to **Elevance**, and do not strip it
  from the site either (#81). It is anchored to Carman Creative, where it is
  current and true. See the rule above the stack for which form goes where.
- **Do not** publish unverified metrics as facts. Gate them behind visible
  `TODO: Confirm` placeholders (muted italic) until John confirms them.
- **Do not** ship `john@carmancreative.com` until the mailbox is provisioned —
  keep the working Gmail live; a bouncing address is a credibility leak.
- **Do not** invent testimonials/quotes. `TODO` placeholders only, never
  fake quotes on the live site.
- **Do not** sound desperate or hustle-y. Tone is confident understatement.
- **Do not** use `·` or `•` as separators. Use `/`.
- **Do not** set a headline word in italic *and* a different colour (the old
  `font-display-wonk text-green` accent, #93). That treatment reads as an
  AI-generated site. Headlines carry emphasis by tone (`hl-lead` on the setup
  clause); the green accent lives in the mono eyebrows, links and UI only.
- **Do not** reintroduce h4/h5 inside decorative mockup cards.
- **Do not** put `aria-label` on a bare `<span>` without a role.
- **Do not** start motion elements at `opacity: 0` without considering
  static accessibility scanners.
- **Do not** invent contact info — current canonical email/social are above.
- **Do not** ask for or accept user credentials in chat — security
  constraint established with the user.
- **Do not** delete `/capabilities` route content. It's intentionally
  unlinked from the main nav but kept reachable for sharing.
- **Do not** assume `/capabilities` was covered by a site-wide copy sweep.
  It imported nothing from `profile.ts` until #82 and so missed the #41
  neutral pass entirely, keeping "Open for / Retainer, Project, Fractional
  CD", "Remote / Select hybrid" and a pre-filled mailto for a year. It reads
  from `PROFILE` now; check it by name whenever positioning or contact
  changes.
- **Do not** write an em dash in visible copy (#79). Date ranges use an en
  dash with single spaces (`2023 – Present`); in sentences use a comma,
  period, colon or parentheses. Code comments are exempt. **There is no
  longer a testimonial exception** (#86): the owner asked for the one
  remaining em dash, in the Brenda W. quote, to become a comma, so the rule
  is now absolute. Any future change to a published quote is still his call
  to make and not one to make on his behalf.
- **Do not** use British spellings in visible copy. US spelling throughout
  (organization, color, catalog). Comments are exempt.
- **Do not** show real client work inside a CQAP screenshot (#79). The
  review screens must run on a fictional demo piece. Renaming the piece in
  the caption does nothing while the proof, the logo and the job identifiers
  are legible in the image.
- **Do not** record anything about John's employment situation in this
  repository — PROJECT.md, commit messages, branch names or code comments.
  The repo is public. This rule was set in #65 and a branch name and commit
  message breached it in #79; the history is published and was left alone.

---

## Security / credentials boundary

The user established firmly: **don't ever ask for or accept login
credentials**. When DNS / hosting changes are needed, walk the user through
doing them in their own tools rather than offering to log in for them.

---

## Recent change log (this session)

High-level arcs in chronological order. See task history in the session for
finer-grained detail.

1. Initial build: hero, work, design-systems showcase, about, contact, footer.
2. Voice refinement: dropped "swagger" tone in favor of quiet authority.
3. Real brand assets: installed actual CC logo + portrait, real projects.
4. Locations: VA Beach / Philadelphia / Brooklyn (not Newport Beach).
5. Experience: bumped to 20 years (not 16).
6. Built `/work/[slug]` subpages and `/capabilities` deck.
7. Built four AI Lab demos and reorganized them onto a separate `/lab` page
   with one (Style Guide That Talks Back) featured on the home page.
8. Replaced silhouettes everywhere with real Unsplash photography. Friends
   Rehab uses real website screenshots.
9. Netlify deploy + DNS cutover at WordPress.com. Cert provisioning.
10. Page transitions, MagneticNavLink, CountUp stats in About.
11. Branded favicon + Open Graph image (using stacked Carman Creative
    wordmark + Fraunces "Creative direction, accelerated by AI."). Fonts
    fetched from Google Fonts CDN, stored in `/public/fonts/`.
12. Accessibility audit pass: 65% → clean. See A11y section above.
13. Removed the giant closing "Carman Creative." wordmark moment from the
    Footer. Footer is now just the compact functional row.
14. Updated contact info across the site to the canonical address book.
15. Toned down availability strip; removed "Open for new work" and "24h
    reply"; bumped Q1 → Q2 2026.
16. Animated CC mark in the hero — went through several iterations (full
    orbital instrument with rings/ticks/dots/caption → simplified to just
    the mark → resized and repositioned to top-align with the headline
    letterforms while clearing the section rail).

### Later session — hero visual + smoothness pass

17. Replaced the hero CC mark (`HeroMark`) with `HeroContactSheet` — a drifting
    contact sheet of real project work (vertical 2-column panel on `lg+`,
    horizontal filmstrip on mobile/tablet). Verified composition at mobile /
    tablet / desktop; no headline overlap. `HeroMark.tsx` deleted.
18. Added Lenis inertial smooth scrolling (`SmoothScroll.tsx`), reduced-motion
    aware, with smooth in-page anchor jumps.
19. Replaced the framer page-fade with browser View Transitions:
    `next-view-transitions` for client navs + `@view-transition navigation:auto`
    for full-page links, and a shared-element morph from the Work thumbnail to
    the case-study cover (`view-transition-name: project-<slug>`). Removed
    `PageTransition.tsx`; `template.tsx` is now a passthrough.
20. Tightened the hero entrance (total ~1.2s vs ~2s) and consolidated pointer
    handling (one shared mousemove feeds both the headline tilt and the contact
    sheet parallax).
21. Fixed the long-standing `min-h-[&!]` CSS warning at the source — Tailwind v4
    was scanning PROJECT.md and generating a broken utility from the documented
    token. Added `@source not "../../**/*.md"`. Dev server (Turbopack) now runs
    clean; production build no longer warns.
22. Bumped availability strip Q2 → Q3 2026 (Footer + ContactCTA).
24. Migrated 3 more case studies from the legacy Framer site (content + images
    pulled from the .framer.app build): `stamp-out-stigma` (Times Square mental-
    health campaign), `spikes-k9-fund` (nonprofit web design), `beacon-van`
    (vehicle wrap). Work list is now 7. Harry J. Brown (`hjb`) was deliberately
    excluded per the owner. Images downloaded to `/public/work/<slug>/`.

23. Mobile responsiveness audit (every route/section screenshotted at 375px).
    Site was already responsive except two desktop-first lab mockups, now
    fixed: (a) `StyleGuideTalksBack` V01/V02/V03 output cards were a 3-col grid
    that clipped content on phones — now a horizontal snap-scroll below `sm`,
    reverting to the 3-up grid at `sm`+; (b) `CampaignFactory` spec labels were
    overlaid at `top-2` and collided with each composition's own labels — moved
    to a caption above each mock (cleaner on desktop too). No horizontal page
    scroll anywhere.

### Later session — leadership repositioning (employment-first)

25. Repositioned the whole site to present John primarily as a senior
    **Creative Director / Brand & Creative Operations Leader** available for
    Director-level in-house roles, with Carman Creative as the secondary
    consulting offer. No redesign — same visual identity, type, motion.
    - New `src/lib/profile.ts` (`PROFILE`) as the single source of truth for
      identity/contact/positioning/availability/résumé.
    - **Hero** rewritten leadership-first ("Creative leadership for complex
      brands, teams, and [organizations/operations/systems/campaigns]"), kicker
      "John Carman — Creative Director", CTAs: View Leadership Work + Download
      Résumé (primary), Discuss a project (secondary). Positioning hierarchy in
      the bottom strip. Monogram/rotator/tilt identity preserved.
    - **Nav/IA:** Work / Leadership / AI & Systems / About / Contact + a visible
      Résumé chip (desktop + mobile). Services → "Consulting". Active-route
      underline generalized.
    - **New pages:** `/leadership` (`LeadershipPage`) and `/resume`
      (`ResumePage`, print-friendly with a print stylesheet in `globals.css`).
    - **New home bands:** `AudienceSplit` (Hiring John / Work With Carman
      Creative), `AISystemsTeaser` (compact — the big featured StyleGuide demo
      was removed from home to reduce AI prominence; full demos still on /lab),
      `ResumePreview`. `Manifesto` repurposed into "How I Lead" (4 leadership
      principles). `Services` reframed as "Consulting."
    - **Work hierarchy:** Featured leadership work (3 flagship gradient cards)
      → Selected independent work → More work (secondary). `projects.ts` gained
      `tier`, `flagship`, `caseStudy`, tier helpers; `ProjectDetail` branches to
      an extended leadership case-study template (challenge/mandate/context/
      role/team/decisions/outcome/reflection) with muted TODO placeholders.
    - **Three flagship case studies** scaffolded (Beacon→Carelon, Marketing
      Bench, Workfront) — real qualitative narrative, all unverified metrics as
      visible `TODO: Confirm`.
    - **Employment history corrected** (Elevance/Carelon Creative Manager,
      formerly Creative Director at Beacon Health Options; transition explained
      non-defensively).
    - **Footer** rebuilt (professional positioning, "Open to the right
      leadership opportunity", consulting secondary line). **Contact** split
      into leadership vs. project mailto paths. "Always grinding" and the
      three-city framing removed.
    - **CountUp** fixed to render the real value in HTML (no more `0+`).
    - **SEO:** leadership-forward titles/descriptions per page, `sitemap.ts`,
      `robots.ts`, canonicals, Person JSON-LD in `layout.tsx` (rendered after
      children), OG image tagline updated.

    Known pre-existing issue (NOT introduced here, confirmed on a clean build
    of `main`): framer-motion's explicit `useReducedMotion()` components
    (`HeroMonogram`, `Showpiece`, `Reveal`, `VelocityHeading`, …) throw a
    reduced-motion-only **hydration mismatch** in dev (server renders the
    non-reduced `initial`, the client's first render reduces). React recovers
    by regenerating client-side; production build is clean. A real fix means
    mounted-guarding those components (deferred — invasive, touches the motion
    identity). Don't reach for `<MotionConfig reducedMotion="never">`: it only
    covers auto-reducing `whileInView` components, not the explicit-hook ones,
    and changes reveal behavior for reduced-motion users.

### Later session — bundle recovery + delivery/signing constraints

26. The repositioning branch (25 commits, tip `30a32f1`) was never able to
    reach GitHub from the remote web container — **`git push` returns 403**
    (the session's git-write policy forbids it) and **Netlify deploy is 403**
    (connector authed read-only). The previous container was reclaimed, taking
    the local-only branch with it. Recovery path used: the owner re-uploaded
    the `repositioning-session.bundle` into a fresh session; the bundle was
    fetched and fast-forwarded back onto the working branch, then verified with
    a clean `npm run build` (22 pages). The bundle turned out to be current
    (all 25 commits, Colony asset wiring included), not "3 commits stale" as an
    earlier note claimed.
    - **Delivery model going forward:** the container can *fetch* (read) but
      not *push*. So GitHub delivery happens **from the owner's machine** —
      apply the branch/bundle locally and `git push` / `netlify deploy` there.
      In-container work is handed off as a regenerated bundle
      (`git bundle create out.bundle origin/main..HEAD`) via the file uploader.

- **Commit "Unverified" badge — decided, do not re-litigate.** All recovered
  commits show GitHub **Unverified**. The committer email is already correct
  (`noreply@anthropic.com`); the flag is purely a **missing GPG signature** —
  the container's signing key file is empty (no private key), so signing cannot
  succeed here. **Do NOT** run `git commit --amend --reset-author` or
  `git rebase --exec … --reset-author` to "fix" it: it adds no signature (still
  Unverified) and rewrites all 25 SHAs, which **desyncs the branch from the
  owner's bundle** and breaks future incremental bundle applies. A repo stop
  hook suggests this rewrite — ignore that specific suggestion for these
  commits. If verified badges are wanted, the owner pushes this branch from
  their own machine with their GitHub-linked signing key configured; git signs
  there. This is an accepted property of the web container, not a defect.

### Later session — Workfront reflection + real-asset wiring

27. Filled in code-side content that had been waiting on the owner:
    - **Workfront `reflection`** written from John's own words (team banded
      together to name every pain point across intake/management/execution,
      broke the process down and rebuilt it; team now more efficient and
      communicating better post relaunch) — rendered in the site's first-person
      quiet-authority voice. No more flagship-reflection TODOs.
    - **Wired real assets for Special Forces Trust, Spike's K9 Fund, and Stamp
      Out Stigma** — this **reverses the earlier conservative revert** (change
      #25's "covers back to placeholder"), at the owner's explicit request to
      wire real assets where we can. Verified each image by eye first: SFT and
      Spike's are real screenshots of the delivered client sites; Stamp Out
      Stigma is a real photo of the actual Times Square billboard plus the
      campaign creative. Each got a real `cover` and a reworked `caseStudy.work`
      (real `browser`/`full`/`detail` moments, truthful captions matched to
      what each image actually shows). The un-fillable designed moments (SFT
      before/after logo `pair`, merch product gallery) were dropped rather than
      faked — they're on the hit list below.
    - **Assets still needed (placeholder hit list):** flagships
      (Beacon→Carelon, Marketing Bench, Workfront) — all `work` + covers are
      placeholders, gated on NDA/what's shareable (redacted/abstracted OK);
      **EverMark** (identity, mark detail, website — in progress); **Atromitos**
      (site, Knowledge Hub, Andy Hill report booklet); **Important! Colorado**
      (the IMPORTANT! wordmark + print/digital/mailer tactics). Optional
      enrichment for the now-wired three: SFT logo before/after + merch product
      shots; Spike's brand/collateral one-sheets.

### Later session — design skills committed into the repo

28. Committed the owner's design skills into the repo so they load in every web
    session (the remote container has no local `~/.claude/skills`):
    - `.gitignore` now keeps ignoring all of `.claude/` **except**
      `.claude/skills/` (pattern: `.claude/*` + `!.claude/skills/`). Only the
      skills are tracked; session state stays ignored.
    - **`frontend-design`** — Anthropic's distinctive-visual-design skill,
      self-contained SKILL.md. Committed as-is.
    - **`impeccable`** — vendored the full tree from `github.com/pbakaus/impeccable`
      (`.claude/skills/impeccable/`: SKILL.md + 35 `reference/*.md` + `scripts/*.mjs`
      + LICENSE). Apache-2.0; LICENSE kept alongside. ~3 MB. Vendored (not
      installed as a plugin) specifically so it loads in web sessions without a
      marketplace step. Its scripts register hooks only if wired into
      settings.json — vendoring the files alone does not activate anything.
    - **`ui-ux-pro-max`** — started as SKILL.md-only; **now complete.** The
      engine (`scripts/` — search.py/core.py/design_system.py/validate_data.py +
      tests, `data/` — 35 CSVs incl. ui-reasoning + 22 per-stack files,
      `references/` — quick-reference + pro-rules) was vendored from
      `github.com/nextlevelbuilder/ui-ux-pro-max-skill` (MIT, LICENSE kept). The
      upstream SKILL.md was byte-identical to the owner's upload (same version:
      84 styles / 192 palettes / 74 fonts / 22 stacks), so no reconciliation
      needed. Verified in-container: `validate_data.py` OK, 16/16 unit tests
      pass, `search.py --design-system` and `--domain` return real data.
      Requires Python 3 (3.11 present here), no external deps.
    - **`taste`** — added from `github.com/Leonxlnx/taste-skill` (MIT), a
      13-skill collection. Owner chose a **curated subset**, not the whole
      plugin: vendored `design-taste-frontend` (the namesake taste skill),
      `redesign-existing-projects` (audit-first upgrade), `high-end-visual-design`
      (soft — "make it feel expensive"), and `brandkit` (brand-board imagegen).
      Skipped the niche/overlapping ones (v1, brutalist, minimalist, stitch,
      imagegen web/mobile, image-to-code, gpt-taste, output-enforcement). Each
      vendored dir carries the MIT LICENSE. All are self-contained single
      SKILL.md files (no scripts/DB), so unlike ui-ux-pro-max they're complete.

### Later session — two flagships wired with real enterprise assets

29. The owner supplied source files (PDF/PPTX) for the two NDA-gated flagships;
    assets were rendered to web images with PyMuPDF and wired truthfully.
    - **Beacon → Carelon.** Cover is the **name-change poster** ("Our name has
      changed. Our commitment has not.") — the only piece that carries the whole
      transition in one frame. `work` is now a real before/after: Beacon 2019
      brand guidelines ↔ Carelon logo architecture; the transition poster; Beacon
      Care Services member flyer ↔ Carelon sales sheet; then a production gallery
      (paragraph styles, crisis capability sheet, pocket folder). NOTE: the first
      upload was all Carelon (after); the true before/after only became possible
      when the **Beacon** brand guidelines + collateral were uploaded separately.
    - **Marketing Bench / Marketing Hub.** Source was a Beacon-era platform
      (2019–20, pre-Carelon rebrand; sometimes called "SalesHub") — captions say
      so rather than implying Carelon-era UI. The deck's raw platform screenshots
      were too low-res (481×331), so screens came from the **user guide PDF** at
      1700×2200. Cover/hero: the annotated "Build a Marketing Folder" homepage.
      The key moment: **"Client inventory and configurable templates"** — select a
      client and logo/program/phone/URL populate across templates, then View Proof
      → Create PDF (the literal proof of "designer out of the critical path").
      Plus a Resource Center ↔ Marketing Folder pair, real client-configured
      output (PG&E, United Rentals, J&J), and the field-governance rules.
    - **`ProjectDetail` change:** a flagship **with** a cleared `cover` now
      features it centered and uncropped (`object-contain`) on the brand
      gradient; without one it still falls back to the `display` wordmark. Before
      this, flagships always rendered the gradient and ignored `cover`.
    - Tooling note: PyMuPDF (`pip install pymupdf`) renders the PDFs; LibreOffice
      failed on the PPTX files, so embedded media was pulled straight out of the
      OOXML zip (`ppt/media/`).
    - **Workfront is now the only flagship still on placeholders.**

### Later session — every published project on real assets

30. Cleared the remaining placeholder work and made several system-wide calls.
    - **Atrómitos.** Rewritten honestly: the client arrived with their art
      direction settled and didn't want a redesign, so the case study says so
      plainly and puts the contribution where it was — craft inside their
      system, real interactivity, and the consolidated Knowledge Hub. Wired the
      homepage (cover + browser moment), the Knowledge Hub, and the 65-page
      **Andy Hill CARE Fund** report. Name accented to match their own mark.
    - **IMPORTANT! Colorado.** Wired the campaign brand system (wordmark
      anatomy, hero-mark rationale, three mark variants, palette, the WCAG
      contrast-pairing table), the member carousel, Phase 2 slides, and the
      partner eligibility flowchart. Placeholder decisions replaced with real
      ones drawn from the campaign's own documents; reach/response stays TODO.
    - **Workfront.** The owner's context unlocked it: **Single Spine** was the
      legacy instance (five Workfront systems consolidated into one); the
      **Workfront Restart** was a new instance built from scratch around its
      pain points. Both are now named in the copy. Wired the from/to process
      model (cover), a Single-Spine-chaos vs Restart-phase-table pair, the
      six-phase process, reviews/delegation, the everyday surface, and the
      "Workfront That Works" adoption poster. Staged launch (MVP Jan 2026,
      full launch Apr 2026) added as an outcome.
    - **EverMark held back** via a new reversible `draft` flag — the proposal
      isn't signed, so it isn't an engagement to show. Drafts are filtered from
      every listing, get no route (`dynamicParams = false`), are unreachable via
      `getProject`, and stay out of the sitemap and capabilities deck. Flip
      `draft` off to publish. Independents renumbered 01–07 afterwards.

31. **Thumbnail format — decided.** Covers range from 0.65 (a tall poster) to
    2.00 (a wide screenshot), so no single crop served them; the old Work row
    thumbnail was a 2.5:1 letterbox. Everything now presents the piece **whole**
    (`object-contain`) in a 4:3 plate — Work rows, leadership cards, case-study
    heroes, and the `pair`/`gallery`/`detail` frames inside "The work".
    **Plates are neutral (`bg-ink-2`), not palette gradients** — the owner
    rejected site colour behind the work; the only colour on screen comes from
    the work itself. Thumbnail parallax tightened to ±8px so contained art
    can't slide out of its plate.

32. **Body typeface: Geist → Instrument Sans** (via `next/font`, self-hosted).
    Geist reads as the AI/dev-tool default; Instrument Sans has editorial warmth
    that sits with Fraunces. The four AI Lab theme presets referenced the removed
    `--font-geist` and were repointed.

33. **Mobile pass.** Contact values (email, profile URL) overflowed their cards —
    grid children default to `min-width:auto`, so they got `min-w-0` plus
    wrap-anywhere. Manifesto's dot-nav numerals pushed the transport buttons
    off-screen at 375px (now hidden below `sm`). Section rhythm was `py-28`
    (112px top and bottom) on phones across every section — now `16 / sm:24 /
    md:40`. Audited all routes at 375px: no horizontal page scroll. The Lab tab
    strip still overflows *by design* (scrollable container).

34. **Testimonials are live.** Four verified quotes published (Todd Mills /
    Colony Coffee, Harry J. Brown / Brown Estate Planning, Josh H. / web
    developer, Brenda W. / communications specialist). Stored verbatim in
    `src/lib/testimonials.ts` — the `verified: true` gate and the "never invent
    a testimonial" rule still stand, and names given as an initial stay that
    way. `Testimonials.tsx` moved to a two-column layout; it was written for one
    or two quotes at display size. The section renders on `/leadership` and had
    correctly been returning `null` until now.

Tooling note: PyMuPDF renders the source PDFs; LibreOffice fails on these PPTX
files, so deck graphics are pulled straight from the OOXML zip (`ppt/media/`),
filtering out logos and icons by size.

### Later session — 3D hero + expanded color system (not yet live)

35. **3D hero.** `src/components/hero-objects/` replaces the contour-field
    hero on `/`: a three.js chain of one 3D piece per published case study,
    on Chalk, in front of the stacked wordmark (tonal, in Chalk shade #e3ded2), stepping up
    and left in a slow move-then-hold loop. Adds `three` + `@types/three`.
    Assets in `/public/hero/`. `Hero.tsx` is kept but unused.
36. **Color system.** Chalk ground, Carbon structure, Seafoam `#3b9a7e`
    as the signature, Vermilion as the expressive accent,
    Oat for supporting bands. Home rhythm: Chalk hero → Carbon featured
    leadership → Chalk independent → Oat self-initiated → Chalk About →
    Seafoam résumé panel → Oat practice → Carbon contact + footer. The
    leadership page and `/lab` demos got Carbon/Oat bands too. The nav now
    inverts over `.section-dark` bands. `ScrollBackdrop` (green radial
    gradients) was deleted; the Services hover glow became a flat Seafoam bar.
    axe-core (WCAG 2.2 AA): 0 violations on `/`, `/leadership`, `/resume`,
    `/work/*`, `/lab`, `/capabilities`. Footer and deck-dot link targets were
    raised to 24px along the way.

Scratch artifacts from earlier sessions (safe to delete): `hero-mockups.html`,
`hero-mockups-2.html`, and `.claude/launch.json`. Dependencies unchanged this
session (`framer-motion`, `lenis`, `next-view-transitions` already present).

---

## When you're picking this up cold

1. Read this whole file.
2. Run `npm run dev` and open `/`. Scroll through all 8 sections, then visit
   `/lab`, `/capabilities`, and at least one `/work/<slug>`.
3. The live site is exactly `origin/main` (Netlify builds every push). If
   local `main` is ahead, the difference is what hasn't shipped yet.
4. Before changing anything that touches the headings / contrast / aria
   patterns, re-read the Accessibility section — those decisions cost a
   long audit cycle.

### Later session — flagship covers unified; section numbering corrected

35. **All three flagship covers now share one treatment**: the piece itself on a
    light neutral plate (`#f4f2ef`) with a soft drop shadow, composed at
    1800×1350 and served at `coverAspect: "4 / 3"`. Carelon is a spread of four
    real deliverables; Marketing Bench is the platform homepage centered
    (cropped to the header/hero/Quick Links framing the owner asked for);
    Workfront is the "Future State Overview" slide on the same plate. The
    Marketing Bench cover uses the **clean, un-annotated** homepage — extracted
    as the embedded source bitmap from page 2 of the user guide PDF
    (`get_images` → 1709×2029), not a re-render of the annotated page. The
    annotated walkthrough returned to "The work" as its opening moment, so
    neither image is used twice.
    - Note: a composite of the poster + a slide + a UI screenshot was tried for
      Workfront and **rejected by the owner** ("that woman poster mixed with the
      weird slide and screenshot are not doing it for me"). Composites work when
      the pieces are finished artifacts (Carelon); they don't when the set is
      mostly screenshots. Reverted, then replaced with the real program slides
      the owner supplied.

36. **Section numbering ran backwards between 05 and 06.** `About` renders
    before `Services` on the home page but was numbered 06 against Services'
    05, so the rail's 05 dot jumped past About and its 06 dot jumped backwards.
    Renumbered to follow DOM order — **05 About, 06 Consulting** — in
    `SectionRail.tsx` and both section eyebrows. The page order was left alone:
    About → ResumePreview → Consulting is the right narrative, and the numbers
    exist to ascend as you scroll. Verified in a browser that all eight rail
    targets resolve and their page positions are strictly ascending.

37. **IMPORTANT! Colorado — cover and opener swapped.** The cover is now the
    member-facing social carousel as one square 2×2 set (`carousel-set.jpg`,
    `coverAspect: "1 / 1"`) — the campaign as the public actually meets it,
    not the deck cover. "The work" now opens with `system-at-a-glance.jpg`, a
    12-tile montage of the campaign's real documents in reading order: the
    partner eligibility flowchart, brand-guidelines pages 1–6, and all five
    Phase 2 immigrant-coverage slides, rendered from the source PDFs onto the
    same light neutral plate the flagship covers use.
    - Two moments removed as duplicates of the new cover/opener: the three-slide
      carousel gallery (the cover now carries all four slides) and the closing
      standalone flowchart (it leads the montage). `carousel-1..4.jpg`,
      `cover.jpg`, and `flowchart.jpg` stay on disk, just unreferenced.

### Later session — design-review pass (type system, cursor, leadership page)

38. **A designer friend reviewed the live site.** Acted on the points that were
    system problems; deferred the one that would undo a settled decision.
    - **Type scale (`globals.css`).** The complaint "no consistent pattern of
      size, font, coloration section to section" was measurable: 25 distinct
      heading clamps site-wide, nine on the home page alone, with peer-level
      section headings at 4.4rem / 5.4rem / 8.4rem maxima, plus five body-text
      opacities. Added a four-rung display scale (`t-display-xl/lg/md/sm`),
      three body ranks (`t-lede`, `t-body`, `t-body-mute`) and two mono label
      sizes (`t-label`, `t-label-sm`). Home page now renders H1 85px → section
      H2 77px → band H2 42px. Deliberate one-off display moments (the Manifesto
      numeral, the Showpiece pull-quote) stay bespoke — they're accents, not
      rungs. `text-bone/90` and `/75` folded into `/85` and `/80`.
    - **Accent-label overuse.** ~250 mono-uppercase label instances across ten
      near-identical recipes. The About experience column was the worst case —
      company, title, date and eight tool pills all mono uppercase, ~20 shouting
      lines with no rank. Company now sets in the display face, role in
      sentence-case sans, and only the date stays mono (it's data). Same fix for
      the strengths/tools pills and the Leadership "what I can lead" pills.
    - **Cursor.** 32 distinct `data-cursor` values, most of them nouns naming a
      destination ("site", "cta", "ghost", "leadership") rather than an action —
      unreadable as a cursor label. `CustomCursor` now keeps a short allow-list
      (`LABELS`) and shows a word only for those; everything else gets the ring
      alone. The ring no longer fills solid (it was a colour block on top of the
      thing you were pointing at), the dot stays visible so you never lose the
      aim point, and the label trails below-right instead of underneath.
    - **Leadership page rhythm.** Six identical bands of "11px mono eyebrow
      beside a wall of content" — no rung between label and body. `Block` now
      takes a `heading` rendered at `t-display-md`, and the label column sticks
      as the band scrolls.
    - **Support-page visual.** `/leadership` opened on pure type. Added
      `public/brand/portrait-duotone.png` — the existing portrait put through a
      Bayer 8×8 ordered dither, mapped ink→green, with the cream paper floored
      out so the texture lands on the drawing and not the background. Sits at
      0.3 opacity behind the hero, masked so it dissolves left; it reads as
      texture, not as a competing image. Generated with PIL + numpy.
    - **Movement.** Hover response added where it was missing rather than
      everywhere: leadership cards lift and their artwork scales (matching the
      home cards), and list-row `↳` markers track right on hover.

    **Deferred deliberately — the home hero.** The friend asked for "a dynamic
    more visual hero image on the home page." That's the one piece already
    iterated to a settled answer: animated mark → drifting work contact sheet
    (rejected as too busy/floaty) → the quiet monogram. Changing it is an
    owner's call, not a review note to action. Raised, not implemented.

    **Accessibility note.** An axe run mid-pass reported colour-contrast
    failures with foreground values (#757575, #595959) that match no token in
    the system — the scanner was sampling elements part-way through their
    `whileInView` reveal, where the blended colour is neither the start nor the
    end state. Re-run after letting reveals settle: **0 violations** on `/` and
    `/leadership`. Worth remembering before chasing a phantom regression.

### Later session — the home hero: topographic isolines

39. **The hero visual is now a live contour field** (`HeroIsolines.tsx`), chosen
    by the owner from a set of six generative options built as running
    prototypes. It replaces **both** `HeroMonogram` (which competed with it for
    the headline's right-side gap) and the 80px background grid (two line
    systems in the same space muddied each other). `HeroMonogram.tsx` is left
    on disk, unimported, in case it's ever wanted back.
    - **What it is:** real isolines — marching squares over a drifting 3-octave
      value-noise field — so it produces closed loops, islands and saddles and
      never repeats. Not a stack of sine waves; that was the first attempt and
      it read as overlapping waves, which is why it was rejected.
    - **Cost control:** cell size is derived from viewport area against a target
      sample count, so cost is flat from a phone to a 5K display. Throttled to
      30fps, paused by IntersectionObserver when the hero scrolls away and by
      `visibilitychange` when the tab is hidden. Pointer swell is added only on
      fine pointers. Under `prefers-reduced-motion` it draws **one static
      frame** and never starts a loop.
    - **Tuning lives in the `FIELD` constant** at the top of the file.

    **Two traps worth remembering.**
    1. **`-z-10` hid it completely.** A negative z-index child paints below its
       ancestors' backgrounds, and `body` carries an opaque ink background — so
       the canvas was drawing correctly (measurable via `getImageData`) while
       compositing to nothing on screen. The pre-existing hero grid/glow div had
       the same bug and had presumably never been visible either. Fix: the field
       and glow sit at `z-0` and every content layer in the hero got
       `relative z-10`. **Never diagnose a canvas by reading the canvas** —
       screenshot the composited page and sample its pixels.
    2. **Contrast has to be measured against the composited page.** axe reads
       DOM background colours, so a canvas behind text is invisible to it and
       reports 0 violations while small grey text sits on bright lines. Measured
       properly, `text-mute` over the field fell to **2.39:1**. Two changes
       fixed it: field intensity came down to 0.75, and the hero's own greys
       moved up (`text-mute` → `text-bone/70`, `text-mute-2` → `text-bone/55`)
       because the hero is the one section whose background isn't flat ink. The
       system tokens elsewhere are unchanged. Worst-case small-text ratio over
       the field is now **5.14:1**; axe still reports 0 violations, 27 passes.

    Verified: animates, pauses when scrolled away, single static frame under
    reduced motion, no horizontal scroll at 390px, other routes untouched. The
    dev-only reduced-motion hydration warning is the pre-existing one noted in
    change #25 (it fires in `ScrollProgress`/`ScrollBackdrop`, not here).

40. **Workfront Restart pulled from the leadership set** at the owner's request,
    while a stronger third example is curated. Done with the same reversible
    `draft: true` flag as EverMark — the case study stays written and fully
    wired (cover, four program slides, "The work" moments, adoption poster);
    flip the flag off to republish. Verified: `/work/workfront-workflow-transformation`
    404s, it's out of the sitemap, and no page links to it.
    - Both grids that showed the flagships were hard-coded to three columns and
      would have left a hole. `Work.tsx` and `LeadershipPage.tsx` now pick their
      column count from `LEADERSHIP_PROJECTS.length`, and the leadership band
      heading went from "Three programs, start to finish." to the count-agnostic
      "Programs led start to finish."
    - **Left in place deliberately:** the Workfront lines in the Leadership
      page's `EXPERIENCE` and `PROOF` lists ("Workfront and production workflow
      ownership", "Reworked Workfront intake, review, and approval across ~75+
      projects a month"). Those are true statements about the work John has
      done, independent of whether the case study is on the site. Remove them
      only if he wants the experience itself de-emphasised, not as a side effect
      of pulling the case study.


### Later session — the neutral copy deck

41. **Applied the neutral copy deck** (`carmancreative-neutral-copy-deck.md`,
    Part A of the v2 brief). The site no longer presents as a job search or a
    sales pitch; it presents as a creative director's portfolio and the
    practice he runs. Nothing about the visual system, type, motion, or the
    case studies changed — this was copy, IA, and metadata only.
    - **`AudienceSplit` → `Intro`.** The two-card "Hiring John / Work With
      Carman Creative" split collapsed into one `// John Carman` identity band
      with the deck's headline and body, and two quiet links (View the work,
      About). `AudienceSplit.tsx` is deleted, not orphaned.
    - **Contact** lost its availability strip (now the four disciplines), lost
      the hiring/project card split, and lost the pre-filled mailto intakes.
      One "Email me" button on a bare `mailto:`. Detail cards went 4 → 3:
      Based in / Email / LinkedIn (the Availability card is gone).
    - **Footer** `// status` → `// practice`; the "Open to the right
      leadership opportunity" line and the availability line under John's name
      are both gone.
    - **Services** is section **06 — Practice** (rail label too, previously
      "Consulting"); heading "Work with Carman Creative." → "The work of
      Carman Creative."; the Creative Direction card's "I lead. I hire…" pitch
      and the second-person "your team" both neutralized.
    - **`PROFILE`** dropped `location.availability` and `location.line`, and
      gained `practice` / `practiceLine`. The file header now says why there
      is no availability field.
    - **SEO** per the deck: title base and og:title are `John Carman — Carman
      Creative`; description is the deck's one-liner, mirrored to og/twitter
      and the Person JSON-LD. `/capabilities` lost its availability sentence.
      Case-study pages already used `project.blurb` as their description, so
      the deck's §6 ask was already satisfied there.
    - **Beyond the deck, from its final sweep:** `/leadership` ("Contact John
      About a Role" → "Get in touch"; "Considering John for a leadership
      role?" → "Happy to talk about any of it."; `?subject=Leadership
      opportunity` dropped from every mailto), `/resume` (availability line
      and "Seeking a senior in-house creative leadership role." removed), and
      About ("I'm now looking to bring that experience to a more challenging
      leadership environment" → a neutral through-line sentence).
    - **Two judgment calls worth knowing.** (1) The Hero's CTA stack led with
      View Leadership Work + Download Résumé; the work now leads, with
      Leadership and Résumé one rung down. (2) Inserting the Intro band left
      the hero and the band saying the same thing twice, so the hero's
      biographical paragraph was cut and the band carries it. Both are
      one-diff reversions if the hero should stay as it was.
    - **Deliberately not swept:** `caseStudy.mandate` in `projects.ts`. There
      "mandate" means the project brief, not a hiring mandate.
    - **Email stayed on Gmail.** The deck pointed the button at
      `john@carmancreative.com`; the mailbox still isn't provisioned, so the
      standing rule held. Flip `PROFILE.contact.email` when it exists.

    Verified: clean `npm run build` (20 pages), `tsc --noEmit` clean, eslint
    down from 74 problems to 71 (the remainder are the pre-existing `// eyebrow`
    `react/jsx-no-comment-textnodes` convention), and `/`, `/leadership`,
    `/resume` read clean of every sweep term in a running browser.

42. **Stamp Out Stigma promoted to the leadership set (L03).** Times Square was
    **Beacon Health Options** work, not a Carman Creative engagement, but it
    was filed as independent `06` with "Stamp Out Stigma" listed as its own
    client — which credited the campaign to itself and understated the role.
    It is now `tier: "leadership"`, `flagship: true`, client Beacon Health
    Options, with the role stated as creative lead over concept, messaging and
    OOH, plus a `roleSummary` so it reads alongside the other flagships.
    - Workfront (still `draft`) moved `L03` → `L04`; Spike's K9 Fund moved
      `07` → `06` so the independents close their gap at **01–06**.
    - The flat `gallery` array was retired in favour of the `caseStudy.work`
      sequence the other flagships use — the Times Square dusk shot came back
      as a full-width moment rather than a thumbnail in a strip. `gallery` is
      now `[]`, which `ProjectDetail` already guards on.
    - This restores a **third published leadership example**, so the "Case
      study in progress" badge came off the leadership cards in `Work.tsx`.
      The count-agnostic grid from change #40 handled the column math without
      edits.

### Later session — the site as it now stands

43. **The live site had never been built from this repo.** Netlify's production
    deploy was a manual drag-and-drop from 2026-08-02 (`deploy_source: "drop"`,
    no commit, no branch), which is why every prior Workfront removal was
    correct in git and invisible on the web. Fixed by linking the folder
    (`netlify link --id 789dda90-…`) and deploying with
    `netlify deploy --build --prod` from the owner's Mac (superseded by the
    GitHub link in #53 — chaining a local `npm run build` ahead of that
    command produced one transient "Error while running build" from the two
    builds racing). `main` was merged forward (keeping this tree over two
    superseded parallel commits: a candidate-forward hero and a
    deletion-based Workfront removal); it reached GitHub in #53.

44. **Retyped on Newsreader, ground warmed, hero rebuilt around the portrait.**
    Direction C of three rendered on the real page (A: Instrument Serif /
    Archivo; B: Space Grotesk / Spectral; C: Newsreader throughout) — the owner
    chose C. Tokens above. Four lab components still referenced
    `var(--font-fraunces)` and would have fallen back to a default serif in
    silence; repointed. The portrait hero came from the discarded `1d49c56`
    layout with its availability copy stripped; the contour field stays as its
    background. Intro, How I lead and Work each had a `col-span-4` label rail
    beside `col-span-8` content — every heading started a third of the way
    across and then got capped, reading as a narrow column floating mid-page.
    All three are left-anchored now. Headline chosen from four rendered
    options; the Intro band switched to the copy deck's plainer alternate so it
    stops echoing the hero.

45. **Systems tier.** `tier: "systems"` + `SYSTEMS_PROJECTS` for self-initiated
    work, on its own shelf ("Built for myself, not for a client") so nothing
    borrows a client engagement's credibility: **Carman OS** (S01, the 24-prompt
    four-phase method), **CQAP** (S02, Creative Quality Assurance Platform —
    labelled Alpha with a visible TODO where pilot data would go) and
    **Premier Friends Club** (S03). Case studies written from the live sites
    (carmanos.netlify.app, cqap.vercel.app, premier-friends-club.netlify.app),
    screens captured with Playwright. **CQAP is redacted by design:** its
    Creative Intelligence screen renders Elevance's real brand architecture and
    is not exported at all; the workspace cover stops above the "Recently
    Learned" block, which carries internal job vocabulary. Five richer review
    screens exist but only as chat attachments — they need to land on disk
    (`public/work/cqap/`) before the agreed blur pass (proof content and job
    identifiers obscured, UI chrome sharp).

46. **Leadership thumbnails, twice.** First pass: the cards read as
    low-resolution but the files were fine — a 4:3 plate at 366px gave each of
    four composited deliverables ~120px, so their copy turned to mush.
    (A `sizes` theory was checked and was wrong: 750px into a 366px box at 2×
    is correct.) Second pass, on the owner's read: **Carelon** now shows the
    rebrand itself — Beacon lockup above, Carelon lockup below, a chevron
    between, marks lifted from the real guideline pages (`card-rebrand.jpg`).
    **Stamp Out Stigma** shows the placement, not the artwork — the daytime
    Times Square photo cropped to the screens (`card-timessquare.jpg`), because
    the graphic is a few years old and a thumbnail invites a designer to pick
    at it. The dusk shot (`gallery-2.png`) was rejected: its street signage
    renders as garbled text, the fingerprint of a generated image, on a piece
    whose whole claim is a real buy. The creative moved inside the case study
    as a detail moment. **Marketing Bench** is the platform screen edge to
    edge. Carman OS and CQAP crop into real detail rather than shrinking a
    whole page onto a plate.

47. **Green muted with the wordmark.** `#1cb791` → `#3b9a7e` (same hue and
    lightness, saturation ~74% → ~44%), previewed on the live page by remapping
    all three sources at once — the token, the SVG fills, and the canvas
    `rgba()` via a `strokeStyle` setter patch — so the preview couldn't lie
    about scope. Chosen from current / muted / sage. Applied to the tokens,
    every piece of chrome, `CCMark`/`CCWordmark`, the four brand SVGs, the
    favicon and apple-touch icon, the OG image, the BIAD demo's "Carman" preset
    (it *is* this brand) and the capabilities deck's token spec (which was also
    stale on ground and typeface). Contrast re-measured: 5.72:1 on ink.

    **Two files the owner keeps sending as chat attachments** never reach disk
    and so can't be used: the portrait-orientation engraving (`…1mz7ah…png`)
    and the five CQAP review screens. Finder's search hides `~/Developer`;
    ⌘⇧G with the full path works, and so does saving to the Desktop and saying
    so. A UNIX symlink on the Desktop does *not* work as a Finder shortcut.

48. **Image sharpness — audited, fixed at the pipeline, and a rule for new
    assets.** The owner reported screenshots reading blurry across case
    studies, the lab and the leadership cards. Measured (Playwright at 2×,
    every `<img>` on seven pages: CSS width × 2 vs. served width vs. source
    width): the pipeline was requesting correctly (`w=3840`); the sources
    were the ceiling. Full-bleed `work` moments render at ~1320 CSS px and
    need ~2650px on a 2× display; the captures were 2880 but had been exported
    at 2000 — a 1.32× upscale, self-inflicted. Covers were 1600 into 1772.
    And everything served at `q=75`, which softens UI text even with the
    pixels present.
    - **`next.config.ts`:** `qualities: [75, 90]` (Next 16 only optimises
      listed qualities — a `quality` prop outside the list is coerced to 75,
      silently), `deviceSizes` gains a **2880** bucket (a 2650px slot was
      rounding up to 3840), `formats: avif + webp`. Netlify serves WebP; a
      2880px q90 full-bleed screenshot delivers at ~104 KB.
    - **`quality={90}`** on every screenshot-bearing `<Image>`: the shared
      `Frame` in `ProjectDetail` (all work moments), the case-study hero,
      `Showpiece`, the Work cards, the leadership cards.
    - **Sources re-exported at native 2880** for PFC, Carman OS and FRP;
      covers rebuilt at 2400×1800. Before/after: 2 blurry / 15 soft / 41 ok →
      2 / 4 / 52. The four remaining "soft" are CQAP (2150 is the owner's
      native capture width) and the Carelon rebrand card (a composition of
      small logo crops). The two "blurry" need new sources, not pipeline work:
      the **Colony showpiece** (`gallery-2.png`, 905px into a 1429px frame —
      resolved in #49 with recreated mockups) and Carelon's
      `system-graphic-language.jpg` (a 1600px PDF render; re-render at 2× with
      PyMuPDF if the PDF is to hand).

    **The rule for any new asset.** Full-bleed work moment: **≥ 2650px wide**
    (capture at 1440 CSS × 2 = 2880). Pair / detail / gallery: ≥ 1300px.
    Cover: 2400×1800 (any ratio works since thumbnails went `object-cover`
    in #55; frames inside case studies still contain, so crop to the frame's
    `aspect`). Save masters as JPEG q92 or PNG; don't pre-shrink —
    the optimiser resizes and re-encodes per device, and the raw file never
    ships. `ls -lat` sorts by modified date, which macOS preserves on move;
    sort by **date added** (`mdls -name kMDItemDateAdded`) when looking for a
    file someone just AirDropped.

49. **Colony Coffee — recreated mockups, and a local 2× upscale path.** The
    owner regenerated the Colony mockups (ChatGPT) to replace the 905px
    render flagged in #48. Three files: the three-bag lineup is now the
    `cover` (Work thumbnail, case-study hero, and the home Showpiece);
    Liberty and Founders are a `pair` moment inside "The work", replacing
    the old single Founders inset (`cover.png`, still on disk, unreferenced).
    The label sheet (`gallery-3.png`) and the exploration board
    (`gallery-1.jpg`) stay. The "Selected stills" strip (`gallery: []`) was
    dropped — it repeated two images already in the sequence plus the one
    being retired.
    - **ChatGPT tops out at ~1536–1672px**, under the #48 rule. Rather than
      wait on a manual upscale, **Photoshop 2026 was driven by script** —
      `osascript -e 'tell application "Adobe Photoshop 2026" to do
      javascript "…"'` with `doc.resizeImage(…, ResampleMethod.
      PRESERVEDETAILS, 20)` (Preserve Details 2.0, Adobe's ML upscaler).
      No window opens. Verified the small label type at 1:1 before
      shipping: clean edges, no artifacts. Masters are now 3344×1882 and
      3072×2048, saved JPEG q92. **Two gotchas:** Photoshop can't open a
      `.jsx` from the session scratchpad under `/private/tmp` (pass the
      script inline as a string), and it writes fine to `~/Desktop`. The
      script lives nowhere in the repo — it's three lines, rebuild it.
    - The lineup is a dark, detailed render, so its 2880 q90 WebP is
      ~680 KB — heavier than a UI screenshot, acceptable for the one image
      carrying the home page.
    - This is the path for anything else that arrives from an image
      generator at 1536: drop it in `~/Desktop/For Claude/`, upscale 2× in
      Photoshop by script, then place it.

50. **Hero portrait: the recrop nobody saw, and the rule it taught.** The
    owner reported dead paper above the head *after* #48's recrop had shipped
    — his screenshot showed the head top at ~29% of the frame; the live file
    measured 15%. The cause: `portrait-hero.jpg` was recomposed under the
    **same filename**, and Netlify serves `/_next/image` responses with
    `cache-control: public, max-age=31536000, immutable` — a returning browser
    never re-fetches. Fixed by cropping another 75px of paper (head top now
    ~10% of the frame, verified at 1440×760 / 1280×900 / 1920×1080) and
    renaming to **`portrait-hero-v3.jpg`**; the old file is deleted.
    **Rule: any image swapped under an existing name is invisible to
    returning visitors for a year. Bump the filename** (`-v4`, a date, a
    hash) whenever the pixels change. Case-study assets have all been new
    names so far; the portrait was the one that wasn't.

51. **Colony — the real bags.** The owner sent a phone photo of the printed
    bags on the shelf at the shop (`IMG_1971.jpg`, 4284×3514 — it landed in
    `~/Downloads`, found by date-added). Cropped to 4:3 with the sign's top
    edge trimmed, saved as `on-shelf.jpg`. The owner's call on hierarchy:
    **the polished mockups stay as the cover, thumbnail and first image**;
    the photo goes inside. "The work" now runs: Liberty/Founders mockup pair
    → **"On the shelf" / "The concepts it came from"** pair (the photo beside
    the label-design sheet) → the exploration board. Status is "On the shelf
    — first batch shipped"; the outcome line matches. Note the pair puts a
    dark photo beside a white document plate — raised with the owner, left
    as is.

52. **Wordmark goes home from every route.** The nav logo linked to `#top`,
    an id that only exists in `Hero`. From `/leadership`, `/lab` or a case
    study it scrolled the *current* page to its top and went nowhere. `Nav`
    now sets `href={pathname === "/" ? "#top" : "/"}` — an in-page Lenis
    glide on home, a real navigation (with the cross-document crossfade)
    everywhere else. Verified from three routes and from mid-home.

53. **Repo, GitHub and the live site are finally one thing.** Two gaps closed
    in one sitting. (a) `main` had never been pushed from this machine — 54
    commits ahead, and the earlier `git fetch` successes were misleading
    because the repo is public and reads need no auth. The owner ran
    `gh auth login --web` and `gh auth setup-git`; pushed as `johnny5vb`.
    (b) The owner linked the Netlify site to the GitHub repo (Project
    configuration → Build & deploy → Link repository; `main`, `npm run
    build`, `.next` — picked up from `netlify.toml`). Proven with an empty
    commit: pushed from here, built on Netlify in 41 s, published, with
    nothing run locally. **The deploy flow is now `git push` and nothing
    else** — see the Deployment section. This retires the "Netlify is
    usually a bit ahead of any uncommitted local work" note in the cold-start
    checklist: the live site is exactly `origin/main`.

54. **Image sharpness — the remaining list, cleared.** Live audit went from
    **77 ok / 9 soft / 10 blurry** (14 pages, 96 images) to **95 / 2 / 0**.
    Every replaced image got a **new filename** (`-v2`) per #50.
    - **Atrómitos** homepage + Knowledge Hub recaptured at 2880 from the
      client's live site. It is `atromitosconsulting.com` — `atromitos.com`
      is a parked domain. The site stacks a CookieYes banner, a second
      shadow-DOM cookie banner (`#cookiez-banner`), an Elementor webinar
      popup and two accessibility widgets (`#cya11y-container`,
      `#ea11y-root`); remove those by id before capturing. Cookies declined,
      not accepted.
    - **PDF re-renders at 2880** with PyMuPDF (`python3 -m pip install
      pymupdf`, now installed): the Colony label sheet (`CC-Label Mockup
      Design Options-Full.pdf`, page 1, iCloud), the IMPORTANT! Phase 2
      eligibility slide (`Phase 2-Immigrant Coverage Slides-English-062326.pdf`,
      page 2), and the wordmark-anatomy slide from the brand guidelines —
      which only exist as a `.pptx`, so **PowerPoint was driven by
      `osascript`** (`save … as save as PDF`) to get a PDF first. PowerPoint
      needed the file copied to `~/Desktop/For Claude/` to open it.
    - **Photoshop 2× (Preserve Details 2.0, per #49)** on everything whose
      source is off this Mac: the three CQAP review screens, the two
      leadership cards, Carelon's graphic-language page (thin-line vector on
      flat colour — ideal for it; the portrait document it came from is not
      the landscape `Carelon_Brand_Guidelines_v2.0` PDF in Downloads), the
      three Marketing Bench user-guide screens, and all four Stamp Out
      Stigma images. **These last two sets are interim**: the Stamp photos
      started at 1100px and are still 1.2× at full width; the Marketing
      Bench guide PDF and the original Times Square photos would still beat
      the upscale. The audit script is `audit.mjs` in the session
      scratchpad — it imports Playwright from `~/frp-website-preview/
      node_modules`, since this repo has none.

55. **Work section reordered, thumbnails fill, SOS.** Owner's order for the
    independents: Colony, FRP, SFT, Important!, Spike's, Atrómitos (01–06);
    systems: PFC, CQAP, Carman OS (S01–S03). Order is array order in
    `projects.ts` — the blocks were physically moved and renumbered. Stamp Out
    Stigma's `display` label is `SOS`. **Thumbnails are `object-cover`** in
    `Work.tsx` (cards and rows) and `LeadershipPage.tsx`: the owner didn't
    want some plates full and others letterboxed. Reverses the #31 "present
    whole" rule for thumbnails only; frames inside case studies still contain.
    - **Netlify Image CDN incident, 2026-09-16 12:37 UTC.** Every
      `/_next/image` request returned 502/504 for ~40 minutes; raw files
      served fine. Started minutes before a deploy, so it looked like the
      deploy — it wasn't (yesterday's deploy permalink failed the same way,
      and netlifystatus.com had the incident open). **Check
      `https://www.netlifystatus.com/api/v2/incidents/unresolved.json`
      before debugging blank images.** A one-line `images.unoptimized: true`
      is the emergency fallback; it wasn't needed.

56. **Four case studies re-sequenced on the owner's read** ("some of the
    images chosen are the wrong screens"). Every new file is a new name.
    - **PFC** recaptured from the live site (the hero changed): `home-v2` /
      `cover-v2` (hero), `posters.jpg` (two rows of the Match Center
      posters, cropped at the row gap by scanning for the next poster's top
      edge), `callouts.jpg` (the season-ahead cards, "Foolish faith, kept
      together", and "The nine" stacked as one board on the site's cream),
      `table-v2` + `standings.jpg` as a 3:2 pair, `roster.jpg`. Gallery
      dropped — nobody has posted in it. The standings table on `/members`
      renders after a fetch; wait ~6 s before capturing.
    - **FRP** re-sequenced on its most visual pages: About ("Founded in
      1961"), Housewarming (move-in room, the family, the $100K ask),
      Homeownership (rowhouses), Impact, GRIT. Served from `~/frp-website-
      preview/v4` with `python3 -m http.server 8765`; the pages carry a
      yellow "Review draft" banner and a sticky nav — both removed before
      capture (`frpsec3.mjs` in the scratchpad: `element.screenshot()` of
      each `<section>`, so crops are exact). `pair` moments now take an
      optional `aspect` (default 16/10) so section crops fill their frames.
    - **CQAP** in the owner's order: dashboard → package ready → findings →
      clean review → approved, all full-width.
    - **Carman OS** was untouched — "nothing showing" was the CDN incident.

57. **IMPORTANT! Colorado — the video leads.** The owner supplied the Phase 3
    materials and asked for the awareness video as the featured item. New
    `coverVideo` on the project: `video-loop.mp4` (first 34 s of the 9/15
    1.0× share, 1280×720, muted, crf 27, **1.1 MB**) autoplays in the
    case-study hero; `cover-v2.jpg` (frame F02) is the Work thumbnail. New
    work-moment kind `video`: `film-540p.mp4` (the 11 MB 540p share, 2:59)
    with controls and `preload="none"`, poster F07 so it doesn't repeat the
    hero. Then `film-frames.jpg` (all sixteen frames at 2880), a `gallery`
    of the three universal social posts, the provisions flyer + walk-by
    flyer as a 17/22 pair, the Partner Reference Guide pp. 1–2 as a pair,
    and the nine member slides as a 3×3 sheet (PowerPoint → PDF by
    `osascript` again, then PyMuPDF). ffmpeg is the `imageio-ffmpeg` binary
    (`python3 -c "import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())"`).
    **The brand-system renders (wordmark anatomy, marks, palette, WCAG
    table, Phase 2 slides, carousel) are unreferenced but still on disk** —
    the owner asked for the new materials to replace them.
    - **⚠ The film is Draft 5, in HCPF review as of 9/15 — not released.**
      The caption says "in client review, Fall 2026" and Status says so. If
      the client objects, `coverVideo` and the video moment are two deletions
      and `cover` falls back to a still. Raised with the owner.

58. **FRP recaptured — the screenshots had fired before the page finished.**
    The owner saw missing photos and copy in the FRP frames. Cause: the FRP
    site arms every `.reveal` block to opacity 0 and un-hides it on
    intersection (3-second failsafe), the arched hero photo is a
    `clip-path` wipe, the stats count up from zero, and photos are
    `loading="lazy"` — the #56 captures fired at ~700 ms. Fix, now the
    **rule for capturing any animated site**: Playwright context with
    `reducedMotion: "reduce"` (FRP's reduced-motion path renders final
    state instantly), strip `.is-armed`, flip `loading="lazy"` → `eager`,
    scroll the whole page, `await` every `img.complete`, *then* shoot. The
    home hero now carries its photo and the four-figure band (captured to
    the band's bottom edge, 2880×2306 — `browser` moments take an `aspect`
    now, like `pair`). GRIT's "A safe place" photo and Impact's band were
    also missing before. Files are `v4-*`; the ask and Impact are their own
    full moments. **PFC audited the same way: nothing hidden, all images
    loaded — those captures stand.** `frp4.mjs` / `frp5.mjs` in the
    scratchpad are the reference scripts.

59. **Carman OS recaptured under the #58 routine; CQAP audited, unchanged.**
    Carman OS (`carmanos.netlify.app`) has no images and no reveal
    animations (the one hidden element is an inactive toast), so the old
    captures weren't broken — but they undersold it: the "library" frame
    showed two of seven categories. Now: `home-v2` (front page through the
    first category, 1.618), `library-v2` (categories two and three, 1.21),
    `library-deep-v2` (the back four, 0.837 — trimmed to the last card row by
    scanning for the last non-background line), `preview-v2` (the modal,
    reopened by clicking the first "Preview"), `cover-v2`. Old files
    deleted. **CQAP**: the public page (`cqap.vercel.app`) is a single
    empty-state screen — "Your table is clear" — and the five review screens
    are the owner's own logged-in captures, so there is nothing to recapture;
    the `cover.jpg` crop of a real review stays. **FRP follow-up**: the
    owner flagged the "same apartment" frame — a faithful capture, but the
    site's layout leaves that row 60% empty at desktop width, so it now
    pairs with the move-in room as the page's own before/after
    (`v4-hw-family-b.jpg`, cropped to the room's 1.80) and Homeownership
    stands alone. Lesson: a faithful section capture can still be the wrong
    frame for a portfolio; compose to the content, not the section box.

60. **The two enterprise flagships rebuilt on the real sources.** The owner
    supplied the full Carelon Brand Guidelines (v2.0, April 2022 — the same
    115-page deck as `~/Downloads/Carelon_Brand_Guidelines_v2.0_20220420.pdf`)
    and the *Carelon* Marketing Bench training deck (March 2023).
    - **Beacon → Carelon** now runs Beacon → the system as delivered (pp. 5
      logo and name, 8 at a glance, 7 toolkit + 48 modifiers, 45 clear space
      + 52 palette, 63 supergraphics) → the name-change poster → the team's
      collateral before/after → the production gallery. Pages rendered at
      2880 then **cropped to the visual on the owner's ask**: nav icons
      painted over with the page background, footer band dropped, the
      title/intro column trimmed by taking the bbox of non-background pixels
      right of 30% width (`cbg-pNNc.jpg`). **Story reframed for honesty:**
      the identity arrived from Elevance; the claim is translating it into
      Carelon Behavioral Health's system and running the 1,500-asset
      migration — not authoring the brand. The old brand-system renders
      (graphic language, photo mask, dark cover, data viz, sub-brands) are
      unreferenced on disk. **Dates corrected to 2022–2023 on the owner's
      confirmation** (the entry had said 2018–2020; the poster on the page
      says Beacon became Carelon Behavioral Health on March 1, 2023) — in the
      case study, the `/leadership` experience list and the `/resume` line.
    - **Marketing Bench** was showing the 2019 Beacon-era guide. It now shows
      the Carelon platform: native screenshots pulled from the deck's
      `ppt/media/` (the configurator is 3224px native; the rest went through
      Photoshop 2×), the before/after homepage pair, the three configurators
      (flyer, brochure, capability doc), the "what files are configurable"
      governance table and "next steps" (slide renders cropped to content),
      stationery/translations, and SalesHub beside it. **Dates corrected to
      2022–2023 (launched March 2023)** from the deck's own title slide.
      Cover is the Carelon homepage (`cb-cover.jpg`, 16/10). The flyer
      configurator lost its Safari chrome and the vendor helpdesk email/phone
      (painted out — a vendor support line has no place on a portfolio). The
      Beacon-era assets (`output-*`, `client-catalog`, `template-picker` …)
      are unreferenced on disk. `~/Desktop/For Claude/mb-src/` holds the
      extracted originals and the 2× upscales. **Follow-up on the owner's
      read:** the hero-only crop wasn't compelling as a thumbnail, so the
      cover is now the *full* homepage — hero + Quick links + the Featured
      items strip, stitched from two deck screenshots (`cb-home-full.jpg`)
      and set on the flagship light plate with a soft shadow at 2400×1800
      (`cb-cover-v2.jpg`, `coverAspect: "4 / 3"`). The "Next steps / coming
      April 1" slide came out at the owner's ask; the annotated
      "Marketing Bench overview" training slide (`cb-overview-slide.jpg`)
      pairs with SalesHub instead.

61. **Stamp Out Stigma — the real photograph leads; the generated composites
    are gone.** The page had opened *and* closed on the two AI dusk shots
    (`gallery-2`/`gallery-3`, the garbled-signage ones #46 rejected for the
    thumbnail) while the only real photograph appeared just as a card crop.
    Now: the real daytime Times Square photo full-width (4:3), then a pair —
    the creative beside a mid-frame crop of the placement. Both dusk files
    deleted. **Sources are still 1080px** — only two files exist anywhere on
    this Mac (`~/Downloads/Images/SOS Ad 1.jpg`, `SOS Times Sq Ad.jpg`, both
    1080×810; no PSD, no originals; web search found no larger press copies)
    — so they went through Photoshop **3×** (Preserve Details, noise 25) to
    3240 and read soft at full width; a tight billboard crop was tried and
    dropped because the billboard is ~265px in the source. The originals
    (layered creative, the PR Newswire/MultiVu photo) remain the ask.

62. **Beacon → Carelon, third pass — the story as before/after.** The owner
    found the #60 crops too tight (some cut the visual) and asked for the
    comparison to be side by side: logo vs logo, colour vs colour, type vs
    type, and the progression from Beacon to Carelon. Both guideline decks
    are on disk — Beacon's (Sept 2019, 38 pp., `CC Website Materials/Beacon
    to Carelon/Beacon/Beacon-Brand-Guidelines.pdf`) and Carelon's v2.0 — so
    every page is a fresh 2880 render, not the owner's pasted screenshots.
    - **Sequence:** `transition-strip.jpg` (Beacon mark → the full name-change
      poster → the Carelon Behavioral Health lockup, three cards on the
      flagship plate with chevrons; the marks are clipped from the PDFs by
      `page.search_for()` on their captions, the poster is the old
      `cover.jpg` at 1600×2473 — the `card-namechange` crop cut the copy
      mid-sentence) → four pairs, Beacon p6/p10/p15/p20 against Carelon
      p41/p45/p52/p59 (`bg-*` / `cbg-*`) → Carelon at a glance (p8) → the
      collateral before/after → the production gallery.
    - **Crop rule revised:** "generous" — footer band dropped, Carelon nav
      painted out, then the content bbox *including title and intro column*
      plus a 110px margin, padded back onto the page background so the margin
      holds even where content ran to the page edge. The #60 `cbg-pNNc`
      tight crops are deleted.
    - **Follow-up on the owner's read:** the transition strip (mark → poster
      → mark) "doesn't feel like a good visual" — retired and deleted. The
      case study now **opens on "Our brand at a glance"** (p8, the splay of
      finished Carelon pieces) and the **toolkit page (p7, `cbg-toolkit.jpg`)**
      takes the later slot so nothing repeats. **Cover is
      `card-stacked-v3.jpg`**: the two *stacked* marks — Beacon p6 tile,
      Carelon p42 "Vertical logo" tile, both clipped by `search_for()` on
      their captions and inset past the tile borders — on white cards over
      the flagship plate with a chevron; stacked forms fill a 4:3 plate
      where the horizontal lockups left it half empty. `card-rebrand-v2.jpg`
      stays on disk, unreferenced.


63. **Beacon → Carelon, fourth pass — and the deploy hold.** The owner
    rejected the card-and-chevron cover ("boxes… drop shadows… the arrow
    looks cheap") and four images: the Beacon "Not feeling like yourself?"
    flyer, the Carelon paragraph style guide, and the Website (p101) and
    Collateral (p105) guideline pages. A diagonal split-screen cover
    (Beacon Blue left, Carelon Purple right, reversed logos) was built and
    **rejected too — the owner will compose the cover himself.** Until his
    file lands, the cover is back on `card-rebrand-v2.jpg` (horizontal
    lockups, chevron). Three cover attempts have now failed (stacked cards,
    chevron strip, split screen): stop generating covers for this project
    and wait for his. **It landed the same day** — a two-tone composition of
    the stacked marks, pasted into chat. Pasted images *do* reach disk now:
    the harness saves them under the session's `images/` folder and names
    the path in the message (`images/15.webp` here) — the #47 note that
    attachments never reach disk is out of date. Supplied at 1672×941;
    Photoshop 2× to 3344, then the two grounds extended top and bottom to
    4:3 (`card-owner-v5.jpg`, 3344×2508) so the thumbnail's centre crop
    keeps both wordmarks. The tail of "The work" is now sales sheet +
    crisis sheet (the team's Carelon Behavioral Health collateral), the
    Stationery (p110) + Posters (p113) pages as a "smallest and largest"
    pair, and the pocket folder full-width. Rejected files deleted or left
    unreferenced (`before-beacon-flyer`, `type-system`, `card-stacked-v3`).
    - **Netlify quota hit (2026-09-18), then lifted the same day.** The
      owner's plan ran out, so four commits were held locally (every push
      auto-builds, #53 — holding the push is the hold); he bought credits and
      the queue went up in one push. If it happens again: commit, don't
      push, and `git log origin/main..main` is the queue.
    - **Crop bug, fixed:** the "generous" crop sampled the page background at
      the *right edge, mid-height* — on "at a glance" that pixel is a tablet
      bezel, so the nav paint-out and the padding came out purple and
      knocked a corner off the image. Background is now sampled at (12,12),
      and the nav paint covers only the icon cluster (W-360…W-40 × 60…220),
      not a 420px band. Three pages were affected (at-a-glance, stationery,
      posters) — re-rendered as `-v2` files, old ones deleted.

64. **Home repositioned for employers and clients — without reading as a
    job hunt.** Audit first (every section's copy and height on `/`, `/lab`,
    `/leadership`): the home page was 14,068px and a third of it either
    asserted what the case studies prove or repeated what the page had
    already said. The owner agreed on the reader (employers *and* clients,
    neutral enough for current colleagues and leadership) and on Colony.
    - **Cut from home:** *How I Lead* (815px of unproven assertions, and a
      verbatim duplicate of `/leadership`'s Leadership Philosophy);
      *In Focus* (1,783px on Colony, which is also Work row 01 — and a
      coffee brand spotlit under "Leadership first" mixed the message);
      the *AI & Systems* teaser (826px). *Intro* went too: the #44 hero
      restored the biographical paragraph the #41 Intro band had been
      created to carry, so the two said the same thing 500px apart.
      Result: **10,164px, five sections**, the work one scroll from the top.
    - **The lab is a side room.** Its four demos run on fictional brands
      (Northbound / Verso / Halcyon) and have been superseded by real AI
      work on the Systems shelf — Atelier is a mockup of what CQAP now *is*.
      Off the nav, out of the sitemap, linked from the footer beside
      Capabilities; the route still serves for anyone sent the link.
      Consistent with the "AI is third, never the lead" rule.
    - **Practice** bullets cut from five to three per card and rewritten as
      description ("Storybook", "Figma → code parity", "Concepting at 10×
      speed" were agency rate-card language). Fourth card is "AI-Enabled
      Workflow", not "AI-Native Production".
    - Rail, nav and eyebrows renumbered 00–04; the hero scroll cue points at
      `#work`. Components are unimported, not deleted — each is a one-line
      re-add in `page.tsx` plus a rail entry.


### Later session — one career, stated the same way on every surface

65. **The site, the résumé and the LinkedIn profile are meant to be read
    together.** Anyone evaluating John reads one, then checks the others; any
    drift between them in a title, a date or a number reads as carelessness.
    The neutral posture (#41) is unchanged — the site corroborates and adds
    depth, it does not solicit. **No availability or solicitation language was
    added anywhere.** Every change below is positioning, hierarchy, or proof
    placement.

    **Note on this file:** the repository is public. Keep PROJECT.md to design
    rationale. Do not record employment intentions, plans, or anything about
    John's standing with a current or former employer here, in a commit
    message, or anywhere else in the repo.

    - **New `src/lib/career.ts`** — single source of truth for employment
      history and the enterprise scale figures, the way `profile.ts` already
      is for identity and contact. `About`, `ResumePage`, `ResumePreview` and
      `Hero` all derive from it, so the four surfaces physically cannot state
      different titles, dates or numbers. It carries a TITLE DISCIPLINE note
      and the canonical `TRANSITION_NOTE` wording.
    - **The title problem.** Every surface led with "Creative Manager,
      Elevance Health / Carelon" and filed "Creative Director, Beacon Health
      Options" as an 11px muted *Formerly* footnote — which reads as an
      unexplained demotion. Employers now render their **titles as separate
      stints with their own dates**: Creative Manager / Carelon Behavioral
      Health (2023 — Present) above Creative Director / Beacon Health Options
      (2018 — 2023). The Director title is a role that was *held*, not a
      parenthetical. Both titles stay published; the rule against hiding the
      Manager title is intact.
    - **Bullets belong to the title that earned them.** The Director tenure
      ran October 2018 — 2023 **at Beacon Health Options** (Carelon Behavioral
      Health did not exist until the March 2023 rebrand, so the title was
      never "Creative Director at Carelon"). The rebrand, Marketing Bench and
      Stamp Out Stigma all fall inside it, so they sit on that stint rather
      than on the employer, where a reader would assume they were done at the
      Manager level. This also matches how LinkedIn attaches bullets to
      positions, keeping the two documents identical in shape.
    - **The About transition paragraph** was passive and led with the title
      change ("Following that restructuring my title moved from…"). It now
      leads with the Director title and the scale of the transition work, then
      states the change plainly: *"The restructuring moved my title to Creative
      Manager; the scope stayed where it was."* No invented cause — if the
      re-leveling was org-wide, that is a stronger sentence and needs
      confirmation first.
    - **Scale moved to where it gets read.** The ~1,500 assets /
      ~85,000-person org / ~60% / ~75-a-month figures existed only on
      `/leadership` and `/resume`. The **hero proof row** traded "15+ years in
      enterprise healthcare" — which the subline directly above already said —
      for `~1,500 assets migrated`, so the three numbers do distinct work:
      tenure, people led, scale. `ResumePreview` gained **Team** and **Scale**
      rows and leads "Now / Held" rather than "Now / Formerly".
    - **`/resume` cleaned up.** Two `TODO:` lines were rendering live on the
      page (a "confirm scope" bullet under Jumping Fish, and the missing-PDF
      footnote); both are code comments now. Added **carmancreative.com to the
      résumé header** — this page becomes the forwarded PDF and the portfolio
      link was missing entirely — plus a **Selected work** section pointing at
      the case studies, and a summary leading with people managed and agencies
      directed.
    - **"Download Résumé" → "View Résumé"** everywhere (About, ResumePreview,
      LeadershipPage). The button delivered a web page; the print control on
      `/resume` is what produces the file.
    - **Metadata names the discipline, not a title.** The page title was
      "John Carman — Carman Creative", which says nothing about the work in a
      search result or a pasted-link preview. It is now **"John Carman —
      Carman Creative | Brand & Creative Direction"**, with og:title,
      twitter:title and all three descriptions matching — those render
      together, so softening one and leaving the others achieves nothing.
      `/resume` went from "Résumé | John Carman, Creative Director" to
      "Résumé | John Carman" for the same reason. **Rule: the search-visible
      layer (titles, descriptions, link previews) describes the discipline;
      it does not assert a present-tense personal title.** Body copy is
      unaffected — the résumé, About and `/leadership` state the Creative
      Director title where it is historically accurate, and the Person
      JSON-LD still carries `jobTitle: "Creative Director"`. Person JSON-LD
      also gained `knowsAbout`.
    - **Systems shelf** stopped apologising: "Built for myself, not for a
      client" → "Self-initiated — tools built to solve problems I kept
      hitting." CQAP and Carman OS are the strongest available proof of the
      creative-operations claim; filing them as a hobby undersold them.
    - **`/leadership`** experience list no longer says "Formerly Creative
      Director" — it states the role as held through the 2023 transition.

    **Open, and all of it needs John, not code:** his title between 2010 and
    2018 (the company entry runs 2010 — Present but the two stints only cover
    2018 onward, leaving eight years with nothing against them; `career.ts`
    carries a TODO where it goes — filling it turns the entry into a
    progression); the end month of the Director title, for LinkedIn, March 2023
    if it tracked the rebrand; an **Education** section, absent from the résumé
    entirely; a reference from an **enterprise** colleague (all four published
    testimonials are from independent client work); and
    `john@carmancreative.com`, still unprovisioned, so the résumé header and
    every CTA point at Gmail.

    **Jumping Fish** is listed as "Creative Director — 2014 — Present" but the
    work is occasional and project-based. "Present" overstates it. Left as-is
    pending John's call; the accurate version is the better one.

    Note: the enterprise figures are published as facts on `/leadership` and
    `/resume` while an earlier note in this file described them as TODO
    placeholders. They are treated as confirmed; if any is not, it belongs back
    behind a visible `TODO: Confirm`.

### Later session — the employment history carries fewer roles

66. **Jumping Fish removed from the employment history**, at the owner's
    request — `career.ts`, the résumé, the About experience column and the
    résumé-preview summary. Removing it creates **no gap**: the Elevance entry
    runs 2010 — Present continuously, so nothing needs explaining, and the
    entry had contributed no case studies and one unwritten bullet. It is
    still named five times inside the Important! Colorado case study as the
    agency of hire (`projects.ts`), which is a project credit, not an
    employment claim; that is a separate decision.
    - **`context` field dropped from `Employer`**, along with the
      "Concurrent, independent" labels added earlier the same day and the
      lines that rendered them in `ResumePage` and `About`. Naming the
      arrangement drew more attention to it than the dates alone did.
    - **"Recent work includes …" → "Selected work includes …"** in the Carman
      Creative bullet. The case studies carry their own dates; "recent" added
      a currency signal the list did not need.

    Both are one-line restorations if wanted — the removed Jumping Fish block
    is in this file's git history at the commit that removed it.

### Later session — the full tenure, and education

67. **The Elevance entry is one organisation with four titles, not one title
    for fifteen years.** John joined **ValueOptions** in 2010 as a graphic
    designer and worked up to Manager of Design before taking the Creative
    Director title in October 2018. ValueOptions merged with Beacon Health
    Strategies to form **Beacon Health Options** in 2014 (the ValueOptions
    brand was phased out through mid-2016); Beacon became **Carelon
    Behavioral Health** inside Elevance Health in 2023. Each stint names the
    entity as it was called at the time, so the entry reads as one continuous
    sixteen-year tenure through two acquisitions and three promotions rather
    than as a flat span. This closes the eight-year gap flagged in #65.
    - Company header is now `Carelon Behavioral Health (Elevance Health)`.
    - The 2010 — 2018 period was briefly one combined stint while the Manager
      of Design start year was unknown; **split in #72**.
    - Note the résumé renders `<title> / <org>`, so an org containing its own
      slash printed three items where two were meant. Use `→` inside an org
      name, matching how the site writes Beacon → Carelon elsewhere.

68. **Education section added to `/resume`** — Virginia Commonwealth
    University, BFA Graphic Design, cum laude, 2008, from a new `EDUCATION`
    constant in `career.ts`. The résumé had carried none at all, and a blank
    education field is a hard filter on a lot of large-company applicant
    screens.

69. **Origin year settled: 2006.** `SCALE.years` / `PROFILE.yearsExperience`
    is **20**, counting from 2006 — an internship at Riggs Ward Design plus
    paid projects for local Richmond businesses, during the VCU degree. The
    hero meta strip reads **EST. 2006** to agree with it (it had said 2005,
    which agreed with nothing). The 2008 degree date alongside a 2006 start is
    the normal shape of a design career, not a contradiction.
    - The origin year appears only in the hero strip; the résumé carries no
      pre-2010 dates, so it is internally consistent independently.
    - Riggs Ward is deliberately **not** on the résumé. A college internship
      twenty years into a career pulls attention away from the enterprise
      work; it is the detail for a conversation, not a line item.

### Later session — each era says what it was

70. **Every stint opened on the same sentence.** Creative Manager led with
    "Lead brand, campaign, digital, and creative-operations work…" and Creative
    Director led with "Led brand, campaign, digital, and creative-operations
    work…" — the same list in two tenses. Three genuinely different jobs read
    as one job with different dates. `TitleStint` gains an optional
    **`summary`**, a single line above the bullets saying what that era *was*,
    and the bullets were de-echoed underneath it:
    - **Creative Manager (2023 — ):** creative lead for Carelon Behavioral
      Health, spanning **multiple Elevance Health lines of business**.
    - **Creative Director (2018 — 2023):** ran the creative function for a
      national behavioral health company — team, systems, brand — then carried
      all three through the acquisition.
    - **Graphic Designer → Manager of Design (2010 — 2018):** came up through
      the craft, through the 2014 merger that created Beacon.
    - **Founder, Carman Creative:** independent practice; the client list moved
      into the single bullet beneath it.

71. **The scope grew when the title compressed — say so.** The current role
    covers work for multiple Elevance lines of business, not Carelon alone.
    `TRANSITION_NOTE` and the About paragraph changed from "the scope stayed
    where it was" to "the work didn't shrink with it — today it spans multiple
    Elevance lines of business rather than one company." This is the strongest
    available answer to the Director → Manager question and it is simply true.
    - **Corporate naming, verified:** Anthem, Inc. renamed itself **Elevance
      Health** in June 2022 and reorganised into three go-to-market brands —
      Anthem Blue Cross/BCBS, Wellpoint, and **Carelon**, which is where Beacon
      Health Options landed. **Elevance Health is the parent; Anthem is a brand
      within it, not the umbrella.** Do not write "under the Anthem umbrella" —
      anyone in healthcare will catch it.

### Later session — the ladder, split

72. **Four stints, not three.** John places the Manager of Design promotion
    about two years before the October 2018 move to Creative Director, so the
    combined 2010 — 2018 block splits at **~2016** — which happens to land in
    the same window the ValueOptions brand was retired, so the Designer years
    sit under ValueOptions and the Manager years under Beacon. The entry now
    reads as a four-rung ladder at one employer:
    **Graphic Designer (2010 — 2016) → Manager of Design (2016 — 2018) →
    Creative Director (2018 — 2023) → Creative Manager (2023 — )**.
    - The two earlier stints are deliberately **lean** — two bullets and one,
      against four for each recent role. They are eight to sixteen years old;
      their job is to show the climb, not to compete for attention with the
      rebrand and Marketing Bench.
    - **Every date is now confirmed.** Graphic Designer 2010 — May 2016 ·
      Manager of Design June 2016 — Sept 2018 · Creative Director Oct 2018 —
      March 2023 · Creative Manager March 2023 — present. The site renders
      years; the months live in `career.ts` comments for LinkedIn. Every
      boundary meets with no gap or overlap.
    - **June 2016 lands on the ValueOptions → Beacon brand transition** (phased
      through mid-2016), so the promotion and the rename coincided — which is
      why the Designer stint is attributed to ValueOptions and the Manager
      stint to Beacon. That attribution is now fact, not inference.
    - **The Director title ended March 2023** — the same month Beacon became
      Carelon Behavioral Health. The two dates being one date is what makes
      the re-level self-evident; the stints meet exactly, with no gap. The
      site states years, so nothing rendered changes; the fact is recorded in
      `career.ts` so it is not re-asked.
    - This is the answer to the Director → Manager question working from the
      other direction: a reader who sees three promotions in thirteen years
      reads the 2023 title change as what it was — a merger re-level — without
      anyone having to say so.

### Later session — the employer is Elevance Health

73. **Corrected: the current employer is Elevance Health, and the remit is all
    lines of business.** The entry had read "Carelon Behavioral Health
    (Elevance Health)" with the current role described as creative lead for
    behavioral health "with work spanning multiple Elevance lines of
    business." Both were wrong and both undersold the job. Carelon Behavioral
    Health is **where John landed** when Beacon was acquired; the remit has
    widened since, and he is on the **Elevance Health creative team covering
    all lines of business**. Elevance Health is a Fortune 20 company, so this
    is a materially larger statement of scope, not a smaller one.
    - Company header: `Elevance Health`. The current stint's summary carries
      the Carelon origin — *"Came in as creative lead for Carelon Behavioral
      Health when Beacon was acquired; the remit widened from there"* — so no
      history is lost.
    - `TRANSITION_NOTE`, the About paragraph, the `/leadership` experience
      list and the résumé-preview "Now" row all changed from "multiple
      Elevance lines of business" to **all** lines of business.
    - **The widening was gradual over the couple of years since March 2023,
      not a second title change**, so it stays one stint with the scope stated
      in the summary rather than being split. If it should be two entries,
      that needs a date.
    - The older stints still name Beacon Health Options and ValueOptions,
      because those were the entities at the time. **`ResumePage` and `About`
      now only render `stint.org` when it differs from the employer header** —
      otherwise the current role printed "Creative Manager / Elevance Health"
      directly beneath a heading that already said Elevance Health.
    - Carelon still appears throughout `projects.ts` — the flagship case
      studies *are* Carelon Behavioral Health work, and that is historical and
      correct. This change is about the employment entry only.

### Later session — the ladder as it was actually named

74. **The employment history is structured by employer, and each title is
    named the way the function was named at the time.** Three corrections,
    all of them checked against the record rather than recalled:
    - **Two employers, not one.** Elevance Health employs John from the March
      2023 acquisition forward; **Beacon Health Options** is its own entry for
      2010 — 2023, because Elevance did not employ him from 2010 — it acquired
      the company that did. The dates butt up with no gap, so a reader still
      sees one unbroken run from 2010. This is also how LinkedIn is structured,
      which keeps the two documents the same shape.
    - **"Manager of Creative Services," not "Manager of Design."** The function
      was named Creative Services at Beacon and through the early Carelon
      years. The title had been carried as "Manager of Design" from
      conversation; it is corrected in `career.ts`, `ResumePreview` and the
      `/leadership` experience list, and `career.ts` now records *why* so it is
      not re-guessed. The stint gained a real set of bullets — the in-house
      team, the creative budget, the agency and vendor relationships, the style
      guide and brand-compliance standards, and the merged-Beacon rollout
      across 54 offices, 5,000 employees and 270 customers. That last one
      carries a `TODO: Confirm the timing` comment: the merger closed in 2014,
      before this title began in 2016, so the sentence is worded to claim the
      **rollout**, not the merger.
    - **"Led the creative transition," everywhere.** Four surfaces said
      "creative lead through the transition" or, worse, "enterprise rebrand
      *participation*" — three different strengths of the same claim, the
      weakest of which actively undersells a program this site devotes a
      flagship case study to. `TRANSITION_NOTE`, the About paragraph, the
      `/leadership` experience list and the `beacon-carelon-transformation`
      `roleSummary` now all say **led**. The case study's Role field reads
      "Creative Director, Creative Services" — the title and the function it
      ran, rather than a title and a softer restatement of it.
    - **`ASAP Printing & Graphics` (2009 — 2010) added** and kept deliberately
      lean — one summary line, no bullets. It closes the record before the
      2010 start; it is not there to compete for attention.

    Everything above derives from `src/lib/career.ts`, so the résumé, the About
    column, the résumé preview and `/leadership` physically cannot state
    different titles or dates. Verified: `tsc --noEmit` clean, `npm run build`
    clean at 23 pages.


### Later session — the current role, as it actually is

75. **Three things about the current role were wrong, and each one either
    understated or overstated it.** The owner corrected all three; every
    surface derives from `career.ts`, so one edit moved the site, the résumé
    and the résumé preview together.
    - **The team is the Studio Production team, and he co-manages ten
      designers.** The site said he manages five. Five is real but it belongs
      to the Beacon/Creative Director stint, where he ran the team **on his
      own** — moving that number onto the current role both misplaced it and
      halved the current team. `SCALE` now carries `team: 5` (solo, Director
      era) *and* `studioTeam: 10` (co-managed, now), so no surface has to pick
      one and guess. The hero proof row still shows **5**: it is the outright
      -management claim and its label says "as a creative lead". The larger
      number does more work in prose, where "co-manage" can sit next to it.
    - **The remit is all lines of business, not behavioral health.** The
      bullet read "across Elevance lines of business — behavioral health
      outward", which framed a whole-enterprise job as a specialty one, and
      the summary opened on the Carelon origin. Both are gone; the Beacon
      entry directly below still carries that history, so nothing is lost.
      Written as "Elevance Health lines of business", which covers Anthem —
      Elevance is the parent, Anthem a brand within it (#71). **Never "the
      Anthem umbrella."**
    - **He was part of the team that rebuilt Workfront; he did not rebuild
      it.** This was the one that mattered. `career.ts`, the `/leadership`
      PROOF list, `SCALE.throughputLabel` ("the workflow *he* rebuilt") and
      the drafted Workfront case study all claimed sole authorship of a group
      effort. Corrected everywhere, the unpublished case study included — a
      claim does not get to stay loose because it is behind a `draft` flag.
      The case study's own reflection was already "our team banded together",
      so the overclaim was in the labels, not the story.
    - **WebbMason is new to the site.** Ten years owning an external
      production and event-support relationship is creative-operations proof
      the site simply did not carry. It is on the current stint worded as a
      through-line ("a ten-year account carried across three roles") because
      ten years predates the 2023 stint — with a `TODO: Confirm` on whether
      the span really runs from ~2016. WebbMason was already named inside the
      Marketing Bench case study as the print-on-demand vendor; that is the
      same relationship, now credited as a relationship.

    Verified: `tsc --noEmit` clean, `npm run build` clean at 23 pages.


### Later session — the outside partners get named

76. **Sway and WebbMason are on the site, and the WebbMason span is
    confirmed.** Both were doing real work behind the generic bullet "owned
    the creative budget and the relationships with outside agencies and
    production vendors", which named nobody and so proved nothing.
    - **WebbMason** — production and event support — **began while John was
      Manager of Creative Services (2016) and has run continuously since.**
      That closes #75's `TODO: Confirm`: the ten years and the "across three
      roles" phrasing are both literal, not generous. The bullet stays on the
      current stint as a through-line, and the Manager stint now names it as
      where it started.
    - **Sway** — the external design agency — ran from the Manager years
      through the Creative Director years and **ended at the 2023 Carelon
      rebrand.** So it is on both Beacon stints and deliberately **not** on
      the current role. The Creative Director bullet now reads "Led a
      five-person design team and directed Sway, the external design agency"
      — team *and* agency is a materially bigger statement of scope than
      team alone, and it is the ordinary shape of a Director's remit.
    - `/leadership` traded two vaguer lines ("Ten-year ownership of the
      WebbMason…", "High-volume production operations and agency direction")
      for one concrete one — "Agency and vendor direction — Sway (design) and
      WebbMason (production, ten years)" — plus "High-volume production
      operations" on its own. Naming the partners is the proof; the category
      label was not.

    Verified: `tsc --noEmit` clean, `npm run build` clean at 23 pages.


### Later session — every stat row on one source

77. **Three stat rows existed and only one read from `career.ts`.** The hero
    derived its figures from `SCALE`; the About row and the `/capabilities`
    fact grid typed the same numbers by hand. Same values on screen, so
    nothing looked wrong — but changing the team size in one place would have
    left the other two quietly disagreeing, which is the exact drift
    `career.ts` was created to prevent. All three now read from `SCALE`.
    - `/capabilities` keeps one hardcoded `Fact` — "4 AI creative-systems
      explorations" — because it counts the `/lab` demos, not a career figure.
    - The `/leadership` PROOF list was hand-typed too, and said
      **`~1,500+` assets** across an **`~85,000+`** organization. A tilde and
      a plus hedge the same number twice; `SCALE` already carries the `~`, so
      both lines now interpolate it and the `+` is gone. Same for `~75+`
      projects a month.
    - Two labels changed slightly by adopting the canonical `SCALE` wording:
      "years in enterprise healthcare creative" → "years in enterprise
      healthcare", and "designers **managed** as a creative lead" →
      "designers **led** as a creative lead".

    **The rule from here: no surface types a career number.** If a figure is
    worth showing, it is worth adding to `SCALE` first.

    Verified: `tsc --noEmit` clean, `npm run build` clean at 23 pages.


### Later session — the stat rows lead with the current team

78. **The hero, About and `/capabilities` now show `10`, not `5`.** #75 and
    #77 had parked the current team out of every stat row on the grounds that
    "co-manage" would not survive a three-word tile. Rendered, it does:
    *"10 / Designers co-managed on the studio team"* sits comfortably beside
    *"~1,500 / Brand assets migrated in an enterprise rebrand"*, which is
    longer. The reasoning was sound and the render disproved it.
    - **The fix was not to change `SCALE.team`.** All three rows read from one
      source now, and `team` is also interpolated into the résumé preview's
      "led 5 as Creative Director" — flipping it to 10 would have claimed he
      led ten at Beacon. The rows were repointed at `SCALE.studioTeam`
      instead, and `studioTeamLabel` was added so the number cannot travel
      without "co-managed" attached.
    - **`SCALE.team` (5) is still live and still correct** — in the résumé
      preview, the Creative Director stint ("Led a five-person design team and
      directed Sway") and the About paragraph. The two numbers now sit one
      scroll apart on the home page with different labels and no conflict: the
      stat says ten co-managed today, the paragraph below says five managed
      solo at Beacon.
    - Reverting is one line: point the three rows back at `SCALE.team` /
      `SCALE.teamLabel`.

    Verified: `tsc --noEmit` clean, `npm run build` clean at 23 pages, and the
    rendered strings read off the prerendered HTML rather than assumed.

### Later session — a copy and confidentiality pass

79. **A content pass across every surface, then the CQAP screens rebuilt on
    demo data.** Three commits, all shipped together. The site had been
    carrying a few things that were either stale, unprovable, or not ours to
    publish.
    - **Title.** The Elevance role is **Design Manager**, not Creative
      Manager, on every surface (`career.ts` drives all four). The About
      paragraph lost the sentence that existed only to explain the title
      change — it drew attention to the re-level rather than to the work, and
      the stint dates already tell that story.
    - **Carman Creative starts 2006**, not 2020, which finally agrees with
      the `EST. 2006` hero strip and `SCALE.years`.
    - **Unprovable numbers removed.** The `~60% faster turnaround` and
      `~30% higher engagement` claims came out of the Leadership page, the
      Marketing Bench case study and the résumé. The case study's **Impact
      overview row held both and was deleted rather than left half-empty**.
      Marketing Bench is now described by what it did — a self-serve
      print-on-demand platform, launched March 2023 — which needs no metric.
    - **Stamp Out Stigma is 2018** (project field *and* the flagship
      template's own `caseStudy.overview` Year row, which is a second place
      the year is typed — check both). Its `6 weeks` duration is gone, so
      `duration` became optional and `ProjectDetail`, `CapabilitiesDeck` and
      `Showpiece` now guard on it.
    - **CQAP promoted to the featured leadership band as L04**, off the
      systems shelf. This cuts against the #45 rationale for the systems tier
      (self-initiated work shouldn't borrow a client engagement's
      credibility) and is the owner's call; the card still reads
      "Self-initiated prototype". Carman OS became S02, and the drafted-out
      Workfront moved to **L05** so two projects don't share L04. `Work.tsx`
      grids four leadership cards as **2×2** (`length % 3 === 0 ? 3 : 2`),
      which is why adding a fifth would want another look.
    - **Em dashes swept from visible copy**, 439 of them. The rule and its
      one exception are in the "do not" list. Three traps: a mechanical
      comma is wrong wherever the dash introduced a **list** (a colon reads
      right) or a **second independent clause** (a period does), so the
      résumé, About, Leadership, hero and the three named case studies were
      hand-corrected afterwards; the `// 01 — Work` **eyebrows are literal
      JSX text nodes beginning with `//`**, so a comment-aware sweep skips
      them and they need doing by hand; and `CampaignFactory` **split a data
      string on an em dash**, so the sweep silently broke it (repointed to
      the comma). Testimonials were reverted — see the rule.
    - **CQAP screens rebuilt on demo data.** The five review screens and the
      cover showed a real member welcome guide: client logo, headline, member
      photograph and internal job identifiers, all legible. Replaced by
      driving the live app with a **fictional Northwind Health guide** built
      for the purpose (two pages, rendered to PDF with Playwright, plus a
      matching .docx so the package-validation check still passes), demo
      context, and two reviewer findings written and accepted. New filenames
      (`*-demo.jpg`), old files **deleted**, and the copy corrected to say
      the screens show a sample piece rather than a real review.
    - **Capture note.** CQAP keeps state **client-side only** — a second
      browser shows an empty workspace while the first holds an open review
      — so the run leaves no record in the app, and headless Playwright
      cannot be pointed at a session created elsewhere. The whole flow has to
      run inside the capturing browser. Browser-extension screenshots come
      back at CSS-pixel size (1512×715 here), well under the #48 rule, so
      Playwright at `deviceScaleFactor: 2` is the only path to 2880.
    - **A cover must be cropped, never resized, to change aspect.** Squeezing
      a 1.6 capture into 4:3 distorts the type visibly; crop a 2400×1800
      window out of the 2880×1800 frame instead.

    **Deployment note:** the live host is the **apex**, `carmancreative.com`;
    `www` 301s to it. Verifying with `curl` against `www` without `-L`
    returns a 51-byte redirect body, so every "clean" grep passes
    meaninglessly. Always follow redirects when checking the live site.

    **Still outstanding, and not a code change in this repo:** the CQAP
    prototype at `cqap.vercel.app` serves its Creative Intelligence library
    publicly, and that library renders a real enterprise brand architecture.
    The case study prints the URL as a chrome label. Gate or seed that app
    with demo data before pointing anyone at it.

    Verified: `tsc --noEmit` clean, `npm run build` clean at 22 pages, eslint
    at 71 problems (the pre-existing `// eyebrow` convention, unchanged), and
    the live apex checked for every swept term after deploy.

80. **"Creative Director" removed as a present-tense claim.** A follow-up read
    of the live site asked which surfaces still assert the title John no
    longer holds. There were more than the four first found, because most
    read from `PROFILE.titleShort` / `titleLine` rather than hard-coding it.
    Changed: `profile.ts` (`titles[]`, `titleShort` → "Creative direction",
    `titleLine` → "Creative direction / Brand and creative operations"), the
    Hero "what I do" strip and the portrait `alt`, the résumé summary's
    opening line, the About paragraph's opening line, the capabilities deck's
    cover and closing credits, the OG image's **alt and the line drawn into
    the image itself**, and the Person JSON-LD (`jobTitle` dropped, the
    description reworded).
    - **It survives where it is historically true** and should stay there:
      the Beacon 2018–2023 stint in `career.ts`, the case-study `role` fields,
      the résumé's "Held" row and its "as Creative Director" clause, and the
      About sentence that says the title was held from 2018.
    - **The `·` separator went with it** in the two places it still rendered:
      the résumé's tools list and the capabilities deck's slide counter. Both
      now use `/`, per the standing rule. Still outstanding and deliberately
      untouched: the `d0.00 · r4` spec readouts inside the `/lab` demo
      mockups, and a Premier Friends Club caption that **quotes** the real
      site's fixture formatting — changing that one would misquote the source.
    - Four smaller gaps from the same read were fixed just before this: CQAP
      had joined the leadership tier without a `roleSummary`, so its card on
      `/leadership` rendered the title twice and no description; that page's
      grid still assumed three cards; the footer had no space after its
      slash; and `visualisation` had survived the spelling sweep twice on the
      Beacon → Carelon page.

    **A verification note.** Checking the live site for `It's an alpha` found
    nothing while the line was plainly there: the apostrophe renders as
    `&#x27;`. Grep the HTML for an entity-safe fragment, or unescape first.

81. **"Creative Director" restored, and given something true to point at.**
    #80 stripped the term from every present-tense position. That was an
    over-correction, and the owner said why: the term states the **level** he
    works at, and he does not want to read as a graphic designer when the
    work — his own, his clients', and his past enterprise role — is creative
    direction.
    - **The fix was an anchor, not a hedge.** The Carman Creative stint is
      now **"Founder & Creative Director" (2006 — Present)**. He founded the
      practice and directs the creative on Colony, Friends Rehab, Special
      Forces Trust and Spike's, so the title is current, verifiable and his
      own. #80's reasoning ("asserting it contradicts the résumé") was only
      true while the term floated free; attached to Elevance it would be
      wrong, attached to his own practice it is simply accurate.
    - **One rule, applied everywhere** (the owner asked for consistency):
      title form where it labels him, discipline form inside a list of
      practice areas. The three discipline strips are the hero chip, the
      footer line and the "// what I do" strip — the ones he reworded
      himself. Everything else carries the title, including the Person
      JSON-LD `jobTitle`, restored after #80 removed it.
    - **The employment history did not move and must not.** Elevance is
      **Design Manager**; Beacon is Creative Director (2018 — 2023). The
      separation is the whole point: a reader cross-referencing LinkedIn
      finds the titles matching exactly, and the Creative Director claim
      pointing at a company John owns.
    - Also kept from #80: the `·` separator stays gone from the résumé tools
      list and the deck's slide counter.

82. **The capabilities deck still had the pre-#41 sales posture.** Checking
    one credit on `/capabilities` turned up the reason it never got swept:
    **the deck imported nothing from `profile.ts`** — every name, title,
    email and location was hard-coded — so #41's neutral pass and every
    positioning change since went around it. #41's own note that
    "`/capabilities` lost its availability sentence" was true of one
    sentence and nothing else.
    - **Removed:** a *highlighted* contact card reading "Open for /
      Retainer, Project, Fractional CD"; "Virginia Beach / Remote / Select
      hybrid" on the cover; "Remote / Hybrid" and "Hours / Mon-Fri 9a-6p
      EST" in the contact grid; and `?subject=Project%20inquiry` on the
      mailto, which the contact rule forbids.
    - **Replaced with** neutral cards that read from `PROFILE`: Based in,
      Portfolio, Social, and Practice (the emphasised card now carries the
      disciplines rather than an offer).
    - **Both deck credits** now render `{PROFILE.name} / {PROFILE.titleShort}`,
      so they follow the #81 rule automatically instead of drifting. The
      slide-02 credit had read "Creative Director & Brand Operations", a
      third variant of the title that existed nowhere else.
    - **Slide 10, "How to work with me", was cut** at the owner's call. It
      offered Project / Retainer / Fractional CD tiers with "Best for"
      framing, and it was the last place on the site selling services in the
      second person. The `Engagement()` component is deleted outright rather
      than left unimported, the `SLIDES` index lost its entry, and Get In
      Touch renumbered 11 to 10. The counter reads `SLIDES.length`, so
      nothing else needed touching. **The deck is now ten slides and
      describes the work without offering terms for it** — the same posture
      the rest of the site took in #41.

83. **The four AI Lab slides came out of the capabilities deck.** With the
    engagement slide already gone (#82), four of the deck's ten slides were
    `/lab` demos — Brand-in-a-Day OS, Style Guide That Talks Back, Campaign
    Factory, Atelier — all running on the fictional brands (Northbound /
    Verso / Halcyon). #64 had already demoted `/lab` itself as superseded by
    the real AI work on the Systems shelf, so the deck was giving 40% of its
    length to invented clients while CQAP and Carman OS sat in Work.
    **The deck is six slides now:** cover, hello, services, selected work,
    process, contact. Shorter, and every slide points at real work.
    - The four slide components lived **inside** `CapabilitiesDeck.tsx` (they
      are not the `/lab` components, which are separate and untouched), so
      removing them took 298 lines with no effect on `/lab`. Seven lucide
      icons went unused with them and were trimmed; the deck imports
      `ArrowUpRight` and `Printer` now.
    - **The Hello fact grid had a trap.** Its fourth tile read "4 AI
      creative-systems explorations" and counted exactly these slides, so
      cutting them would have left a stale number in a 2x2 grid. It now
      reads `SCALE.assets`, which means **all four tiles come from `SCALE`**
      and the deck cannot drift from the hero, About and the résumé.
    - `/lab` itself is unchanged and still serves; it is simply no longer
      quoted inside the deck.

84. **The Beacon team figure was off by one, and the error was structural.**
    `SCALE.team` was 5 and every surface said "five-person design team". The
    team reached **five people including John**, so **four designers reported
    to him**. Corrected in `career.ts` (`team: 4`) and in the four places that
    spelled it out in prose: the About paragraph, the résumé summary, the
    `/leadership` experience list, and the Creative Director stint bullet.
    - **Two counts now coexist and must not be collapsed:** the team *grew*
      from one person to five (John plus four), and he *led* four designers.
      The `/leadership` proof line states both in one sentence so a reader
      never has to reconcile a 5 against a 4.
    - `SCALE.studioTeam` (10, co-managed, current) is untouched. The #78 rule
      stands: every stat row shows the 10 with its "co-managed" label, and the
      smaller number lives in prose where the qualifier can sit beside it.

85. **Title label is now "Creative leader"; the 1,500 figure no longer rides on
    the 85,000 headcount (Nov 16 2026).** Decided with John while aligning the
    site and LinkedIn before a round of executive conversations. Supersedes #81.
    - `PROFILE.titleShort`, `titleLine`, the hero eyebrow, About and résumé
      openers, JSON-LD `jobTitle` and the OG image now say "Creative leader".
      "Creative Director" stays where it is a matter of record: the Beacon
      2018 to 2023 stint and Founder & Creative Director of Carman Creative.
      LinkedIn headline uses the same wording.
    - The rebrand is **~1,500 assets rebranded from Beacon to Carelon** on every
      surface. "Migrated" and the pairing with ~85,000 employees are gone, and
      the case study's "1,500+" is now "~1,500".
    - Marketing Bench: John led the design and managed the rebuild of the
      Beacon version into the Carelon-branded platform (added functionality,
      a BI dashboard for metrics and analytics, more self-service for sales).
    - The rebrand team of about 20 stands (roughly ten designers plus writers,
      project managers and others). LinkedIn now says so too.
    - Work page: the Systems & side projects shelf sits above the independent
      work. CQAP briefly led the featured leadership band too; **that was
      reverted in #86** because the sort fought the numbering.

86. **A copy and confidentiality pass, and three bugs it turned up.** Worked
    from a written list, on a branch, then merged.
    - **CQAP is self-initiated and says so.** Its bullet moved off the
      Elevance job and onto Carman Creative, worded as built on John's own
      time to support the reviews he was running there and designed to work
      at any organization. The `/leadership` band heading went from "Programs
      led start to finish." to **"Programs led, and tools built."**, and the
      card carries a **Self-initiated** badge driven off `client`, so any
      future self-initiated entry gets it automatically. "our standards
      library" lost the "our" everywhere.
    - **Beacon team wording settled:** a five-person creative team, four
      designers and creatives reporting. `SCALE.team` stays 4. The case
      study's Team field reads "Scaled to about 20 (a core team of 5, plus
      freelancers)".
    - **"deliverables" and "1,500+" are gone**; the Beacon case says assets
      and about 1,500. Also honour to honor, greys to grays, visualising to
      visualizing, maths to math, and friends' names on Premier Friends Club
      cut to first name and last initial.
    - **The Stamp Out Stigma statistic is sourced.** NIMH and SAMHSA, worded
      as published when the campaign ran: the creative shows 43.8 million,
      which was the figure then, while NIMH now reports about 23.1 percent.
      Citing today's number against a 2018 piece would have contradicted the
      billboard in the image directly above it.

    **Three bugs, none of them in the list.**
    1. **The footer shipped no year.** It came from `useState("")` plus an
       effect, so the prerendered HTML read "© John Carman" and only filled
       in after hydration: a no-JS visitor and any crawler saw the gap. The
       previous wording had the same hole. Computed at render now.
    2. **The leadership band had two orders.** A sort hoisted CQAP to the
       front of `LEADERSHIP_PROJECTS` while `getAdjacentProjects` read
       `projectsByTier` (file order), so the cards rendered **L04, L01, L02,
       L03** and disagreed with their own prev/next links. The sort is gone.
       **If a card ever needs to lead, move it in the array** so both readers
       see the same order.
    3. Checking a term by `grep` on the *source* is not the same as checking
       the render. The card order above looked right in `projects.ts` and was
       wrong on the page.

    **On showing a former employer's material, decided by looking rather than
    by category.** An initial pass flagged all ten Marketing Bench screens as
    internal tooling and proposed pulling them. Opening them showed that was
    wrong: the configurator is a branded ordering portal customising a
    member-facing flyer with every client field empty, and SalesHub is a
    library of sell sheets and capability sheets, all externally distributed
    material. **Showing a platform you built is showing your work.** Two
    strings did come out, by painting over them and saving under new
    filenames: three named third-party vendors in the configurable-files
    table, and an internal job code in the configurator breadcrumb. The
    proprietary typeface is no longer named anywhere; Beacon's retail faces
    stay named, since those are publicly licensed. The Beacon guideline pages
    stay: a public brand's public identity.
    **The rule: judge the artifact by what is legible in it, not by where it
    lived.**

87. **Carman OS case study rewritten for version two (2026-11-18).** The
    live tool (`carmanos.netlify.app`, source in `~/Developer/carman-os`) was
    rebuilt: Cyanotype palette, 72 prompts on ten shelves under the four
    phases, a Start here index, saved project context filled into every
    copied prompt, and new Image, Video and Motion shelves routed to
    Higgsfield. **Midjourney is gone from the tool and the case study** — the
    owner no longer uses it. (About and Résumé still list it in their tool
    stacks; left for the owner to decide.)
    - Copy: blurb, brief, process, overview, role, team, decisions, outcomes,
      reflection and every caption rewritten. **The team line is honest about
      how v2 was made:** "Concept, method and direction by John Carman;
      prompts and interface built with Claude." Role verbs moved from
      "wrote / designed and built" to "defined / audited / directed".
    - Palette swatches now the tool's own: `#0e1b2c #152740 #f4c95d #e6eef6`.
    - Frames recaptured as `*-v3.jpg` (v2 files deleted) at 1440 CSS × 2,
      from the live site, by driving headless Chrome over CDP directly — no
      Playwright on this Mac. `home-v3` 1.618, `library-v3` 1.21 (Start here +
      Synthesize, with a demo project and pins set), `library-deep-v3` 0.91
      (Video + Motion, viewport height chosen so it ends on the last full card
      row), `preview-v3` 16/10 (drawer with the project context filled in),
      `cover-v3` 2400×1800. The demo project ("Summer reading push", "A city
      library system") is placeholder data, not a client.
    - **Gotcha:** `sips -c` crops from the centre whatever `--cropOffset`
      says; to trim a frame, recapture at the right viewport height instead.

88. **Mara added as S03, the first film on the site (2026-12-03).** A
    self-initiated animated explainer (1:29) that follows one wave from a
    hurricane about 1,100 miles out to Virginia Beach. Systems shelf, after
    Carman OS. Assets in `public/work/mara/`: `mara-film-v7.mp4` (1080p,
    two-pass H.264 at ~2.9 Mbps, faststart, 34 MB), `poster.jpg` (the title
    card), `cover.jpg` (the storm), three 16:9 stills and `captions.vtt`.
    - The `video` work moment gained an optional `captions` field; when set,
      `ProjectDetail` adds a `<track kind="captions">` (off by default, in the
      player's CC menu). The film loads nothing until pressed
      (`preload="none"`), so 34 MB costs nothing on page load.
    - Team line, in the same honest form as Carman OS: "Concept and direction
      by John Carman; script, motion graphics, edit and sound built with
      Claude." Role verbs are "defined / set / directed / produced".
    - No `coverVideo` loop yet; the hero is the still storm frame. A muted
      720p excerpt can be added later if the page wants motion up top.
    - The narration is ElevenLabs (Eleven v4, voice "Daniel", stability 50,
      similarity 75). Every take of the original script whispered "she
      breaks" in vocal fry, about 9 dB under the rest of the line, which
      played as a mistake. The sandbar sentence was re-generated with a
      `[confidently]` tag in front of "she breaks", and only that sentence was
      spliced in; plain re-runs, a `[steady]` tag and caps emphasis all
      whispered it again. The tag also lifted the following line's pitch, so
      "Two days of travel" stays on the earlier take. If the narration is ever
      redone, keep that tag on that phrase.
    - Never published as v6; the first live file is v7. Bump the filename
      again if the film changes (see #50).

89. **A Visual History of Graphic Design added as S04 (2026-12-08).** A
    self-initiated 1:30 animated explainer: one vermilion mark carried through
    six eras, from Cueva de las Manos to a smartwatch. Systems shelf, after
    Mara. Assets in `public/work/visual-history/`:
    `visual-history-film-v1.mp4` (1080p, two-pass H.264 at ~3.5 Mbps with the
    master's 256k AAC, faststart, 2 s keyframes, 42 MB), `poster.jpg` (the
    title card), `cover.jpg` (the cave hands with the mark ringed), four 16:9
    stills (`inventions`, `gutenberg`, and `desktop` + `responsive` as a pair)
    and `captions.vtt`.
    - The film is built as code: one HTML page that draws any frame, rendered
      frame by frame in headless Chrome. Narration is Higgsfield's Helena
      voice, read as five chapter passages; the original music bed is
      ElevenLabs Music v2.5 via Higgsfield. The production files live outside
      this repo, in the studio's project folder.
    - `CaseStudy` gained an optional `credits` field (`note` plus items of
      work / source / href / license). When set, `CaseStudyBody` adds an
      "Image credits" block after Reflection, sources linked. This film lists
      all 22 images and textures.
    - Rights, decided by the owner on publishing: 18 of the 22 are public
      domain, CC0 or openly licensed. Four modern works are shown as short,
      credited excerpts: Müller-Brockmann's *der Film*, the Neurath/Arntz
      Isotype plate (Stanford's scan is CC BY-NC-SA), the Tokyo 1964
      pictograms (claimed by the IOC) and CERN's WorldWideWeb screen (CERN
      allows educational use with credit, not promotion). He chose to publish
      them with credits as they are. If any rights holder objects, replace
      that beat in the film and bump the filename.
    - The captions file follows the site's dash rule: the narration's em
      dashes became a colon, commas and one full stop ("…were influential. So
      were Isotype…"). The studio's own SRT keeps the originals.
    - None of the four modern works appears in the stills, cover or poster.
    - Team line, in the Mara form: "Concept and direction by John Carman;
      script, animation, edit and sound built with Claude."
    - First published file is v1. Bump the filename if the film changes (see
      #50).

### Later session — two more skills, and the skills folder fenced off from the build

90. **`web-effects` and `motionmaxxing` added to `.claude/skills/`** (same
    vendoring pattern as #28, so both load in every web session).
    - **`web-effects`** is written for this repo, not vendored. It came from
      two "effects AI won't add unless you name them" lists, which are
      vocabulary rather than installable skills: exploded view, before/after
      hero, liquid distortion, venom button, spiral gallery, particle portrait,
      image accordion, ASCII animation, 3D parallax, dither explosion, magnetic
      type, spotlight reveal, gravity headline, split-flap headline. `SKILL.md`
      is the index (what each looks like, cost, when it earns its place) plus
      the rules every effect follows, most of them lessons from this file:
      real content stays in the DOM, reduced motion gets a designed end state,
      nothing starts at opacity 0, pause off-screen, hover is never a gate,
      contrast is measured on the composited page, no negative z-index canvas,
      one hero effect per page. Each `references/<effect>.md` has markup, CSS
      and an `init(root, options)` module that returns a cleanup function, so
      it drops straight into a `useEffect`. Only the gravity headline needs a
      dependency (matter-js, lazy-loaded); the rest are vanilla.
    - **Every recipe was smoke-tested** in headless Chromium, normal and
      reduced motion, with the pointer, clicks, drags and scroll driven, and
      the frames inspected rather than just the console. That pass caught
      three real bugs, now fixed: exploded-view labels were hidden under the
      translucent plates above them (they are a flat `<ol>` pinned to each
      layer's projected edge now), the dither hero's content box overflowed
      its section (missing `box-sizing`), and spiral cards took each image's
      ratio instead of 4:5.
      The engraved hero portrait renders well as a particle portrait, which is
      worth remembering if the home hero is ever revisited.
    - **`motionmaxxing`** is vendored from `github.com/Tejashmakwana/motionmaxxing`
      at `8c8ec0f` (2026-10-06), Apache-2.0, `LICENSE` and `NOTICE` kept. It
      directs and renders motion-graphics films (launch films, promos, brand
      stings) with a GSAP runtime and scripted review gates. Copied the way its
      own `install.sh --copy` does: no `.git`, no `docs/media` (19 MB of demo
      films), so its README's images are broken links and nothing else is
      missing. 6.1 MB. Its `install.sh` only checks requirements and links the
      folder; it downloads nothing and registers no hooks. Bundled third-party
      code keeps its own terms: **GSAP is under GreenSock's no-charge license,
      not open source** (see `NOTICE`), three.js is MIT. In a cloud session it
      finds Node 22, Python 3, ffmpeg and `google-chrome` on its own; without
      `ELEVENLABS_API_KEY` it makes films with no voice or music.
    - **Tailwind was scanning `.claude/skills/`.** The folder is tracked in git,
      so Tailwind's `.gitignore` skip doesn't apply, and the vendored JS, HTML
      and CSV were generating stray utilities into the live stylesheet:
      motionmaxxing alone added ~1 KB, and the existing skills (impeccable's
      scripts, ui-ux-pro-max's CSVs) had already added ~8 KB. Added
      `@source not "../../.claude";` to `globals.css`. The stylesheet went from
      74,654 to 65,665 bytes, and every removed rule was checked against `src/`
      (78, one of them only regrouped): none is used by the site (`md:text-4xl` survives; only the
      bare `text-4xl` went).
    - **ESLint was linting the skills too**: 125 files, 531 problems, mostly
      impeccable and motionmaxxing. `.claude/**` is in `globalIgnores` now, and
      the project count is **63** (all pre-existing, in `src/`), down from the
      71 recorded in #41/#79 — the difference was impeccable's scripts.

91. **The skills now have a home outside this repo.** `.claude/skills/`
    only loads in sessions on this repo, so all ten skills were packaged as
    one plugin (`carman`) in a marketplace (`carman-skills`), which lives in
    its own private repo, `johnny5vb/claude-skills` (first push `83edf04`,
    2026-12-11; a test install straight from GitHub loaded all ten skills).
    Turned on once at the
    account level on claude.ai, it reaches chat, Cowork, every cloud Claude
    Code session on any repo, and Claude Code on the Mac through account sync
    (or `claude plugin install carman@carman-skills --scope user`). That
    repo's README is the manual and lists what was changed in the vendored
    copies: claude.ai's frontmatter allowlist, script paths rewritten from
    `.claude/skills/<name>/` to the skill's own folder, and `$` + digit
    escaped because Claude Code reads it as an argument placeholder (the
    copies here still carry that bug in three taste-skill files).
    - **The session's GitHub access can't create repositories** (403,
      "Resource not accessible by integration"); the owner creates the empty
      repo, then `add_repo` attaches it for the push.
    - Plugin skills are prefixed (`carman:web-effects`), so while the copies
      here existed each skill showed twice in sessions on this repo. They
      were removed in #92.

92. **The skill copies are gone from this repo.** All ten folders under
    `.claude/skills/` (293 tracked files) were deleted at the owner's
    request, so **`johnny5vb/claude-skills` is now the only source of
    truth**: edit a skill there, push, and every surface picks it up. Sessions
    on this repo get the skills through the account-level `carman` plugin,
    like any other project, and only once it is turned on at claude.ai.
    - **The fences stay** so a future project-only skill can't leak into the
      build: the `.gitignore` exception for `.claude/skills/`, Tailwind's
      `@source not "../../.claude";` in `globals.css`, and ESLint's
      `.claude/**` ignore. Checked with a fresh clone that has no `.claude`
      folder at all: Tailwind accepts the exclusion of a path that doesn't
      exist, and the build is clean.
    - #28 and #90 describe the copies as they were; they're history now.

93. **Field Day added as S06 (2026-12-16).** A self-initiated web app: a
    golf tournament finder for Virginia Beach and Hampton Roads, live at
    `field-day-golf.netlify.app` (source in `~/Developer/field-day`, local git,
    no remote). Systems shelf, after A Visual History (S05). Assets in
    `public/work/field-day/`: `cover.jpg` (home at 1200×900 CSS, ×2),
    `home.jpg` 1.618, `tournaments.jpg` 1.21, `course.jpg` 1.108 (Heron Ridge,
    the USGS aerial poster with the flyover buttons), `teetimes.jpg` 16/10,
    all at 1440 CSS × 2, and `phones.jpg` 2400×1500 (home, foursome results
    and an event page at 390×844 × 3, set on the app's green `#0a4230`).
    - Captured from the live site with headless Chrome over CDP
      (`Emulation.setDeviceMetricsOverride`); plain `--window-size` can't go
      below about 500 px, so phone frames need the CDP route.
    - **No Google 3D imagery anywhere in the case study.** The app's flyover
      and hole tracer run on Google's live 3D Maps, whose tiles may not be
      captured or exported. The course frame shows the poster, a public-domain
      USGS NAIP aerial, before Watch flyover is pressed. Keep it that way if
      the frames are ever redone. Site photos are Unsplash and Wikimedia.
    - Figures are as of launch and were counted from the app's data on
      2026-12-16: 40 upcoming tournaments from 11 organizers, 28 courses, 15
      booking online, flyovers on 18, hole tracer on 13, one event posting
      foursome entry. Listings drop off as they're played, so the copy says
      "at launch" rather than presenting them as live counts.
    - Team line, in the Carman OS form: "Concept, product decisions and
      direction by John Carman; research, data and interface built with
      Claude."

94. **Case studies link to the live piece; shelf thumbnails hold 4:3
    (2026-12-16).** Found checking Field Day on a phone.
    - `externalUrl` was stored on nine projects but no component ever
      rendered it, so no case study linked out. `ProjectDetail` now adds a
      last "Live" row to the hero's meta column: the bare domain (wrapping
      only at a dot), an arrow, a new tab with `noopener`. Before showing
      them, every stored URL was opened: Colony Coffee, Spike's and Stamp Out
      Stigma pointed at the old site's `/work/colonycoffee`, `/work/spikes`
      and `/work/sos`, all 404 now, so those three values were deleted.
      **CQAP's was removed on purpose** and replaced by a comment: the public
      prototype still serves a real enterprise brand library (see the open
      item under #86). Put it back only once that app is gated or seeded with
      demo data. Linked now: FRP, Special Forces Trust, Premier Friends Club,
      Carman OS, Field Day.
    - `SystemCard` thumbnails had `aspect-[4/3]` but stretched to the card's
      height (flex `align-items: stretch`), so on phones they ran from
      134×152 to 134×302 and cropped covers at the sides; Field Day's lost the
      left of its headline. `self-start` keeps every one at 4:3 (119×89 on a
      360 px phone, 153×115 at 1280), so a 4:3 cover now shows whole.

### Later session — headlines reworked off the AI tell

95. **Killed the colored-italic headline accent.** The site set one phrase in
    every headline as `<em className="font-display-wonk text-green">` — serif
    italic, recoloured green, with an animated green underline swipe under the
    hero line. That exact move (a recoloured italic word in a serif headline)
    is now one of the most recognisable tells of an AI-generated site, and the
    owner wanted it gone. Reworked to **Direction A: emphasis by tone, in one
    colour.** A two-part headline dims its setup clause (`.hl-lead`, bone at
    48% via `color-mix` on `--color-bone`, so it adapts to the light bands)
    and leaves the payoff full-strength; short headings sit flat. The green
    stays the brand accent but only in the mono eyebrows, links and UI, never
    inside a headline word.
    - A comparison artifact (current vs A tonal / B flat / C ink-rule, on the
      real headlines in the real type) was built first; the owner picked A.
    - The 27 `<em>` accents across 16 components were flattened by script
      (`<em className="font-display-wonk text-green">X</em>` → `X`), then the
      five live narrative headlines got the `hl-lead` setup-dim by hand: Hero
      (also lost the underline swipe), About, ContactCTA, and the two
      LeadershipPage headlines. Short headings (Work, Services, the
      case-study `StandardBody` headings, the `/lab` and `/capabilities`
      headings, the retired home components) are flat.
    - `.font-display-wonk` is still defined and still used for a few
      decorative italic moments in retired/lab components (the Manifesto
      numeral, CampaignFactory labels); it is no longer a headline treatment.
    - Verified on a dark ground (the hero reads setup-dim / payoff-full), the
      light About band (same tonal step holds on cream through the token), and
      a flat section heading ("Selected work."). `tsc` clean, build clean at
      23 pages. The font itself (Newsreader) was kept — the tell was the
      treatment, not the face.

96. **`DESIGN.md` and `PRODUCT.md` added at the repo root (2026-12-14).**
    Both follow impeccable's formats (the google-labs design.md spec and
    impeccable's product schema), so design skills load them on their own
    before touching the site. `AGENTS.md` now tells every agent to read them
    before visual or copy work, and `CLAUDE.md` gained one line: go straight
    to the design skill for visual tasks, and use superpowers' brainstorming
    only for multi-step builds.
    - **`DESIGN.md`** sets the North Star as **"The Monograph"** and names
      the palette **Darkroom** (`ink`), **Sea Glass** (`green`) and **Bone**
      (the light-band ground, with `bone` as the text white on Darkroom).
      Frontmatter keys match the CSS tokens, so `colors.ink` is
      `--color-ink`. It records the `t-*` type ladder, the `.section-light`
      token flip, the one shadow, the radii, the components and a do's and
      don'ts list drawn from this file's history.
    - **Settled, per the owner, and marked so critiques leave them alone:**
      mono uppercase labels, the dark ground with one green, and the reveal
      on scroll. **Section eyebrows are deliberately not settled**:
      critiques may flag them and propose alternatives, but no change
      removes them as a side effect, and the rail numbering moves with them.
    - **`PRODUCT.md`** holds audience, purpose, positioning, voice, evidence
      and principles. It points back here for the title rules rather than
      restating them, so the two files can't drift.
    - **`DESIGN.md` describes the headlines as #95 left them**: emphasis by
      tone (`.hl-lead` on the setup clause, the payoff full-strength), Sea
      Glass only in eyebrows, links and UI, and a "Tone, Not Hue" rule plus a
      don't against the old italic green accent. It was drafted before #95
      landed and corrected in the same merge, so it never shipped describing
      the retired treatment.
    - **This file still lags the code in three places**, and `PRODUCT.md`
      was written from the code: Spike's K9 Fund and Atrómitos are drafted
      out alongside EverMark and Workfront, leaving three published
      independents (Friends Rehab, Colony, Special Forces Trust); two
      testimonials are verified, not four; and `PROFILE.resumePdf` is a real
      file (`/john-carman-resume.pdf`), not `null`.

### Later session — mug and phone hero polish

37. Colony mug hover rebuilt: dark coffee with a crema ring that reflects little
    of the room (it no longer washes out to white), a damped slosh that lags
    behind the mug as it rocks, and one teardrop splash from the open side of
    the rim at the top of a swing.
38. Phones get a composed cluster instead of the drifting chain: three tight,
    overlapping rows fitted between the nav and the headline, tonal wordmark
    behind, gentle float only. Phone hero height is now min(100svh, 92vw + 10rem).
39. Red and green no longer pair up in the chrome (it read as holiday). Section
    and nav numbers are ink; the active-nav underline, section-rail dot, scroll
    progress, Work arrow and footer slash are Seafoam; the primary button
    deepens to Carbon on hover. Vermilion survives only as the contact
    headline's full stop.

### Later session — portrait hero

40. **The hero is John's portrait card with the work piled around it.** The
    tonal wordmark, the drifting chain and the phone cluster are gone. On
    Carbon, a Chalk card with the engraved portrait (grayscale, no sepia, at
    the owner's request) and his name sits at the center; the 3D client
    pieces sit in fixed slots around and over it (`stage.mjs`), with Special
    Forces Trust, CQAP and Stamp Out Stigma tucked behind and shaded darker.
    A Seafoam CC sticker and two paper tags (Carelon, Marketing Bench) ride
    on top; the Marketing Bench laptop was made smaller than first drawn, at
    the owner's request. Pieces fly in once and then float; hover or keyboard
    focus lifts a piece (one from behind comes in front), tap or click opens
    the case study, drag does not. New headline "The idea, the design and
    the system behind it", a line about John, and two buttons (See the work,
    Download résumé). The layout is copy left, stage right from 960px, and
    stage over copy below that, with the buttons on a phone's first screen.
    A poster image covers no WebGL and Save-Data. Home title is now "John
    Carman / Creative Director / Carman Creative", and the home, share-card
    and Person descriptions all read the same new line (`src/lib/seo.ts`).
    The two hero buttons are set in Instrument Sans (`font-ui`), which the
    owner picked from three tuned options; the line under the headline stays
    Newsreader; everything else keeps Newsreader
    and JetBrains Mono, and the nav is unchanged from the live site.
    `HeroWordmark.tsx` was deleted. Design doc and plan:
    `docs/superpowers/specs/2026-12-27-hero-portrait-design.md`,
    `docs/superpowers/plans/2026-12-27-hero-portrait.md`.
41. Code-review fixes to the hero: a finger's tap may wobble up to 12px and
    still open a case study; keyboard focus keeps the pile in view and shows
    a chip when the still poster is up; the label hides when its piece
    leaves the screen; the Carelon tag has Carbon lettering (AA); a lost
    WebGL context brings the still back; piece outlines are measured only
    for the checks.
42. **The hero's entrance plays on every device.** It never had: a layout
    pass that runs as soon as the scene starts put every waiting piece back
    in its slot, so the pieces started where they end, and the still of the
    finished pile hid the switch (the owner noticed it on a phone). Now
    first paint is the card alone, the scene fades in over it and the
    pieces fly in from beyond the edges (about 120px on screen, so a phone
    sees it as clearly as a desktop). The still of the whole pile closes in
    on the card when the scene can't run or is slow (over 4 s), and reduced
    motion fades the pieces in without moving them. Also fixed: on a slow
    phone the entrance clock could start negative and flash the card huge
    and upside down; and the canvas now draws at a 3x phone's full density
    (1.5x on 1x screens) so the live card's lettering matches the still.
43. **The hero pieces drop in from the top again, and the buttons match.**
    At the owner's request the entrance is a drop, as on the earlier chain
    hero: each piece falls from above the stage straight onto its slot,
    lands with a bounce and a knock askew, and settles (about 2 s in all, on
    phones and desktops alike). The earlier hero's loose spring isn't reused:
    it overshot by about half the fall, which on this layout would sink the
    lower pieces out of the stage; these bounce up off their slot instead.
    While pieces fall, the canvas's top band fades to clear so they slide
    out from under the nav rather than appearing sliced at its edge. The
    still pile's fallback reveal now runs top down to match. The two hero
    buttons are Newsreader like the rest of the hero; Instrument Sans is
    retired again and no longer loaded.
44. **Sharp leadership covers.** The home leadership cards told the browser
    their covers were 360px wide (`sizes="360px"`), but with four case
    studies they run two across and draw 513 to 816px wide on desktops (over
    2,200 device pixels on a 2560 2x screen), so a 384 or 750px file was
    stretched and looked pixelated. The hint now follows the grid's own rule
    (two or three across), and the independent rows' thumbnails ask for a
    quarter of the screen from 768px up. `node tests/home/covers.e2e.cjs`
    checks that every visible Work image loads at least as many pixels as it
    draws, from a 390 3x phone to a 2560 2x screen. Elsewhere (Leadership
    page, case studies) images already loaded at full size.
45. **Special Forces Trust recaptured.** The old cover was a 2.3:1 strip of
    the home hero, whose background is a YouTube video, so a still showed
    a flat dark band with a title. The new cover is the SFT Programs page
    (1440x1080 at 2x, 4:3, so the home row and the case study show the
    whole frame), and the case study's work is four browser-framed
    captures at 2x: the home page's mission section, How we help, Ways to
    give, and the events band. Frames are cropped at a section's top edge
    or keep the site's own fixed header; nothing is retouched. Captures
    were taken with cookies declined, after a slow scroll so lazy images
    and fade-ins had loaded, one page load at a time because Squarespace
    answers bursts with 429. The replaced `v4-cover.png`, `v2-help.png`
    and `v2-give.png` are removed; the older unused captures are left.
46. **"See the work" fits on the first screen of a phone.** The phone pile
    was sized to leave 330px for the copy, but the copy under it runs
    335px plus 76px under the nav, so the button sat about 80px below the
    first screen on iPhone 12 to 16 and Galaxy-sized phones (the old check
    measured 390x844, a screen size, not the 664px Safari shows). The pile
    now takes 100svh less 427px, with a 200px floor: on an iPhone 14 it is
    256px wide instead of 361px, and the button ends 16px above the
    toolbar. Tall phones (Pixel 7) keep the full-width pile; the iPhone SE
    keeps a 200px pile and still needs a 48px scroll. The browser check now
    uses six real visible-area sizes, 360x650 to 430x746.
47. **The card lands first, and the drop no longer stutters.** The pieces
    waited hidden until their turn, so the first frame each one showed was
    also the frame the GPU built its shaders and uploaded its textures:
    the drop paused for a moment per piece and each piece popped in
    partway down, which read as a blip. The scene now draws everything
    once into a single pixel before it reports ready and waits for the GPU
    to finish, so that work happens while nothing moves (a browser check
    confirms the GPU's shader, texture and shape counts are the same when
    the drop starts and after it settles). At John's request the entrance
    is now in two beats: the portrait card drops into place first (a CSS
    animation on the still, with a bounce; a fade under reduced motion),
    and the scene's clock and the live layer wait until it has landed
    before the pieces fall. The still pile's reveal waits for it too. The
    live layer's fade is 200ms, since it matches the still card exactly.
48. **Creative Director, capital D.** The portrait card's line now reads
    "Creative Director, Virginia Beach". Both stills were regenerated
    (`poster-card-v2.webp`, `poster-v3.webp`; the old files are removed so
    caches let them go). The same fix went into `Intro.tsx`, which no page
    renders. The About heading ("Creative direction, built for
    complexity") names the discipline, not the title, and is unchanged.

### Later session — layout and rhythm

49. **One measure, one rhythm, a different shape per section.** Approved
    from preview PR #6. Content stops growing at 1440px through a shared
    gutter (`--gutter` in `globals.css`), so the nav, hero and every section
    start on one left edge at any width; at 1920 the hero used to start
    196px right of everything else. Past 1440 the hero holds its 1440
    composition (headline 66px, stage 806px). Section padding comes from
    three named steps (`.band`, `.band-follow`, `.band-sub`; 8rem at most,
    down from 10rem). Home sections were recomposed: every heading starts at
    the first column (About and Practice had theirs a third of the way in);
    independent rows end on the picture; self-initiated work is an unboxed
    thumbnail shelf; About leads with its heading on phones too; Practice is
    hairline rows with every detail line visible (they had appeared only on
    mouse hover, behind a "+" that did nothing); Contact is one unboxed
    row, with the email no longer breaking mid-word on phones. DESIGN.md's
    Layout section and component list describe the new rules. Still to do:
    the leadership page's section headings sit in a narrow left column.

50. **Leadership page on the same layout.** Approved from preview PR #7.
    The intro headline and every section heading start on the shared left
    edge with the label above and the content below at full width (the
    `Block` helper in `LeadershipPage.tsx` no longer has a sticky narrow
    label column). Sections use the named spacing steps; Philosophy takes
    `band-follow` only when References renders above it. Experience runs in
    newspaper columns (2 from 640px, 3 from 1024px), Proof in hairline rows
    (2 columns from 1024px), the four principles side by side from 1024px,
    and References (`Testimonials.tsx`) has its label above the quotes.
    Featured covers now use the home page's two-up `sizes`, so they no
    longer load a third-width image. Copy unchanged. The page is about 15%
    taller on desktop, from headings on their own rows and home-sized cards.

51. **Résumé panel readable.** The owner found the dark text on the home
    page's Seafoam résumé panel hard to read: Carbon on Seafoam measures
    4.5:1, the bare minimum, at 10 to 14px. Of three mocks (a lighter
    Seafoam, a new deep green with light text, or exact Seafoam with the
    list on a Chalk card), the owner picked the Chalk card: the summary list
    now sits on `.brand-card` (globals.css) at 14:1, the heading stays on
    the Seafoam, and the intro line went from 14px to 17px. The lighter
    Seafoam was ruled out by the brand rule that Seafoam is never tinted.

### Later session — dealt-card section transitions

52. **Dealt-card transitions.** The owner shared a reel of section
    transitions and picked the "dealt card": the next section slides up
    over the last as a card, tilted a little, straightening as it lands.
    Built at the three home chapter breaks where the ground changes (About,
    Practice, Contact) with `DealtCard.tsx` (`Pin` holds the outgoing
    section once its bottom meets the bottom of the window; `DealtCard`
    slides the next one over it) and the `.dealt-*` rules in `globals.css`.
    Details in DESIGN.md (Components, Dealt-card transitions); the upward
    shadow is a documented exception to the Flat Plate Rule. Reduced motion
    and print get the page exactly as before (checked: same height, same
    section positions, same pixels as live). The pins broke anchor jumps,
    so `SmoothScroll.tsx` now measures targets with pins and turns off
    (`flowTop()`), and also handles the nav's same-page `/#…` links, pages
    opened with a hash, and Back/Forward; every jump lands at the section's
    top edge, as on live. `About` gained `bg-ink` so its card face is
    opaque (the same Chalk as before).
    A curved-edge version (the reel's other option: the next section's top
    edge pulled up into a hill that flattens as it lands) was built and
    previewed on the same PR; the owner judged it took away more than it
    added and went back to the card. It survives in the branch history
    (commit aadd472, reverted) if it is ever wanted.

### Later session — the hero loads the same way every time

53. **Smooth hero loading.** The owner asked for the hero to load smoothly
    every time. Measured first (cold and repeat visits, desktop and a
    throttled phone, unthrottled, 4G and slow 4G, plus frame-by-frame video),
    which found four causes, each now fixed and pinned by a browser check in
    `tests/hero/hero.e2e.cjs`:
    - **The headline's rise and the nav logo's arrival ran on framer-motion
      from hydration**, so they started at a different moment each visit and
      froze while the 3D scene was being built (on a repeat visit the
      headline sat still for about 650ms, then jumped). Both are now plain
      CSS (`.hero-rise`, `.nav-mark-in`, `.nav-word-in`), starting with the
      page, never stalled; reduced motion holds them still. This also
      removes the headline and logo from the reduced-motion hydration
      mismatch noted under entry 25, and the logo is no longer invisible
      without JavaScript.
    - **On a slow connection the card dropped before its picture arrived**
      and popped into view near the end of its bounce. `holdCardForPicture`
      (inline, first thing in `layout.tsx`'s body) holds the card's CSS drop
      at its start until the picture is decoded; the scene's build waits for
      the card to be moving (`cardMoving`), since restarting the drop needs
      the page.
    - **The pieces' pictures were not waited for**: on 4G one could upload
      mid-drop (a stall, and the piece landing blank). `scene.js` now counts
      every picture (`picture()`, the mug's label) and the warm-up waits for
      all of them.
    - **The scene's files came in three waves** (code and data, then the
      portrait, then the pictures) and were heavy. `fetchScene` starts them
      all at once; the logo pictures moved out of the data file
      (`logos-v1.json`, 652KB over the wire, removed) into WebP files
      (`public/hero/logos/*-v1.webp`, next to `logos-v2.json`, 55KB of
      outlines), and the portrait and mug label gained WebP copies
      (`portrait-hero-v3.webp`, `colony-logo-v1.webp`), all re-encoded at
      quality 88 (41 to 46 dB, indistinguishable at their size). The old,
      unused `Hero.tsx` still names the portrait JPEG, so the JPEG stays. The still pile's
      4 s now count from the page opening rather than from hydration, and
      the still asks for high fetch priority.
    On slow 4G the live scene is now ready about 2 s sooner (12.5 s here,
    against 14.6 s), and the still about a second sooner. This machine
    renders WebGL in software, so absolute times are slow; the orderings
    and the absence of stalls are what the checks pin.
    Also: the phone hero copy now sits on the shared gutter (it was 5px in
    from every section below, on its own `px-6`); a check pins it at 360,
    390, 430 and 599px. Tablets (600 to 959px) still center the copy in a
    640px column, by design so far.

### Later session — the tablet hero on the gutter

54. **Tablet hero copy on the gutter.** At the owner's request the hero copy
    between 600 and 959px no longer sits in a centered 640px column (it was
    19 to 164px in from every section below); it sits on `--gutter` like
    the phones and the desktop, so the headline, line and buttons start on
    the nav logo's edge at every width. The stage stays centered above it.
    The headline and line already cap their own measure, so nothing runs
    long. The alignment check in `tests/hero/hero.e2e.cjs` now covers 600,
    768, 834 and 959px as well.

### Later session — two hero checks

55. **The hero entrance waits for the hero itself.** A page opened at
    `/#work` (the nav's Work link from any other page) played the entrance
    out of sight: the scene's IntersectionObserver starts drawing 120px
    before the hero scrolls in, and the same flag gated the entrance clock,
    so with the hero just above the window the pieces dropped unseen and a
    visitor scrolling up found the pile already settled. A second observer
    with no head start now gates the clock (`scene.js`); its margin is
    `-1px`, because with no margin Chrome reports a hero whose edge only
    touches the window as intersecting. Drawing keeps its 120px start.
    - **The hero checks fit a machine with no GPU.** Under software
      rendering each frame of the 1440x900 canvas takes about 420ms (710ms
      at 2x), and the entrance clock advances at most 50ms a frame, so the
      2 s entrance takes 25 to 30 s of wall time (about 45 s at 2x). The
      settle budget is 60 s now (it catches an entrance that never settles,
      not a slow one); "loaded scrolled down" asserts the hold and that the
      first piece falls after the hero comes into view, where it used to
      give 15 s and assert neither; and the density checks read the canvas
      once the scene is ready, since layout sets the density before the
      entrance starts.

### Later session — the tap and first-paint checks

56. **Two more hero checks that failed in a GPU-less container, and the
    hero was not at fault in either.**
    - **"tap opens case study" failed once and would not fail again** in 17
      instrumented runs (idle, every core busy, two full suites). The
      suspect, a press timed over 600 ms, is ruled out: Playwright's
      Chromium tap sends touch start and end together and the browser stamps
      both on arrival, so the scene measured 0 to 4 ms even when the events
      reached the page a second late. The tap and finger-jitter checks now
      say why when no case study opens: whether the press hit a piece, its
      length by the events' stamps, how far it moved, and whether the scene
      asked for the page and it came late or never. For a finger, pointer
      capture is no sign of a hit (browsers capture every touch); the
      scene's grabbing cursor is.
    - **"first paint shows the portrait card alone"** read the card 1.6 s
      after DOMContentLoaded. With scripts off that event fires before the
      stylesheet applies, and the CSS drop starts only once it has, so on a
      busy machine the card was still landing (reproduced by holding the
      stylesheet back 800 ms). It now waits for the load event, checks the
      drop is `hero-card`, and polls until the drop ends. Waits that run
      inside the page (`waitForFunction`) never answer with scripts off.
      A route set after `open()` changes nothing, since `open()` has already
      loaded the page; set it on a fresh context first.
    - Don't make the entrance faster under software rendering by lifting
      its 50 ms-a-frame cap (entry 55): real screens draw a frame in about
      16 ms, and the cap is what stops a slow frame from making the pieces
      jump.
    - A background server in a cloud session stops after 30 minutes and a
      full suite takes about 27, so for repeated runs start it detached
      (`setsid nohup npx next start -p 3100 &`) and stop it by its PID.

### Later session — The Pirate Coast

57. **The Pirate Coast added as S07 (2026-12-30).** A self-initiated scroll
    film about the pirates of Hampton Roads and the Outer Banks, 1700 to
    1719, live at `pirate-coast.netlify.app` (source in the private repo
    `johnny5vb/pirate-coast`). Systems shelf, after Field Day. Assets in
    `public/work/pirate-coast/`: `pirate-coast-film-v1.mp4` (the whole
    scroll recorded frame by frame at 1920×1080, 24 fps, with the site's own
    sound mixed in; no captions, since nothing is narrated), `poster.jpg`
    (the dive toward the painting), `cover.jpg` (the hall with the title,
    1200×900 CSS ×2), five stills at 1440×810 CSS ×2 (`ch1`, `fight`,
    `graveyard`, `finale`, `overlay`), `keyframes-ch2.jpg` (chapter II's four
    painted keyframes, 2×2, 1.718) and `phones.jpg` (2400×1500, three iPhone
    frames on the site's own ink `#0f0b08`).
    - **Authorship, stated plainly on the page.** The 3D museum hall, the
      scroll engine and the three ambient sound beds come from uberdesigner's
      build kit for a Course of Empire scroll film, used as shipped. The
      story, words, picture research, keyframes and the three chapter films
      are new. The team line says so; keep it if the case study is edited.
    - **Generated frames are labeled as such.** Each chapter film is one
      Kling 4.0 take through keyframes: real paintings (Monamy, Ferris,
      Bradford, Pyle) plus Nano Banana 3 frames painted after Ellms's 1837
      engravings and Schoonover's 1922 Blackbeard. Captions and the Image
      credits name the originals; nothing generated is presented as a period
      picture.
    - Stills come from the local build with the timeline posed at a chosen
      moment (`window.__hero3d.pose`), the film frame decoded, the hall
      frozen and every text fade run to its end. Mid-move film frames ghost
      (two images blended), so pick still frames by eye: the fight still is
      28.9 s, where the take holds.

