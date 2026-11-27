// ============================================================================
// 社媒分享核心：
//  ① 移动端：优先 navigator.share（系统分享面板）。
//  ② 桌面端：点击平台按钮打开官方分享 URL（自动带入链接与文案）。
//  ③ TikTok / Instagram / YouTube 无通用网页接口：生成“分享卡片 + 复制链接”。
// 分享卡片：实时截取游戏画面，叠加昵称、logo、站点网址，导出 PNG。
// 每次分享触发 window.G.SDK.track('share', {...}) 埋点。
// ============================================================================
window.G = window.G || {};

G.Core = G.Core || {};

G.Core.share = (function () {
  const SITE = "https://pipygames.com";

  function title() { return (window.G.config && window.G.config.game && window.G.config.game.title) || "Hazard Manor"; }

  function shareUrl() {
    const host = (location.host || "").split(":")[0].toLowerCase();
    if (host === "pipygames.com" || host === "www.pipygames.com") return location.href;
    return SITE;
  }
  function inviteText(nick) {
    const i18n = window.G.Core.i18n;
    const base = i18n.t("share.invite");
    return nick ? ("@" + nick + " " + base) : base;
  }
  function scoreText(score) {
    const i18n = window.G.Core.i18n;
    return i18n.t("share.text", { score: score });
  }

  // ① 系统分享
  function webShare(nick, score) {
    const url = shareUrl();
    const text = (nick ? ("@" + nick + " ") : "") + scoreText(score);
    if (navigator.share) {
      navigator.share({ title: title(), text: text, url: url })
        .then(() => track("system", true)).catch(() => track("system", false));
      return true;
    }
    return false;
  }

  // ② 平台分享链接（Facebook/X/Reddit/WhatsApp/Telegram/LinkedIn）
  function openPlatform(platform, nick, score) {
    const url = encodeURIComponent(shareUrl());
    const text = encodeURIComponent((nick ? ("@" + nick + " ") : "") + scoreText(score));
    let link = null;
    switch (platform) {
      case "facebook": link = "https://www.facebook.com/sharer/sharer.php?u=" + url; break;
      case "x":        link = "https://twitter.com/intent/tweet?url=" + url + "&text=" + text; break;
      case "reddit":   link = "https://www.reddit.com/submit?url=" + url + "&title=" + text; break;
      case "whatsapp": link = "https://api.whatsapp.com/send?text=" + text + "%20" + url; break;
      case "telegram": link = "https://t.me/share/url?url=" + url + "&text=" + text; break;
      case "linkedin": link = "https://www.linkedin.com/sharing/share-offsite/?url=" + url; break;
      default: break;
    }
    if (link) { window.open(link, "_blank", "noopener"); track(platform, true); }
    return link;
  }

  // ③ 分享卡片：snapshotCanvas 为游戏画面；返回 dataURL(PNG)
  function makeCard(snapshotCanvas, nick, score) {
    const W = 600, H = 800;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const x = c.getContext("2d");

    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#3a2f5c"); g.addColorStop(0.55, "#5a3b6e"); g.addColorStop(1, "#2a2140");
    x.fillStyle = g; x.fillRect(0, 0, W, H);

    // 星点装饰
    x.save();
    for (let i = 0; i < 60; i++) {
      x.globalAlpha = 0.12 + Math.random() * 0.4;
      x.fillStyle = i % 3 === 0 ? "#ffce3a" : (i % 3 === 1 ? "#ff5d73" : "#7fd3ff");
      x.beginPath(); x.arc(Math.random() * W, Math.random() * H, Math.random() * 2 + 0.5, 0, 7); x.fill();
    }
    x.restore();

    const i18n = window.G.Core.i18n;
    x.textAlign = "center";
    x.fillStyle = "#fff";
    x.font = "800 46px 'Trebuchet MS', system-ui, sans-serif";
    x.shadowColor = "#ffce3a"; x.shadowBlur = 18;
    x.fillText(i18n.t("share.cardTitle"), W / 2, 78);
    x.shadowBlur = 0;
    x.font = "500 19px 'Trebuchet MS', system-ui, sans-serif";
    x.fillStyle = "#ffd9e2";
    x.fillText(i18n.t("share.subtitle"), W / 2, 108);

    // 中部游戏截图（圆角）
    const sx = 40, sy = 140, sw = W - 80, sh = 360;
    x.save();
    roundRect(x, sx, sy, sw, sh, 22); x.clip();
    if (snapshotCanvas) x.drawImage(snapshotCanvas, sx, sy, sw, sh);
    else { x.fillStyle = "#1c1630"; x.fillRect(sx, sy, sw, sh); }
    x.restore();
    x.strokeStyle = "rgba(255,206,58,0.8)"; x.lineWidth = 3;
    roundRect(x, sx, sy, sw, sh, 22); x.stroke();

    x.fillStyle = "#ffce3a";
    x.font = "800 30px 'Trebuchet MS', system-ui, sans-serif";
    x.fillText(i18n.t("result.score") + "  " + (score || 0), W / 2, sy + sh + 58);

    x.fillStyle = "#fff";
    x.font = "600 22px 'Trebuchet MS', system-ui, sans-serif";
    x.fillText(inviteText(nick || ""), W / 2, sy + sh + 100);

    x.fillStyle = "#9bf3ff";
    x.font = "700 22px 'Trebuchet MS', system-ui, sans-serif";
    x.fillText("pipygames.com", W / 2, H - 40);

    return c.toDataURL("image/png");
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function copyLink(nick, score) {
    const text = (nick ? ("@" + nick + " ") : "") + scoreText(score) + " " + shareUrl();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => track("copy", true)).catch(() => track("copy", false));
      return true;
    }
    return false;
  }

  function track(platform, ok) {
    if (window.G.SDK && window.G.SDK.track) window.G.SDK.track("share", { platform: platform, result: ok ? "ok" : "cancel" });
  }

  return { shareUrl, webShare, openPlatform, makeCard, copyLink, inviteText, title };
})();
