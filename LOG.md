# Log

One entry per day, newest first.

## 2026-12-19: Day 1: Gordian, a knot you can draw

**The idea:** a sandbox where you draw a loop, flip its crossings, and the app tells
you what knot you made, using a real knot invariant (the determinant, computed from
the coloring matrix of the diagram).

**What's new about it:** knot software exists for researchers, but nothing playful that
reads a hand-drawn diagram live. The aim is to grow it into an untangling puzzle game
where the invariants referee your moves.

**Why it's interesting:** the numbers are real math (trefoil 3, figure-eight 5), and
flipping a single crossing of a trefoil visibly turns it into an unknot.

**Three directions it could grow:**
- Puzzle game: legal Reidemeister moves, levels of tangled unknots to simplify.
- Stronger invariants (Alexander or Jones polynomial) to separate knots that share a
  determinant, and to detect mirror images.
- 3D: render the knot as a tube, rotate it, and let a rope simulation pull it tight.

**What changed:** new `docs/app/` with `knot.js` (crossing detection, alternating
diagrams, exact determinant), a canvas UI (`index.html`, `app.css`, `app.js`) and 8
Node tests in `tests/knot.test.js`. Also tightened the commit guard so its size cap
counts only code files.

**Verified:** `node --test tests/knot.test.js` passes all 8 (trefoil gives 3, figure-eight
5, circle 1, one-crossing "8" curve 1, mirror trefoil 3, trefoil with one crossing
flipped 1, plus a parity check on 60 random curves). Opened the page from `file://` in
headless Chrome: no console errors; the Trefoil and Figure-eight buttons read
"3 crossings. Determinant 3" and "4 crossings. Determinant 5"; a hand-clicked loop read
"1 crossing. Determinant 1". Looked at screenshots of both examples.
**Not verified:** other browsers, touch input. Crossings at very shallow angles
(the figure-eight example) render with rough gaps. Crossings exactly on a vertex
are ignored.

**Security:** static page, no network calls, no stored data, text set via `textContent`,
and a strict Content-Security-Policy (`default-src 'none'`; scripts and styles from
this folder only). Point count is capped at 300.
