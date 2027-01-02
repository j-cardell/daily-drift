# Roadmap

## Direction

Gordian is heading toward an untangling puzzle game: each level is a tangled knot
diagram, and you simplify it with legal moves while real knot invariants judge you.

## Handoff

Day 14 added Restart level. Next: a real undo (history of moves and flips), or a level whose goal is a
polynomial rather than a crossing count (e.g. a figure-eight the player must keep), or Reidemeister III /
inverse moves (add a kink, push a finger). Check the solved message and the cramped finger level in a real
browser by eye, and the button bar on narrow screens (it now has 10 buttons).

## Backlog

- Jones polynomial, to tell a knot from its mirror image.
- Reidemeister III detection and moves.
- Inverse moves: add a kink, push a finger across a strand (so players can build as well as clean).
- Undo for moves and crossing flips.
- Level progress saved per browser.
- Render the knot in 3D with tube shading, and a relax-the-rope physics pass.
- Better crossing rendering where strands meet at shallow angles.
- Touch and pen input for drawing.
