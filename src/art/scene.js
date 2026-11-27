// ============================================================================
// 3D 场景：透视相机 3/4 俯视（避开正交相机的背面剔除陷阱），全部使用不受光的
// MeshBasicMaterial / Sprite，保证 AI 美术按原样呈现。地板 / 墙 / 背景成套美术。
// ============================================================================
import * as THREE from "three";

window.G = window.G || {};
G.Art = G.Art || {};

G.Art.scene = (function () {
  function create(container, cfg) {
    const W = container.clientWidth || window.innerWidth;
    const H = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W, H);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1c1630);

    const camera = new THREE.PerspectiveCamera(44, W / H, 0.1, 200);
    const camBase = new THREE.Vector3(0, 12.5, 11.5);
    camera.position.copy(camBase);
    camera.lookAt(0, 0.5, -1);

    const world = cfg.world;
    const cx = (world.minX + world.maxX) / 2;
    const cz = (world.minZ + world.maxZ) / 2;
    const fw = (world.maxX - world.minX) + 4;
    const fd = (world.maxZ - world.minZ) + 4;
    const wh = world.wallHeight;

    // 地板
    const floorMat = new THREE.MeshBasicMaterial({ map: G.Core.assets.texture("floor") });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(fw, fd), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(cx, 0, cz);
    scene.add(floor);

    // 背景墙（按主题切换）
    const bgTex = G.Core.assets.texture("bg_room_1");
    const backWall = new THREE.Mesh(
      new THREE.PlaneGeometry(fw, wh + 4),
      new THREE.MeshBasicMaterial({ map: bgTex })
    );
    backWall.position.set(cx, (wh + 4) / 2, world.minZ - 0.4);
    scene.add(backWall);

    // 左右墙
    const wallTex = G.Core.assets.texture("wall");
    const sideGeo = new THREE.PlaneGeometry(fd + 4, wh + 4);
    const leftWall = new THREE.Mesh(sideGeo, new THREE.MeshBasicMaterial({ map: wallTex }));
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(world.minX - 0.4, (wh + 4) / 2, cz);
    scene.add(leftWall);
    const rightWall = new THREE.Mesh(sideGeo, new THREE.MeshBasicMaterial({ map: wallTex }));
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(world.maxX + 0.4, (wh + 4) / 2, cz);
    scene.add(rightWall);

    // 出口地面光圈（任务完成后高亮）
    const exitRing = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 1.25, 32),
      new THREE.MeshBasicMaterial({ color: 0x8affc1, transparent: true, opacity: 0.0, side: THREE.DoubleSide })
    );
    exitRing.rotation.x = -Math.PI / 2;
    exitRing.position.set(world.exit.x, 0.02, world.exit.z);
    scene.add(exitRing);

    let shakeT = 0, shakeMag = 0;

    function applyTheme(themeKey) {
      const theme = (cfg.themes || []).find((t) => t.key === themeKey) || cfg.themes[0];
      const tex = G.Core.assets.texture(theme.bg);
      if (tex) { backWall.material.map = tex; backWall.material.needsUpdate = true; }
    }
    function setExitActive(on) {
      exitRing.material.opacity = on ? 0.55 : 0.0;
    }
    function shake(mag) { shakeT = 0.35; shakeMag = mag || 0.4; }
    function resize() {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    function update(dt) {
      if (shakeT > 0) {
        shakeT -= dt;
        const m = shakeMag * (shakeT / 0.35);
        camera.position.set(camBase.x + (Math.random() - 0.5) * m, camBase.y + (Math.random() - 0.5) * m, camBase.z);
        camera.lookAt(0, 0.5, -1);
      } else if (shakeT <= 0 && shakeMag !== 0) {
        camera.position.copy(camBase); camera.lookAt(0, 0.5, -1); shakeMag = 0;
      }
      // 出口光圈呼吸
      if (exitRing.material.opacity > 0) {
        exitRing.material.opacity = 0.4 + Math.sin(performance.now() / 250) * 0.18;
      }
    }
    function render() { renderer.render(scene, camera); }
    function worldToScreen(v3) {
      const v = v3.clone().project(camera);
      const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight;
      return { x: (v.x * 0.5 + 0.5) * w, y: (1 - (v.y * 0.5 + 0.5)) * h, behind: v.z > 1 };
    }

    return {
      scene, camera, renderer, container,
      applyTheme, setExitActive, shake, resize, update, render, worldToScreen,
      add: (o) => scene.add(o), remove: (o) => scene.remove(o),
      center: { x: cx, z: cz }
    };
  }
  return { create };
})();
