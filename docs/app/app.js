// Gordian: the canvas interface. All knot logic lives in knot.js.
(function () {
  "use strict";
  const canvas = document.getElementById("board");
  const ctx = canvas.getContext("2d");
  const readout = document.getElementById("readout");
  const MAX_POINTS = 300, INK = "#1b1b1f", PAPER = "#f4efe6";
  let pts = [], closed = false, crossings = [];
  let pickMode = false; // when on, a plain click removes the ringed kink or bigon (for touch screens)
  let level = -1, moves = 0, par = 0, goal = 0; // level -1 is the free sandbox

  function draw() {
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath();
    pts.forEach((p, k) => (k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    if (closed) ctx.closePath();
    ctx.stroke();
    if (!closed && pts.length) {
      ctx.fillStyle = "#c0392b";
      ctx.beginPath(); ctx.arc(pts[0][0], pts[0][1], 7, 0, 7); ctx.fill();
    }
    for (const c of crossings) {
      const under = c.overIsFirst ? c.j : c.i, over = c.overIsFirst ? c.i : c.j;
      piece(c, under, 12, PAPER, 11);
      piece(c, under, 18, INK, 5, true);
      piece(c, over, 20, INK, 5);
    }
    for (const id of Knot.findKinks(crossings)) { // ring the removable kinks
      ctx.strokeStyle = "#2e8b57"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(crossings[id].x, crossings[id].y, 17, 0, 7); ctx.stroke();
    }
    for (const [a, b] of Knot.findBigons(crossings)) // ring both crossings of each removable bigon
      for (const c of [crossings[a], crossings[b]]) {
        ctx.strokeStyle = "#2f6fb5"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(c.x, c.y, 17, 0, 7); ctx.stroke();
      }
  }

  // A short stretch of segment `idx` centered on crossing c. Under-strands get a gap.
  function piece(c, idx, half, color, width, ends) {
    const a = pts[idx], b = pts[(idx + 1) % pts.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len;
    ctx.strokeStyle = color; ctx.lineWidth = width;
    if (ends) { // redraw only the two tips outside the gap so the strand looks cut
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(c.x + s * 12 * ux, c.y + s * 12 * uy);
        ctx.lineTo(c.x + s * half * ux, c.y + s * half * uy);
        ctx.stroke();
      }
      return;
    }
    ctx.beginPath();
    ctx.moveTo(c.x - half * ux, c.y - half * uy);
    ctx.lineTo(c.x + half * ux, c.y + half * uy);
    ctx.stroke();
  }

  function update() {
    const n = crossings.length;
    document.getElementById("restart").disabled = level < 0;
    if (!closed) readout.textContent = pts.length ? `${pts.length} points. Close the loop to analyze it.` : "Draw a loop to begin.";
    else {
      const k = Knot.findKinks(crossings).length, d = Knot.determinant(crossings), alex = Knot.alexander(pts, crossings);
      readout.textContent = `${n} crossing${n === 1 ? "" : "s"}${k ? ` (${k} removable kink${k === 1 ? "" : "s"})` : ""}. Determinant ${d}${alex ? `, Alexander ${Knot.formatPoly(alex)}` : ""}: ${Knot.describe(d, alex)}.`;
      const g = Knot.findBigons(crossings).length;
      if (g) readout.textContent += ` ${g} removable bigon${g === 1 ? "" : "s"}.`;
      if (level >= 0) {
        const head = `Level ${level + 1}/${Levels.count}, ${Levels.build(level).name}. Moves: ${moves}, par ${par}. `;
        readout.textContent = head + (Levels.solved(crossings, goal) ? `Solved in ${moves} move${moves === 1 ? "" : "s"}${moves <= par ? ", par!" : "!"} You kept: ${Levels.outcome(pts, crossings)} Press Next level.` : readout.textContent);
      }
      document.getElementById("kink").disabled = !k;
      document.getElementById("restart").disabled = level < 0;
      document.getElementById("bigon").disabled = !g;
    }
    draw();
  }

  function closeLoop() {
    if (closed || pts.length < 3) return;
    closed = true;
    crossings = Knot.findCrossings(pts);
    update();
  }

  function load(points) {
    level = -1; moves = 0;
    pts = points; closed = false; closeLoop();
    Knot.alternate(crossings); update();
  }

  function curve(f, n) {
    return Array.from({ length: n }, (_, k) => {
      const [x, y] = f((2 * Math.PI * k) / n);
      return [canvas.width / 2 + x * 70, canvas.height / 2 + y * 70];
    });
  }

  canvas.addEventListener("click", (event) => {
    const box = canvas.getBoundingClientRect();
    const x = ((event.clientX - box.left) * canvas.width) / box.width;
    const y = ((event.clientY - box.top) * canvas.height) / box.height;
    if (closed) {
      const hit = crossings.find((c) => Math.hypot(c.x - x, c.y - y) < 14);
      const r = hit && (event.shiftKey || pickMode) ? Knot.removeAt(pts, crossings, crossings.indexOf(hit)) : null;
      if (r) { // shift-click (or pick mode) on a ringed crossing: remove that kink or bigon
        pts = r.pts; crossings = r.crossings; moves++; update();
      } else if (hit) { hit.overIsFirst = !hit.overIsFirst; update(); }
    } else if (pts.length >= 3 && Math.hypot(pts[0][0] - x, pts[0][1] - y) < 14) closeLoop();
    else if (pts.length < MAX_POINTS) { pts.push([x, y]); update(); }
  });

  const on = (id, fn) => document.getElementById(id).addEventListener("click", fn);
  on("close", closeLoop);
  on("clear", () => { level = -1; moves = 0; pts = []; crossings = []; closed = false; update(); });
  on("kink", () => {
    const r = closed && Knot.removeKink(pts, crossings, Knot.findKinks(crossings)[0]);
    if (r) { pts = r.pts; crossings = r.crossings; moves++; update(); }
  });
  on("bigon", () => {
    const [pair] = closed ? Knot.findBigons(crossings) : [];
    const r = pair && Knot.removeBigon(pts, crossings, pair[0], pair[1]);
    if (r) { pts = r.pts; crossings = r.crossings; moves++; update(); }
  });
  function startLevel(index) {
    level = index; moves = 0;
    const lv = Levels.build(level);
    pts = lv.pts; crossings = lv.crossings; closed = true; goal = lv.goal; par = Levels.par(pts, crossings, 2000, goal); update();
  }
  on("level", () => startLevel((level + 1) % Levels.count));
  on("restart", () => { if (level >= 0) startLevel(level); });
  on("pick", () => {
    pickMode = !pickMode;
    const b = document.getElementById("pick");
    b.setAttribute("aria-pressed", String(pickMode)); b.textContent = pickMode ? "Pick mode: on" : "Pick mode: off";
  });
  on("alternate", () => { Knot.alternate(crossings); update(); });
  on("trefoil", () => load(curve((t) => [Math.sin(t) + 2 * Math.sin(2 * t), Math.cos(t) - 2 * Math.cos(2 * t)], 120)));
  on("eight", () => load(curve((t) => [(2 + Math.cos(2 * t)) * Math.cos(3 * t) * 0.9, (2 + Math.cos(2 * t)) * Math.sin(3 * t) * 0.9], 160)));
  update();
})();
