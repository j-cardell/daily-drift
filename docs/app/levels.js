// Gordian: hand-made puzzle levels. Pure data and functions, no DOM, so Node can test them.
(function (root) {
  "use strict";
  const K = typeof module !== "undefined" && module.exports ? require("./knot.js") : root.Knot;

  // Splice a small curl into closed polyline `pts` just after vertex k (one extra crossing).
  function withCurl(pts, k, s = 1) {
    const a = pts[k], b = pts[(k + 1) % pts.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    const at = (x, y) => [a[0] + s * (x * u[0] - y * u[1]), a[1] + s * (x * u[1] + y * u[0])];
    return pts.slice(0, k + 1).concat([at(10, 0), at(14, 6), at(8, 6), at(8, -4)], pts.slice(k + 1));
  }

  // Push a finger out of edge k toward point (tx, ty): `len` long, `w` half-wide, base on the edge.
  // It adds 4 points after vertex k, so the finger is segments k+1 to k+3.
  function withFinger(pts, k, tx, ty, len, w) {
    const a = pts[k], b = pts[(k + 1) % pts.length], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const dl = Math.hypot(tx - m[0], ty - m[1]), d = [(tx - m[0]) / dl, (ty - m[1]) / dl];
    const el = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / el, (b[1] - a[1]) / el];
    const at = (f, s) => [m[0] + d[0] * f + u[0] * s, m[1] + d[1] * f + u[1] * s];
    return pts.slice(0, k + 1).concat([at(0, -w), at(len, -w), at(len, w), at(0, w)], pts.slice(k + 1));
  }

  // A square loop whose top edge has a finger pushed down across the bottom edge.
  const finger = () => [[0, 0], [100, 0], [100, 100], [60, 100], [60, -20], [40, -20], [40, 100], [0, 100]];
  const circle = () => Array.from({ length: 24 }, (_, k) => [50 + 50 * Math.cos(k / 24 * 6.2832), 50 + 50 * Math.sin(k / 24 * 6.2832)]);
  const scale = (pts) => pts.map(([x, y]) => [360 + (x - 50) * 3.2, 240 + (y - 50) * 3.2]);

  // The trefoil as a 60-point loop in the 0..100 box.
  const trefoil = () => Array.from({ length: 60 }, (_, k) => {
    const t = k / 60 * 6.2832;
    return [50 + 14 * (Math.sin(t) + 2 * Math.sin(2 * t)), 50 + 14 * (Math.cos(t) - 2 * Math.cos(2 * t))];
  });

  const LEVELS = [
    { name: "A single curl", make: () => withCurl(circle(), 3) },
    { name: "A finger across", make: finger },
    { name: "Curl and finger", make: () => withCurl(finger(), 7) },
    // A real knot: only the extra curls can go. `goal` is the crossing count that counts as solved.
    { name: "Trefoil with a curl", make: () => withCurl(trefoil(), 5, 0.5), goal: 3, alt: true },
    // Two curls on opposite sides of a trefoil: both must go, the knot must stay.
    { name: "Trefoil with two curls", make: () => withCurl(withCurl(trefoil(), 5, 0.5), 38, 0.5), goal: 3, alt: true },
    // A finger across a trefoil strand: the finger lies over the strand, so it can be pulled back.
    { name: "Trefoil with a finger", make: () => withFinger(trefoil(), 4, 50, 50, 12, 1.5), goal: 3, alt: true, finger: 4 },
  ];

  // Level `index` as { name, pts, crossings } on a 720x480 board, or null if out of range.
  // Plain levels start with the earlier strand over at every crossing, which leaves them solvable;
  // `alt` levels start alternating so a real knot (the trefoil) is not accidentally unknotted.
  function build(index) {
    const lv = LEVELS[index];
    if (!lv) return null;
    const pts = scale(lv.make()), crossings = K.findCrossings(pts);
    if (lv.alt) K.alternate(crossings);
    // The finger lies over the strand at both of its crossings (alternating would lock it in place).
    if (lv.finger !== undefined) {
      const side = (i) => i > lv.finger && i <= lv.finger + 3;
      for (const c of crossings) if (side(c.i) || side(c.j)) c.overIsFirst = side(c.i);
    }
    return { name: lv.name, pts, crossings, goal: lv.goal || 0 };
  }

  const solved = (crossings, goal = 0) => crossings.length <= goal;

  // Fewest kink/bigon removals that clear the diagram (breadth-first over every choice), or
  // null if none is found within the search caps. Used as the level's "par".
  function par(pts, crossings, maxNodes = 2000, goal = 0) {
    let layer = [{ pts, crossings }], seen = 0;
    for (let moves = 0; layer.length && moves <= 20; moves++) {
      if (layer.some((s) => solved(s.crossings, goal))) return moves;
      const next = [];
      for (const s of layer)
        for (let id = 0; id < s.crossings.length; id++) {
          if (++seen > maxNodes) return null;
          const r = K.removeAt(s.pts, s.crossings, id);
          if (r) next.push(r);
        }
      layer = next;
    }
    return null;
  }

  // What the player is left holding once a level is solved, e.g. "Alexander 1: the unknot."
  function outcome(pts, crossings) {
    const d = K.determinant(crossings), alex = K.alexander(pts, crossings);
    return `Alexander ${alex ? K.formatPoly(alex) : "not computed"}: ${K.describe(d, alex)}.`;
  }

  const api = { count: LEVELS.length, build, solved, outcome, withCurl, withFinger, par };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Levels = api;
})(this);
