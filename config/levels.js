// ============================================================================
// 关卡数据（50 关，确定性生成，保证每关可玩且互不相同）。
// 玩法对标 House of Hazards：完成 chores（任务）→ 躲避 hazards → 冲向出口。
// 难度随关卡递增：任务数 3→7，hazard 数 2→12，周期随关卡缩短，时间逐步收紧。
// 该文件同时挂到 window.G.config.levels。
// ============================================================================
window.G = window.G || {};
G.config = G.config || {};

import { GAME_CONFIG } from "./game.config.js";

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TASK_TYPES = Object.keys(GAME_CONFIG.tasks);   // 7 种 chores
const HAZ_TYPES = Object.keys(GAME_CONFIG.hazards);  // 6 种 hazards
const THEMES = GAME_CONFIG.themes;

const COLS = 7, ROWS = 5;
function buildCells() {
  const cells = [];
  for (let i = 0; i < ROWS; i++)
    for (let j = 0; j < COLS; j++)
      cells.push({ x: -7 + j * (14 / (COLS - 1)), z: -4 + i * (8 / (ROWS - 1)) });
  return cells;
}
function shuffle(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const k = Math.floor(rng() * (i + 1));
    [arr[i], arr[k]] = [arr[k], arr[i]];
  }
  return arr;
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

function buildLevel(id) {
  const rng = mulberry32(1000 + id * 97);
  const diff = GAME_CONFIG.difficulty;

  const tasksCount = Math.min(7, 3 + Math.floor(id / 9));
  const hazardsCount = Math.min(12, 2 + Math.floor(id / 4));

  const cells = shuffle(buildCells(), rng);
  const idx = 0;
  let cursor = 0;

  // 任务：取前 tasksCount 个格点，分配打乱后的任务类型
  const typeOrder = shuffle(TASK_TYPES.slice(), rng);
  const tasks = [];
  for (let t = 0; t < tasksCount; t++) {
    const c = cells[cursor++];
    tasks.push({ type: typeOrder[t % typeOrder.length], x: +c.x.toFixed(2), z: +c.z.toFixed(2) });
  }

  // 危险：从剩余格点取，尽量远离任务与其它危险
  const hazards = [];
  let tries = 0;
  while (hazards.length < hazardsCount && cursor < cells.length && tries < cells.length * 3) {
    const c = cells[cursor++];
    if (cursor >= cells.length) { cursor = tasksCount; } // 循环复用剩余格点
    let ok = true;
    for (const tk of tasks) if (dist(c, tk) < 1.7) { ok = false; break; }
    if (ok) for (const hz of hazards) if (dist(c, hz) < 1.4) { ok = false; break; }
    if (!ok) { tries++; continue; }
    const type = HAZ_TYPES[Math.floor(rng() * HAZ_TYPES.length)];
    const base = GAME_CONFIG.hazards[type].period;
    const scale = Math.max(0.55, 1 - id * diff.hazardSpeedScale);
    const period = +(base * scale).toFixed(2);
    hazards.push({
      type,
      x: +c.x.toFixed(2),
      z: +c.z.toFixed(2),
      period,
      phase: +(rng() * period).toFixed(2)
    });
  }

  const timeLimit = Math.max(22, Math.round(diff.timeBase + tasksCount * diff.timePerTask - id * 0.22));
  const theme = THEMES[id % THEMES.length].key;

  return {
    id: id + 1,
    theme,
    timeLimit,
    par: Math.round(timeLimit * 0.62),
    tasks,
    hazards
  };
}

export const LEVELS = [];
for (let i = 0; i < GAME_CONFIG.levelCount; i++) LEVELS.push(buildLevel(i));

G.config.levels = LEVELS;
