# Roadmap

## Direction

Gordian is heading toward an untangling puzzle game: each level is a tangled knot
diagram, and you simplify it with legal moves while real knot invariants judge you.

## Handoff

Day 10 added level 6, a trefoil with a finger across one strand (new `withFinger` helper; the finger
is forced over at both crossings so the bigon is removable; it also gives a second, unplanned bigon
with a nearby trefoil crossing). Next try Reidemeister III detection and moves, or inverse moves
(add a kink, push a finger) so the player can build as well as clean. The finger is cramped on screen
at the shared corner; a longer finger or another edge could look clearer.

## Backlog

- Alexander or Jones polynomial, to tell a figure-eight from a cinquefoil.
- Reidemeister III detection and moves.
- Inverse moves: add a kink, push a finger across a strand (so players can build as well as clean).
- Level progress saved per browser.
- Render the knot in 3D with tube shading, and a relax-the-rope physics pass.
- Better crossing rendering where strands meet at shallow angles.
- Touch and pen input for drawing.
