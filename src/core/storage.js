// ============================================================================
// 本地存档（带版本号字段合并）。仅存进度 / 最佳成绩 / 昵称 / 设置，无个人数据。
// 受 SDK.shield 存档防作弊守护（关键数值上限校验）。
// ============================================================================
import { clamp } from "./utils.js";

function defaults() {
  return {
    version: 1,
    unlocked: 1,          // 已解锁的最高关卡（1-based）
    bestScore: 0,
    bestTimes: {},        // levelId -> 最佳用时(秒)
    stars: {},            // levelId -> 星级 0..3
    settings: { music: true, sfx: true },
    nickname: "",
    stats: { plays: 0, clears: 0, deaths: 0, shares: 0, hits: 0 }
  };
}
function isObject(v) { return v && typeof v === "object" && !Array.isArray(v); }
function merge(base, inc) {
  if (!isObject(inc)) return base;
  const out = Array.isArray(base) ? base.slice() : Object.assign({}, base);
  Object.keys(inc).forEach((k) => {
    const b = out[k], v = inc[k];
    if (isObject(b) && isObject(v)) out[k] = merge(b, v);
    else if (v !== undefined) out[k] = v;
  });
  return out;
}

export class SaveStore {
  constructor(cfg) {
    this.cfg = cfg;
    this.available = true;
    this.data = this.load();
  }
  load() {
    const fresh = defaults();
    try {
      const raw = window.localStorage.getItem(this.cfg.saveKey);
      if (!raw) return fresh;
      const parsed = JSON.parse(raw);
      if (!isObject(parsed)) return fresh;
      return merge(fresh, parsed);
    } catch (e) { this.available = false; return fresh; }
  }
  save() {
    try { if (this.available) window.localStorage.setItem(this.cfg.saveKey, JSON.stringify(this.data)); }
    catch (e) { this.available = false; }
    return this.data;
  }
  patch(p, persist = true) { this.data = merge(this.data, p); if (persist) this.save(); return this.data; }

  get unlocked() { return clamp(this.data.unlocked, 1, this.cfg.levelCount || 50); }
  get bestScore() { return this.data.bestScore | 0; }
  get settings() { return this.data.settings; }
  get stats() { return this.data.stats; }
  getNick() { return this.data.nickname || ""; }
  setNick(n) { this.data.nickname = (n || "").slice(0, 16); this.save(); }

  setSetting(k, v) { this.data.settings[k] = v; this.save(); }
  setMuted(m) { this.data.settings.sfx = !m; this.save(); }

  isUnlocked(id) { return id <= this.unlocked; }
  unlockUpTo(id) { this.data.unlocked = clamp(Math.max(this.unlocked, id), 1, this.cfg.levelCount || 50); this.save(); }

  recordResult(levelId, res) {
    if (res.won) {
      this.data.clears += 1;
      this.data.unlocked = clamp(Math.max(this.unlocked, levelId + 1), 1, this.cfg.levelCount || 50);
      const prevBest = this.data.bestTimes[levelId];
      if (prevBest == null || res.time < prevBest) this.data.bestTimes[levelId] = +res.time.toFixed(2);
      const prevStars = this.data.stars[levelId] || 0;
      this.data.stars[levelId] = Math.max(prevStars, res.stars || 0);
    } else {
      this.data.deaths += 1;
    }
    this.data.bestScore = Math.max(this.bestScore, res.score | 0);
    this.data.stats.hits += res.hits || 0;
    this.save();
  }
  registerShare() { this.data.stats.shares += 1; this.save(); }
  registerPlay() { this.data.stats.plays += 1; this.save(); }

  starsOf(id) { return this.data.stars[id] || 0; }
  bestTimeOf(id) { return this.data.bestTimes[id]; }
}
