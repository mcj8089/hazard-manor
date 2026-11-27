// ============================================================================**
// 危险物（hazards）：按周期蓄力(windup, 红色预警) → 打击(strike, 命中判定) → 冷却。
// 每类有专属动画；roller 会沿轨迹移动（危险区随之移动）。引擎读取 isStriking 与当前坐标判定。
// ============================================================================
import * as THREE from "three";

window.G = window.G || {};
G.Art = G.Art || {};

G.Art.hazards = (function () {
  function shadow(size) {
    const m = new THREE.Mesh(
      new THREE.CircleGeometry(size * 0.5, 24),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.18, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2; m.position.y = 0.02; return m;
  }

  function createHazard(scene, cfg, def) {
    const hc = cfg.hazards[def.type];
    const size = cfg.art.hazardSize;
    const tex = G.Core.assets.texture(hc.asset);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(size, size, 1);
    sprite.position.set(def.x, size / 2, def.z);
    scene.add(sprite);
    const sh = shadow(size); sh.position.set(def.x, 0.02, def.z); scene.add(sh);

    const period = Math.max(0.8, def.period || hc.period);
    const windup = hc.windup;
    const strikeWin = 0.1;

    const state = { x: def.x, z: def.z, dangerR: hc.dangerR, isStriking: false, isWindup: false, struck: false };
    let roll = 0;

    function update(dt, time) {
      const t = ((time + def.phase) % period + period) % period;
      const wf = windup / period;
      const s0 = wf, s1 = wf + strikeWin;
      const windupOn = t < wf;
      const striking = t >= s0 && t <= s1;
      state.isWindup = windupOn;
      state.isStriking = striking;
      if (t < s0) state.struck = false;

      // 预警/打击 染色
      if (windupOn) mat.color.set(0xff7a7a);
      else if (striking) mat.color.set(0xffffff);
      else mat.color.set(0xffffff);

      let sx = size, sy = size, rot = 0, py = size / 2, px = def.x;

      switch (def.type) {
        case "lamp": {
          // 蓄力后仰，打击下砸
          if (windupOn) { rot = -0.5; sy = size * 1.05; }
          else if (striking) { rot = 0.6; sy = size * 1.25; }
          else { rot = Math.sin(time * 1.5) * 0.12; }
          break;
        }
        case "pendulum": {
          rot = Math.sin(time * 2.2 + def.phase) * 0.6;
          if (striking) sy = size * 1.2;
          break;
        }
        case "roller": {
          const off = Math.sin(time * 2.0 + def.phase) * 2.2;
          px = def.x + off; state.x = px; state.z = def.z;
          roll += dt * 6; rot = roll;
          if (striking) sx = size * 1.15;
          break;
        }
        case "water": {
          if (striking) { sx = size * 1.3; sy = size * 1.3; py = size / 2 + 0.2; }
          else if (windupOn) { sy = size * 0.9; }
          break;
        }
        case "toast": {
          if (striking) { py = size / 2 + 0.5; sy = size * 1.2; }
          else if (windupOn) { py = size / 2 - 0.2; }
          break;
        }
        case "spike": {
          if (striking) { sy = size * 1.35; sx = size * 1.1; }
          else if (windupOn) { sy = size * 0.8; }
          break;
        }
      }
      sprite.position.set(px, py, def.z);
      sprite.scale.set(sx, sy, 1);
      mat.rotation = rot;
      sh.position.x = px; sh.position.z = def.z;
    }

    function reset() { state.struck = false; state.isStriking = false; state.isWindup = false; }
    function setVisible(v) { sprite.visible = v; sh.visible = v; }

    return { type: def.type, def, update, reset, setVisible, state,
      get x() { return state.x; }, get z() { return state.z; }, get dangerR() { return state.dangerR; },
      get isStriking() { return state.isStriking; }, get isWindup() { return state.isWindup; } };
  }
  return { createHazard };
})();
