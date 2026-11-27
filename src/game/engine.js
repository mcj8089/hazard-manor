// ============================================================================
// 游戏引擎：状态机（loading/home/playing/paused/result）+ 固定步长主循环。
// 玩法严格对标 House of Hazards：在房间里完成 chores，躲避 household hazards，
// 全部完成后冲向出口大门即通关。被击中硬直、稳定值耗尽或超时则失败。
// ============================================================================
import * as THREE from "three";

window.G = window.G || {};
G.Game = G.Game || {};

G.Game.engine = (function () {
  const clamp = (v, a, b) => (v < a ? a : (v > b ? b : v));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

  let cfg, levels, i18n, ui, save, audio;
  let sceneApi, effects, player, tasks = [], hazards = [], exitZone;
  let state = "loading";
  let levelIndex = 0, levelTime = 0, timeLeft = 0;
  let stability = 0, hits = 0, tasksDone = 0, score = 0;
  let stunTimer = 0, started = false, lastTs = 0, raf = 0;
  let exitOpen = false;
  let taskHintShown = false;   // 首次走到任务点时弹一次操作提示（整个会话只弹一次）
  const input = { up: false, down: false, left: false, right: false, interact: false };
  const touchVec = { x: 0, z: 0, active: false };

  function init(opts) {
    cfg = window.G.config.game;
    levels = window.G.config.levels;
    i18n = window.G.Core.i18n;
    ui = window.G.UI;
    save = window.G.Core.storage;
    audio = window.G.Core.audio;
    sceneApi = opts.sceneApi;
    effects = window.G.Art.effects.create(sceneApi.scene, cfg);
    player = window.G.Art.characters.createPlayer(sceneApi.scene, cfg);
    exitZone = { x: cfg.world.exit.x, z: cfg.world.exit.z, r: 1.15 };

    bindInput(sceneApi.container);
    ui.setHandlers({
      onPlay: () => startLevel(save.unlocked),
      onSelectLevel: (id) => startLevel(id),
      onResume: resume,
      onRestart: () => startLevel(levelIndex + 1),
      onHome: goHome,
      onNext: () => startLevel(levelIndex + 2),
      onRetry: () => startLevel(levelIndex + 1),
      onPause: pause
    });

    // 解锁音频（首个手势）
    const unlock = () => { audio && audio.init && audio.init(); };
    window.addEventListener("pointerdown", unlock, { once: false });
    window.addEventListener("keydown", unlock, { once: false });

    player.setVisible(false);
    lastTs = performance.now();
    raf = requestAnimationFrame(loop);
  }

  function bindInput(el) {
    const setK = (e, v) => {
      const k = e.key.toLowerCase();
      if (k === "w" || k === "arrowup") { input.up = v; if (v) ui.guideEvent("move"); }
      else if (k === "s" || k === "arrowdown") { input.down = v; if (v) ui.guideEvent("move"); }
      else if (k === "a" || k === "arrowleft") { input.left = v; if (v) ui.guideEvent("move"); }
      else if (k === "d" || k === "arrowright") { input.right = v; if (v) ui.guideEvent("move"); }
      else if (k === "e" || k === " " || e.code === "Space") { input.interact = v; }
      else if (k === "p" || k === "escape") { if (v) togglePause(); }
    };
    window.addEventListener("keydown", (e) => { if (e.key === " ") e.preventDefault(); setK(e, true); });
    window.addEventListener("keyup", (e) => setK(e, false));

    // 触屏：拖动移动（虚拟摇杆），长按交互
    let tid = null, cx = 0, cy = 0;
    el.addEventListener("touchstart", (e) => {
      const t = e.changedTouches[0]; tid = t.identifier; cx = t.clientX; cy = t.clientY; touchVec.active = true; ui.guideEvent("move");
    }, { passive: true });
    el.addEventListener("touchmove", (e) => {
      for (const t of e.changedTouches) if (t.identifier === tid) {
        const dx = t.clientX - cx, dy = t.clientY - cy;
        const m = Math.hypot(dx, dy) || 1;
        touchVec.x = clamp(dx / 60, -1, 1); touchVec.z = clamp(dy / 60, -1, 1);
        input.interact = m < 22; // 原地轻点视为交互
      }
    }, { passive: true });
    const end = (e) => { for (const t of e.changedTouches) if (t.identifier === tid) { tid = null; touchVec.active = false; touchVec.x = 0; touchVec.z = 0; input.interact = false; } };
    el.addEventListener("touchend", end, { passive: true });
    el.addEventListener("touchcancel", end, { passive: true });
  }

  function clearLevel() {
    for (const t of tasks) { sceneApi.remove(t.sprite); sceneApi.remove(t.shadow); sceneApi.remove(t.check); }
    for (const hz of hazards) { sceneApi.remove(hz.sprite); sceneApi.remove(hz.shadow); }
    tasks = []; hazards = [];
  }

  function startLevel(id) {
    const idx = clamp(id - 1, 0, levels.length - 1);
    levelIndex = idx;
    const lv = levels[idx];
    clearLevel();
    sceneApi.applyTheme(lv.theme);
    exitOpen = false; sceneApi.setExitActive(false);

    player.reset();
    tasks = lv.tasks.map((d) => window.G.Art.props.createTask(sceneApi.scene, cfg, d));
    hazards = lv.hazards.map((d) => window.G.Art.hazards.createHazard(sceneApi.scene, cfg, d));
    tasks.forEach((t) => t.setVisible(true));
    hazards.forEach((h) => h.setVisible(true));

    timeLeft = lv.timeLimit; levelTime = 0; stability = cfg.player.baseStability; hits = 0; tasksDone = 0; score = 0;
    stunTimer = 0; started = true;
    state = "playing";
    ui.showHUD();
    updateHUD();
    ui.startGuide();
    audio && audio.startMusic && audio.startMusic();
    window.G.SDK && window.G.SDK.track("game_start", { level: lv.id });
  }

  function togglePause() { if (state === "playing") pause(); else if (state === "paused") resume(); }
  function pause() { if (state !== "playing") return; state = "paused"; ui.showPause(); }
  function resume() { if (state !== "paused") return; state = "playing"; ui.hidePause(); lastTs = performance.now(); }
  function goHome() { state = "home"; clearLevel(); player.setVisible(false); sceneApi.setExitActive(false); audio && audio.stopMusic && audio.stopMusic(); ui.showHome(); ui.refreshBest(save.bestScore); }

  function updateHUD() {
    const nearTask = tasks.some((t) => !t.done && dist(player.pos, t) < cfg.player.interactRange + 0.6);
    ui.updateHUD({
      level: levelIndex + 1, time: timeLeft, tasksDone, tasksTotal: tasks.length,
      stability, stabilityMax: cfg.player.maxStability, exitOpen, nearTask
    });
  }

  function hit() {
    if (stunTimer > 0) return;
    hits++; stability -= 1;
    audio && audio.play("hit");
    effects.puff(player.pos.x, player.pos.z);
    sceneApi.shake(0.5);
    ui.toast(i18n.t("toast.hit"));
    ui.guideEvent("avoid");
    if (stability <= 0) { lose(true); return; }
    stunTimer = cfg.player.stunTime; player.setKO(true);
    updateHUD();
  }

  function win() {
    state = "result"; started = false;
    const lv = levels[levelIndex];
    const timeRatio = clamp(timeLeft / lv.timeLimit, 0, 1);
    let stars = 1;
    if (timeRatio > 0.4 && hits === 0) stars = 3; else if (timeRatio > 0.2 || hits <= 1) stars = 2;
    score += Math.floor(timeLeft) * cfg.score.perSecondLeft + stability * cfg.score.stabilityBonus + (hits === 0 ? cfg.score.noHitBonus : 0);
    effects.confetti(player.pos.x, player.pos.z);
    audio && audio.play("win");
    save.recordResult(lv.id, { won: true, score, time: lv.timeLimit - timeLeft, stars, hits });
    window.G.SDK && window.G.SDK.track("win", { level: lv.id, stars, score });
    ui.showResult({ won: true, title: i18n.t("result.win"), score, best: save.bestScore, stars, hasNext: levelIndex + 1 < levels.length });
    ui.refreshBest(save.bestScore);
  }
  function lose(ko) {
    state = "result"; started = false;
    const lv = levels[levelIndex];
    audio && audio.play("lose");
    save.recordResult(lv.id, { won: false, score, time: lv.timeLimit - timeLeft, stars: 0, hits });
    window.G.SDK && window.G.SDK.track("fail", { level: lv.id, reason: ko ? "ko" : "time" });
    ui.showResult({ won: false, title: ko ? i18n.t("result.ko") : i18n.t("result.timeUp"), score, best: save.bestScore, stars: 0, hasNext: false });
  }

  function loop(ts) {
    raf = requestAnimationFrame(loop);
    let dt = (ts - lastTs) / 1000; lastTs = ts;
    if (dt > 0.05) dt = 0.05; if (dt < 0) dt = 0;
    if (state === "playing") updatePlaying(dt);
    sceneApi.update(dt);
    effects.update(dt);
    player.update(dt, started && (input.up || input.down || input.left || input.right || touchVec.active));
    sceneApi.render();
  }

  function updatePlaying(dt) {
    if (stunTimer > 0) {
      stunTimer -= dt;
      if (stunTimer <= 0) player.setKO(false);
    }

    // 移动
    let ix = (input.right ? 1 : 0) - (input.left ? 1 : 0) + (touchVec.active ? touchVec.x : 0);
    let iz = (input.down ? 1 : 0) - (input.up ? 1 : 0) + (touchVec.active ? touchVec.z : 0);
    if (stunTimer <= 0 && (ix || iz)) {
      const len = Math.hypot(ix, iz) || 1; ix /= len; iz /= len;
      player.vx = (player.vx || 0) + ix * cfg.player.accel * dt;
      player.vz = (player.vz || 0) + iz * cfg.player.accel * dt;
      const damp = Math.exp(-cfg.player.damp * dt);
      player.vx *= damp; player.vz *= damp;
      const sp = Math.hypot(player.vx, player.vz);
      if (sp > cfg.player.speed) { player.vx = player.vx / sp * cfg.player.speed; player.vz = player.vz / sp * cfg.player.speed; }
      const nx = clamp(player.pos.x + player.vx * dt, cfg.world.minX + cfg.player.radius, cfg.world.maxX - cfg.player.radius);
      const nz = clamp(player.pos.z + player.vz * dt, cfg.world.minZ + cfg.player.radius, cfg.world.maxZ - cfg.player.radius);
      player.setPos(nx, nz);
      if (Math.abs(ix) > 0.2) player.face(ix);
    } else {
      player.vx = 0; player.vz = 0;
    }

    // 交互（做 chores）
    let interacting = false;
    for (const t of tasks) {
      if (t.done) continue;
      const d = dist(player.pos, t);
      if (d < cfg.player.interactRange) {
        // 第一次走到任务物品上：弹出一次操作说明，停留久一点便于阅读
        if (!taskHintShown) {
          taskHintShown = true;
          ui.toast(i18n.t("tutorial.interact"), 3200);
        }
        if (input.interact) {
          interacting = true;
          t.progress = (t.progress || 0) + dt;
          if (t.progress >= cfg.tasks[t.type].duration) {
            t.markDone(); tasksDone++; score += cfg.score.perTask;
            stability = Math.min(cfg.player.maxStability, stability + cfg.player.regenPerTask);
            audio && audio.play("task"); effects.sparkle(t.x, t.z);
            ui.toast(i18n.t("toast.taskDone")); ui.guideEvent("interact");
            ui.guideEvent("exit");
          }
        } else {
          t.progress = Math.max(0, (t.progress || 0) - dt * 1.5);
        }
      }
    }

    // Hazards 更新 + 命中判定
    for (const hz of hazards) {
      hz.update(dt, levelTime);
      if (hz.isStriking && stunTimer <= 0) {
        if (dist(player.pos, hz) < hz.dangerR + cfg.player.radius) hit();
      }
    }
    tasks.forEach((t) => t.update(dt));

    // 出口
    if (!exitOpen && tasksDone >= tasks.length && tasks.length > 0) {
      exitOpen = true; sceneApi.setExitActive(true); ui.guideEvent("exit");
    }
    if (exitOpen && dist(player.pos, exitZone) < exitZone.r) { win(); return; }

    // 时间
    timeLeft -= dt;
    if (timeLeft <= 0) { timeLeft = 0; lose(false); return; }

    levelTime += dt;
    updateHUD();
  }

  const api = {
    init,
    startLevel, pause, resume, goHome, togglePause,
    get state() { return state; },
    getScore: () => score,
    getPos: () => ({ x: player.pos.x, z: player.pos.z }),
    snapshot: () => (sceneApi ? sceneApi.renderer.domElement : null),
    getNick: () => save.getNick()
  };
  window.__game = api;
  return api;
})();
