// ============================================================================
// 轻量粒子特效：受击尘屑、任务完成星屑、胜利彩屑。Sprite 池 + 软圆纹理。
// ============================================================================
import * as THREE from "three";

window.G = window.G || {};
G.Art = G.Art || {};

G.Art.effects = (function () {
  let softTex = null;
  function getTex() {
    if (softTex) return softTex;
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const x = c.getContext("2d");
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    softTex = new THREE.CanvasTexture(c); softTex.colorSpace = THREE.SRGBColorSpace;
    return softTex;
  }

  function create(scene, cfg) {
    const pool = [];
    function spawn(x, z, color, count, spread, up, life, size) {
      for (let i = 0; i < count; i++) {
        const m = new THREE.SpriteMaterial({ map: getTex(), transparent: true, depthWrite: false, color });
        const s = new THREE.Sprite(m);
        s.scale.set(size, size, 1);
        s.position.set(x + (Math.random() - 0.5) * 0.4, 1.0 + Math.random() * 0.3, z + (Math.random() - 0.5) * 0.4);
        scene.add(s);
        const a = Math.random() * Math.PI * 2;
        const sp = spread * (0.5 + Math.random());
        pool.push({
          s, m,
          vx: Math.cos(a) * sp, vz: Math.sin(a) * sp, vy: up * (0.5 + Math.random()),
          age: 0, life, size
        });
      }
    }
    return {
      puff(x, z) { spawn(x, z, 0xc9bda8, 12, 2.2, 1.6, 0.5, 0.5); },
      sparkle(x, z) { spawn(x, z, 0xffe27a, 14, 2.0, 2.4, 0.6, 0.45); },
      confetti(x, z) {
        const cols = [0xffce3a, 0xff5d73, 0x7fd3ff, 0x9affc0];
        for (let i = 0; i < 30; i++) spawn(x, z, cols[i % cols.length], 1, 3.2, 3.0, 1.1, 0.4);
      },
      update(dt) {
        for (let i = pool.length - 1; i >= 0; i--) {
          const p = pool[i];
          p.age += dt;
          if (p.age >= p.life) { scene.remove(p.s); p.m.dispose(); pool.splice(i, 1); continue; }
          p.vy -= 4 * dt;
          p.s.position.x += p.vx * dt;
          p.s.position.z += p.vz * dt;
          p.s.position.y = Math.max(0.1, p.s.position.y + p.vy * dt);
          const k = 1 - p.age / p.life;
          p.m.opacity = k;
          const sc = p.size * (0.6 + (1 - k) * 0.8);
          p.s.scale.set(sc, sc, 1);
        }
      }
    };
  }
  return { create };
})();
