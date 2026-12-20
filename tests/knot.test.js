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
