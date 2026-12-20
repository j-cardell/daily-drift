// Gordian: knot diagram logic. Pure functions, no DOM, so it runs in a browser and in Node.
(function (root) {
  "use strict";
  const EPS = 1e-9;
  const cross = (ax, ay, bx, by) => ax * by - ay * bx;

  // Where segment p->q crosses segment r->s: parameters {t, u} in (0,1), or null.
  function intersect(p, q, r, s) {
    const dx = q[0] - p[0], dy = q[1] - p[1], ex = s[0] - r[0], ey = s[1] - r[1];
    const d = cross(dx, dy, ex, ey);
    if (Math.abs(d) < 1e-12) return null;
    const t = cross(r[0] - p[0], r[1] - p[1], ex, ey) / d;
    const u = cross(r[0] - p[0], r[1] - p[1], dx, dy) / d;
    return t > EPS && t < 1 - EPS && u > EPS && u < 1 - EPS ? { t, u } : null;
  }

  // Every self-crossing of a closed polyline. Segment i runs pts[i] -> pts[i+1].
  // overIsFirst says whether segment i (the earlier one) passes over segment j.
  function findCrossings(pts) {
    const m = pts.length, found = [];
    for (let i = 0; i < m; i++) {
      for (let j = i + 2; j < m; j++) {
        if (i === 0 && j === m - 1) continue; // neighbours across the closing point
        const hit = intersect(pts[i], pts[(i + 1) % m], pts[j], pts[(j + 1) % m]);
        if (!hit) continue;
        const x = pts[i][0] + hit.t * (pts[(i + 1) % m][0] - pts[i][0]);
        const y = pts[i][1] + hit.t * (pts[(i + 1) % m][1] - pts[i][1]);
        found.push({ i, j, t: hit.t, u: hit.u, x, y, overIsFirst: true });
      }
    }
    return found;
  }

  // The two passes through each crossing, ordered along the curve.
  function events(crossings) {
    const ev = [];
    crossings.forEach((c, id) => {
      ev.push({ pos: c.i + c.t, id, over: c.overIsFirst });
      ev.push({ pos: c.j + c.u, id, over: !c.overIsFirst });
    });
    return ev.sort((a, b) => a.pos - b.pos);
  }

  // Make the diagram alternating: over, under, over, under... along the curve.
  function alternate(crossings) {
    events(crossings).forEach((e, index) => {
      const c = crossings[e.id];
      const isFirstPass = e.pos === c.i + c.t;
      c.overIsFirst = isFirstPass === (index % 2 === 0);
    });
  }

  // Crossings that are kinks (Reidemeister I): the curve leaves the crossing and comes
  // straight back to it, with no other crossing in between. Returns their ids.
  function findKinks(crossings) {
    const ev = events(crossings), last = ev.length - 1, kinks = [];
    crossings.forEach((_, id) => {
      const a = ev.findIndex((e) => e.id === id), b = ev.findIndex((e, k) => k > a && e.id === id);
      if (b - a === 1 || (a === 0 && b === last)) kinks.push(id);
    });
    return kinks;
  }

  // Remove kink `id` by cutting out its loop. Returns { pts, crossings } for the smaller
  // diagram, with every surviving crossing keeping which strand is over, or null if
  // `id` is not a kink.
  function removeKink(pts, crossings, id) {
    if (!findKinks(crossings).includes(id)) return null;
    const c = crossings[id], ev = events(crossings), a = ev.findIndex((e) => e.id === id);
    const cp = [c.x, c.y];
    const innerEmpty = ev[a + 1] && ev[a + 1].id === id; // nothing between the two passes
    const out = innerEmpty
      ? pts.slice(0, c.i + 1).concat([cp], pts.slice(c.j + 1))
      : [cp].concat(pts.slice(c.i + 1, c.j + 1));
    const next = findCrossings(out);
    const dir = (q, k) => { const u = q[(k + 1) % q.length], v = q[k]; const d = Math.hypot(u[0] - v[0], u[1] - v[1]);
      return [(u[0] - v[0]) / d, (u[1] - v[1]) / d]; };
    crossings.forEach((old, k) => {
      if (k === id) return;
      const n = next.find((x) => Math.hypot(x.x - old.x, x.y - old.y) < 1e-6);
      if (!n) return;
      const overSeg = old.overIsFirst ? old.i : old.j;
      const o = dir(pts, overSeg), f = dir(out, n.i);
      n.overIsFirst = Math.abs(cross(o[0], o[1], f[0], f[1])) < 1e-6; // is the new first strand the old over strand?
    });
    return { pts: out, crossings: next };
  }

  // Exact integer determinant (Bareiss); the empty matrix has determinant 1.
  function det(m) {
    const n = m.length, a = m.map((r) => r.slice());
    let sign = 1, prev = 1;
    for (let k = 0; k < n - 1; k++) {
      if (a[k][k] === 0) {
        const s = a.findIndex((r, idx) => idx > k && r[k] !== 0);
        if (s < 0) return 0;
        [a[k], a[s]] = [a[s], a[k]];
        sign = -sign;
      }
      for (let i = k + 1; i < n; i++)
        for (let j = k + 1; j < n; j++) a[i][j] = (a[i][j] * a[k][k] - a[i][k] * a[k][j]) / prev;
      prev = a[k][k];
    }
    return n === 0 ? 1 : sign * a[n - 1][n - 1];
  }

  // Knot determinant from the coloring matrix: at each crossing, 2*over = under1 + under2.
  // Arcs are the stretches of curve between consecutive under-passes.
  function determinant(crossings) {
    const n = crossings.length;
    if (n === 0) return 1;
    const info = crossings.map(() => ({}));
    let arc = n - 1, next = 0;
    for (const e of events(crossings)) {
      if (e.over) info[e.id].over = arc;
      else { info[e.id].a = arc; info[e.id].b = next; arc = next++; }
    }
    const rows = info.map(({ over, a, b }) => {
      const row = new Array(n).fill(0);
      row[over] += 2; row[a] -= 1; row[b] -= 1;
      return row;
    });
    return Math.abs(det(rows.slice(1).map((r) => r.slice(1))));
  }

  const NAMES = { 1: "the unknot, or a knot that hides as one", 3: "a trefoil", 5: "a figure-eight or cinquefoil",
    7: "a stevedore, 7_1, or one of its cousins" };
  function describe(det) {
    return NAMES[det] || `a more complex knot (determinant ${det})`;
  }

  const api = { intersect, findCrossings, events, alternate, findKinks, removeKink, det, determinant, describe };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Knot = api;
})(this);
