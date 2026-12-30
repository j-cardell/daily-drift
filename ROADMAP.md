# Roadmap

## Direction

Gordian is heading toward an untangling puzzle game: each level is a tangled knot
diagram, and you simplify it with legal moves while real knot invariants judge you.

## Handoff

Day 11 was a naming fix in `describe` (determinant 7 is 5_2 or 7_1; 9 is the stevedore 6_1). The
determinant still cannot tell 5_2 from 7_1 or figure-eight from cinquefoil, so the Alexander
polynomial is the natural next step (needs a small polynomial determinant over the coloring/Alexander
matrix). Alternatively, Reidemeister III detection or inverse moves. The finger level is still cramped
at the shared corner on screen.

## Backlog

- Alexander or Jones polynomial, to tell a figure-eight from a cinquefoil.
- Reidemeister III detection and moves.
- Inverse moves: add a kink, push a finger across a strand (so players can build as well as clean).
- Level progress saved per browser.
- Render the knot in 3D with tube shading, and a relax-the-rope physics pass.
- Better crossing rendering where strands meet at shallow angles.
- Touch and pen input for drawing.
