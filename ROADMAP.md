# Roadmap

## Direction

Gordian is heading toward an untangling puzzle game: each level is a tangled knot
diagram, and you simplify it with legal moves while real knot invariants judge you.

## Handoff

Day 6 added `Levels.par` (BFS minimum moves) and shows par in the readout; level 3 proves
order matters (par 2, naive 3). Next: levels with a nonzero goal (e.g. reduce a
trefoil-with-curls to 3 crossings; par needs a "target crossings" notion), or a pick-mode toggle
for touch users who cannot shift-click. Level shapes have still not been viewed by eye.

## Backlog

- Alexander or Jones polynomial, to tell a figure-eight from a cinquefoil.
- Reidemeister III detection and moves.
- Inverse moves: add a kink, push a finger across a strand.
- Touch-friendly way to choose a move (pick-mode toggle).
- Level progress saved per browser.
- Render the knot in 3D with tube shading, and a relax-the-rope physics pass.
- Better crossing rendering where strands meet at shallow angles.
- Touch and pen input for drawing.
