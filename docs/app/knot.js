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

  // Bigons (Reidemeister II): two crossings that are neighbours along both strands, with the
  // same strand over at both. Returns pairs of crossing ids.
  function findBigons(crossings) {
    const ev = events(crossings), L = ev.length, pairs = [];
    const at = (id, over) => ev.findIndex((e) => e.id === id && e.over === over);
    const adj = (x, y) => (x - y + L) % L === 1 || (y - x + L) % L === 1;
    for (let a = 0; a < crossings.length; a++)
      for (let b = a + 1; b < crossings.length; b++)
        if (adj(at(a, true), at(b, true)) && adj(at(a, false), at(b, false))) pairs.push([a, b]);
    return pairs;
  }

  // Pull the two strands of bigon (a, b) apart. Each strand's stretch between the crossings is
  // replaced by one point, nudged to opposite sides, so the strands no longer touch. Returns
  // { pts, crossings } with every other crossing keeping its over strand, or null.
  function removeBigon(pts, crossings, a, b) {
    if (!findBigons(crossings).some(([x, y]) => (x === a && y === b) || (x === b && y === a))) return null;
    const ev = events(crossings), L = ev.length, m = pts.length, A = crossings[a], B = crossings[b];
    const d = [B.x - A.x, B.y - A.y], len = Math.hypot(d[0], d[1]);
    if (len < 1e-9) return null;
    const n = [-d[1] / len, d[0] / len];
    const spans = [true, false].map((over) => {
      let x = ev.findIndex((e) => e.id === a && e.over === over), y = ev.findIndex((e) => e.id === b && e.over === over);
      if ((x + 1) % L !== y) [x, y] = [y, x]; // y now follows x along the curve
      const p = ev[x].pos, q = ev[y].pos < p ? ev[y].pos + m : ev[y].pos;
      let h = 0; // signed height of the stretch's farthest vertex from the chord AB
      for (let k = Math.floor(p) + 1; k <= Math.floor(q); k++) {
        const v = pts[k % m], hv = cross(d[0], d[1], v[0] - A.x, v[1] - A.y) / len;
        if (Math.abs(hv) > Math.abs(h)) h = hv;
      }
      return { p, q, h };
    });
    if (spans[0].h === spans[1].h) return null;
    const ins = new Map(), del = new Set(), delta = Math.min(3, len / 4);
    spans.forEach((s, k) => { // the higher stretch ends up below, so the strands trade places
      const sgn = s.h > spans[1 - k].h ? -1 : 1;
      ins.set(Math.floor(s.p), [(A.x + B.x) / 2 + sgn * delta * n[0], (A.y + B.y) / 2 + sgn * delta * n[1]]);
      for (let v = Math.floor(s.p) + 1; v <= Math.floor(s.q); v++) del.add(v % m);
    });
    if (ins.size < 2 || [...ins.keys()].some((k) => del.has(k))) return null;
    const out = [];
    pts.forEach((pt, k) => { if (!del.has(k)) out.push(pt); if (ins.has(k)) out.push(ins.get(k)); });
    if (out.length < 3) return null;
    const next = findCrossings(out), kept = ev.filter((e) => e.id !== a && e.id !== b), nev = events(next);
    if (next.length !== crossings.length - 2 || nev.length !== kept.length) return null;
    const map = new Map();
    for (let k = 0; k < kept.length; k++) { // events keep their order, so match them one to one
      if (map.has(kept[k].id) && map.get(kept[k].id) !== nev[k].id) return null;
      map.set(kept[k].id, nev[k].id);
      const c = next[nev[k].id];
      if (nev[k].pos === c.i + c.t) c.overIsFirst = kept[k].over;
    }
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

  // +1 or -1: which way the under strand crosses the over strand at crossing `c` of curve `pts`.
  function crossingSign(pts, c) {
    const m = pts.length, dir = (k) => [pts[(k + 1) % m][0] - pts[k][0], pts[(k + 1) % m][1] - pts[k][1]];
    const o = dir(c.overIsFirst ? c.i : c.j), u = dir(c.overIsFirst ? c.j : c.i);
    return cross(o[0], o[1], u[0], u[1]) > 0 ? 1 : -1;
  }

  // Exact determinant with BigInt entries (Bareiss).
  function detBig(m) {
    const n = m.length, a = m.map((r) => r.slice());
    let sign = 1n, prev = 1n;
    for (let k = 0; k < n - 1; k++) {
      if (a[k][k] === 0n) {
        const s = a.findIndex((r, idx) => idx > k && r[k] !== 0n);
        if (s < 0) return 0n;
        [a[k], a[s]] = [a[s], a[k]];
        sign = -sign;
      }
      for (let i = k + 1; i < n; i++)
        for (let j = k + 1; j < n; j++) a[i][j] = (a[i][j] * a[k][k] - a[i][k] * a[k][j]) / prev;
      prev = a[k][k];
    }
    return n === 0 ? 1n : sign * a[n - 1][n - 1];
  }

  // Alexander polynomial, as coefficients from t^0 upward, scaled so it equals 1 at t = 1 and
  // has no factor of t (trefoil: [1, -1, 1]). Each crossing gives (1-t)*over + t*under1 - under2,
  // with the two unders swapped for the other crossing sign; the polynomial is the determinant of
  // that matrix with one row and column removed. We take the determinant at t = 0..n-1 and
  // interpolate (Newton). Returns null for more than MAX_ALEXANDER crossings.
  const MAX_ALEXANDER = 12;
  function alexander(pts, crossings) {
    const n = crossings.length;
    if (n === 0) return [1];
    if (n > MAX_ALEXANDER) return null;
    const info = crossings.map(() => ({}));
    let arc = n - 1, next = 0;
    for (const e of events(crossings)) {
      if (e.over) info[e.id].over = arc;
      else { info[e.id].a = arc; info[e.id].b = next; arc = next++; }
    }
    const at = (x) => {
      const rows = info.map(({ over, a, b }, id) => {
        const row = new Array(n).fill(0n), [inn, out] = crossingSign(pts, crossings[id]) > 0 ? [a, b] : [b, a];
        row[over] += 1n - x; row[inn] += x; row[out] -= 1n;
        return row;
      });
      return detBig(rows.slice(1).map((r) => r.slice(1)));
    };
    const v = Array.from({ length: n }, (_, k) => at(BigInt(k)));
    const diffs = []; // forward differences at 0: Newton form sum d_j * t(t-1)..(t-j+1) / j!
    for (let cur = v; cur.length; cur = cur.slice(1).map((x, k) => x - cur[k])) diffs.push(cur[0]);
    const fact = (j) => (j <= 1 ? 1n : BigInt(j) * fact(j - 1)), top = fact(n - 1);
    const coef = new Array(n).fill(0n);
    let basis = [1n]; // t(t-1)..(t-j+1)
    diffs.forEach((d, j) => {
      basis.forEach((b, k) => { coef[k] += (d * b * top) / fact(j); });
      const nb = new Array(basis.length + 1).fill(0n);
      basis.forEach((b, k) => { nb[k + 1] += b; nb[k] -= b * BigInt(j); });
      basis = nb;
    });
    let poly = coef.map((x) => Number(x / top));
    while (poly.length > 1 && poly[poly.length - 1] === 0) poly.pop();
    while (poly.length > 1 && poly[0] === 0) poly.shift();
    if (poly.reduce((x, y) => x + y, 0) < 0) poly = poly.map((x) => -x);
    return poly;
  }

  // Readable form of a coefficient list: [1, -1, 1] -> "t^2 - t + 1".
  function formatPoly(poly) {
    const terms = [];
    for (let k = poly.length - 1; k >= 0; k--) {
      const c = poly[k];
      if (c === 0) continue;
      const mag = Math.abs(c), body = k === 0 ? `${mag}` : `${mag === 1 ? "" : mag}t${k > 1 ? "^" + k : ""}`;
      terms.push((terms.length ? (c < 0 ? " - " : " + ") : c < 0 ? "-" : "") + body);
    }
    return terms.length ? terms.join("") : "0";
  }

  const NAMES = { 1: "the unknot, or a knot that hides as one", 3: "a trefoil", 5: "a figure-eight or cinquefoil",
    7: "a 5_2 or 7_1 knot (determinant 7 fits both)", 9: "a stevedore (6_1), or a 9_1 knot" };
  // With the Alexander polynomial `alex` too, say exactly which small knot it is where that is known.
  const BY_POLY = { 5: { 3: "a figure-eight (4_1)", 5: "a cinquefoil (5_1)" }, 7: { 3: "a 5_2 knot", 7: "a 7_1 knot" } };
  function describe(det, alex) {
    if (Array.isArray(alex)) {
      if (det === 1 && alex.length > 1) return "a nontrivial knot with determinant 1 (its Alexander polynomial is not 1)";
      const hit = BY_POLY[det] && BY_POLY[det][alex.length];
      if (hit) return hit;
    }
    return Object.prototype.hasOwnProperty.call(NAMES, det) ? NAMES[det] : `a more complex knot (determinant ${det})`;
  }

  // Remove whichever legal move involves crossing `id`: a kink at it, else a bigon containing it.
  function removeAt(pts, crossings, id) {
    if (!Number.isInteger(id) || id < 0 || id >= crossings.length) return null;
    const kink = removeKink(pts, crossings, id);
    if (kink) return kink;
    const pair = findBigons(crossings).find(([a, b]) => a === id || b === id);
    return pair ? removeBigon(pts, crossings, pair[0], pair[1]) : null;
  }

  const api = { removeAt, intersect, findCrossings, events, alternate, findKinks, removeKink, findBigons, removeBigon, det, determinant, alexander, formatPoly, describe };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Knot = api;
})(this);
