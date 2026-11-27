// ============================================================================
// 资源加载：PNG 美术预加载为 HTMLImage，并包装成 THREE 纹理（精灵 / 地面 / 背景）。
// 全部为已生成的原创美术（玩家 / hazards / chores / 房间背景 / 地板 / 墙）。
// 单文件版会把图片以 data URI 注入 window.__ASSET_DATA__。
// ============================================================================
import * as THREE from "three";

window.G = window.G || {};
G.Core = G.Core || {};

G.Core.assets = (function () {
  const NAMES = [
    "player", "player_ko",
    "haz_lamp", "haz_pendulum", "haz_roller", "haz_water", "haz_toast", "haz_spike",
    "task_coffee", "task_toilet", "task_tv", "task_shower", "task_plant", "task_fridge", "task_book",
    "exit_door",
    "floor", "wall", "bg_room_1", "bg_room_2", "bg_room_3", "bg_title"
  ];
  const images = {};
  const texs = {};

  function loadImage(name) {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => { images[name] = img; resolve(img); };
      img.onerror = () => { images[name] = null; resolve(null); };
      img.src = (window.__ASSET_DATA__ && window.__ASSET_DATA__[name]) || ("assets/images/" + name + ".png");
    });
  }
  function texOf(name, repeat) {
    if (texs[name]) return texs[name];
    const img = images[name];
    if (!img) return null;
    const t = new THREE.Texture(img);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
    t.needsUpdate = true;
    texs[name] = t;
    return t;
  }
  function loadAll(onProgress) {
    let done = 0;
    const total = NAMES.length;
    const tasks = NAMES.map((n) => loadImage(n).then(() => { done++; if (onProgress) onProgress(done / total, n); }));
    return Promise.all(tasks).then(() => {
      texOf("floor", [6, 5]);
      texOf("wall", [3, 2]);
      return true;
    });
  }
  function get(name) { return images[name]; }
  function texture(name, repeat) { return texOf(name, repeat); }
  function list() { return NAMES.slice(); }
  return { loadAll, get, texture, list };
})();
