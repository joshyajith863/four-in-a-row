"use strict";
const COLS = 7, ROWS = 6, CELL = 140;
const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");
const $ = id => document.getElementById(id);
const COLOR = { 1: "#ffd23f", 2: "#ff5d73" };
const score = { 1: 0, 2: 0 };
let grid, over, hoverCol = -1, winLine = [], busy = false;

const empty = () => Array.from({ length: ROWS }, () => Array(COLS).fill(0));
const dropRow = (g, c) => { for (let r = ROWS - 1; r >= 0; r--) if (!g[r][c]) return r; return -1; };
const validCols = g => [...Array(COLS).keys()].filter(c => g[0][c] === 0);

function findWin(g) {
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const p = g[r][c];
    if (!p) continue;
    for (const [dr, dc] of dirs) {
      const line = [[r, c]];
      for (let k = 1; k < 4; k++) {
        const rr = r + dr * k, cc = c + dc * k;
        if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS || g[rr][cc] !== p) break;
        line.push([rr, cc]);
      }
      if (line.length === 4) return { player: p, line };
    }
  }
  return null;
}

function winsWith(g, c, p) {
  const r = dropRow(g, c);
  if (r < 0) return false;
  g[r][c] = p;
  const w = findWin(g);
  g[r][c] = 0;
  return !!w;
}

function aiChoose(g) {
  const cols = validCols(g);
  for (const c of cols) if (winsWith(g, c, 2)) return c;   // win now
  for (const c of cols) if (winsWith(g, c, 1)) return c;   // block
  // don't play under a square that would let the player win
  const safe = cols.filter(c => {
    const r = dropRow(g, c);
    if (r === 0) return true;
    g[r][c] = 2;
    const bad = winsWith(g, c, 1);
    g[r][c] = 0;
    return !bad;
  });
  const pool = safe.length ? safe : cols;
  // prefer the center, with a little randomness
  return pool.map(c => ({ c, v: -Math.abs(c - 3) + Math.random() * 1.5 })).sort((a, b) => b.v - a.v)[0].c;
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#2747a8";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (hoverCol >= 0 && !over && !busy) {
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fillRect(hoverCol * CELL, 0, CELL, canvas.height);
  }
  const won = new Set(winLine.map(([r, c]) => r * COLS + c));
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const x = c * CELL + CELL / 2, y = r * CELL + CELL / 2;
    ctx.beginPath();
    ctx.arc(x, y, CELL * 0.4, 0, Math.PI * 2);
    ctx.fillStyle = grid[r][c] ? COLOR[grid[r][c]] : "#101218";
    ctx.fill();
    if (won.has(r * COLS + c)) {
      ctx.lineWidth = 10; ctx.strokeStyle = "#fff"; ctx.stroke();
    }
  }
}

function place(c, p) {
  const r = dropRow(grid, c);
  grid[r][c] = p;
  const w = findWin(grid);
  if (w) {
    over = true; winLine = w.line; score[p]++;
    $("msg").textContent = p === 1 ? "You win!" : "The computer wins.";
  } else if (!validCols(grid).length) {
    over = true; $("msg").textContent = "Board full: it's a draw.";
  }
  $("sy").textContent = score[1]; $("sr").textContent = score[2];
  draw();
}

function colFromEvent(e) {
  const rect = canvas.getBoundingClientRect();
  return Math.floor(((e.clientX - rect.left) / rect.width) * COLS);
}

canvas.addEventListener("pointermove", e => { hoverCol = colFromEvent(e); draw(); });
canvas.addEventListener("pointerleave", () => { hoverCol = -1; draw(); });
canvas.addEventListener("pointerdown", e => {
  const c = colFromEvent(e);
  if (over || busy || c < 0 || c >= COLS || grid[0][c]) return;
  place(c, 1);
  if (over) return;
  busy = true;
  $("msg").textContent = "Computer is thinking…";
  setTimeout(() => {
    place(aiChoose(grid), 2);
    busy = false;
    if (!over) $("msg").textContent = "Your move.";
  }, 400);
});

function newGame() {
  grid = empty(); over = false; winLine = []; busy = false;
  $("msg").textContent = "Your move.";
  draw();
}
$("restart").onclick = newGame;
newGame();
