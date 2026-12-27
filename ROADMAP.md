# Roadmap

## Direction

Gordian is heading toward an untangling puzzle game: each level is a tangled knot
diagram, and you simplify it with legal moves while real knot invariants judge you.

## Handoff

Day 9 added a Pick mode toggle so touch users can choose a kink or bigon. Next try a level where a
bigon matters on a real knot (a finger across a trefoil strand; needs a `withFinger` helper like
`withCurl`), or Reidemeister III. Pick mode's button layout and the tangled start of levels 1-4 have
still not been viewed by eye.

## Backlog

- Alexander or Jones polynomial, to tell a figure-eight from a cinquefoil.
- Reidemeister III detection and moves.
- Inverse moves: add a kink, push a finger across a strand.
- Level progress saved per browser.
- Render the knot in 3D with tube shading, and a relax-the-rope physics pass.
- Better crossing rendering where strands meet at shallow angles.
- Touch and pen input for drawing.
