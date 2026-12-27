# Hero Still Arrangement Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the drifting single-file hero chain with a compact, layered, still arrangement of every project piece on a Carbon ground, with a Seafoam ribbon, tags, stickers and a tucked card, and a small tonal watermark.

**Architecture:** `scene.js` keeps its bodies, springs, hover animations and drop-in. The drift loop (`loop`, `place()`, wrapping) is replaced by fixed slot tables keyed by piece (one for wide screens, the existing phone `CLUSTER` for narrow), plus a slow sway of the whole group. Decorations are new meshes in a new `decor.js` module built from the same three.js primitives. `HeroObjectsClient.tsx` owns the ground color, height, watermark and headline.

**Tech Stack:** Next.js 16, Tailwind v4, three.js 0.170, Playwright (preinstalled) for checks, axe-core.

**Spec:** `docs/superpowers/specs/2026-12-27-hero-still-arrangement-design.md`

## Global Constraints

- Hero ground is Carbon (`bg-carbon`, #202524); the hero section takes the `.section-dark` tokens.
- Every project piece in `HeroObjects.tsx` `CHAIN` that is not a draft is visible at once; no conveyor drift.
- Watermark: tonal, one step lighter than Carbon (new token `--color-carbon-shade: #2a302e`), about a third of its current size (desktop `w-[min(34vw,56vh)]`, phones `w-[60vw]`).
- Desktop hero height `md:h-[min(80svh,46rem)]`; headline bottom-left.
- Decorations use brand colors only: Seafoam ribbon; tags, stickers and card in Chalk / Oat with Carbon or Seafoam print. Tag text only real names or brand words: "Friends Rehab", "carman creative", "Creative Director".
- No Vermilion next to Seafoam in small marks.
- Reduced motion: no float, sway, drop-in or hover animation; everything still renders.
- WCAG 2.2 AA: axe 0 violations on `/`; headline second line on Carbon uses `text-green` (#4fb593 under `.section-dark`).
- Copy rules: `/` separators, no em dashes, US spelling. No model identifiers in commits.

## Review Focus

- Short wide windows (1280x720, 1440x700): every piece must still be inside the canvas and clear of the headline. Pinned by the 1280x720 case in Task 2's check.
- Resize from desktop to phone width and back: slots switch tables without pieces stuck at old homes. Pinned by the resize case in Task 2's check.
- Draft projects (Spike's K9 Fund today) are skipped without leaving a hole or throwing. Pinned by Task 2's piece-count assertion (count equals non-draft `CHAIN` length).
- Hover over a decoration (ribbon, tag) must not open a project or show a label. Pinned by Task 3's check.
- Reduced motion still shows the full arrangement and decorations. Pinned by Task 3's reduced-motion screenshot.

---

### Task 1: Carbon ground, compact height, small tonal watermark

**Files:**
- Modify: `src/components/hero-objects/HeroObjectsClient.tsx`
- Modify: `src/components/hero-objects/HeroWordmark.tsx` (fill class `fill-chalk-shade` → `fill-carbon-shade`)
- Modify: `src/app/globals.css` (add `--color-carbon-shade: #2a302e;` beside `--color-chalk-shade`)
- Modify: `src/components/hero-objects/scene.js` (lighting for a dark ground: wall `ShadowMaterial` opacity 0.32 with color 0x000000; add a cool rim `DirectionalLight(0xdfeee8, 0.5)` from behind-left)
- Test: `/tmp/claude-0/s/951828817116/shots/axe.cjs`, `hero.cjs`

**Interfaces:**
- Produces: section classes `section-dark bg-carbon` and heights `h-[min(100svh,calc(92vw+10rem))] md:h-[min(80svh,46rem)]`; the wordmark div keeps `ref={wordmark}` (scene.js still sets its `top` on phones).

- [ ] **Step 1:** Change the section, wordmark width and headline classes as in Global Constraints (`text-bone` line one, `text-green` line two).
- [ ] **Step 2:** Run `npx tsc --noEmit`. Expected: no output.
- [ ] **Step 3:** Rebuild (`shots/rebuild.sh`), run `node axe.cjs /`. Expected: `violations 0`.
- [ ] **Step 4:** Capture `node hero.cjs t1-d 1440x900` and `t1-m 390x844`; hero bottom edge at ≤ 0.8 x 900 = 720px on desktop.
- [ ] **Step 5:** Commit "Return the hero to Carbon with a compact height and small tonal watermark".

### Task 2: Still arrangement (no drift)

**Files:**
- Modify: `src/components/hero-objects/scene.js`
- Test: create `/tmp/claude-0/s/951828817116/shots/hero-check.cjs`

**Interfaces:**
- Consumes: `view.narrow`, `view.cy`, `CLUSTER` (phone table) already in scene.js.
- Produces: `const SLOTS_WIDE = { [key]: [x, y, depth] }` in units of `view.hw` (x) and `view.hh` (y); `homes()` uses `SLOTS_WIDE` or `CLUSTER`. When `location.search` contains `herotest`, the scene writes `host.dataset.rects` = JSON array of `{key, x, y}` screen-space piece centers (px, relative to the canvas) each frame after drop-in.

- [ ] **Step 1: Write the check** `hero-check.cjs WxH [reduce]`: loads `/?herotest`, waits 6s, reads `data-rects`, asserts (a) count equals 10 (non-draft `CHAIN` length), (b) every center is inside the canvas inset by 24px, (c) every center is above the `h1` top, (d) no two centers closer than 40px. Then resizes 1440→390→1440 and re-asserts (a) to (c). Prints `PASS` or the failing assertion.
- [ ] **Step 2:** Run `node hero-check.cjs 1440x900`. Expected: FAIL (no `data-rects` yet).
- [ ] **Step 3:** Implement: delete `loop`, `place()`, wrap logic and the drift block in `frame`; add `SLOTS_WIDE` with a diagonal band from about (-0.62hw, 0.38hh) to (0.66hw, -0.18hh), two staggered rows, neighbours overlapping by about a quarter of their size, depth alternating 0 to 0.45 so pieces tuck under each other; whole-group sway `group.rotation.z = 0.025 * sin(t * 0.22)` and `group.position.y = 0.03 * sin(t * 0.3)` applied through each body's home (skip under `reduce`); write `data-rects` behind the `herotest` flag.
- [ ] **Step 4:** Run `node hero-check.cjs 1440x900`, `1280x720`, `390x844`. Expected: `PASS` for each.
- [ ] **Step 5:** Commit "Compose the hero as a still arrangement of every piece".

### Task 3: Decorations (ribbon, tags, stickers, card)

**Files:**
- Create: `src/components/hero-objects/decor.js` exporting `addDecor({ THREE, scene, bodies, item, view, fontDisplay, reduce }) => { layout(): void, update(t: number, dt: number): void, dispose(): void }`
- Modify: `src/components/hero-objects/scene.js` (call `addDecor` after bodies exist; call `decor.layout()` at the end of `homes()`, `decor.update(t, dt)` in `sync`, `decor.dispose()` in teardown)
- Test: extend `hero-check.cjs`

**Interfaces:**
- Consumes: `bodies[i].home`, `bodies[i].size`, `item(i).key` from Task 2.
- Produces: decoration meshes with `userData.decor = true` and no `userData.i`, so `pick()` ignores them.

- [ ] **Step 1: Extend the check:** with `herotest`, the scene also writes `host.dataset.decor` = count of decor meshes; assert ≥ 5 (1 ribbon, 2 tags, 2 stickers, 1 card). Move the mouse over the ribbon's screen point (also exposed in `data-ribbon`) and assert the hover label lacks the `on` class.
- [ ] **Step 2:** Run the check. Expected: FAIL on decor count.
- [ ] **Step 3:** Implement `decor.js`:
  - Ribbon: `TubeGeometry` (radius 0.06 x scale) along a closed `CatmullRomCurve3` of 9 points weaving behind the band (z −0.35), Seafoam `MeshPhysicalMaterial` (roughness 0.35, clearcoat 0.6).
  - Tags: two rounded-rectangle acrylic tags (`ExtrudeGeometry`, depth 0.02, bevel) hanging from the key ring on short `TorusGeometry` jump rings, canvas-texture print "Friends Rehab" (Oat tag, Carbon type) and "carman creative" (Chalk tag, Seafoam type); they inherit the keys' swing.
  - Stickers: two 12-point starbursts (`ExtrudeGeometry` depth 0.012), one Chalk with a Seafoam CC monogram drawn on canvas, one Seafoam with Carbon "Creative Director", placed over two seams between pieces (z just above both neighbours).
  - Card: thin `BoxGeometry` card (0.9 x 0.62 x 0.01) tucked under the carelon and sft pieces, Oat with a printed stacked wordmark.
  - All cast and receive shadows; `update()` adds the float only when `!reduce`.
- [ ] **Step 4:** Run the check at 1440x900 and 390x844, and with reduced motion (`hero-check.cjs 1440x900 reduce`). Expected: `PASS`.
- [ ] **Step 5:** Review screenshots for overlap and balance; adjust slot/decor positions.
- [ ] **Step 6:** Commit "Add the ribbon, tags, stickers and card to the hero arrangement".

### Task 4: Docs, accessibility, preview

**Files:**
- Modify: `DESIGN.md` (Hero chain paragraph, Layout hero heights), `PROJECT.md` (change log)

- [ ] **Step 1:** Update docs to describe the Carbon still arrangement, decorations, watermark size and heights.
- [ ] **Step 2:** Run `node axe.cjs /,/leadership,/work/friends-rehab`. Expected: `violations 0` on each.
- [ ] **Step 3:** Commit, push `claude/hero-mug-polish`, wait for "Deploy Preview ready!" on PR #4.
