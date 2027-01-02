const test = require("node:test");
const assert = require("node:assert");
const K = require("../docs/app/knot.js");
const L = require("../docs/app/levels.js");

// Greedy solver: apply any available kink or bigon removal until none is left.
function solve(level) {
  let { pts, crossings } = level, moves = 0;
  for (let guard = 0; guard < 50 && !L.solved(crossings, level.goal); guard++) {
    const kink = K.findKinks(crossings)[0], pair = K.findBigons(crossings)[0];
    const r = kink !== undefined ? K.removeKink(pts, crossings, kink) : pair && K.removeBigon(pts, crossings, pair[0], pair[1]);
    if (!r) break;
    ({ pts, crossings } = r); moves++;
  }
  return { crossings, moves };
}

test("there are levels and out-of-range indexes give null", () => {
  assert.ok(L.count >= 3);
  assert.strictEqual(L.build(L.count), null);
  assert.strictEqual(L.build(-1), null);
});

test("every level starts tangled, stays on the board and has the right knot type", () => {
  for (let i = 0; i < L.count; i++) {
    const lv = L.build(i);
    assert.ok(lv.crossings.length > lv.goal && !L.solved(lv.crossings, lv.goal), lv.name);
    assert.ok(lv.pts.every(([x, y]) => x > 0 && x < 720 && y > 0 && y < 480), `${lv.name} fits the board`);
    assert.strictEqual(K.determinant(lv.crossings), lv.goal ? 3 : 1, lv.name);
  }
});

test("every level can be solved with kink and bigon removals", () => {
  for (let i = 0; i < L.count; i++) {
    const r = solve(L.build(i));
    assert.ok(L.solved(r.crossings, L.build(i).goal), `level ${i} solved`);
    assert.ok(r.moves >= 1);
  }
});

test("the curl-and-finger level takes more moves than the single curl", () => {
  assert.ok(solve(L.build(2)).moves > solve(L.build(0)).moves);
});

test("par is the true minimum: at most the greedy solver's moves, at least 1, and null when capped", () => {
  for (let i = 0; i < L.count; i++) {
    const lv = L.build(i), p = L.par(lv.pts, lv.crossings, 2000, lv.goal);
    assert.ok(Number.isInteger(p) && p >= 1 && p <= solve(lv).moves, `level ${i} par ${p}`);
  }
  const lv = L.build(2);
  assert.strictEqual(L.par(lv.pts, lv.crossings, 1), null);
  assert.strictEqual(L.par([], []), 0);
});

test("the trefoil level keeps its knot: par is 1, and removing the curl leaves 3 crossings", () => {
  const lv = L.build(3);
  assert.strictEqual(lv.goal, 3);
  assert.strictEqual(lv.crossings.length, 4);
  assert.strictEqual(L.par(lv.pts, lv.crossings, 2000, lv.goal), 1);
  const r = K.removeKink(lv.pts, lv.crossings, K.findKinks(lv.crossings)[0]);
  assert.ok(L.solved(r.crossings, lv.goal) && !L.solved(r.crossings));
  assert.strictEqual(K.determinant(r.crossings), 3);
});

test("the two-curl trefoil level has 5 crossings, two kinks, par 2, and keeps determinant 3", () => {
  const lv = L.build(4);
  assert.strictEqual(lv.name, "Trefoil with two curls");
  assert.strictEqual(lv.crossings.length, 5);
  assert.strictEqual(K.findKinks(lv.crossings).length, 2);
  assert.strictEqual(L.par(lv.pts, lv.crossings, 2000, lv.goal), 2);
  assert.strictEqual(K.determinant(solve(lv).crossings), 3);
});

test("the finger level adds a bigon on a real knot: 5 crossings, par 1, every bigon removal keeps determinant 3", () => {
  const lv = L.build(5);
  assert.strictEqual(lv.name, "Trefoil with a finger");
  assert.strictEqual(lv.crossings.length, 5);
  assert.strictEqual(K.findKinks(lv.crossings).length, 0);
  assert.ok(K.findBigons(lv.crossings).length >= 1);
  assert.strictEqual(L.par(lv.pts, lv.crossings, 2000, lv.goal), 1);
  assert.strictEqual(K.determinant(lv.crossings), 3);
  for (const [a, b] of K.findBigons(lv.crossings)) {
    const r = K.removeBigon(lv.pts, lv.crossings, a, b);
    assert.strictEqual(K.determinant(r.crossings), 3, `bigon ${a},${b} keeps the knot`);
  }
  const [a, b] = K.findBigons(lv.crossings).find(([x, y]) => x === 1 && y === 2), r = K.removeBigon(lv.pts, lv.crossings, a, b);
  assert.ok(L.solved(r.crossings, lv.goal));
});

test("outcome names the knot left after solving: unknot for plain levels, trefoil for knotted ones", () => {
  const plain = solve(L.build(0)), knotted = solve(L.build(3));
  const lv0 = L.build(0), lv3 = L.build(3);
  const end = (lv) => { let { pts, crossings } = lv; for (let g = 0; g < 20 && !L.solved(crossings, lv.goal); g++) { const k = K.findKinks(crossings)[0], r = k !== undefined ? K.removeKink(pts, crossings, k) : null; if (!r) break; ({ pts, crossings } = r); } return L.outcome(pts, crossings); };
  assert.ok(plain.moves >= 1 && knotted.moves >= 1);
  assert.match(end(lv0), /unknot/i);
  assert.match(end(lv3), /Alexander t\^2 - t \+ 1.*trefoil/);
  assert.strictEqual(L.outcome([], []).includes("undefined"), false);
});

test("building a level twice gives the same fresh diagram (what Restart level relies on)", () => {
  for (let i = 0; i < L.count; i++) {
    const a = L.build(i), b = L.build(i);
    assert.deepEqual(a.pts, b.pts);
    assert.notEqual(a.crossings, b.crossings); // separate objects, so flips never leak between builds
    a.crossings[0].overIsFirst = !a.crossings[0].overIsFirst;
    assert.notEqual(a.crossings[0].overIsFirst, b.crossings[0].overIsFirst);
    assert.equal(b.crossings.length, L.build(i).crossings.length);
  }
});
