---
name: Carman Creative
description: The portfolio of John Carman and the practice he runs, presented as a monograph of the work.
colors:
  ink: "#0c0b09"
  ink-2: "#131110"
  surface: "#191614"
  surface-2: "#201d19"
  line: "#2a2622"
  line-2: "#38322c"
  bone: "#f6f2ea"
  mute: "#968e83"
  mute-2: "#8b8378"
  green: "#3b9a7e"
  green-bright: "#4fb593"
  green-dim: "#276b56"
  light-ground: "#f1ede4"
  light-text: "#1c1813"
  light-card: "#fcfaf5"
  light-line: "#dcd3c2"
  light-mute: "#645d53"
typography:
  hero:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "clamp(2.4rem, 5.6vw, 5rem)"
    fontWeight: 500
    lineHeight: 1.04
    letterSpacing: "-0.04em"
    fontVariation: "'opsz' 60"
  display-xl:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "clamp(2.2rem, 5.9vw, 5.9rem)"
    fontWeight: 500
    lineHeight: 1.06
    letterSpacing: "-0.04em"
    fontVariation: "'opsz' 60"
  display-lg:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "clamp(2.2rem, 5.6vw, 4.8rem)"
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: "-0.038em"
    fontVariation: "'opsz' 60"
  display-md:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "clamp(1.6rem, 3.2vw, 2.6rem)"
    fontWeight: 500
    lineHeight: 1.14
    letterSpacing: "-0.03em"
    fontVariation: "'opsz' 60"
  display-sm:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "clamp(1.25rem, 1.9vw, 1.6rem)"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "-0.025em"
    fontVariation: "'opsz' 60"
  lede:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "clamp(1.125rem, 1.4vw, 1.3125rem)"
    lineHeight: 1.62
    fontVariation: "'opsz' 14"
  body:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "1.0625rem"
    lineHeight: 1.65
    fontVariation: "'opsz' 14"
  label:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "11px"
    letterSpacing: "0.22em"
  label-sm:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "10px"
    letterSpacing: "0.18em"
rounded:
  md: "6px"
  lg: "8px"
  xl: "12px"
  full: "9999px"
spacing:
  gutter: "clamp(1.25rem, 4vw, 4rem)"
  section-sm: "64px"
  section-md: "96px"
  section-lg: "160px"
components:
  button-primary:
    backgroundColor: "{colors.green}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "12px 20px"
  button-primary-hover:
    backgroundColor: "{colors.green-bright}"
  button-secondary:
    textColor: "{colors.bone}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "12px 20px"
  button-secondary-hover:
    textColor: "{colors.green}"
  card:
    backgroundColor: "{colors.ink-2}"
    rounded: "{rounded.xl}"
  work-row:
    backgroundColor: "{colors.ink-2}"
    rounded: "{rounded.lg}"
    padding: "16px"
  plate:
    backgroundColor: "{colors.ink-2}"
    rounded: "{rounded.lg}"
  chip:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.bone}"
    rounded: "{rounded.full}"
    padding: "6px 12px"
---

# Design System: Carman Creative

## Overview

**Creative North Star: "The Monograph"**

The site reads like a designer's printed monograph. Type is a classical serif, set large and quiet. The work is presented as plates on neutral grounds with a plain caption beneath each one. Sections are numbered, and small mono labels annotate the margins the way a catalog does. Nothing on the page is there to sell. The work carries the argument, and the design's job is to frame it and then step back.

The ground is a warm, very dark brown-black rather than a cold screen black, so the page feels like a darkroom, not a switched-off monitor. A single muted green is the only accent. Two personal sections, About and Contact, flip to a bone-paper ground, which gives the long scroll a dark, light, dark rhythm. Motion is present but restrained: headings rise once as they arrive, a live contour field breathes behind the hero, and pages crossfade into each other.

The voice is quiet authority: confident, senior, direct. Rejected looks, all confirmed by the owner, include drifting or busy hero motion, color washes behind the work, composites made of mixed screenshots, before-and-after staged with boxed cards, drop shadows and arrows, and generated imagery standing in for a real event.

**Key Characteristics:**
- One serif family (Newsreader) for display and text, told apart by its optical-size axis, plus JetBrains Mono for labels.
- Headlines carry emphasis by tone, never by hue: a dimmed setup clause before a full-strength payoff.
- Warm near-black ground, one green accent, and bone-paper bands for the personal sections.
- The work shown on neutral plates, never on a color wash.
- Flat surfaces separated by tone and hairline borders, not shadows.
- Motion that happens once and then holds still.

## Colors

A darkroom palette: warm blacks that step up in lightness only, one sea-glass green, and bone for text and paper. Frontmatter keys match the CSS tokens in `src/app/globals.css`, so `colors.ink` is `--color-ink` and the Tailwind class `bg-ink`.

### Primary
- **Sea Glass** (#3b9a7e, token `green`): the only accent. Section eyebrows, links, the primary button, the rule under the hero portrait, focus rings, text selection. Never a word inside a headline. 5.72:1 on Darkroom. **Sea Glass, bright** (#4fb593, `green-bright`) is the primary button's hover. **Sea Glass, deep** (#276b56, `green-dim`) is the accent on Bone grounds and in print.

### Neutral
- **Darkroom** (#0c0b09, `ink`): the page ground. Every neutral carries a little red and yellow; only lightness moves across the ramp.
- **Darkroom, raised** (#131110, `ink-2`), **Surface** (#191614) and **Surface, raised** (#201d19): cards, plates and panels, one step up from the ground each.
- **Hairline** (#2a2622, `line`) and **Hairline, firm** (#38322c, `line-2`): borders and rules.
- **Bone white** (#f6f2ea, `bone`): primary text on Darkroom.
- **Mute** (#968e83, 6.08:1) and **Mute, deep** (#8b8378, 5.26:1): secondary text and captions. Don't push either darker.
- **Bone** (#f1ede4, `light-ground`): the paper ground of the light bands, with **light-text** (#1c1813), **light-card** (#fcfaf5), **light-line** (#dcd3c2) and **light-mute** (#645d53).

### Named Rules

**The One Accent Rule.** Sea Glass is the only accent hue in the site's chrome. No second accent, no gradients built from the palette. Palettes inside case studies, project data and the `/lab` demos are content, not chrome, and stay as they are.

**The Neutral Plate Rule.** Work sits on Darkroom, raised (`ink-2`) or a light neutral plate (#f4f2ef in composed covers), never on a site-color wash. The only color on screen beyond Sea Glass comes from the work itself.

**The Light Band Rule.** A light section is made by adding `.section-light`, which redefines the color tokens for its subtree, so the same `text-bone`, `text-green`, `border-line` and `bg-ink-2` classes flip to Bone values with no other markup. The nav flips with it. Light bands are for the personal sections (About, Contact); the work and the practice stay dark.

## Typography

**Display and Body Font:** Newsreader (fallback Georgia, serif), one family with an optical-size axis: `opsz` 60 for display, tight and high-contrast, and `opsz` 14 for text, with open apertures and sturdier strokes. Headlines take emphasis by tone within one color: in a two-part headline the setup clause is wrapped in `.hl-lead` (Bone white at 48%, mixed from `--color-bone` so it holds on the light bands too) and the payoff stays full strength; short headings sit flat. `.font-display-wonk` (Newsreader's true italic) survives only for a few decorative moments in retired and `/lab` components and is not a headline treatment.

**Label Font:** JetBrains Mono (fallback ui-monospace), uppercase and tracked, for labels, dates, stats, chips and button text. This is settled house style, not a template habit.

### Hierarchy
- **Hero** (500, clamp 2.4 to 5rem, 1.04, -0.04em): the home page headline only.
- **Display XL** (`t-display-xl`): the page title, one per page.
- **Display LG** (`t-display-lg`): section headings.
- **Display MD** (`t-display-md`): band and sub-section headings.
- **Display SM** (`t-display-sm`): card and list-item headings.
- **Lede** (`t-lede`, Bone white at 85%): the opening paragraph of a section.
- **Body** (`t-body`, Bone white at 80%, 17px base, 1.65): running text, measure 52 to 70ch.
- **Body, mute** (`t-body-mute`): secondary text and captions.
- **Label** (`t-label`, 11px, 0.22em) and **Label, small** (`t-label-sm`, 10px, 0.18em): all mono annotation.

**The Tone, Not Hue Rule.** Never set a headline word in italic and recolor it, and never underline-swipe it. That treatment was removed site-wide because it reads as an AI-generated site. Emphasis inside a headline comes from `.hl-lead` dimming the setup clause, nothing else.

**The Ladder Rule.** Pick from these rungs. Don't write a new heading clamp, a new body opacity or a third label size; the site once had nine heading sizes on one page and read as a new hierarchy in every band. Deliberate one-off display moments are accents, not new rungs.

## Layout

Content runs full width inside a fluid gutter (`container-x`, clamp 1.25rem to 4rem). Sections stack vertically with generous rhythm (64px, 96px from `sm`, 160px from `md`) and a hairline rule at the top of each (`rule-top`). Headings are left-anchored, never split into a narrow label column beside a wide content column. The hero is a 12-column grid: headline and proof on the left seven, the portrait framed as a print on the right four. Breakpoints are Tailwind's defaults (640, 768, 1024, 1280). A sticky dot rail on the right edge tracks the home page's numbered sections. Nothing scrolls horizontally at 375px; the `/lab` tab strip is the one intentional exception.

## Elevation & Depth

Flat, with tonal layering. Depth comes from stepping Darkroom up to Darkroom, raised and Surface, and from 1px hairlines, never from stacked shadows. A 4% fractal-noise overlay gives the whole page a faint print grain.

**Shadow Vocabulary:** one shadow only, `0 30px 80px -40px rgba(0,0,0,0.9)`, under the browser-chrome frames that hold website screenshots in case studies.

**The Flat Plate Rule.** Don't add drop shadows to cards, plates, buttons or covers. The owner rejected boxed cards with drop shadows as cheap.

## Shapes

Gently rounded rectangles for containers: cards 12px (`rounded-xl`), plates, frames and rows 8px (`rounded-lg`), thumbnails inside rows 6px (`rounded-md`). Every button, chip and pill is fully rounded (`rounded-full`). Borders are 1px hairlines; a dashed `line-2` border marks a placeholder that is waiting for a real asset. The hero portrait sits in a 12px frame with a 3px Sea Glass rule along its bottom edge, like a print on a mat.

## Components

**Buttons: pill-shaped, mono, quiet.** The primary is a Sea Glass pill with Darkroom text (12px by 20px, mono 11px, 0.2em tracking, uppercase) and an up-right arrow that nudges on hover; hover brightens to Sea Glass, bright. The secondary is a transparent pill with a firm hairline border that turns Sea Glass on hover. The tertiary is bare mono text at 70% that brightens on hover. Focus shows a 2px Sea Glass ring offset 3px, keyboard only (`:focus-visible`).

**Chips.** Small mono pills (9 to 10px) on Darkroom with a firm hairline border, sometimes led by a 6px Sea Glass dot. They label, they don't sell.

**Leadership cards.** A 12px card on Darkroom, raised, with a hairline border. A 4:3 plate holds the cover, filling the plate edge to edge (`object-cover`); on hover the card lifts, the artwork scales slightly (about 4% over 700ms) and the title turns Sea Glass.

**Work rows.** An 8px bordered row on Darkroom, raised, with a 4:3 thumbnail at left, a Display SM title and mono meta. The border firms on hover, the thumbnail scales and an arrow turns Sea Glass.

**Case-study frames.** "The work" inside a case study is a stack of framed moments: a single screen with a known aspect fills its frame, pairs and galleries stay whole inside theirs (`object-contain`), and website screenshots sit in a browser-chrome frame with three dots. Captions are Newsreader in Mute at about 0.98rem, measure 64ch, set as sentences rather than mono labels.

**Proof row.** Three figures over mono labels between two hairlines. Every figure comes from `SCALE` in `src/lib/career.ts` and always travels with its label.

**Section eyebrow (incumbent, open to critique).** A mono line in Sea Glass above each home section heading, written `// 01 – Work`, numbered to match the section rail. It stays in place for now, but unlike the rest of this file it is not settled: critiques may flag it and propose alternatives. Don't remove or restyle it as a side effect of other work, and if the numbers change, change the rail with them.

**Navigation.** A sticky top bar: CC wordmark, four links with a spring-physics hover, and a Résumé chip. It underlines the current route and flips to the light treatment while it sits over a `.section-light` band.

**Custom cursor.** On fine pointers, a ring and dot replace the system cursor. The ring never fills solid, and only a short allow-list of `data-cursor` values shows a word beside it.

**Hero contour field.** A live topographic field (marching squares over drifting noise) behind the hero, throttled to 30fps, paused off-screen and in hidden tabs, and drawn as one static frame under reduced motion. It sits at `z-0` with content at `z-10`; never a negative z-index.

## Do's and Don'ts

### Do:
- **Do** reveal section headings and key blocks once as they enter view (rise 24px and fade, 0.9s, ease `[0.16, 1, 0.3, 1]`, `once: true`). This is settled house motion, not something to trim.
- **Do** keep the motion quiet: one entrance per element, nothing that loops in the reader's eye line except the contour field.
- **Do** give every motion a reduced-motion end state: Lenis smooth scroll switches off, transitions collapse, the contour field draws one still frame.
- **Do** start motion on text from a position, not from `opacity: 0`, where a contrast scanner needs to read it (the hero kicker slides in from `x: -16`).
- **Do** measure contrast on the composited page wherever text sits over the canvas; axe can't see the field. In the hero, greys are Bone white at 70% and 55%.
- **Do** separate items with `/`, write date ranges with an en dash and single spaces (`2023 – Present`), and use US spelling in visible copy.
- **Do** bump an image's filename (`-v2`, `-v3`) whenever its pixels change; optimized images are cached for a year.

### Don't:
- **Don't** add a second accent color, a gradient wash, or any color behind the work.
- **Don't** set a headline word in italic Sea Glass, or any recolored italic, or give it an underline swipe; use `.hl-lead` on the setup clause instead.
- **Don't** add drop shadows, boxed cards or arrows to stage a comparison.
- **Don't** introduce another typeface, a new heading size or a new body opacity; use the ladder.
- **Don't** write an em dash in visible copy, or use `·` or `•` as a separator.
- **Don't** use generated imagery to document something that really happened.
- **Don't** let ambient motion drift, loop busily or compete with the headline.
- **Don't** put a canvas or effect layer at a negative z-index; the opaque page background hides it.
- **Don't** use `h4` or `h5` for decorative type inside mockup cards; use `<p role="presentation">`.
