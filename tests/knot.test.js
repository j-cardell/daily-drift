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
