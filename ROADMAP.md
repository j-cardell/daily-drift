# Roadmap

## Direction

Gordian is heading toward an untangling puzzle game: each level is a tangled knot
diagram, and you simplify it with legal moves while real knot invariants judge you.

## Handoff

Day 12 added the Alexander polynomial (`Knot.alexander`, `formatPoly`) and used it to name 4_1, 5_1, 5_2, 7_1.
Next: use it in the game, e.g. a level goal that checks the polynomial instead of the crossing count, or
show it in the level readout only after the player solves. Alternatively Reidemeister III or inverse
moves. The Jones polynomial would separate mirror images (Alexander cannot). The finger level is still
cramped at the shared corner on screen.

## Backlog

- Jones polynomial, to tell a knot from its mirror image.
- Reidemeister III detection and moves.
- Inverse moves: add a kink, push a finger across a strand (so players can build as well as clean).
- Level progress saved per browser.
- Render the knot in 3D with tube shading, and a relax-the-rope physics pass.
- Better crossing rendering where strands meet at shallow angles.
- Touch and pen input for drawing.
