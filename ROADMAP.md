# Roadmap

## Direction

Gordian is heading toward an untangling puzzle game: each level is a tangled knot
diagram, and you simplify it with legal moves while real knot invariants judge you.

## Handoff

Day 1 built the sandbox: draw a loop, flip crossings, live determinant.
Next, teach it the simplest legal move. A crossing whose two passes are neighbours in
`Knot.events(...)` (cyclically, with nothing between them) is a removable kink
(Reidemeister I). Detect those, highlight them, and add a "remove kink" action that
deletes the crossing's loop from the diagram, keeping the determinant unchanged.
Add a test that removing a kink never changes `Knot.determinant`.

## Backlog

- Alexander or Jones polynomial, to tell a figure-eight from a cinquefoil.
- Reidemeister II and III detection and moves.
- A level format and a few hand-made tangles of the unknot to simplify.
- Render the knot in 3D with tube shading, and a relax-the-rope physics pass.
- Better crossing rendering where strands meet at shallow angles.
- Touch and pen input for drawing.
