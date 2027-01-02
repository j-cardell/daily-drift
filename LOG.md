# Log

One entry per day, newest first.

## 2027-01-02: Day 14: Restart level

New **Restart level** button (disabled outside level mode): it rebuilds the current level from scratch, so a
wrong removal or stray flip no longer means cycling through all six levels. `app.js` gained `startLevel(index)`,
shared by Next level and Restart.

**Verified:** `node --test tests/*.test.js` passes 28 (1 new: `Levels.build` twice gives equal points but
separate crossing objects, and flipping one does not affect the other). Headless Chrome (file://): button
disabled at start, enabled on level 1; Remove kink read "Moves: 1 ... Solved"; Restart restored the exact
original readout ("Moves: 0, par 1"); Clear disabled it again; no console errors. Button layout on narrow
screens not inspected.
**Security:** reviewed the change; no new input, network, storage or eval.

## 2027-01-01: Day 13: Name what you kept

When a level is solved, the readout now says what knot is left: "You kept: Alexander t^2 - t + 1: a
trefoil." on the trefoil levels and "Alexander 1: the unknot, or a knot that hides as one." on the plain ones,
so the invariant confirms the puzzle result instead of just the crossing count. New pure function
`Levels.outcome(pts, crossings)` (uses `Knot.alexander`, `formatPoly`, `describe`); `app.js` appends it to
the solved message.

**Verified:** `node --test tests/*.test.js` passes 27 (1 new: outcome after solving level 1 matches /unknot/,
level 4 matches the trefoil polynomial, empty input has no "undefined"). `node --check docs/app/app.js` ok;
ran `outcome` in Node on both cases and saw the strings above. Browser not re-run; message length on screen
not inspected.
**Security:** reviewed the change; text only, still set via `textContent`, no network, storage or eval.

## 2026-12-31: Day 12: Alexander polynomial

The readout now shows the Alexander polynomial next to the determinant, so Gordian can tell a
figure-eight (-t^2 + 3t - 1) from a cinquefoil (t^4 - t^3 + t^2 - t + 1), and a 5_2 from a 7_1, which
share determinants 5 and 7. `Knot.alexander(pts, crossings)` builds the Wirtinger-style matrix with
crossing signs from the geometry, takes its minor's determinant at t = 0..n-1 with BigInt, interpolates
exactly, and normalizes (no factor of t, value 1 at t = 1). `describe(det, alex)` uses it; a determinant-1
knot with a non-trivial polynomial is flagged. Skipped above 12 crossings.

**Verified:** `node --test tests/*.test.js` passes 26 (2 new): trefoil [1,-1,1], figure-eight [-1,3,-1],
mirror trefoil unchanged, and on 150 random 9-point curves with random over/under the polynomial is 1 at
t=1, |value at t=-1| equals the determinant, and it is unchanged by kink removal. Headless Chrome (file://):
Trefoil read "Determinant 3, Alexander t^2 - t + 1: a trefoil."; Figure-eight read "Determinant 5, Alexander
-t^2 + 3t - 1: a figure-eight (4_1)."; no console errors. Layout of the longer line not inspected by eye.
**Security:** reviewed the new code; pure arithmetic on already-bounded input (300 points, 12-crossing cap),
text still via `textContent`, no network, storage or eval.

## 2026-12-30: Day 11: Stop mislabelling knots

Bug fix. The readout said determinant 7 was "a stevedore, 7_1", but the stevedore is 6_1 and has
determinant 9. `describe` now says determinant 7 is a 5_2 or 7_1 knot, determinant 9 is a stevedore
(6_1) or 9_1, and looks names up with `hasOwnProperty` so odd input cannot hit the prototype.

**Verified:** `node --test tests/*.test.js` passes 24 (1 new: names for 3, 7, 9, an unlisted number
and the string "constructor"). UI not re-run; only the readout wording changed.
**Security:** reviewed knot.js and the readout path; text still goes in via `textContent`, no network,
storage or eval. The name lookup hardening above is the only change.

## 2026-12-29: Day 10: Trefoil with a finger

Level 6, "Trefoil with a finger", puts a bigon on a real knot: a finger pushed from one trefoil edge
across a neighbouring strand. A new `withFinger(pts, k, tx, ty, len, w)` helper builds it, and a level
can set `finger` so `build` makes the finger lie over the strand at both crossings (alternating would
make the bigon non-removable). It starts at 5 crossings with par 1, goal 3.

**Verified:** `node --test tests/*.test.js` passes 23 (1 new: 5 crossings, no kinks, par 1, every
bigon removal keeps determinant 3, removing the finger's bigon solves it). Headless Chrome (file://):
Next level x6 read "Level 6/6, Trefoil with a finger. Moves: 0, par 1. 5 crossings. Determinant 3: a
trefoil. 2 removable bigons."; Remove bigon gave "Solved in 1 move, par!"; no console errors.
Screenshot viewed: it works, but the finger sits tight against a trefoil crossing. Pick mode layout
still not inspected.
**Security:** quick review, no change needed; no network, storage or eval.

## 2026-12-27: Day 9: Pick mode for touch screens

Choosing which kink or bigon to remove needed shift-click, which touch screens do not have. A new
**Pick mode** toggle button makes a plain click on a ringed crossing remove that move; with it off,
clicks still flip crossings and shift-click still removes.

**Verified:** `node --test tests/*.test.js` passes 22 (no logic changed). Headless Chrome (file://),
level 3: toggle read "Pick mode: on" with aria-pressed true; a plain click on a ringed crossing took
"Moves: 0" to "Moves: 1, 1 crossing (1 removable kink)"; toggle back read "Pick mode: off"; no console
errors. The new button's layout was not inspected by eye.
**Security:** quick review, no change needed; no network, storage or eval, text via `textContent`.

## 2026-12-26: Day 8: Trefoil with two curls

Level 5, "Trefoil with two curls", is a trefoil with a curl on each of two sides. It starts at
5 crossings with two removable kinks, par 2, goal 3: both curls must go while the knot stays.
The trefoil level test now picks level 4 by index instead of "the last level".

**Verified:** `node --test tests/*.test.js` passes 22 (1 new: level 5 has 5 crossings, 2 kinks, par 2,
determinant 3 after solving). Headless Chrome (file://): Next level x5 read "Level 5/5, Trefoil with two
curls. Moves: 0, par 2. 5 crossings (2 removable kinks). Determinant 3: a trefoil"; two Remove kink
clicks gave "Solved in 2 moves, par!"; no console errors. Screenshot of the solved board shows a clean trefoil.
**Security:** quick review, no change needed; no network, storage or eval.

## 2026-12-25: Day 7: A level with a real knot

Levels now have a **goal** crossing count instead of always zero. Level 4, "Trefoil with a
curl", is a trefoil with one extra curl; it is solved when 3 crossings remain, since a
trefoil cannot be untied by these moves. Par search and the readout use the goal, and
`withCurl` takes a size so the curl does not cross the trefoil's other strands.

**Verified:** `node --test tests/*.test.js` passes 21 (1 new: level 4 has goal 3, 4 crossings,
par 1, and determinant 3 after the curl is removed; two tests updated for goals). Headless Chrome
(file://): Next level x4 read "Level 4/4, Trefoil with a curl. Moves: 0, par 1. 4 crossings
(1 removable kink). Determinant 3: a trefoil"; Remove kink gave "Solved in 1 move, par!"; no console
errors. Layout not inspected by eye.
**Security:** quick review, no change needed; no network, storage or eval.

## 2026-12-24: Day 6: Par for every level

Each level now shows a **par**: the fewest kink or bigon removals that clear it, found by
breadth-first search over every choice (`Levels.par`, capped at 2000 nodes). Solving at or
under par says "par!". It also proves order matters: level 3 has par 2, but the buttons'
first-listed choice takes 3, so you need shift-click to hit par.

**Verified:** `node --test tests/*.test.js` passes 20 (1 new: par is an integer between 1 and the
greedy move count for every level, null when the node cap is hit, 0 for an empty diagram).
Headless Chrome (file://): level 3 read "Moves: 0, par 2"; bigon then kink gave "Solved in 2
moves, par!"; no console errors. Layout not inspected by eye.
**Security:** quick review, no change needed; search is bounded, no network, storage or eval.

## 2026-12-23: Day 5: Choose which move to remove

You can now pick the kink or bigon to remove: shift-click a ringed crossing. The buttons
still take the first one. This matters for puzzles where order changes what is possible.

- New `Knot.removeAt(pts, crossings, id)`: removes the kink at that crossing, else a bigon
  containing it, else returns null; invalid ids (negative, out of range, non-integer) are rejected.
- Canvas click handler: shift-click on a crossing calls it and counts a move; plain click still flips.

**Verified:** `node --test tests/*.test.js` passes 19 (1 new: null at trefoil crossings and bad ids,
kink and bigon removal at chosen crossings). Headless Chrome (file://): level 3 shift-click on the
last kink went "3 crossings" -> "2 crossings", Moves: 1, no console errors. Ring look not inspected.
**Security:** quick review, no change needed; ids validated, no network, storage or eval.

## 2026-12-22: Day 4: First puzzle levels

Gordian is now a game. A "Next level" button loads one of three hand-made tangled unknots,
the readout counts your moves (each kink or bigon removal), and says "Solved in N moves!"
when no crossings are left.

- New `docs/app/levels.js` (pure, testable): `Levels.build(i)` gives a level's points and
  crossings, `Levels.solved(crossings)` is the win test, `withCurl` splices a curl into a loop.
  Levels: a single curl, a finger across a strand, and both together.
- Sandbox actions (Clear, Trefoil, Figure-eight) leave level mode and reset the counter.

**Verified:** `node --test tests/*.test.js` passes 18 (4 new): every level starts tangled, fits
the 720x480 board, has determinant 1, and a greedy kink/bigon solver reaches 0 crossings; the
last level needs more moves than the first. Headless Chrome (file://): level 1 read "1 crossing
(1 removable kink)", Remove kink gave "Moves: 1. Solved in 1 move!"; level 2 solved with Remove
bigon; level 3 took 3 moves; Trefoil returned to "3 crossings. Determinant 3: a trefoil"; no
console errors. Level shapes were not inspected by eye.
**Security:** quick review, no change needed; no network, storage or eval, CSP still blocks
third-party scripts, text set via `textContent`.

## 2026-12-21: Day 3: Remove bigons (Reidemeister II)

Gordian's second legal move. Two crossings that are neighbours along both strands, with
the same strand over at both, form a bigon, and the strands can be slid apart.

- `Knot.findBigons(crossings)` lists the pairs; `Knot.removeBigon(pts, crossings, a, b)`
  replaces each strand's stretch between the crossings with one point nudged to opposite
  sides, then matches surviving crossings by event order so each keeps its over strand.
  Returns null if the pair is not a bigon or the result is inconsistent.
- The UI rings bigon crossings in blue, adds a "Remove bigon" button, and mentions bigons
  in the readout.

**Verified:** `node --test tests/knot.test.js` passes 14 (3 new): a finger pushed across an
edge is one bigon and removes to 0 crossings; an alternating pair is not a bigon and
returns null; fingers pushed across a trefoil strand (over at both) remove back to 3
crossings with determinant 3. Headless Chrome (file://): drew a finger loop, readout
"2 crossings (2 removable kinks) ... 1 removable bigon", button enabled; after click
"0 crossings", no console errors. Ring appearance not inspected.
**Security:** quick review, no change needed; still no network, storage or eval.

## 2026-12-20: Day 2: Remove kinks (Reidemeister I)

Gordian now knows its first legal move. A crossing whose two passes sit next to each
other along the curve, with no other crossing between them, is a removable kink.

- `Knot.findKinks(crossings)` lists kinks; `Knot.removeKink(pts, crossings, id)` cuts the
  loop out and returns the smaller diagram, keeping the over/under choice of every
  surviving crossing.
- The UI rings kinks in green, mentions them in the readout, and has a "Remove kink"
  button (disabled when there is none).

**Verified:** `node --test tests/knot.test.js` passes 11 (3 new): a hand-built curl is a
kink and removes to 0 crossings; trefoil and figure-eight have no kinks; a curl spliced
into a trefoil and a figure-eight with arbitrary over/under keeps the determinant and
crossing count after removal. Headless Chrome (file://): drawn curl read "1 crossing (1
removable kink)", button enabled; after click "0 crossings", button disabled; Trefoil
button read "3 crossings. Determinant 3"; no console errors. Screenshot of the ring not
inspected.
**Security:** quick review, no change needed; still no network, storage or eval, text via
`textContent`.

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
