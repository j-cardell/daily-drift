// Gordian: hand-made puzzle levels. Pure data and functions, no DOM, so Node can test them.
(function (root) {
  "use strict";
  const K = typeof module !== "undefined" && module.exports ? require("./knot.js") : root.Knot;

  // Splice a small curl into closed polyline `pts` just after vertex k (one extra crossing).
  function withCurl(pts, k) {
    const a = pts[k], b = pts[(k + 1) % pts.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    const at = (x, y) => [a[0] + x * u[0] - y * u[1], a[1] + x * u[1] + y * u[0]];
    return pts.slice(0, k + 1).concat([at(10, 0), at(14, 6), at(8, 6), at(8, -4)], pts.slice(k + 1));
  }

  // A square loop whose top edge has a finger pushed down across the bottom edge.
  const finger = () => [[0, 0], [100, 0], [100, 100], [60, 100], [60, -20], [40, -20], [40, 100], [0, 100]];
  const circle = () => Array.from({ length: 24 }, (_, k) => [50 + 50 * Math.cos(k / 24 * 6.2832), 50 + 50 * Math.sin(k / 24 * 6.2832)]);
  const scale = (pts) => pts.map(([x, y]) => [360 + (x - 50) * 3.2, 240 + (y - 50) * 3.2]);

  const LEVELS = [
    { name: "A single curl", make: () => withCurl(circle(), 3) },
    { name: "A finger across", make: finger },
    { name: "Curl and finger", make: () => withCurl(finger(), 7) },
  ];

  // Level `index` as { name, pts, crossings } on a 720x480 board, or null if out of range.
  // Every crossing starts with the earlier strand over, which leaves each level solvable.
  function build(index) {
    const lv = LEVELS[index];
    if (!lv) return null;
    const pts = scale(lv.make()), crossings = K.findCrossings(pts);
    return { name: lv.name, pts, crossings };
  }

  const solved = (crossings) => crossings.length === 0;

  const api = { count: LEVELS.length, build, solved, withCurl };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Levels = api;
})(this);
