// ============================================================================
// 域名锁配置（数据源）。仅允许 localhost 与 pipygames.com 正常运行；
// 其它域名加载完成后等待 3 秒自动跳转至 pipygames.com。
// 由 src/sdk/sdk.config.js 读取并注入到 SDK 的 domain 段。
// ============================================================================
window.G = window.G || {};
G.config = G.config || {};

export const DOMAIN_CONFIG = {
  enabled: true,
  allowedHosts: ["localhost", "127.0.0.1", "::1", "pipygames.com", "www.pipygames.com"],
  allowSubdomainsOf: ["pipygames.com"],
  allowedProtocols: ["http:", "https:", "file:"],
  allowFileProtocol: true,   // 单文件版 / 本地调试放行；上线前可改 false
  allowIframe: true,
  redirectDelay: 3000,
  redirectUrl: "https://pipygames.com"
};

G.config.domains = DOMAIN_CONFIG;
