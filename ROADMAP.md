# Roadmap

## Direction

Gordian is heading toward an untangling puzzle game: each level is a tangled knot
diagram, and you simplify it with legal moves while real knot invariants judge you.

## Handoff

Day 4 added three levels, a move counter and a solved message (`levels.js`).
Next: let the player click which kink or bigon to remove (today it is always the first),
then harder levels that need a bigon removed before a kink appears, and a nonzero goal
(e.g. reduce a trefoil-with-curls to 3 crossings). Consider the inverse moves so a player
can tangle a loop and share it. Levels have not been viewed by eye; check the drawing.

## Backlog

- Alexander or Jones polynomial, to tell a figure-eight from a cinquefoil.
- Reidemeister III detection and moves.
- Inverse moves: add a kink, push a finger across a strand.
- Click a ring to choose which kink or bigon to remove.
- Level progress saved per browser, and a par move count per level.
- Render the knot in 3D with tube shading, and a relax-the-rope physics pass.
- Better crossing rendering where strands meet at shallow angles.
- Touch and pen input for drawing.
