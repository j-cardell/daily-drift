# Roadmap

## Direction

Gordian is heading toward an untangling puzzle game: each level is a tangled knot
diagram, and you simplify it with legal moves while real knot invariants judge you.

## Handoff

Day 3 added bigon detection and removal (Reidemeister II) in `knot.js`.
Next: a first level format, since both removal moves exist: a hand-made tangled unknot
(built from fingers and curls), a move counter, and a "solved" message at 0 crossings.
Also consider the inverse moves (add a kink, push a finger) so players can tangle too.
Removal currently picks the first bigon only; let the player click which one.

## Backlog

- Alexander or Jones polynomial, to tell a figure-eight from a cinquefoil.
- Reidemeister III detection and moves.
- Inverse moves: add a kink, push a finger across a strand.
- Click a ring to choose which kink or bigon to remove.
- Render the knot in 3D with tube shading, and a relax-the-rope physics pass.
- Better crossing rendering where strands meet at shallow angles.
- Touch and pen input for drawing.
