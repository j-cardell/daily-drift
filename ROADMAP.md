# Roadmap

## Direction

Gordian is heading toward an untangling puzzle game: each level is a tangled knot
diagram, and you simplify it with legal moves while real knot invariants judge you.

## Handoff

Day 5 added shift-click to choose which kink or bigon to remove (`Knot.removeAt`).
Next: harder levels where order matters (a bigon must go before a kink appears) and a
nonzero goal (e.g. reduce a trefoil-with-curls to 3 crossings). Touch users cannot
shift-click, so consider a "pick mode" toggle. Level shapes have still not been viewed by eye.

## Backlog

- Alexander or Jones polynomial, to tell a figure-eight from a cinquefoil.
- Reidemeister III detection and moves.
- Inverse moves: add a kink, push a finger across a strand.
- Touch-friendly way to choose a move (pick-mode toggle).
- Level progress saved per browser, and a par move count per level.
- Render the knot in 3D with tube shading, and a relax-the-rope physics pass.
- Better crossing rendering where strands meet at shallow angles.
- Touch and pen input for drawing.
