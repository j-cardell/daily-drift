const test = require("node:test");
const assert = require("node:assert");
const K = require("../docs/app/knot.js");

const sample = (f, n) => Array.from({ length: n }, (_, k) => f((2 * Math.PI * k) / n));
const trefoil = () => sample((t) => [Math.sin(t) + 2 * Math.sin(2 * t), Math.cos(t) - 2 * Math.cos(2 * t)], 120);
const figureEight = () => sample((t) => [(2 + Math.cos(2 * t)) * Math.cos(3 * t), (2 + Math.cos(2 * t)) * Math.sin(3 * t)], 160);
const alternating = (pts) => { const c = K.findCrossings(pts); K.alternate(c); return c; };

test("a plain circle has no crossings and is the unknot", () => {
  const c = K.findCrossings(sample((t) => [Math.cos(t), Math.sin(t)], 40));
  assert.strictEqual(c.length, 0);
  assert.strictEqual(K.determinant(c), 1);
});

test("a figure-8 curve with one crossing is the unknot", () => {
  const c = K.findCrossings(sample((t) => [Math.sin(t + 0.3), Math.sin(2 * (t + 0.3))], 80));
  assert.strictEqual(c.length, 1);
  assert.strictEqual(K.determinant(c), 1);
});

test("alternating trefoil has 3 crossings and determinant 3", () => {
  const c = alternating(trefoil());
  assert.strictEqual(c.length, 3);
  assert.strictEqual(K.determinant(c), 3);
});

test("mirror image of the trefoil has the same determinant", () => {
  const c = alternating(trefoil());
  c.forEach((x) => (x.overIsFirst = !x.overIsFirst));
  assert.strictEqual(K.determinant(c), 3);
});

test("changing one crossing of the trefoil unties it", () => {
  const c = alternating(trefoil());
  c[0].overIsFirst = !c[0].overIsFirst;
  assert.strictEqual(K.determinant(c), 1);
});

test("alternating figure-eight knot has 4 crossings and determinant 5", () => {
  const c = alternating(figureEight());
  assert.strictEqual(c.length, 4);
  assert.strictEqual(K.determinant(c), 5);
});

test("each crossing is passed an odd number of events apart (Gauss parity), on random curves", () => {
  let seed = 12345;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  for (let trial = 0; trial < 60; trial++) {
    const pts = Array.from({ length: 12 }, () => [rnd() * 100, rnd() * 100]);
    const c = K.findCrossings(pts);
    const ev = K.events(c);
    c.forEach((_, id) => {
      const at = ev.map((e, k) => (e.id === id ? k : -1)).filter((k) => k >= 0);
      assert.strictEqual((at[1] - at[0]) % 2, 1, `trial ${trial}`);
    });
    assert.ok(K.determinant(alternating(pts)) >= 0);
  }
});

test("exact determinant of a small matrix", () => {
  assert.strictEqual(K.det([[2, -1, 0], [-1, 2, -1], [0, -1, 2]]), 4);
});

// A simple loop with a small curl (one kink) spliced in at segment k, in the local frame of that segment.
const curl = [[10, 0], [14, 6], [8, 6], [8, -4]];
function withKink(pts, k) {
  const a = pts[k], b = pts[(k + 1) % pts.length], d = [b[0] - a[0], b[1] - a[1]];
  const s = 0.004, at = (x, y) => [a[0] + s * (x * d[0] / 0.15 - y * d[1] / 0.15), a[1] + s * (x * d[1] / 0.15 + y * d[0] / 0.15)];
  return pts.slice(0, k + 1).concat(curl.map(([x, y]) => at(x, y)), pts.slice(k + 1));
}

test("a hand-built curl is a kink and removing it leaves no crossings", () => {
  const pts = [[0, 0], [10, 0], [14, 6], [8, 6], [8, -4], [-10, -10], [-10, 0]];
  const c = K.findCrossings(pts);
  assert.deepStrictEqual(K.findKinks(c), [0]);
  const r = K.removeKink(pts, c, 0);
  assert.strictEqual(r.crossings.length, 0);
  assert.strictEqual(K.removeKink(pts, c, 5), null);
});

test("the alternating trefoil and figure-eight have no kinks", () => {
  assert.deepStrictEqual(K.findKinks(alternating(trefoil())), []);
  assert.deepStrictEqual(K.findKinks(alternating(figureEight())), []);
});

test("removing a kink from a knot keeps the determinant and every other crossing", () => {
  for (const base of [trefoil(), figureEight()]) {
    let done = false;
    const plain = K.findCrossings(base);
    for (let k = 0; k < base.length; k++) {
      if (plain.some((c) => [c.i, c.j].some((q) => Math.abs(q - k) < 4 || Math.abs(q - k) > base.length - 4))) continue;
      const pts = withKink(base, k), c = K.findCrossings(pts);
      assert.strictEqual(c.length, plain.length + 1, "curl adds exactly one crossing");
      c.forEach((x, n) => (x.overIsFirst = (n * 7 + k) % 3 !== 0)); // arbitrary over/under pattern
      const kinks = K.findKinks(c);
      assert.strictEqual(kinks.length, 1);
      const r = K.removeKink(pts, c, kinks[0]);
      assert.strictEqual(r.crossings.length, plain.length);
      assert.strictEqual(K.determinant(r.crossings), K.determinant(c));
      done = true; break; // one clean splice point per curve is enough
    }
    assert.ok(done, "found a clean place to splice a kink");
  }
});

// A square loop whose top edge has a finger pushed down across the bottom edge: two crossings.
const fingerLoop = () => [[0, 0], [100, 0], [100, 100], [60, 100], [60, -20], [40, -20], [40, 100], [0, 100]];

test("a finger across a strand makes a bigon that removes cleanly", () => {
  const pts = fingerLoop(), c = K.findCrossings(pts);
  assert.strictEqual(c.length, 2);
  c.forEach((x) => (x.overIsFirst = true)); // the bottom edge is over at both
  assert.strictEqual(K.findBigons(c).length, 1);
  const r = K.removeBigon(pts, c, 0, 1);
  assert.strictEqual(r.crossings.length, 0);
  assert.strictEqual(K.determinant(r.crossings), 1);
});

test("a bigon with over/under alternating is not removable", () => {
  const c = K.findCrossings(fingerLoop());
  c[0].overIsFirst = true; c[1].overIsFirst = false;
  assert.deepStrictEqual(K.findBigons(c), []);
  assert.strictEqual(K.removeBigon(fingerLoop(), c, 0, 1), null);
});

test("pushing a finger across a trefoil strand and removing it keeps determinant and crossings", () => {
  const base = trefoil(), want = K.determinant(alternating(base));
  let done = 0;
  for (let k = 0; k < base.length; k += 7) for (let j = 3; j < base.length - 3; j += 11) for (const flip of [1, -1]) {
    const P = base[k], T = [(base[j][0] + base[j + 1][0]) / 2, (base[j][1] + base[j + 1][1]) / 2];
    const len = Math.hypot(T[0] - P[0], T[1] - P[1]);
    if (len < 0.5) continue;
    const u = [(T[0] - P[0]) / len, (T[1] - P[1]) / len], w = [-u[1] * 0.02 * flip, u[0] * 0.02 * flip];
    const E = [T[0] + 0.1 * u[0], T[1] + 0.1 * u[1]];
    const pts = base.slice(0, k).concat([[P[0] + w[0], P[1] + w[1]], [E[0] + w[0], E[1] + w[1]], [E[0] - w[0], E[1] - w[1]], [P[0] - w[0], P[1] - w[1]]], base.slice(k + 1));
    const c = alternating(pts);
    if (c.length !== 5) continue;
    c.forEach((x) => { const f = [k, k + 1, k + 2].includes(x.i) ? x.i : x.j; if ([k, k + 1, k + 2].includes(f)) x.overIsFirst = f === x.i; });
    const g = K.findBigons(c);
    if (g.length !== 1) continue;
    const r = K.removeBigon(pts, c, g[0][0], g[0][1]);
    if (!r) continue;
    assert.strictEqual(r.crossings.length, 3);
    assert.strictEqual(K.determinant(r.crossings), K.determinant(c));
    assert.strictEqual(K.determinant(r.crossings), want);
    done++;
  }
  assert.ok(done > 0, "exercised at least one finger move");
});

test("removeAt removes the chosen kink or bigon and rejects other crossings", () => {
  const pts = trefoil();
  const c = alternating(pts);
  assert.strictEqual(K.removeAt(pts, c, 0), null); // no move at a trefoil crossing
  assert.strictEqual(K.removeAt(pts, c, -1), null);
  assert.strictEqual(K.removeAt(pts, c, 99), null);
  assert.strictEqual(K.removeAt(pts, c, "0"), null);
  const lv = require("../docs/app/levels.js").build(2); // a level with a kink and a bigon
  const kinks = K.findKinks(lv.crossings);
  const r = K.removeAt(lv.pts, lv.crossings, kinks[kinks.length - 1]);
  assert.ok(r && r.crossings.length === lv.crossings.length - 1);
  const [a] = K.findBigons(lv.crossings)[0] || [];
  if (a !== undefined) {
    const b = K.removeAt(lv.pts, lv.crossings, a);
    assert.ok(b && b.crossings.length < lv.crossings.length);
  }
});

test("describe names knots by determinant without mislabelling them", () => {
  assert.match(K.describe(3), /trefoil/);
  assert.match(K.describe(7), /5_2/);
  assert.doesNotMatch(K.describe(7), /stevedore/); // the stevedore is 6_1, determinant 9
  assert.match(K.describe(9), /stevedore \(6_1\)/);
  assert.match(K.describe(15), /determinant 15/);
  assert.match(K.describe("constructor"), /determinant constructor/); // no prototype lookups
});

test("Alexander polynomial: trefoil, figure-eight, unknot, and mirrors agree", () => {
  const t = trefoil(), c = alternating(t), f = figureEight(), fc = alternating(f);
  assert.deepStrictEqual(K.alexander(t, c), [1, -1, 1]);
  assert.deepStrictEqual(K.alexander(f, fc), [-1, 3, -1]);
  assert.deepStrictEqual(K.alexander([[0, 0], [1, 0], [0, 1]], []), [1]);
  c.forEach((x) => { x.overIsFirst = !x.overIsFirst; });
  assert.deepStrictEqual(K.alexander(t, c), [1, -1, 1]); // mirror image
  assert.strictEqual(K.formatPoly([1, -1, 1]), "t^2 - t + 1");
  assert.strictEqual(K.formatPoly([-1, 3, -1]), "-t^2 + 3t - 1");
  assert.match(K.describe(5, [-1, 3, -1]), /figure-eight/);
  assert.match(K.describe(5, [1, -1, 1, -1, 1]), /cinquefoil/);
  assert.match(K.describe(5), /figure-eight or cinquefoil/); // without a polynomial, still the old wording
});

test("Alexander polynomial is 1 at t=1, matches the determinant at t=-1, and survives kink removal", () => {
  let seed = 7;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  let checked = 0;
  for (let n = 0; n < 150; n++) {
    const pts = Array.from({ length: 9 }, () => [rnd() * 100, rnd() * 100]);
    const c = K.findCrossings(pts);
    if (c.length > 8) continue;
    c.forEach((x) => { x.overIsFirst = rnd() < 0.5; });
    const p = K.alexander(pts, c), at = (x) => p.reduce((s, co, k) => s + co * x ** k, 0);
    assert.strictEqual(at(1), 1);
    assert.strictEqual(Math.abs(at(-1)), K.determinant(c));
    const kink = K.findKinks(c)[0];
    if (kink !== undefined) {
      const r = K.removeKink(pts, c, kink);
      assert.deepStrictEqual(K.alexander(r.pts, r.crossings), p);
    }
    checked++;
  }
  assert.ok(checked > 10);
  assert.strictEqual(K.alexander([[0, 0]], new Array(13).fill({})), null); // too many crossings: skipped
});
