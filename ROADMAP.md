# Roadmap

## Direction

Gordian is heading toward an untangling puzzle game: each level is a tangled knot
diagram, and you simplify it with legal moves while real knot invariants judge you.

## Handoff

Day 13 made the solved message name the knot left (`Levels.outcome`). Next: a level whose goal is a
polynomial rather than a crossing count, e.g. a figure-eight level where the player must keep it, or
Reidemeister III or inverse moves (add a kink / push a finger). The Jones polynomial would separate mirror
images. Check the solved message fits on screen in a real browser; the finger level is still cramped at
the shared corner.

## Backlog

- Jones polynomial, to tell a knot from its mirror image.
- Reidemeister III detection and moves.
- Inverse moves: add a kink, push a finger across a strand (so players can build as well as clean).
- Level progress saved per browser.
- Render the knot in 3D with tube shading, and a relax-the-rope physics pass.
- Better crossing rendering where strands meet at shallow angles.
- Touch and pen input for drawing.
