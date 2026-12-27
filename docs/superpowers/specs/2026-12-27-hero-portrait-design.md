# Hero: the portrait arrangement

Replaces `2026-12-27-hero-still-arrangement-design.md` and its plan, which the
owner set aside in favor of this direction after seeing three concepts.

## Intent

The home hero should say who John is before it says who his clients were.
The current hero (a chain of 3D client pieces drifting over a huge tonal
wordmark) reads as a logo wall: no person, no hierarchy, and a generic
headline. The owner wants something that catches attention and represents him
as a hands-on creative, not only a manager of teams.

The new hero puts his engraved portrait at the center, printed on a Chalk card,
with the real 3D project pieces piled on and around it: some in front of the
card, some tucked behind. The overlapping is the point. The owner explicitly
likes how the pieces sit on top of the portrait and does not want it cleaned
up much. It must work well at every screen size and device.

## Goals

- John's portrait is the subject; the work is the evidence around it.
- Hierarchy: the leadership flagships (Carelon, Marketing Bench) are the
  largest pieces, sit in front, and carry tags. Independent work is smaller,
  and some of it sits behind the card.
- Authorship: the CC monogram sits on the card corner like a sticker.
- Compact: the hero no longer grows to fill the viewport. One composed pile,
  not a moving chain.
- The arrangement looks the same at every size: it scales as one object.
- Keep the live 3D pieces, their lighting and the hover moments (teeth
  chatter, mug slosh and splash, keys jangle).

## Non-goals

- No change to any other home section, the case studies, or the other routes.
- No change to the nav in this build (see Open questions).
- No new 3D pieces beyond the CC sticker, the portrait card and the two tags.

## Anti-goals (a failure even if it works)

- A tidy grid or evenly spaced row. The pile must stay overlapped and layered.
- The portrait face covered. Pieces may overlap the card's edges and caption
  area but never the face.
- Constant motion. The pile settles once and then holds; it does not drift.
- Copy that leads with years of experience or with managing teams.

## Constraints

- Repo is public. No employment situation or intentions in code, comments,
  commits or PR text.
- Visible copy: `/` separators, no em dashes, US spelling, no period at the
  end of the headline.
- Accessibility: AA contrast, reduced-motion fallback, keyboard access to
  every piece's case study, no h4/h5, motion elements must not start at
  opacity 0 (static scanners read that as invisible).
- Never deploy to production. Work ships to the draft preview PR (#4) only.
- The three.js scene stays lazy-loaded after first paint, as today.

## Approaches considered

1. **Live 3D pieces with the card inside the scene (chosen by the owner).**
   The portrait card is a flat object in the same three.js scene, so pieces
   can sit in front of it or behind it with real depth and shadows. Keeps the
   hover animations. Costs the most work and the heaviest page.
2. **Flat pre-rendered images.** The arrangement built from still renders, as
   in the mockups. Lighter and faster on old phones, but loses the hover
   moments and the depth that make it catch attention.
3. **DOM card with the 3D canvas on top.** The card as HTML and the canvas
   layered over it. Pieces could only sit in front, not behind, so the
   layering the owner likes would be lost.

## Design

### Layout

The hero section switches to the Carbon ground (`section-dark`, so the nav
already flips to its dark treatment). Its height is set by its content, not
the viewport.

Desktop and small laptop (960px and up): two columns inside a centered 1440px
column. Copy on the left, the stage on the right. The stage width is
`min(56vw, 820px, (100svh - 130px) * 800 / 740)`, so the pile always fits the
screen height.

Tablet and phone (below 960px): the stage on top, the copy underneath. Stage
width `min(100vw, 640px, (100svh - 330px) * 800 / 740)`; between 600px and
959px it is `min(86vw, 620px)`. On a 390 by 844 phone both buttons are on the
first screen.

The huge tonal wordmark behind the pieces is removed; the portrait replaces
it. `HeroWordmark.tsx` goes.

```
desktop                                  phone
+--------------------------------------+ +-----------------+
| nav                                  | | nav             |
|  The idea, the        [ pile around ]| |  [ pile around  |
|  design and the       [  portrait   ]| |    portrait ]   |
|  system behind it     [   card      ]| |  headline       |
|  lede                 [             ]| |  lede           |
|  [See the work] [Résumé]             | |  [buttons]      |
+--------------------------------------+ +-----------------+
```

### The stage and its arrangement

The stage is a fixed 800 by 740 frame of "stage units". Every piece has a
slot in that frame: the top left corner and width of the piece's visible
outline, its rotation, and whether it sits behind or in front of the card.
The scene maps the frame onto the canvas, so the whole pile scales as one
unit and the overlaps are identical at every size. The canvas covers the
stage plus a margin so drop shadows and hover motion are not clipped, and it
never causes horizontal scrolling.

Slots, from the approved mockup (`docs/superpowers/specs/assets/hero-portrait/`, screenshots at 360, 390, 768, 1024, 1440 and 1920 wide) (x, y, width in stage units; rotation in
degrees):

| Piece | x | y | width | rot | layer |
| --- | --- | --- | --- | --- | --- |
| Portrait card (370 by 470) | 220 | 80 | 370 | -4 | card |
| sft | 610 | 110 | 150 | 14 | behind |
| cqap | 100 | 56 | 130 | -14 | behind |
| sos | 640 | 360 | 150 | -10 | behind |
| CC sticker | 520 | 56 | 104 | 12 | front |
| keys | 280 | 12 | 100 | -8 | front |
| carelon | 10 | 210 | 240 | -10 | front |
| laptop | 500 | 460 | 240 | 6 | front |
| teeth | 550 | 260 | 150 | 16 | front |
| pfc | 170 | 545 | 140 | -12 | front |
| colony | 360 | 560 | 118 | 4 | front |
| fd | 100 | 520 | 96 | 14 | front |

Tags: "Carelon" at (20, 430), rotated -8, Seafoam with Chalk text, attached
to the Carelon piece. "Marketing Bench" at (580, 660), rotated 4, Chalk with
Carbon text, attached to the laptop. Tags are part of the scene and move with
their piece.

Within the front layer, stacking follows the mockup: fd and teeth lowest,
then carelon, keys, laptop and pfc, with colony and the CC sticker on top.
Spike's K9 Fund stays excluded while its project is a draft.

### Owner changes during the build

Two changes the owner asked for after seeing the first build, now part of
this design: the portrait is grayscale on a Chalk card instead of sepia on
Oat, and the Marketing Bench laptop is smaller (slot 500, 460, 240 wide
instead of 460, 430, 300), so it is no bigger than the Carelon mark.

### The portrait card

A thin Chalk card in the scene, with slightly rounded corners and a soft
shadow on the wall behind. Its face carries `portrait-hero-v3.jpg` turned
grayscale and blended onto Chalk (the engraving's cream ground disappears
into the card) across the
top 84%, and a caption at the bottom: "John Carman" and, smaller, "Creative
director, Virginia Beach", set in Newsreader. The card does not move or
react to hover.

### Motion

- **Entrance:** once, after the scene loads. The card appears first, then the
  pieces settle onto it from slightly scattered positions with a short
  stagger, about 1.2 seconds in all.
- **Idle:** a gentle float on every piece, the same small amplitude on all
  screen sizes. The drift loop along the diagonal is removed, along with the
  phone cluster table.
- **Hover and focus:** unchanged from today. The piece lifts, its animation
  plays (teeth, mug, keys), the label follows the cursor, and a click or tap
  opens the case study. Keyboard focus on the hidden piece links drives the
  same highlight.
- **Reduced motion:** the final arrangement, static, no entrance and no float.

### Copy

- Headline (the page's h1): **The idea, the design and the system behind it**
  with balanced line wrapping so no single word sits alone on the last line.
- Line below: **Work that holds up, from logo to launch. I'm John Carman, a
  creative director and designer in Virginia Beach making brand identities,
  campaigns, websites and the systems behind them.**
- Buttons: "See the work" (primary, to the Work section) and "Download
  résumé" (secondary, `PROFILE.resumePdf`).
- The headline enters with a short rise, not a fade from zero.

### Search

- Home page title: **John Carman / Creative Director / Carman Creative**.
- Home page description: **John Carman is a creative director and designer
  in Virginia Beach making brand identities, campaigns, websites and the
  systems behind them. See the work.**
- Set on the home page itself so other pages keep their own titles.

### Before the scene loads, and without WebGL

A still image of the finished arrangement fills the stage until the scene is
ready, then cross-fades to the live scene. It is also what visitors without
WebGL see. It is rendered from the live scene and committed under
`public/hero/`, so the first paint already shows the portrait and the pile.

### Accessibility

- The h1, line and buttons are real HTML text.
- The canvas and the poster image are decorative; the visually hidden list
  of links to each piece's case study stays.
- Chalk on Carbon and the existing Seafoam button meet AA.

## Verification

There is no unit-test runner in this repo, so checks are Playwright scripts,
written first and run against a production build:

- At 360, 390, 430, 768, 1024, 1280, 1440 and 1920 wide: no horizontal
  scroll; the stage does not overlap the copy; every piece's on-screen
  outline is inside the canvas (the scene exposes piece outlines for the
  check); the h1 is present; on 390 by 844 both buttons are within the first
  screen.
- Reduced motion: the arrangement renders in its final state.
- Without WebGL: the poster shows.
- axe on `/`: 0 violations.
- Screenshots at each size reviewed by eye against the approved mockup.

## Calls made after review

A builder read this document and raised five questions. Each was settled
from what the owner had already said; the owner can overrule any of them.

- **Other interactions.** Pieces can still be dragged and flung, and spring
  back to their slot on release. The cursor "brush" that pushes pieces as it
  passes, and the kick every piece gets on scroll, are removed: both are
  motion nobody asked for.
- **Hovering a piece behind the card.** It comes in front of the card while
  hovered, then settles back behind. The card blocks picking, so only the
  visible part of a behind piece responds.
- **Small text on Seafoam.** The "Carelon" tag and the primary button use
  Carbon text on Seafoam (AA), like the site's existing button, not the
  mockup's Chalk. On the Carbon hero the primary button's hover turns Chalk
  instead of Carbon so it doesn't vanish.
- **Shared-link text.** The home page's Open Graph and Twitter descriptions,
  and the Person structured data description, follow the new description, so
  shared links no longer open with years of experience.
- **Low-power devices.** Every device with WebGL gets the live scene. The
  still poster is shown before the scene loads, without WebGL, and when the
  browser asks to save data.

Mockup details the builder should match: the portrait fills the top of the
card cropped from the top center; pieces behind the card are slightly
dimmer and less saturated; every piece casts a soft drop shadow.

## Left to the builder

- How stage units map to world units and the canvas margin.
- Piece sizing from each piece's bounding box so the visible width matches
  its slot.
- The entrance easing and stagger within the 1.2-second budget.
- Shadow and lighting adjustments for the Carbon ground.
- How the poster is generated and refreshed.

## Open questions

- The mockups showed the nav without section numbers and all-caps labels.
  That is out of scope here unless the owner asks for it.
