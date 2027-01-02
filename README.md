# daily-drift

An experiment in unplanned growth: one Claude-made commit per day, no end goal.
The project is **Gordian**, a knot sandbox that is slowly becoming a puzzle game.

## What it does

Draw a closed loop on a canvas. Gordian finds every place the loop crosses itself,
lets you click a crossing to flip which strand passes over, and tells you what kind of
knot you made, live. It does this by computing the knot's **determinant** from the
diagram (a classic invariant: a trefoil is 3, a figure-eight is 5, an unknotted
loop is 1, and the number doesn't change however you wiggle the knot). It also shows the
**Alexander polynomial** (trefoil t^2 - t + 1, figure-eight -t^2 + 3t - 1), a finer
invariant that tells a figure-eight from a cinquefoil, which share determinant 5.

- Click to place points, click near the red start dot to close the loop.
- Click a crossing to flip over and under.
- Green rings mark **kinks** (a crossing whose loop contains no other crossing);
  **Remove kink** cuts one out. The determinant never changes.
- Blue rings mark a **bigon**: two crossings next to each other along both strands, with
  the same strand on top at both. **Remove bigon** pulls the strands apart (Reidemeister II).
  The determinant never changes.
- **Shift-click** a ringed crossing to remove that particular kink or bigon (the buttons
  always take the first one). On a touch screen, turn on **Pick mode** and a plain tap does the same.
- **Next level** loads a hand-made tangle (six so far; the last three are a real trefoil with one curl, two curls, or a finger pushed across one strand, and the goal is to get down to its 3 crossings, since it cannot be unknotted). Untangle it with
  kink and bigon removals; the readout counts your moves against the level's **par** (the
  fewest removals possible, found by search) and says when it is solved, naming the knot you are left holding (its Alexander polynomial and type). Order can matter:
  on level 3 the first-listed removals take 3 moves, but shift-clicking the right one takes 2.
- **Restart level** puts the current level back to its starting tangle and zeroes the move count (handy after a wrong removal).
- **Make alternating** sets over/under/over/under along the curve.
- **Trefoil** and **Figure-eight** load ready-made examples.

Neither invariant identifies every knot, so "unknot" really means "unknot, or a knot that
hides as one" (a nontrivial Alexander polynomial is flagged). The polynomial is skipped above
12 crossings. Mirror images give the same polynomial; the Jones polynomial would tell them apart.

## Run it

Open `docs/app/index.html` in any browser. Nothing to install. Once GitHub Pages is
turned on for `/docs`, it is also served at `/app/`.

## Test it

```
node --test tests/*.test.js
```

Needs Node 20 or newer. Tests (28) cover par, choosing a move by crossing, that every level is a solvable unknot, that rebuilding a level gives a fresh copy (for Restart level), plus crossing detection, kink and bigon removal, the Alexander polynomial (checked at t=1 and t=-1 on random curves), the determinants of the
trefoil (3), figure-eight (5) and the unknot (1), mirror images, and that changing one
crossing of a trefoil unties it.

## About the experiment

- Daily instructions: [BRIEF.md](BRIEF.md)
- What changed each day: [LOG.md](LOG.md) (also as a [web page](docs/index.html))
- Where it's heading: [ROADMAP.md](ROADMAP.md)
