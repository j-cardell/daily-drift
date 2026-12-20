# Roadmap

## Direction

Gordian is heading toward an untangling puzzle game: each level is a tangled knot
diagram, and you simplify it with legal moves while real knot invariants judge you.

## Handoff

Day 2 added kink detection and removal (Reidemeister I) in `knot.js`.
Next: Reidemeister II, where two strands lie one over the other across two adjacent
crossings (same strand over at both). Detect such bigons in `Knot.events(...)`, add a
"remove bigon" action, and test that the determinant is unchanged. Then a first level
format: a hand-made tangled unknot and a move counter.

## Backlog

- Alexander or Jones polynomial, to tell a figure-eight from a cinquefoil.
- Reidemeister III detection and moves (after II).
- A level format and a few hand-made tangles of the unknot to simplify.
- Render the knot in 3D with tube shading, and a relax-the-rope physics pass.
- Better crossing rendering where strands meet at shallow angles.
- Touch and pen input for drawing.
