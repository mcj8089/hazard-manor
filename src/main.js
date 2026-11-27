// ============================================================================
// 启动入口：装配 Core / Art / UI / SDK，域名锁校验，预载美术，创建场景，启动引擎。
// ============================================================================
import "../config/game.config.js";
import "../config/levels.js";
import "../config/locales.js";
import "../config/domains.config.js";
import "../config/ads.config.js";
import "../src/sdk/sdk.config.js";   // 汇总 window.SDK_CONFIG
import "../src/sdk/pipysdk.js";       // 定义 window.GameSDK
import { I18n } from "./core/i18n.js";
import { SaveStore } from "./core/storage.js";
import "./core/audio.js";
import "./core/assets.js";
import "./core/share.js";
import "./core/domainlock.js";
import "./ui/ui.js";
import { DomainLock } from "./core/domainlock.js";

function boot() {
  const cfg = window.G.config.game;

  // 多语言（默认英文；?lang=zh 可覆盖；游戏内无切换按钮）
  window.G.Core.i18n = new I18n(cfg);
  document.documentElement.lang = window.G.Core.i18n.meta.htmlLang;

  // 存档 / SDK（pipysdk.js 为经典脚本副本，副作用导入后挂 window.GameSDK）
  window.G.Core.storage = new SaveStore(cfg);
  const GameSDK = window.GameSDK;
  GameSDK.init();
  window.G.SDK = window.GameSDK;   // 统一别名：SDK / GameSDK / G.SDK 等价

  const ui = window.G.UI;
  ui.init({ container: document.getElementById("ui-layer") });

  // 域名锁：未授权域名加载后 3 秒跳转
  const dl = new DomainLock(cfg);
  const locked = dl.check((sec, tick) => ui.onRedirect(sec, tick));
  if (locked) { ui.onRedirect(3, false); return; }

  // 预载美术 → 创建 3D 场景 → 启动引擎
  ui.setLoading(0, window.G.Core.i18n.t("menu.loading"));
  window.G.Core.assets.loadAll((p) => ui.setLoading(p)).then(() => {
    const container = document.getElementById("game-canvas");
    const sceneApi = window.G.Art.scene.create(container, cfg);
    window.G.Game.engine.init({ sceneApi });
    ui.hideLoading();
    ui.showHome();
    ui.refreshBest(window.G.Core.storage.bestScore);
    window.G.SDK.track("launch", { app: cfg.appId, ver: cfg.version });
  });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
