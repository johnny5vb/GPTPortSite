# Portrait Hero Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the drifting 3D chain hero with John's engraved portrait card at the center of a fixed, layered pile of the live 3D project pieces, plus the new headline, line, buttons and home metadata.

**Architecture:** A pure stage module (`stage.mjs`) owns the 800 by 740 stage frame, the slot table and all stage-to-world math, so the pile scales as one unit and can be unit-tested with `node --test`. `scene.js` keeps building the pieces but places them from the slots, adds the portrait card, the CC sticker and two tags (built in `card.js`), and loses the drift loop, phone cluster, wordmark, cursor brush and scroll kick. `HeroObjectsClient.tsx` becomes a two-column / stacked responsive layout with a still poster that shows until the scene reports ready.

**Tech Stack:** Next.js 16 (App Router), React, Tailwind v4, three.js 0.170, framer-motion, Playwright (preinstalled, `require('playwright')`), `node:test`, `sharp` (already in node_modules).

**Spec:** `docs/superpowers/specs/2026-12-27-hero-portrait-design.md`. Approved mockups: `docs/superpowers/specs/assets/hero-portrait/mockup-{360,390,768,1024,1440,1920}.png`.

## Global Constraints

- Work in `/home/user/site-live` on branch `claude/hero-mug-polish` (draft PR #4). Never push to `main`, never run a Netlify production deploy.
- Public repo: no employment situation or intentions in code, comments, commits or PR text.
- Visible copy: `/` separators, no em dashes, US spelling, no period at the end of the headline.
- Headline (h1), exact: `The idea, the design and the system behind it`
- Line below, exact: `Work that holds up, from logo to launch. I'm John Carman, a creative director and designer in Virginia Beach making brand identities, campaigns, websites and the systems behind them.`
- Buttons, exact: `See the work` (primary, `href="#work"`) and `Download résumé` (secondary, `PROFILE.resumePdf`).
- Home title, exact: `John Carman / Creative Director / Carman Creative`
- Home description, exact: `John Carman is a creative director and designer in Virginia Beach making brand identities, campaigns, websites and the systems behind them. See the work.`
- Breakpoints: two columns at 960px and up. Stage width `min(56vw, 820px, (100svh - 130px) * 800 / 740)` at 960+, `min(86vw, 620px)` from 600 to 959, `min(100vw, 640px, (100svh - 330px) * 800 / 740)` below 600. Content capped to a centered 1440px column.
- Carbon text on Seafoam for the primary button and the Carelon tag; on the Carbon hero the primary button hover is Chalk with Carbon text.
- Motion elements never start at opacity 0; reduced motion shows the final arrangement, static.
- Accessibility: AA contrast, no h4/h5, keyboard access to every piece's case study (the existing visually hidden link list).
- Commit footer on every commit:
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` and
  `Claude-Session: https://claude.ai/code/session_018bAvh57xm3Q92nomnNn4cf`

## Review Focus

1. Phone rotated mid-visit (390 by 844 to 844 by 390 and back): the pile re-lays out, every piece and tag stays inside the canvas, nothing is left at old positions. Test in Task 2.
2. Tap on a phone: a tap on a piece opens its case study; a drag does not. Test in Task 3.
3. Keyboard: tabbing to a hidden piece link highlights that piece, and a piece behind the card comes in front while focused. Test in Task 2.
4. Page loaded already scrolled down (back navigation): when the hero scrolls into view the pile is settled, not stuck mid-entrance. Test in Task 2.
5. Card caption drawn before Newsreader loads: the caption must be drawn after `document.fonts.load` resolves, never in a fallback face. Pinned in Task 2, Step 3.

---

### Task 1: Stage frame, slots and math

**Files:**
- Create: `src/components/hero-objects/stage.mjs`
- Create: `tests/hero/stage.test.mjs`
- Modify: `package.json` (add script `"test:hero": "node --test tests/hero/"`)

**Interfaces:**
- Produces (all named exports of `stage.mjs`):
  - `STAGE = { w: 800, h: 740 }`
  - `MARGIN = 64` (stage units of canvas bleed on every side, 8% of the stage width)
  - `FRAME = { x0: -64, y0: -64, w: 928, h: 868 }` (what the canvas covers, in stage units)
  - `CARD = { x: 220, y: 80, w: 370, h: 470, rot: -4 }`
  - `SLOTS: Record<string, { x: number, y: number, w: number, rot: number, layer: 'behind' | 'front' }>` with exactly the spec's slot table; the CC sticker key is `mark`.
  - `FRONT_ORDER = ['fd', 'teeth', 'carelon', 'keys', 'laptop', 'pfc', 'colony', 'mark']` (lowest first)
  - `TAGS = [{ on: 'carelon', text: 'Carelon', x: 20, y: 430, rot: -8, tone: 'seafoam' }, { on: 'laptop', text: 'Marketing Bench', x: 580, y: 660, rot: 4, tone: 'chalk' }]`
  - `FACE = { x: 345, y: 165, w: 130, h: 150 }` (portrait face area no front piece may cover)
  - `Z = { wall: -0.6, behind: -0.32, card: -0.16, front0: 0.04, frontStep: 0.045, hoverLift: 0.38, hoverBehind: 0.5, tag: 0.06 }`
  - `zFor(key: string) => number`: `Z.behind` for behind slots; `Z.front0 + FRONT_ORDER.indexOf(key) * Z.frontStep` for front slots.
  - `unitsPerStage(z: number, view: { hw: number, camZ: number }) => number`: world units per stage unit on the plane at depth `z` = `(2 * view.hw / FRAME.w) * (view.camZ - z) / view.camZ`.
  - `stageToWorld(x: number, y: number, z: number, view: { hw, hh, camZ }) => { x, y }`: the point on plane `z` that projects to stage point `(x, y)`.
  - `worldToStage(x: number, y: number, z: number, view) => { x, y }`: the inverse.
  - `rectInside(r, bounds, tol = 0) => boolean` and `rectsOverlap(a, b) => boolean` for `{ x, y, w, h }` rects.

- [ ] **Step 1: Write the failing tests** in `tests/hero/stage.test.mjs` (`import test from 'node:test'; import assert from 'node:assert/strict';`), with `const view = { hw: 2, hh: 2 * 868 / 928, camZ: 6.5 }` (the canvas has the frame's aspect):
  - `frame center maps to world origin`: `stageToWorld(400, 370, z, view)` is `{ x: 0, y: 0 }` (within 1e-9) for `z` in `[0, -0.32, 0.3]`.
  - `frame corner maps to view corner at z 0`: `stageToWorld(-64, -64, 0, view)` equals `{ x: -2, y: view.hh }` within 1e-9.
  - `worldToStage inverts stageToWorld`: for points `(0,0)`, `(220,80)`, `(760,700)` at `z = 0.3`, the round trip is within 1e-9.
  - `unitsPerStage shrinks with depth`: `unitsPerStage(0, view) === 4 / 928`; `unitsPerStage(view.camZ / 2, view)` is half of that.
  - `layers stack behind card behind front`: every behind key's `zFor` < `Z.card` < every front key's `zFor`, and `zFor` strictly increases along `FRONT_ORDER`.
  - `every slot sits inside the frame`: for each slot, `x >= FRAME.x0`, `y >= FRAME.y0`, `x + w <= FRAME.x0 + FRAME.w`.
  - `tags point at existing slots`: every `TAGS[i].on` is a key of `SLOTS`.
- [ ] **Step 2: Run** `npm run test:hero`. Expected: FAIL, cannot find module `stage.mjs`.
- [ ] **Step 3: Implement `stage.mjs`** with the exports above. `stageToWorld`: `ndcX = (x - FRAME.x0) / FRAME.w * 2 - 1`, `ndcY = 1 - (y - FRAME.y0) / FRAME.h * 2`, scale both by `(camZ - z) / camZ` times `hw` and `hh`. Slot values, verbatim from the spec: sft 610,110,150,14 behind; cqap 100,56,130,-14 behind; sos 640,360,150,-10 behind; mark 520,56,104,12 front; keys 280,12,100,-8; carelon 10,210,240,-10; laptop 460,430,300,6; teeth 550,260,150,16; pfc 170,545,140,-12; colony 360,560,118,4; fd 100,520,96,14 (all front).
- [ ] **Step 4: Run** `npm run test:hero`. Expected: all 7 tests PASS.
- [ ] **Step 5: Commit** `stage.mjs`, the test and `package.json`: "Stage frame and slot math for the portrait hero".

### Task 2: The scene places the pile around the portrait card

**Files:**
- Create: `src/components/hero-objects/card.js`
- Modify: `src/components/hero-objects/scene.js`
- Create: `tests/hero/hero.e2e.cjs` (scene checks; Task 3 adds layout checks to the same file)
- Copy: `public/brand/portrait-hero-v3.jpg` and `public/brand/logo-mark.svg` are already public; no new assets in this task.

**Interfaces:**
- Consumes: everything from Task 1.
- Produces:
  - `card.js` exports `portraitCard({ url: string, fontDisplay: string, name: string, role: string, w: number, h: number }) => Promise<THREE.Group>` (Oat card, rounded corners, portrait blended onto Oat over the top 84% cropped from the top center, caption at the bottom in Newsreader 500/400); `markSticker({ url: string }) => Promise<THREE.Group>` (flat disc, Seafoam CC mark); `tagObject({ text: string, tone: 'seafoam' | 'chalk', fontDisplay: string }) => THREE.Group` (rounded acrylic tag with a punched dot; seafoam tone = `#3b9a7e` with `#202524` text, chalk tone = `#f5f4ef` with `#202524` text).
  - `mountHeroScene({ host, label, items, logos, assets: { frpLogo, colonyLogo, portrait, mark }, fontDisplay, onOpen, onReady, poster = false }) => () => void`. The `wordmark` parameter is removed.
  - On `host`: `data-rects` = JSON array of `{ key, x, y, w, h }` in stage units, one per piece (including `mark`) plus `{ key: 'card', ... }`, written after every layout and once the entrance has settled. `data-hover` = the hovered piece key or `""`. `data-settled="1"` once the entrance has finished (immediately under reduced motion). In poster mode `data-poster="ready"` after the first settled frame.

- [ ] **Step 1: Write the failing e2e checks** in `tests/hero/hero.e2e.cjs` (CommonJS, `require('playwright')`, base URL from `process.argv[2]`, default `http://localhost:3100`; prints `PASS name` / `FAIL name: detail` per check and exits 1 on any failure). Each check loads `/`, waits for `#top [data-settled="1"]` (15 s timeout), then reads `data-rects`:
  - `pieces inside canvas @WxH` for 360x740, 390x844, 768x1024, 1440x900, 1920x1080: every rect satisfies `rectInside(r, FRAME, 2)` (re-implement the 3-line helper in the file; do not import ESM).
  - `face clear @1440x900`: no rect whose key is a front slot overlaps `FACE`.
  - `behind pieces behind card`: rects for `sft`, `cqap`, `sos` exist and each overlaps the card rect (they are tucked behind it).
  - `rotation relayout`: at 390x844, settle, set viewport 844x390, wait 600 ms, set back to 390x844, wait 600 ms; every rect inside `FRAME` (tol 2) and each piece within 3 stage units of its first reading.
  - `keyboard focus pops behind piece`: press Tab until the focused element's text starts with `Special Forces Trust`; `data-hover` becomes `sft` within 500 ms.
  - `reduced motion is settled at once`: with `reducedMotion: 'reduce'`, `data-settled="1"` appears within 1500 ms of navigation, and every rect is within 3 units of the 1440x900 normal-motion reading.
  - `loaded scrolled down`: open `/#work`, wait 4 s, scroll to top, wait 300 ms; `data-settled="1"` and rects within 3 units of the normal reading.
- [ ] **Step 2: Build and run the checks.** Run: `npm run build && (npx next start -p 3100 &) && sleep 6 && node tests/hero/hero.e2e.cjs`. Expected: every check FAILs (no `data-settled`).
- [ ] **Step 3: Implement `card.js`.** Canvas textures at 2x the card's pixel size at 1440 wide; draw the caption only inside an `async` that first awaits `document.fonts.load('500 40px ' + fontDisplay)` and `document.fonts.load('400 40px ' + fontDisplay)`. The portrait blend: fill Oat `#e8dcc8`, draw the image with `globalCompositeOperation = 'multiply'`. Card thickness 0.012 world units at unit scale; it does not cast a hover lift.
- [ ] **Step 4: Rework `scene.js`.**
  - Delete: `COPIES`, `TIGHT`, `MOVE`, `HOLD`, `easeIO`, `CLUSTER`, `CLUSTER_H`, `loop`, `place()`, `view.narrow`, `view.cy`, the neighbour springs, the cursor brush block in `step()`, the scroll listener, the wordmark parallax and the `wordmark` parameter.
  - At boot, for each piece measure its unit box once: group at scale 1, rotation = `PIECES[key].r` with `r.z -= slot.rot * Math.PI / 180` (CSS degrees are clockwise), `Box3.setFromObject` → store `b.box = { w, h, cx, cy }`.
  - `layout()`: `camZ = 6.5`, aspect from the host, set `view = { hw, hh, camZ }`, then `homes()`.
  - `homes()`: per piece, `z = zFor(key)`, `k = unitsPerStage(z, view)`, `b.size = slot.w * k / b.box.w`, home = `stageToWorld(slot.x + slot.w / 2, slot.y + slot.w * b.box.h / b.box.w / 2, z, view)` minus `(b.box.cx, b.box.cy) * b.size`. Place the card the same way from `CARD` at `Z.card`, and each tag from `TAGS` at `zFor(on) + Z.tag`; each frame a tag's position adds its piece's offset `b.p - b.home`.
  - `mark` is a body flagged `deco: true`: it floats but is never picked, never hovered and never opens anything. It is not in `items`.
  - Picking raycasts the pieces and the card; if the nearest hit is the card, the result is `-1`.
  - Hover target depth: `Z.hoverBehind` for a behind piece, `home.z + Z.hoverLift` for a front piece. Set `host.dataset.hover`.
  - Float on every size (none under reduced motion): `hx += 2 * k * sin(t * 0.45 + i * 2.3)`, `hy += 4 * k * sin(t * 0.7 + i * 1.7)`, rotation z `+= 0.03 * sin(t * 0.5 + i * 1.3)`.
  - Entrance (skipped under reduced motion and in poster mode): the card scales from 0.94 to 1 over 400 ms; each piece starts at its home pushed 90 stage units outward from the stage center with an extra ±0.4 rad spin and goes live at `250 + FRONT_ORDER-or-slot index * 70` ms; total within 1.2 s, then `data-settled="1"`. The entrance clock only advances while the hero is visible, so a page loaded scrolled down settles when it comes into view.
  - Drag and fling stay; on release the piece springs back to its home.
  - Pieces behind the card render slightly dimmer and less saturated than front pieces (as in the mockup), for example by lowering their materials' `envMapIntensity` and color value by about 20%.
  - Lighting for Carbon: hemisphere ground color `0x202524`; wall `ShadowMaterial({ color: 0x000000, opacity: 0.35 })`; keep the key and fill lights, tune by eye against the mockup.
  - `writeRects()`: project each piece's world `Box3` (and the card's) corners through the camera to NDC, convert to stage units with the frame, write `data-rects`. Call it after `layout()` and after settling.
  - Poster mode: no entrance, no float, transparent clear color; after the first settled frame set `data-poster="ready"`.
- [ ] **Step 5: Wire the minimum in `HeroObjectsClient.tsx`** so the scene mounts: pass `assets.portrait = "/brand/portrait-hero-v3.jpg"`, `assets.mark = "/brand/logo-mark.svg"`, drop the `wordmark` prop. (Task 3 does the layout.)
- [ ] **Step 6: Rebuild and run** `node tests/hero/hero.e2e.cjs`. Expected: all Task 2 checks PASS. Also run `npm run test:hero` (PASS) and `npx tsc --noEmit` (no output).
- [ ] **Step 7: Commit** `card.js`, `scene.js`, `HeroObjectsClient.tsx`, the e2e file: "Place the hero pieces around the portrait card".

### Task 3: Responsive hero layout, copy, poster and fallbacks

**Files:**
- Modify: `src/components/hero-objects/HeroObjectsClient.tsx`
- Delete: `src/components/hero-objects/HeroWordmark.tsx`
- Modify: `src/app/globals.css` (one rule)
- Create: `scripts/hero-poster.cjs`
- Create: `public/hero/poster-v1.webp` (generated)
- Modify: `tests/hero/hero.e2e.cjs` (layout checks)

**Interfaces:**
- Consumes: `mountHeroScene` and the `data-*` attributes from Task 2.
- Produces: the stage element carries `data-stage`; the copy block carries `data-copy`; the poster `<img>` carries `data-poster-img`.

- [ ] **Step 1: Add the failing layout checks** to `tests/hero/hero.e2e.cjs`:
  - `no sideways scroll @WxH` for all 8 sizes (360x740, 390x844, 430x932, 768x1024, 1024x768, 1280x720, 1440x900, 1920x1080): `document.documentElement.scrollWidth <= innerWidth`.
  - `stage clear of copy @WxH` for the same sizes: the `[data-stage]` and `[data-copy]` rects do not overlap; below 960 wide the stage bottom is at or above the copy top.
  - `headline text`: `h1` text equals the exact headline.
  - `buttons on first screen @390x844`: both buttons' bottoms `<= 844`.
  - `poster without WebGL`: `addInitScript` makes `HTMLCanvasElement.prototype.getContext` return `null` for `webgl`, `webgl2`; after 3 s `[data-poster-img]` is visible (computed opacity `1`, `naturalWidth > 0`) and `#top canvas` does not exist.
  - `poster on save-data`: `addInitScript` defines `navigator.connection = { saveData: true }`; after 3 s the poster is visible and there is no canvas.
  - `tap opens case study`: context with `hasTouch: true, isMobile: true` at 390x844; after settle, tap the center of the `carelon` rect (converted from stage units to page pixels via the canvas rect and `FRAME`); the URL ends with `/work/beacon-carelon-transformation` within 3 s.
- [ ] **Step 2: Run** them. Expected: the new checks FAIL (wordmark layout, no poster).
- [ ] **Step 3: Rebuild the section** in `HeroObjectsClient.tsx`:
  - `<section id="top" className="section-dark relative overflow-hidden bg-carbon">` containing a `mx-auto max-w-[1440px]` grid: one column below 960 (stage first), `min-[960px]:grid-cols-[minmax(0,1fr)_auto]` above, `items-center`, gap at least `4vw`, top padding clears the fixed nav (96px desktop, 76px phone).
  - Stage `<div data-stage>`: `relative aspect-[800/740] [container-type:inline-size]` and the three width expressions from Global Constraints. Inside it, the poster and the canvas host, both `absolute inset-[-8cqw]` (the 64-unit bleed). The section's `overflow-hidden` keeps the bleed from scrolling sideways.
  - Poster: `next/image`, `src="/hero/poster-v1.webp"`, `fill`, `alt=""`, `priority`, `sizes="(min-width: 960px) 56vw, 100vw"`, `data-poster-img`; it fades out only when `onReady` fires (a `live` state). Remove the old `.finally(() => setReady(true))` so a failed or skipped mount keeps the poster.
  - Skip mounting the scene when `navigator.connection?.saveData` is true. Pass `poster: new URLSearchParams(location.search).has("poster")`.
  - Copy `<div data-copy className="relative z-10 ...">`: the h1 (`font-display font-medium text-balance`, `text-[clamp(38px,4.6vw,76px)] leading-[1.04]`), the line (`text-[clamp(17px,1.45vw,21px)] leading-[1.5] text-chalk/80 max-w-[24em]`), and the two buttons: primary `btn-brand rounded-full px-[22px] py-[15px] font-display text-[17px] whitespace-nowrap`, secondary the same shape with `border border-chalk/35 text-chalk hover:border-chalk`. Between 960 and 1180 wide the buttons drop to `text-[15px] px-4 py-[13px]` so they stay on one line.
  - The h1 enters with a 24px rise (framer `initial={{ y: 24 }}`, no opacity), skipped under reduced motion.
  - Hover label on Carbon: Chalk text with a Carbon glow (`rgba(32,37,36,.95)`).
  - Keep the visually hidden piece link list unchanged.
  - Remove the wordmark element and import; delete `HeroWordmark.tsx`.
- [ ] **Step 4: Add the hover rule** to `globals.css` after `.btn-brand:hover`: `.section-dark .btn-brand:hover { background: var(--color-chalk); color: var(--color-carbon); }`.
- [ ] **Step 5: Write `scripts/hero-poster.cjs`**: launch Chromium at 1440x900, `deviceScaleFactor: 2`, open `<base>/?poster=1`, wait for `#top [data-poster="ready"]`, screenshot the canvas host element with `omitBackground: true`, convert with `sharp` to WebP quality 82 at `public/hero/poster-v1.webp`. Run it against the local build and commit the output.
- [ ] **Step 6: Rebuild and run** `node tests/hero/hero.e2e.cjs`. Expected: every check PASS. Then `npx eslint src/components/hero-objects scripts tests` (clean; if `require` in `.cjs` files is flagged, add `tests/**` and `scripts/**` to the ignores in `eslint.config.mjs`) and `npx tsc --noEmit`.
- [ ] **Step 7: Commit** the client, the CSS, the script, the poster, the deleted wordmark and the checks: "Lay out the portrait hero for every screen size".

### Task 4: Home metadata and structured data

**Files:**
- Modify: `src/app/page.tsx`
- Modify: `src/app/layout.tsx` (Person JSON-LD description only)
- Modify: `tests/hero/hero.e2e.cjs`

**Interfaces:**
- Consumes: nothing from earlier tasks.
- Produces: nothing later tasks use.

- [ ] **Step 1: Add failing checks**: `home title` (`document.title` equals the exact home title); `home description` (`meta[name=description]` content equals the exact description); `og description` (`meta[property="og:description"]` equals it); `twitter description` (`meta[name="twitter:description"]` equals it); `person ld` (the `application/ld+json` Person `description` equals it).
- [ ] **Step 2: Run.** Expected: the 5 checks FAIL.
- [ ] **Step 3: Export `metadata: Metadata`** from `page.tsx` with `title` (string, so the layout template passes it through), `description`, `openGraph: { title, description, url: "https://www.carmancreative.com", siteName: "Carman Creative", type: "website", locale: "en_US" }` and `twitter: { card: "summary_large_image", title, description }`; page-level `openGraph` replaces the layout's whole object, so every field is listed. In `layout.tsx` set `personLd.description` to the exact description; leave `jobTitle` and everything else unchanged.
- [ ] **Step 4: Rebuild and run** the e2e file, then the axe script on `/` (`node /tmp/claude-0/s/951828817116/shots/axe.cjs /` or any axe-core Playwright run). Expected: all checks PASS, axe 0 violations.
- [ ] **Step 5: Commit**: "Home title and descriptions lead with the work".

### Task 5: Docs, preview and review

**Files:**
- Modify: `PROJECT.md` (Major components entry for the hero; change log entry 40)
- Modify: `DESIGN.md` (hero section: portrait card, slots, Carbon ground, motion, copy; remove the chain, cluster and watermark text)

- [ ] **Step 1: Update the docs.** PROJECT.md entry 40 summarizes: portrait card at the center, pile of live 3D pieces in fixed slots (some behind the card), CC sticker and two tags, new headline and line, buttons, poster for no-WebGL and save-data, home metadata. No employment wording.
- [ ] **Step 2: Full verification.** Run `npm run test:hero`, `npm run build`, `node tests/hero/hero.e2e.cjs`, axe on `/`, `/leadership`, `/work/friends-rehab`. Expected: all PASS, 0 violations.
- [ ] **Step 3: Visual review.** Screenshot the hero at all 8 sizes (deviceScaleFactor 1) and compare with the mockups in `docs/superpowers/specs/assets/hero-portrait/`. Fix anything that drifts from the mockup before continuing.
- [ ] **Step 4: Commit and push** the docs: `git push -u origin claude/hero-mug-polish`. Confirm PR #4's head is that branch (`gh api repos/johnny5vb/GPTPortSite/pulls/4 --jq .head.ref`) and wait for the Netlify deploy-preview commit status to read ready (`gh api repos/johnny5vb/GPTPortSite/commits/<sha>/statuses`).
- [ ] **Step 5: Polish pass** with the `ui-design-review:polish` skill on the built hero, then send the screenshots and the preview link to the owner for review.
