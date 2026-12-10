---
name: web-effects
description: Build named, high-craft website effects that an AI won't add unless you ask for them by name. Covers fourteen: exploded view, before/after hero, liquid distortion, venom button, spiral gallery, particle portrait, image accordion, ASCII animation, 3D parallax, dither explosion, magnetic type, spotlight reveal, gravity headline and split-flap headline. Each has a tested, dependency-light recipe with reduced-motion, touch, keyboard and performance handling built in. Use when the user names any of these effects (or a synonym such as comparison slider, WebGL ripple hover, goo or metaball button, helix carousel, particle image, expanding cards, ASCII shader, depth parallax, Bayer dither, magnetic letters, flashlight or torch hover, falling letters, physics text, Solari or departure board), asks what effects could lift a page, or wants to explore or prototype interactive hero moments.
---

# Web effects

These are effects a model will not reach for on its own, because nobody asked for
them by name. Once they are named they are all buildable, and most are short.
This skill holds a working recipe for each one, plus the rules that keep an
effect from becoming the thing people remember instead of the work.

## Pick the effect before you build it

| Effect | What the visitor sees | Built with | Cost | Earns its place when |
| --- | --- | --- | --- | --- |
| [Exploded view](references/exploded-view.md) | An object's layers separate on scroll, get labeled, then reassemble | CSS 3D + scroll progress | Low | You are explaining how something is put together: a product, a component, a system |
| [Before/after hero](references/before-after-hero.md) | A draggable wipe between two images | CSS `clip-path` + native range input | Low | The transformation *is* the story: a rebrand, a redesign, a restoration |
| [Liquid distortion](references/liquid-distortion.md) | An image ripples like liquid around the cursor and settles | Raw WebGL shader | Medium | Imagery is the product (photography, fashion, food) and one moment can be tactile |
| [Venom button](references/venom-button.md) | Goo tendrils reach out of a button and grip the cursor | SVG goo filter + spring chains | Low | A single primary action deserves personality. One per site |
| [Spiral gallery](references/spiral-gallery.md) | Images wind around a 3D helix that turns as you scroll | CSS 3D + scroll progress | Low | A body of work reads better as a sequence than a grid |
| [Particle portrait](references/particle-portrait.md) | A portrait made of particles that scatter from the cursor and reform | Canvas 2D | Medium | A person is the brand. Works best on engravings, line art, high-contrast photos |
| [Image accordion](references/image-accordion.md) | A row of slim image panels; the hovered one opens wide | CSS flex + `:has()` | Low | Four to seven peers need equal billing in little space |
| [ASCII animation](references/ascii-animation.md) | Imagery or motion rendered as live characters | Canvas 2D glyph grid | Low–Medium | The audience is technical, or the brand is about code, systems or text |
| [3D parallax](references/3d-parallax.md) | Layers of a scene move at different depths with the cursor | CSS transforms (or depth-map shader) | Low | You have a scene with real foreground and background to separate |
| [Dither explosion](references/dither-explosion.md) | A Bayer-dithered field that blasts apart on click and reassembles | Canvas 2D + typed arrays | Medium | A dark, editorial hero needs one memorable interaction |
| [Magnetic type](references/magnetic-type.md) | Headline letters lean toward (or away from) the cursor | Per-letter springs | Low | A short display line is the hero and the page is otherwise still |
| [Spotlight reveal](references/spotlight-reveal.md) | A soft circle follows the cursor and shows a hidden layer | CSS `mask-image` + `@property` | Low | There is a real second layer worth finding: sketch under final, process under product |
| [Gravity headline](references/gravity-headline.md) | Letters fall, pile up, and can be grabbed and thrown | matter-js | Medium | Play is on-brand and the words survive being knocked over |
| [Split-flap headline](references/split-flap-headline.md) | Characters flip through like a departures board, then land | Web Animations API | Low | A line cycles through values: destinations, services, names, dates |

Open the reference for the effect before writing code. Each one has the markup,
CSS and a module that exports `init(root, options)` and returns a cleanup
function, so it drops straight into a React `useEffect`.

## Rules every effect follows

1. **The page works without the effect.** Real text and images stay in the DOM.
   The effect layer (canvas, split letters, goo) is `aria-hidden="true"` and
   `pointer-events: none` unless it is the control itself. A canvas is never the
   only copy of a word.
2. **Reduced motion gets a designed end state, not a broken one.** Check
   `matchMedia('(prefers-reduced-motion: reduce)')` before starting a loop. Draw
   one good static frame (the exploded view stays exploded, the portrait stays
   assembled, the split-flap shows the word) and never start `requestAnimationFrame`.
3. **Nothing starts invisible.** Do not ship content at `opacity: 0` waiting for
   JavaScript. No-JS visitors, crawlers and accessibility scanners read the
   initial state. Animate *from* a visible state, or animate only decoration.
4. **Pause what nobody is watching.** Stop the loop when the element leaves the
   viewport (`IntersectionObserver`) or the tab is hidden (`visibilitychange`),
   and when the simulation has settled. Cap canvas resolution at
   `devicePixelRatio` 2.
5. **Hover is a bonus, not a gate.** Pointer-driven motion runs only on
   `(hover: hover) and (pointer: fine)`. Anything that *hides* content
   (spotlight, accordion, before/after) needs a touch and keyboard path to the
   same content.
6. **Measure contrast on the composited page.** Axe reads DOM colors and cannot
   see a canvas. When an effect sits behind text, screenshot the page and sample
   pixels.
7. **Never put a canvas at a negative `z-index`.** It paints under the body's
   background and vanishes. Put the effect at `z-index: 0` and lift content to
   `position: relative; z-index: 1`.
8. **One hero effect per page.** Effects compete. Spend the emphasis once and let
   the rest of the page be still. If two effects are on one screen, one of them
   is wrong.

## In React / Next.js

Every recipe is a plain module, so the wrapper is the same each time:

```tsx
"use client";
import { useEffect, useRef } from "react";
import { init } from "./split-flap"; // the recipe's module

export function SplitFlap({ words }: { words: string[] }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => (ref.current ? init(ref.current, { words }) : undefined), [words]);
  return <h1 ref={ref} /* markup from the recipe */ />;
}
```

- Render the static, accessible markup on the server. Never read `window`,
  `matchMedia` or element sizes during render: that is a hydration mismatch.
- Load heavy dependencies (matter-js, three) inside the effect with
  `await import()` so they stay out of the first bundle.
- Smooth-scroll libraries (Lenis) drive the real window scroll, so the
  scroll-linked recipes work under them unchanged.

## How to ask for one

The point of naming is precision. A good request names the effect, the content
it acts on, and what should happen at rest:

> "Add a **split-flap headline** to the hero that cycles *Brand / Creative
> direction / Design systems*, lands on each for three seconds, and under
> reduced motion just shows the first word."

> "Turn the portrait into a **particle portrait**: it assembles on load, the
> cursor scatters it, and it reforms within a second. Keep the original image
> as the alt-text source."

When the user only says "make it more interesting", offer two or three effects
from the table that suit the content. Do not pick one silently.
