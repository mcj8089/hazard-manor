// ============================================================================
// 玩家角色（AI 原创重绘 sprite + 落地软阴影）。朝向翻转、受击躺平、行走轻微起伏。
// ============================================================================
import * as THREE from "three";

window.G = window.G || {};
G.Art = G.Art || {};

G.Art.characters = (function () {
  function shadow(size) {
    const g = new THREE.CircleGeometry(size * 0.55, 24);
    const m = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false });
    const mesh = new THREE.Mesh(g, m);
    mesh.rotation.x = -Math.PI / 2; mesh.position.y = 0.02;
    return mesh;
  }

  function createPlayer(scene, cfg) {
    const size = cfg.art.playerSize;
    const tex = G.Core.assets.texture("player");
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(size, size, 1);
    const sh = shadow(size); scene.add(sh);

    const pos = { x: cfg.world.spawn.x, z: cfg.world.spawn.z };
    let facing = 1, ko = false, bob = 0;

    function place() { sprite.position.set(pos.x, size / 2, pos.z); sh.position.x = pos.x; sh.position.z = pos.z; }
    place();

    return {
      sprite, shadow: sh,
      get pos() { return pos; },
      setPos(x, z) { pos.x = x; pos.z = z; place(); },
      face(dir) { if (dir !== 0) { facing = dir > 0 ? 1 : -1; sprite.scale.x = facing * size; } },
      setKO(on) {
        if (on === ko) return;
        ko = on;
        mat.map = on ? G.Core.assets.texture("player_ko") : tex;
        mat.needsUpdate = true;
        mat.rotation = on ? Math.PI / 2 : 0;
        sprite.scale.set(size, size, 1);
      },
      setVisible(v) { sprite.visible = v; sh.visible = v; },
      update(dt, moving) {
        if (!ko) {
          bob += dt * (moving ? 10 : 3);
          sprite.position.y = size / 2 + (moving ? Math.abs(Math.sin(bob)) * 0.08 : Math.sin(bob) * 0.02);
        }
      },
      reset() {
        ko = false; mat.map = tex; mat.rotation = 0; mat.needsUpdate = true;
        sprite.scale.set(size, size, 1);
        this.setPos(cfg.world.spawn.x, cfg.world.spawn.z);
        sprite.visible = true; sh.visible = true;
      }
    };
  }
  return { createPlayer, shadow };
})();
