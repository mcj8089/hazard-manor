// ============================================================================
// 任务道具（chores）：站立 sprite + 落地阴影 + 完成态（变绿 + √）。进度由引擎驱动。
// ============================================================================
import * as THREE from "three";

window.G = window.G || {};
G.Art = G.Art || {};

G.Art.props = (function () {
  function checkTexture() {
    if (G.Art.props._check) return G.Art.props._check;
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const x = c.getContext("2d");
    x.strokeStyle = "#27d07a"; x.lineWidth = 16; x.lineCap = "round";
    x.beginPath(); x.moveTo(34, 68); x.lineTo(56, 92); x.lineTo(98, 40); x.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    G.Art.props._check = t; return t;
  }

  function createTask(scene, cfg, def) {
    const size = cfg.art.taskSize;
    const tex = G.Core.assets.texture(cfg.tasks[def.type].asset);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(size, size, 1);
    sprite.position.set(def.x, size / 2, def.z);
    scene.add(sprite);

    const sh = new THREE.Mesh(
      new THREE.CircleGeometry(size * 0.5, 24),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.2, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2; sh.position.set(def.x, 0.02, def.z);
    scene.add(sh);

    const check = new THREE.Sprite(new THREE.SpriteMaterial({ map: checkTexture(), transparent: true, depthTest: false }));
    check.scale.set(size * 0.7, size * 0.7, 1);
    check.position.set(def.x, size + 0.2, def.z);
    check.visible = false; scene.add(check);

    let done = false, glow = 0;
    return {
      type: def.type, x: def.x, z: def.z, def,
      sprite, shadow: sh, check,
      get done() { return done; },
      setVisible(v) { sprite.visible = v; sh.visible = v; if (!done) check.visible = false; },
      markDone() {
        if (done) return; done = true;
        mat.color.set(0x9affc0); sprite.scale.set(size * 0.85, size * 0.85, 1);
        check.visible = true; glow = 1;
      },
      reset() {
        done = false; mat.color.set(0xffffff); sprite.scale.set(size, size, 1);
        check.visible = false; glow = 0; sprite.visible = true; sh.visible = true;
      },
      update(dt) {
        if (glow > 0) { glow -= dt * 1.5; check.position.y = size + 0.2 + (1 - glow) * 0.6; }
      }
    };
  }
  return { createTask };
})();
