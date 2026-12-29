---
name: Carman Creative
description: The portfolio of John Carman and the practice he runs, presented as a monograph of the work.
colors:
  chalk: "#f5f4ef"
  carbon: "#202524"
  seafoam: "#3b9a7e"
  vermilion: "#f46b43"
  oat: "#e8dcc8"
  white: "#ffffff"
  chalk-shade: "#e3ded2"
  seafoam-ink: "#2f7b65"
  vermilion-ink: "#c8370c"
  ink: "#f5f4ef"
  ink-2: "#ffffff"
  line: "#dcd8cd"
  line-2: "#c8c3b7"
  bone: "#202524"
  mute: "#5e6461"
  mute-2: "#646a67"
  green: "#2f7b65"
  accent: "#c8370c"
  dark-ink-2: "#252a29"
  dark-green: "#4fb593"
  dark-line: "#353b39"
  dark-mute: "#a3a8a4"
  oat-mute: "#575d5a"
  oat-green: "#296b57"
  oat-accent: "#b2300a"
typography:
  hero:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "clamp(38px, 4.6vw, 66px)"
    fontWeight: 500
    lineHeight: 1.04
    letterSpacing: "-0.01em"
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
  hero-line:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "clamp(17px, 1.45vw, 21px)"
    lineHeight: 1.5
  hero-button:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "16.5px"
    fontWeight: 500
rounded:
  md: "6px"
  lg: "8px"
  xl: "12px"
  full: "9999px"
spacing:
  gutter: "max(clamp(1.25rem, 4vw, 4rem), calc(50vw - 662.4px))"
  measure: "1440px"
  band: "4rem"
  band-md: "6rem"
  band-lg: "8rem"
  band-step-down: "2.5rem"
components:
  button-primary:
    backgroundColor: "{colors.seafoam}"
    textColor: "{colors.carbon}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "12px 20px"
  button-primary-hover:
    backgroundColor: "{colors.carbon}"
    textColor: "{colors.chalk}"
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

The ground is warm Chalk, a tactile editorial paper rather than stark white. Carbon carries the structure: type, the featured leadership band, the contact close and the footer. Oat warms the supporting bands. The original Carman Seafoam is the signature, and Vermilion is a small expressive accent for numbers, punctuation and interaction. Alternating Chalk, Carbon and Oat bands give the long scroll its rhythm. Motion is present but restrained: headings rise once as they arrive, the hero's pile of 3D pieces lands once around the portrait card and then floats in place, the home page's chapter breaks deal the next section in over the last like a card, and pages crossfade into each other.

The voice is quiet authority: confident, senior, direct. Rejected looks, all confirmed by the owner, include drifting or busy hero motion, color washes behind the work, composites made of mixed screenshots, before-and-after staged with boxed cards, drop shadows and arrows, and generated imagery standing in for a real event.

**Key Characteristics:**
- One serif family (Newsreader) for display and text, told apart by its optical-size axis, plus JetBrains Mono for labels. The home hero is Newsreader throughout, its two buttons included (sentence case), at the owner's request; Instrument Sans is retired.
- Headlines carry emphasis by tone, not hue: a dimmed setup clause before a full-strength payoff. The home hero is one line of thought set whole in Chalk on Carbon.
- Chalk ground, Carbon structure, Seafoam signature, Vermilion as a single rare accent.
- The work shown on neutral plates, never on a color wash.
- Flat surfaces separated by tone and hairline borders, not shadows.
- Motion that happens once and then holds still.

## Colors

Six brand colors, applied roughly 50% Chalk and warm neutrals, 30% Carbon, 15% Seafoam and a trace of Vermilion, with Oat and White in support. These are guidelines, not quotas. Frontmatter keys match the CSS tokens in `src/app/globals.css`, so `colors.chalk` is `--color-chalk` and the Tailwind class `bg-chalk`.

### Brand
- **Carman Seafoam** (#3b9a7e, `seafoam`): the brand green, a slightly deeper take on the CC mark artwork's #1cb791, chosen by the owner because the artwork value reads too bright on screen. The signature: logo and marks, the primary button, the hero's CC sticker and Carelon tag, the résumé feature panel, small graphic details. Never tint, lighten, resaturate or approximate it.
- **Vermilion** (#f46b43, `vermilion`): the rare accent. Next to Seafoam in small repeated markers it read as red-and-green holiday, so it no longer appears in the interface chrome. It is kept for one deliberate moment, the contact headline's full stop, and for illustration and content. Never repeat it as a marker and never fill a large area with it.
- **Chalk** (#f5f4ef, `chalk`): the page ground.
- **Carbon** (#202524, `carbon`): primary text and the dark structural bands. Use it where you would reach for black.
- **Oat** (#e8dcc8, `oat`): secondary bands and supporting panels.
- **White** (#ffffff, `white`): raised cards on Chalk.

### Accessible inks
Seafoam (3.1:1) and Vermilion (2.7:1) fail WCAG AA as small text on Chalk. Small type uses darker functional inks instead, while the originals stay for fills, marks and large shapes:
- **Seafoam ink** (#2f7b65, `seafoam-ink`, exposed as `green`): 4.6:1 on Chalk, 5.1:1 on White.
- **Vermilion ink** (#c8370c, `vermilion-ink`, exposed as `accent`): 4.7:1 on Chalk, for the rare case Vermilion must be small text.
- On Oat they step darker again (#296b57 and #b2300a). On Carbon, Vermilion passes as it is (5.2:1) and Seafoam text lifts to #4fb593 (5.8:1 or better); Seafoam fills and marks stay #3b9a7e. Carbon type on a Seafoam fill is 4.5:1, so it is always full strength there.
- Mute text: #5e6461 on Chalk (5.5:1), #575d5a on Oat, #a3a8a4 on Carbon. `.hl-lead` sits at 58% so a dimmed headline clause still clears 3:1 as large text.

### Contextual tokens
Components are written against contextual names (`ink`, `ink-2`, `bone`, `mute`, `line`, `green`, `accent`) whose values follow the ground. Semantic aliases for new work: `bg`, `bg-2`, `fg`, `fg-2`, `brand`, `brand-ink`, `expressive`, `expressive-ink`, `inverse`, `inverse-fg`, `border`, `border-strong`, `hover`, `focus`.

### Named Rules

**The Ground Rule.** A band takes its ground from one class, which redefines the contextual tokens for its subtree, so `text-bone`, `text-green`, `border-line` and `bg-ink-2` follow with no other markup. Chalk is the default. `.section-dark` makes a Carbon band (featured leadership work, the leadership page's programs and closing call to action, the contact section, the footer, the `/lab` demos). `.section-light` makes an Oat band (self-initiated work, the practice section, the leadership record). `.section-brand` makes a Seafoam feature panel, at most one per page, with everything on it in Carbon. The nav reads `.section-dark` bands and takes their tokens (`.tone-dark`) while it sits over one.

**The One Accent Rule.** Seafoam is the only color in the chrome; ink (Carbon, or Chalk on Carbon) does the rest. Vermilion appears once, as the contact headline's full stop, never as a repeated marker. No gradients, no glows, no glass. Palettes inside case studies, project data and the `/lab` demos are content, not chrome, and stay as they are.

**The Neutral Plate Rule.** Client work sits on a neutral plate and is never recolored or washed with a site color. Client logos, photography and case-study artwork keep their own colors.

## Typography

**Display and Body Font:** Newsreader (fallback Georgia, serif), one family with an optical-size axis: `opsz` 60 for display, tight and high-contrast, and `opsz` 14 for text, with open apertures and sturdier strokes. Headlines take emphasis by tone within one color: in a two-part headline the setup clause is wrapped in `.hl-lead` (Bone white at 48%, mixed from `--color-bone` so it holds on the light bands too) and the payoff stays full strength; short headings sit flat. `.font-display-wonk` (Newsreader's true italic) survives only for a few decorative moments in retired and `/lab` components and is not a headline treatment.

**Label Font:** JetBrains Mono (fallback ui-monospace), uppercase and tracked, for labels, dates, stats, chips and button text. This is settled house style, not a template habit.

**Hero buttons:** the home hero's two buttons are Newsreader (16.5px, 500, sentence case; 15.5px from 960px to 1180px), the same face as the headline and the line above them. Elsewhere, button text keeps the JetBrains Mono label style.

### Hierarchy
- **Hero** (500, clamp 38px to 66px at 4.6vw, so it stops growing at 1440px with the rest of the page, 1.04, -0.01em, at most 9.5em wide): the home page headline only.
- **Display XL** (`t-display-xl`): the page title, one per page.
- **Display LG** (`t-display-lg`): section headings.
- **Display MD** (`t-display-md`): band and sub-section headings.
- **Display SM** (`t-display-sm`): card and list-item headings.
- **Lede** (`t-lede`, Bone white at 85%): the opening paragraph of a section.
- **Body** (`t-body`, Bone white at 80%, 17px base, 1.65): running text, measure 52 to 70ch.
- **Body, mute** (`t-body-mute`): secondary text and captions.
- **Label** (`t-label`, 11px, 0.22em) and **Label, small** (`t-label-sm`, 10px, 0.18em): all mono annotation.

**The Tone, Not Hue Rule.** Never set a headline word in italic and recolor it, and never underline-swipe it. That treatment was removed site-wide because it reads as an AI-generated site. Emphasis inside a headline comes from `.hl-lead` dimming the setup clause. The home hero has no exception: its headline ("The idea, the design and the system behind it") is set whole in Chalk.

**The Ladder Rule.** Pick from these rungs. Don't write a new heading clamp, a new body opacity or a third label size; the site once had nine heading sizes on one page and read as a new hierarchy in every band. Deliberate one-off display moments are accents, not new rungs.

## Layout

**One measure.** Content stops growing at 1440px. Every band's content sits inside one shared gutter (`--gutter` on `:root`, used by `container-x`): 4vw (1.25rem to 4rem) up to 1440px, then whatever centers a 1324.8px column, so the nav, the hero and every section start on one left edge at any screen width. Backgrounds and section hairlines still run edge to edge. At 1440 the two halves of the gutter meet (57.6px), so nothing jumps there.

**Section rhythm.** Section padding comes from three named steps in rem, so it grows with the reader's text size: `.band` for a section that changes ground (4rem, 6rem from 768px, 8rem from 1024px); `.band-follow` for a section on the same ground as the one above it, whose top drops a step (2.5rem, 4rem, 6rem) while its top hairline (`rule-top`) marks the break; `.band-sub` for a ground change inside one section, the Work shelves (4rem, 6rem from 1024px). Changes of ground carry the rhythm, not empty space. Don't write new section padding; pick a step.

**The First Column Rule.** Every section heading, and the mono eyebrow above it, starts at the first column. A left margin column is only for small mono notes (numbers, dates, case-study labels), never for a heading. Content inside a section uses a 12-column grid (gaps 1.5rem, 2.5rem where columns hold running text).

**Layout variety.** Each home section has its own composition, so the page doesn't read as one template repeated: the hero puts the copy beside the pile; featured leadership work is a grid of cards; independent work is rows; self-initiated work is an unboxed thumbnail shelf; About is a heading with the proof row beside it, then portrait, story and record in three columns; the résumé summary is the one Seafoam panel; Practice is hairline rows; Contact closes with a statement and one row of details. Boxed cards appear once, for the leadership work.

**The hero.** A Carbon band. From 960px wide the copy (headline, one line about John, two buttons) sits on the left and the stage on the right, both on the shared gutter; past 1440px the gap (2vw), the stage (56vw, at most 806px) and the headline (4.6vw, at most 66px) hold their 1440 sizes, so a wider screen shows the same composition with wider margins. Below 960px the stage comes first, centered, with the copy under it on the shared gutter, so on phones and tablets alike the copy starts on the same left edge as the nav logo and every section below (the headline caps its measure at 9.5em, the line at 24em, so it never runs long). The headline rises 24px as the page opens and the nav logo settles in with it (the mark grows on phones, the wordmark rises). Both are plain CSS (`.hero-rise`, `.nav-mark-in`, `.nav-word-in` in `globals.css`), so they start with the page rather than when its scripts load: they play the same on every visit and can't stall while the 3D scene is built. Reduced motion holds them still. The stage is an 800 by 740 drawing scaled as one piece, and its canvas bleeds 8% past it on every side so pieces can hang over its edge. Below 600px the pile takes what the first screen has left once the copy is placed (100svh, the screen with the browser's bars up, less 427px: 76px under the nav, 335px of copy, 16px to spare), so "See the work" shows without a scroll on phones from a 360 by 650 Galaxy to a 430 by 746 iPhone Plus; tall phones keep the full-width pile, and it never drops under 200px wide, so the shortest phones (an iPhone SE) still scroll a little.

Below the hero, Carbon, Chalk and Oat bands alternate. Breakpoints are Tailwind's defaults (640, 768, 1024, 1280), plus 960 for the hero and the 1440 measure. A sticky dot rail on the right edge tracks the home page's numbered sections. Nothing scrolls horizontally at 375px; the `/lab` tab strip is the one intentional exception. The leadership page follows the same rules: its intro headline and every section heading start at the first column, with content below at full width.

## Elevation & Depth

Flat, with tonal layering. Depth comes from flat color blocks (Chalk, Oat, Carbon, White cards) and 1px hairlines, never from stacked shadows. The hero's 3D pieces cast one soft physical shadow onto an unseen wall just behind them, which darkens the Carbon a little; nothing else does. A 4% fractal-noise overlay gives the whole page a faint print grain.

**Shadow Vocabulary:** one shadow only, `0 30px 80px -40px rgba(0,0,0,0.9)`, under the browser-chrome frames that hold website screenshots in case studies.

**The Flat Plate Rule.** Don't add drop shadows to cards, plates, buttons or covers. The owner rejected boxed cards with drop shadows as cheap. The one exception is motion, not a box: a dealt-card section (Components) casts `0 -16px 40px -16px rgb(16 19 18 / 0.35)` upward onto the section it is covering, and only where motion is on.

## Shapes

Gently rounded rectangles for containers: cards 12px (`rounded-xl`), plates, frames and rows 8px (`rounded-lg`), thumbnails inside rows 6px (`rounded-md`). Every button, chip and pill is fully rounded (`rounded-full`). Borders are 1px hairlines; a dashed `line-2` border marks a placeholder that is waiting for a real asset. The hero portrait is a Chalk card with rounded corners in the 3D pile, its caption printed along the bottom like a print. A dealt-card section rounds its top corners at section scale: 24px from 768px, 16px on phones, and square with reduced motion.

## Components

**Buttons: pill-shaped, mono, quiet.** The primary (`.btn-brand`) is a Seafoam pill with Carbon text (12px by 20px, mono 11px, 0.2em tracking, uppercase) that deepens to Carbon with Chalk text on hover; on a Seafoam panel it inverts to Carbon with Chalk text and lightens to Chalk on hover. The secondary is a transparent pill with a firm hairline border that turns Seafoam ink on hover. The tertiary is bare mono text at 70% that brightens on hover. Focus shows a 2px ring offset 3px, keyboard only (`:focus-visible`): Carbon on light grounds, Chalk on Carbon.

**Chips.** Small mono pills (9 to 10px) with a firm hairline border, sometimes led by a 6px Seafoam dot. They label, they don't sell.

**Leadership cards.** A 12px card on the Carbon band's raised tone, with a hairline border. A 4:3 plate holds the cover, filling the plate edge to edge (`object-cover`); on hover the card lifts, the artwork scales slightly (about 4% over 700ms) and the title turns Seafoam.

**Work rows.** A row on Chalk that reads left to right: number, title with mono meta (a Seafoam arrow slides in beside the meta on hover), the sentence with its chips, and a 4:3 thumbnail at the row's end that scales on hover. Phones show the text without the thumbnail.

**Thumbnail shelf.** Self-initiated work on Oat: a 4:3 thumbnail with a hairline edge, then the number and title, then a line or two of description, with no card around it. Three across from 1024px, two below, so it reads lighter than the leadership cards.

**Practice rows.** Four rows split by hairlines: number, discipline (Display MD), the sentence, and its three detail lines, all visible. Nothing in a row pretends to be a control; no "+", no hover-only content.

**Contact row.** Under the closing statement, one hairline and a row of label / value pairs (Label, small over the value) with no boxes. Email and LinkedIn are links; values break only between words.

**Résumé panel.** The one Seafoam panel: the label, heading, intro line and button sit on the Seafoam, and the summary list sits on a Chalk card inside it (`.brand-card`). Carbon on Seafoam is only 4.5:1, enough for display-size type but too faint for 10 to 14px text, and Seafoam is never lightened or darkened to fix that, so small text moves to Chalk (14:1). Any future small text on Seafoam goes on a `.brand-card` too.

**Case-study frames.** "The work" inside a case study is a stack of framed moments: a single screen with a known aspect fills its frame, pairs and galleries stay whole inside theirs (`object-contain`), and website screenshots sit in a browser-chrome frame with three dots. Captions are Newsreader in Mute at about 0.98rem, measure 64ch, set as sentences rather than mono labels.

**Proof row.** Three figures over mono labels between two hairlines. Every figure comes from `SCALE` in `src/lib/career.ts` and always travels with its label.

**Section eyebrow (incumbent, open to critique).** A mono line above each home section heading, written `// 01 – Work`: the number in ink (`.sec-num`, Carbon on light grounds, Chalk on Carbon), the label in Seafoam ink, numbered to match the section rail. It stays in place for now, but unlike the rest of this file it is not settled: critiques may flag it and propose alternatives. Don't remove or restyle it as a side effect of other work, and if the numbers change, change the rail with them.

**Navigation.** A sticky top bar: CC wordmark, four links with a spring-physics hover, and a Résumé chip. Link numbers are ink and the current route gets a Seafoam underline; the section-rail dot and the scroll progress line are Seafoam too. It takes the Carbon band's tokens while it sits over a `.section-dark` band.

**Custom cursor.** On fine pointers, a Carbon ring and dot (each with a faint Chalk halo, so they read on Carbon too) replace the system cursor; the ring turns Seafoam over anything clickable. It never fills solid, and only a short allow-list of `data-cursor` values shows a word beside it.

**Hero pile.** The home hero (`src/components/hero-objects/`) is a three.js scene of John's portrait card with the work piled around and over it. The card is Chalk with the engraved portrait in grayscale (no sepia) and his name and "Creative Director, Virginia Beach" printed under it, tilted 4 degrees. Each published case study is a 3D piece, built procedurally or extruded from a traced mark, set in a fixed slot (`stage.mjs`): Special Forces Trust, the CQAP check and Stamp Out Stigma tuck behind the card and are shaded a little darker; the rest sit in front, overlapping its edges but never covering the face. A Seafoam CC sticker sits at the top right of the card, and two tags, Carelon (Seafoam with Carbon lettering, for AA) and Marketing Bench (Chalk), hang on their pieces. First paint is the card alone (`public/hero/poster-card-v2.webp`), and it drops into place first: it falls from above the window, lands about half a second in, hops back up and settles by 0.95 seconds, with a small knock that straightens its tilt (`.hero-card` in `globals.css`, plain CSS, so it plays without JavaScript too, and leaves nothing transformed, so the still stays sharp). On a slow connection the card's picture can still be arriving at first paint: then the card holds out of sight and drops from the top once its picture is in, so it never pops into view partway down (`holdCardForPicture` in `layout.tsx`, a small listener registered first thing in the page). Only once the card has landed does the live scene fade in over it (200ms, since it matches the still exactly) and start its clock; the pieces then drop in once from above the stage, straight down onto their slots, each turned a little: behind pieces first, then the front from the bottom up, 90ms apart. Each lands with a bounce (it keeps 38% of its speed, so the laptop hops about a seventh of the stage) and a knock askew, then settles; everything has landed in about 2 seconds, and after that each piece floats gently in place. The bounce never sinks a piece past its slot, so nothing dips out of the stage. The scene's files all start downloading together as the hero starts up (its code, the traced outlines in `public/hero/logos-v2.json`, the pieces' pictures in `public/hero/logos/`, the portrait and the mug's label as WebP), rather than in waves, each waiting on the last. Building the scene keeps the page busy for a moment, so it waits until the card is moving (its drop then runs without the page). Before the scene reports ready, it waits for every picture the pieces wear (logo faces, the mug's label, the key tag), then draws every piece once into a single pixel and waits for the GPU to finish, so every shader is built and every texture and shape uploaded before the drop: no piece stalls the drop, pops in partway down or lands blank, on a slow connection too. While pieces fall, the canvas's top 64px fades to clear, because the canvas starts just under the top of the window: pieces slide out from under the nav instead of appearing sliced at its edge. The entrance only runs while the hero is on screen, so a page opened already scrolled down plays it when the hero comes into view; the scene starts drawing 120px before the hero scrolls in, but that margin doesn't start the entrance, so a page opened at `#work`, with the hero just above the window, waits too. Hover (or keyboard focus on the hidden list of piece links) lifts a piece toward the viewer, brings a piece from behind the card to the front, and shows its title (Display SM) and category (Label, small) in Chalk on a small Carbon plate, beside the cursor or, for keyboard focus, beside the piece (hidden again once the piece leaves the screen). The hidden links sit at the stage's top-left so tabbing keeps the pile in view; with the still poster in place, a focused link shows as a chip on the same plate. A click or tap opens the case study (a finger may wobble up to 12px, a mouse 6px, timed by the events' own stamps) and a drag does not. Three pieces also act on hover: the Pathway dentures chatter on a hinge, the Friends Rehab keys jangle on their ring, and the Colony mug rocks while its coffee (dark, with a crema ring) lags and sloshes, throwing a teardrop splash from the open side of the rim at the top of a swing. Light is a warm sky and ground wash, one high, nearly frontal key and a quiet fill. A still of the settled pile (`public/hero/poster-v3.webp`; both stills are made by `scripts/hero-poster.cjs`) stands in when WebGL is missing, Save-Data is on, the browser drops the WebGL context, or the scene isn't ready 4 seconds after the page opened (counted from the page opening, not from when its scripts arrived): it is revealed from the top down, as the live pieces drop (a mask, since the card under it is the same picture), and it too waits for the card to land; and a scene that arrives after that takes over already settled. Without JavaScript the pile still shows. Reduced motion keeps an arrival but no movement: the card fades in, then the pieces fade in around it (the still pile fades too) and hold still. The canvas draws at the screen's density within a budget of what a 2x desktop draws, so a 3x phone gets its full 3x, and a 1x screen draws at 1.5x; either way the live card's lettering is as sharp as the still card it replaces. The scene stops rendering off screen and in hidden tabs. The tonal wordmark, the drifting chain and the phone cluster are retired.

**Dealt-card transitions.** At the home page's three chapter breaks where the ground changes (About over the end of Work, Practice over the résumé panel, Contact over Practice), the outgoing section holds still once its bottom reaches the bottom of the window and the next section slides up over it as a card (`DealtCard.tsx`, `.dealt-*` in `globals.css`). The card has rounded top corners and casts a soft shadow up onto the held section, which dims under it to at most 28% Carbon as the card rises. From 768px the card arrives turned 2.5 degrees, pivoting on its top edge, and turns flat by the time its top edge is a quarter of the way up the window; phones get the straight slide. It carries the hero's idea, a portrait card with the work dealt onto it, down the page, and it is used only where the ground changes, never between two sections on the same ground. With reduced motion, and in print, the wrappers are plain and the page reads exactly as before. Pins hold only inside their parent, so `page.tsx` groups each held section with the card that covers it, and the groups clip sideways so a turned card never makes the page scroll horizontally (browsers without `overflow: clip` get the straight slide). Anchor jumps (the section rail, the nav's `/#about` links, a page opened with a hash, Back and Forward) measure where a section sits with pins and turns switched off (`flowTop()` in `DealtCard.tsx`, used by `SmoothScroll.tsx`), so they land on the section's top edge as before.

## Do's and Don'ts

### Do:
- **Do** reveal section headings and key blocks once as they enter view (rise 24px and fade, 0.9s, ease `[0.16, 1, 0.3, 1]`, `once: true`). This is settled house motion, not something to trim.
- **Do** keep the motion quiet: one entrance per element, nothing that loops in the reader's eye line except the contour field.
- **Do** give every motion a reduced-motion end state: Lenis smooth scroll switches off, transitions collapse, the contour field draws one still frame, and the dealt-card sections sit flat in the page with no pin, turn, shadow or dimming.
- **Do** start motion on text from a position, not from `opacity: 0`, where a contrast scanner needs to read it (the hero headline rises from 24px below, `.hero-rise`).
- **Do** run entrances above the fold as plain CSS, so they start with the page and can't stall while scripts load or the 3D scene is built.
- **Do** measure contrast on the composited page wherever text sits over the canvas; axe can't see it. The hero copy is Chalk on Carbon (the line at 80%); the hover label sits on a Carbon plate so it holds wherever it lands over a piece or the Chalk card.
- **Do** separate items with `/`, write date ranges with an en dash and single spaces (`2023 – Present`), and use US spelling in visible copy.
- **Do** bump an image's filename (`-v2`, `-v3`) whenever its pixels change; optimized images are cached for a year.

### Don't:
- **Don't** add a third accent color, a gradient wash, or any color behind the work.
- **Don't** set a headline word in italic Seafoam, or any recolored italic, or give it an underline swipe; use `.hl-lead` on the setup clause instead.
- **Don't** add drop shadows, boxed cards or arrows to stage a comparison.
- **Don't** introduce another typeface, a new heading size or a new body opacity; use the ladder.
- **Don't** write an em dash in visible copy, or use `·` or `•` as a separator.
- **Don't** use generated imagery to document something that really happened.
- **Don't** let ambient motion drift, loop busily or compete with the headline.
- **Don't** put a canvas or effect layer at a negative z-index; the opaque page background hides it.
- **Don't** use `h4` or `h5` for decorative type inside mockup cards; use `<p role="presentation">`.
