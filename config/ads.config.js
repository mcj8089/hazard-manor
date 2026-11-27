// ============================================================================
// 广告配置（数据源）。当前无广告账号 → enabled:false，流程自动降级，不出现任何广告按钮。
// 拿到账号后把 enabled 改 true、填 provider / placement id 即可。
// 接口与 SDK 的 AdManager 完全一致，由 src/sdk/sdk.config.js 注入 SDK.ads。
// 线上 SDK：https://pipygames.com/sdk/pipysdk.min.js（本地 src/sdk/pipysdk.js 为同源源码）
// ============================================================================
window.G = window.G || {};
G.config = G.config || {};

export const ADS_CONFIG = {
  enabled: false,            // 无账号 → 关闭，自动降级
  provider: "mock",          // none | mock | y8bridge | custom
  testMode: true,
  global: {
    pauseGameDuringAd: true,
    muteAudioDuringAd: true,
    fillTimeoutMs: 9000,
    simulateMs: 1200
  },
  placements: {
    revive:      { format: "rewarded",     id: "", enabled: true,  maxPerRun: 1, cooldownMs: 0,     sdk: "" },
    doubleCoins: { format: "rewarded",     id: "", enabled: true,  maxPerRun: 1, cooldownMs: 0,     sdk: "" },
    stageClear:  { format: "interstitial", id: "", enabled: true,  everyNLevels: 3, cooldownMs: 45000, sdk: "" },
    gameOver:    { format: "interstitial", id: "", enabled: false, everyNPlays: 2, cooldownMs: 60000, sdk: "" }
  },
  providerConfig: {
    custom: { scriptUrl: "", adapterGlobal: "GameAdAdapter" }
  },
  mockText: "广告播放中…"
};

G.config.ads = ADS_CONFIG;
