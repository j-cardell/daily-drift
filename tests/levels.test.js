const test = require("node:test");
const assert = require("node:assert");
const K = require("../docs/app/knot.js");
const L = require("../docs/app/levels.js");

// Greedy solver: apply any available kink or bigon removal until none is left.
function solve(level) {
  let { pts, crossings } = level, moves = 0;
  for (let guard = 0; guard < 50 && crossings.length; guard++) {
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

test("every level starts tangled, stays on the board and is an unknot", () => {
  for (let i = 0; i < L.count; i++) {
    const lv = L.build(i);
    assert.ok(lv.crossings.length > 0 && !L.solved(lv.crossings), lv.name);
    assert.ok(lv.pts.every(([x, y]) => x > 0 && x < 720 && y > 0 && y < 480), `${lv.name} fits the board`);
    assert.strictEqual(K.determinant(lv.crossings), 1, lv.name);
  }
});

test("every level can be solved with kink and bigon removals", () => {
  for (let i = 0; i < L.count; i++) {
    const r = solve(L.build(i));
    assert.ok(L.solved(r.crossings), `level ${i} solved`);
    assert.ok(r.moves >= 1);
  }
});

test("the last level takes more moves than the first", () => {
  assert.ok(solve(L.build(L.count - 1)).moves > solve(L.build(0)).moves);
});

test("par is the true minimum: at most the greedy solver's moves, at least 1, and null when capped", () => {
  for (let i = 0; i < L.count; i++) {
    const lv = L.build(i), p = L.par(lv.pts, lv.crossings);
    assert.ok(Number.isInteger(p) && p >= 1 && p <= solve(lv).moves, `level ${i} par ${p}`);
  }
  const lv = L.build(2);
  assert.strictEqual(L.par(lv.pts, lv.crossings, 1), null);
  assert.strictEqual(L.par([], []), 0);
});
