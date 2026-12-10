# Split-flap headline

A headline set on a departures board: each character is a hinged flap that
clatters through the alphabet until it lands on the right letter, cell by
cell, slightly out of step. Also called a Solari board or flip-board text.

**Use it** when a line changes between a handful of values (destinations,
disciplines, names, dates, times) or when a single word should arrive with
ceremony. **Skip it** for long sentences; boards are for short uppercase
strings.

## Recipe

Each cell is four half-height leaves: a static top showing the *next*
character, a static bottom showing the *current* one, and two moving leaves (the
current top falling away, the next bottom landing) animated with the Web
Animations API. Cells step through a character set toward their target, with
a small stagger, and cap the number of flips so long distances do not take
forever. By default it plays through the word list once and stays on the last
word. Screen readers get the full list once, as plain text.

```html
<h2 class="flap-board" data-split-flap data-words="Brand|Creative direction|Design systems">
  <span class="flap-sr">Brand, creative direction, design systems</span>
  <span class="flap-cells" aria-hidden="true"></span>
</h2>
```

```css
.flap-board {
  --cell-w: 0.7em; --cell-h: 1.12em; --flap-bg: #1b1917; --flap-ink: #f6f2ea;
  margin: 0; font: 600 clamp(28px, 5.4vw, 76px)/1 ui-monospace, Menlo, Consolas, monospace;
  text-transform: uppercase;
}
.flap-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.flap-cells { display: inline-flex; flex-wrap: wrap; gap: 0.06em; }
.flap {
  position: relative; width: var(--cell-w); height: var(--cell-h);
  border-radius: 0.08em; background: var(--flap-bg); color: var(--flap-ink); perspective: 3em;
}
.flap::after { /* the hinge */
  content: ""; position: absolute; left: 0; right: 0; top: 50%; height: 0.04em; margin-top: -0.02em;
  background: rgb(0 0 0 / 0.6); z-index: 3;
}
.flap-half {
  position: absolute; left: 0; right: 0; height: 50%; overflow: hidden;
  background: inherit; border-radius: inherit; backface-visibility: hidden;
}
.flap-top { top: 0; border-bottom-left-radius: 0; border-bottom-right-radius: 0; }
.flap-bottom { bottom: 0; border-top-left-radius: 0; border-top-right-radius: 0; }
.flap-glyph { position: absolute; left: 0; right: 0; height: var(--cell-h); line-height: var(--cell-h); text-align: center; }
.flap-top .flap-glyph { top: 0; }
.flap-bottom .flap-glyph { bottom: 0; }
.flap-leaf-top { transform-origin: 50% 100%; z-index: 2; }
.flap-leaf-bottom { transform-origin: 50% 0%; z-index: 2; transform: rotateX(90deg); }
```

```js
const CHARSET = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&/.,-:';

function makeCell() {
  const cell = document.createElement('span');
  cell.className = 'flap';
  const half = (cls) => {
    const h = document.createElement('span');
    h.className = `flap-half ${cls}`;
    const g = document.createElement('span');
    g.className = 'flap-glyph';
    h.append(g);
    cell.append(h);
    return g;
  };
  const top = half('flap-top');
  const bottom = half('flap-bottom');
  const leafTop = half('flap-top flap-leaf-top');
  const leafBottom = half('flap-bottom flap-leaf-bottom');
  return { el: cell, top, bottom, leafTop, leafBottom, char: ' ' };
}

const show = (cell, ch) => {
  cell.char = ch;
  cell.top.textContent = cell.bottom.textContent = cell.leafTop.textContent = cell.leafBottom.textContent = ch;
};

async function flip(cell, next, duration) {
  const from = cell.char;
  cell.top.textContent = next;           // revealed behind the falling leaf
  cell.bottom.textContent = from;        // covered by the landing leaf
  cell.leafTop.textContent = from;
  cell.leafBottom.textContent = next;
  const leafTop = cell.leafTop.parentElement, leafBottom = cell.leafBottom.parentElement;
  const fall = leafTop.animate([{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(-90deg)' }],
    { duration: duration / 2, easing: 'cubic-bezier(.55,0,.9,.5)', fill: 'forwards' });
  const land = leafBottom.animate([{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(0deg)' }],
    { duration: duration / 2, delay: duration / 2, easing: 'cubic-bezier(.1,.5,.45,1)', fill: 'forwards' });
  await land.finished.catch(() => {});
  show(cell, next);
  fall.cancel(); land.cancel();
}

async function spin(cell, target, { step, maxFlips, delay }) {
  await new Promise((r) => setTimeout(r, delay));
  let i = CHARSET.indexOf(cell.char), j = CHARSET.indexOf(target);
  if (i < 0 || j < 0) { await flip(cell, target, step * 2); return; }
  let dist = (j - i + CHARSET.length) % CHARSET.length;
  if (dist > maxFlips) { i = (j - maxFlips + CHARSET.length) % CHARSET.length; show(cell, CHARSET[i]); dist = maxFlips; }
  for (let k = 1; k <= dist; k++) {
    await flip(cell, CHARSET[(i + k) % CHARSET.length], k === dist ? step * 2 : step);
  }
}

/**
 * Split-flap board.
 * @param {HTMLElement} root  the .flap-board heading
 * @param {{ words?: string[], hold?: number, step?: number, maxFlips?: number, stagger?: number, loop?: boolean }} options
 *   words: defaults to data-words split on "|". hold: ms on each word.
 *   loop: keep cycling. If you loop, add a visible pause control (WCAG 2.2.2).
 * @returns {() => void} cleanup
 */
export function init(root, { words, hold = 2600, step = 70, maxFlips = 12, stagger = 35, loop = false } = {}) {
  const holder = root.querySelector('.flap-cells');
  const list = (words || (root.dataset.words || '').split('|')).map((w) => w.toUpperCase()).filter(Boolean);
  if (!holder || !list.length) return () => {};

  const width = Math.max(...list.map((w) => w.length));
  const pad = (w) => w.padEnd(width, ' ');
  holder.textContent = '';
  const cells = Array.from({ length: width }, () => {
    const c = makeCell();
    holder.append(c.el);
    return c;
  });

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { // the last word, still
    [...pad(list[list.length - 1])].forEach((ch, i) => show(cells[i], ch));
    return () => { holder.textContent = ''; };
  }
  cells.forEach((c) => show(c, ' '));

  let stopped = false, visible = true, timer = 0, wake = null;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && wake) { wake(); wake = null; } });
  io.observe(root);
  const waitVisible = () => (visible ? Promise.resolve() : new Promise((r) => { wake = r; }));
  const sleep = (ms) => new Promise((r) => { timer = setTimeout(r, ms); });

  (async () => {
    let n = 0;
    while (!stopped) {
      await waitVisible();
      if (stopped) break;
      const word = pad(list[n % list.length]);
      await Promise.all(cells.map((c, i) => spin(c, word[i], { step, maxFlips, delay: i * stagger })));
      n++;
      if (!loop && n >= list.length) break;
      await sleep(hold);
    }
  })();

  return () => {
    stopped = true;
    clearTimeout(timer);
    io.disconnect();
    holder.textContent = '';
  };
}

// Usage
const el = document.querySelector('[data-split-flap]');
if (el) init(el);
```

## Tuning

- `step` (ms per flip) is the sound of it. 60 to 80 clatters; 120 and up starts
  to feel like a slideshow. The last flip of each cell takes twice as long, so
  it *lands*.
- `maxFlips` stops a Z → A trip from taking thirty flips. 10 to 14 keeps the
  scramble without the wait.
- `stagger` sets the ripple across the board. 20 to 40ms; zero looks digital.
- Put characters your words need into `CHARSET` (accented letters, symbols),
  in a sensible order. Characters not in the set flip straight to their target.
- A monospace face keeps every cell the same width. With a proportional face,
  set `--cell-w` wide enough for the widest letter (`W`, `M`).

## Accessibility and motion

- Assistive tech reads the visually hidden list once; the board is
  `aria-hidden` and never announces each flip.
- Reduced motion shows the final word, still, and never starts the cycle.
- Looping text that changes on its own for more than five seconds needs a
  pause control. The default plays the list once and stops; turn on `loop` only
  with a visible pause button wired to the cleanup.
- The cycle waits while the board is off-screen.

## How it fails

- Long words on narrow screens. Cells wrap onto a second row; keep words short
  or reduce the font size on phones.
- Every cell flipping in perfect unison. The stagger and the varied flip counts
  are what sell it as mechanical.

## How to ask for it

> "Make the hero line a **split-flap headline** that flips through BRAND /
> CREATIVE DIRECTION / DESIGN SYSTEMS once and lands on the last, 70ms flips with
> a 35ms stagger, and shows the final word still under reduced motion."
