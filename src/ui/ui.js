// ============================================================================
// UI 层：开屏动画 / 首页 / 选关 / HUD / 引导 / 暂停 / 结算 / 社媒分享面板 / 跳转提示。
// 全部 DOM 叠层，统一卡通材质风格（渐变+高光+阴影），禁纯文字/几何占位。
// 文案经 i18n 单一语言渲染，禁中英混排。
// ============================================================================
window.G = window.G || {};
G.UI = (function () {
  let root, handlers = {};
  let tEl, tFill, hudEl, guideEl, shareEl, redirectEl, toastEl, pauseEl, resultEl, homeEl, lsEl;
  let guideStep = 0, guideActive = false, guideSkipped = false, guideTimer = 0;

  const PLATFORMS = [
    { id: "facebook", icon: "📘", color: "#1877f2" },
    { id: "x", icon: "𝕏", color: "#111111" },
    { id: "reddit", icon: "👽", color: "#ff4500" },
    { id: "discord", icon: "🎮", color: "#5865f2" },
    { id: "whatsapp", icon: "💬", color: "#25d366" },
    { id: "telegram", icon: "✈️", color: "#229ed9" },
    { id: "linkedin", icon: "💼", color: "#0a66c2" },
    { id: "youtube", icon: "▶️", color: "#ff0000" },
    { id: "tiktok", icon: "🎵", color: "#000000" },
    { id: "instagram", icon: "📷", color: "#e1306c" }
  ];
  const NO_INTENT = ["tiktok", "instagram", "youtube", "discord"];

  function h(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function i18n() { return window.G.Core.i18n; }

  function build() {
    root = document.getElementById("ui-layer");

    // —— 开屏加载（动画） ——
    const loading = h("div", "screen loading");
    loading.innerHTML = `
      <div class="loading-bg"></div>
      <div class="loading-inner">
        <div class="loading-logo"><img src="assets/images/logo.png" alt=""></div>
        <div class="loading-title">HAZARD MANOR</div>
        <div class="loading-char"><img src="assets/images/player.png" alt=""></div>
        <div class="loading-bar"><div class="loading-fill"></div></div>
        <div class="loading-tip" data-i18n="menu.loading">Loading the manor…</div>
      </div>`;
    root.appendChild(loading);
    tEl = loading; tFill = loading.querySelector(".loading-fill");

    // —— 首页 ——
    homeEl = h("div", "screen home hidden");
    homeEl.innerHTML = `
      <div class="home-card">
        <div class="home-logo"><img src="assets/images/logo.png" alt=""></div>
        <div class="home-title" data-i18n="menu.title">HAZARD MANOR</div>
        <div class="home-sub" data-i18n="menu.subtitle">Dodge the Mayhem, Finish the Chores</div>
        <button class="btn btn-primary btn-play" data-act="play" data-i18n="menu.play">PLAY</button>
        <button class="btn btn-ghost" data-act="levels" data-i18n="menu.selectLevel">Select Level</button>
        <div class="home-row">
          <button class="btn btn-icon" data-act="share" data-i18n="common.share">SHARE</button>
          <button class="btn btn-icon" data-act="mute">🔊</button>
        </div>
        <div class="home-best"><span data-i18n="menu.best">Best</span>: <b class="js-best">0</b></div>
      </div>`;
    root.appendChild(homeEl);

    // —— 选关 ——
    lsEl = h("div", "screen levels hidden");
    lsEl.innerHTML = `
      <div class="levels-card">
        <div class="levels-head">
          <div class="levels-title" data-i18n="menu.selectLevel">Select Level</div>
          <button class="btn btn-icon" data-act="levels-back">✕</button>
        </div>
        <div class="levels-grid js-levels"></div>
      </div>`;
    root.appendChild(lsEl);

    // —— HUD ——
    hudEl = h("div", "screen hud hidden");
    hudEl.innerHTML = `
      <div class="hud-top">
        <div class="hud-chip"><span class="hud-k" data-i18n="hud.level">Level</span><b class="js-level">1</b></div>
        <div class="hud-chip hud-time"><span class="hud-k" data-i18n="hud.time">Time</span><b class="js-time">0</b></div>
        <div class="hud-chip"><span class="hud-k" data-i18n="hud.tasks">Chores</span><b class="js-tasks">0/0</b></div>
        <div class="hud-steady js-steady"></div>
        <div class="hud-spacer"></div>
        <button class="btn btn-icon js-share" data-act="hud-share" title="Share">📤</button>
        <button class="btn btn-icon js-mute" data-act="hud-mute" title="Sound">🔊</button>
        <button class="btn btn-icon" data-act="hud-pause" title="Pause">⏸</button>
      </div>
      <div class="hud-hint js-hint"></div>
      <div class="hud-guide hidden"></div>`;
    root.appendChild(hudEl);

    // —— 引导 ——
    guideEl = h("div", "guide hidden");
    guideEl.innerHTML = `
      <div class="guide-box">
        <div class="guide-key js-gkey">WASD</div>
        <div class="guide-text js-gtext"></div>
      </div>
      <button class="btn btn-mini js-gskip" data-i18n="tutorial.skip">SKIP</button>`;
    root.appendChild(guideEl);

    // —— 暂停 ——
    pauseEl = h("div", "screen pause hidden");
    pauseEl.innerHTML = `
      <div class="modal">
        <div class="modal-title" data-i18n="pause.title">PAUSED</div>
        <button class="btn btn-primary" data-act="resume" data-i18n="pause.resume">RESUME</button>
        <button class="btn btn-ghost" data-act="restart" data-i18n="pause.restart">RESTART</button>
        <button class="btn btn-ghost" data-act="share" data-i18n="common.share">SHARE</button>
        <button class="btn btn-ghost js-pmute" data-act="pmute" data-i18n="pause.mute">Sound: On</button>
        <button class="btn btn-ghost" data-act="home" data-i18n="pause.home">HOME</button>
      </div>`;
    root.appendChild(pauseEl);

    // —— 结算 ——
    resultEl = h("div", "screen result hidden");
    resultEl.innerHTML = `
      <div class="modal result-modal">
        <div class="result-badge js-badge">🎉</div>
        <div class="modal-title js-rtitle" data-i18n="result.win">ESCAPED!</div>
        <div class="result-stars js-rstars"></div>
        <div class="result-score"><span data-i18n="result.score">Score</span> <b class="js-rscore">0</b></div>
        <div class="result-best"><span data-i18n="result.best">Best</span> <b class="js-rbest">0</b></div>
        <div class="result-btns">
          <button class="btn btn-primary js-rnext" data-act="next" data-i18n="result.next">NEXT LEVEL</button>
          <button class="btn btn-ghost" data-act="retry" data-i18n="result.retry">RETRY</button>
          <button class="btn btn-ghost" data-act="home" data-i18n="result.home">HOME</button>
        </div>
      </div>`;
    root.appendChild(resultEl);

    // —— 分享面板 ——
    shareEl = h("div", "screen share hidden");
    const platBtns = PLATFORMS.map((p) =>
      `<button class="plat-btn" data-platform="${p.id}" style="--pc:${p.color}"><span class="plat-ico">${p.icon}</span><span class="plat-name">${p.id}</span></button>`
    ).join("");
    shareEl.innerHTML = `
      <div class="share-card">
        <div class="share-head">
          <div class="share-title" data-i18n="share.title">Share Hazard Manor</div>
          <button class="btn btn-icon" data-act="share-close">✕</button>
        </div>
        <input class="share-nick js-nick" type="text" maxlength="16" data-i18n-placeholder="share.nickPlaceholder" placeholder="Your nickname">
        <div class="share-toggle js-stoggle"><span data-i18n="share.platform">Share to</span> <span class="caret">▾</span></div>
        <div class="share-platforms js-plats">${platBtns}</div>
        <button class="btn btn-ghost btn-copy js-copy" data-i18n="share.link">Copy Link</button>
        <div class="share-card-preview js-scard hidden"></div>
      </div>`;
    root.appendChild(shareEl);

    // —— 跳转提示 ——
    redirectEl = h("div", "screen redirect hidden");
    redirectEl.innerHTML = `<div class="redirect-box"><div class="redirect-spin"></div><div class="js-rdtext"></div></div>`;
    root.appendChild(redirectEl);

    // —— Toast ——
    toastEl = h("div", "toast hidden"); root.appendChild(toastEl);

    wire();
    i18n().apply(root);
  }

  function wire() {
    root.addEventListener("click", (e) => {
      const t = e.target.closest("[data-act]");
      if (t) { const a = t.getAttribute("data-act"); onClick(a, t); return; }
      const plat = e.target.closest("[data-platform]");
      if (plat) { onPlatform(plat.getAttribute("data-platform")); return; }
    });
    const st = shareEl.querySelector(".js-stoggle");
    st.addEventListener("click", () => {
      shareEl.querySelector(".js-plats").classList.toggle("collapsed");
      st.classList.toggle("open");
    });
    const gskip = guideEl.querySelector(".js-gskip");
    if (gskip) gskip.addEventListener("click", skipGuide);
  }

  function onClick(a, el) {
    const C = window.G.Core.audio;
    if (a !== "hud-pause" && a !== "resume") C && C.play && C.play("ui");
    switch (a) {
      case "play": handlers.onPlay && handlers.onPlay(); break;
      case "levels": showLevelSelect(); break;
      case "levels-back": hide(homeEl); show(homeEl); break;
      case "share": openShare(); break;
      case "share-close": hide(shareEl); break;
      case "mute": case "hud-mute": case "pmute": toggleMute(); break;
      case "hud-pause": handlers.onPause && handlers.onPause(); break;
      case "hud-share": openShare(); break;
      case "resume": handlers.onResume && handlers.onResume(); break;
      case "restart": handlers.onRestart && handlers.onRestart(); break;
      case "home": handlers.onHome && handlers.onHome(); break;
      case "next": handlers.onNext && handlers.onNext(); break;
      case "retry": handlers.onRetry && handlers.onRetry(); break;
      case "copy": copyLink(); break;
    }
  }

  function show(el) { el.classList.remove("hidden"); }
  function hide(el) { el.classList.add("hidden"); }

  // ——————————————————— 对外接口 ———————————————————
  function init(opts) {
    build();
    if (opts && opts.container) {} // ui-layer 已在 HTML 中
    refreshMute();
  }
  function setLoading(p, label) {
    if (tFill) tFill.style.width = Math.round((p || 0) * 100) + "%";
    if (label && tEl) { const tip = tEl.querySelector(".loading-tip"); if (tip) tip.textContent = label; }
  }
  function hideLoading() { hide(tEl); }
  function showHome() {
    // 回首页时必须收起所有弹层（暂停/结算/分享/引导），否则会永远盖在首页上
    hide(tEl); hide(lsEl); hide(hudEl); hide(pauseEl); hide(resultEl); hide(shareEl);
    guideActive = false; hide(guideEl);
    show(homeEl);
  }
  function hideHome() { hide(homeEl); }
  function refreshBest(best) { const b = homeEl.querySelector(".js-best"); if (b) b.textContent = best | 0; }

  function showLevelSelect() {
    const grid = lsEl.querySelector(".js-levels");
    const save = window.G.Core.storage;
    grid.innerHTML = "";
    for (let i = 1; i <= (window.G.config.game.levelCount || 50); i++) {
      const locked = !save.isUnlocked(i);
      const stars = save.starsOf(i);
      const cell = h("button", "lvl-cell" + (locked ? " locked" : ""));
      cell.innerHTML = `<div class="lvl-num">${i}</div>` +
        (locked ? `<div class="lvl-lock">🔒</div>` : `<div class="lvl-stars">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</div>`);
      if (!locked) cell.addEventListener("click", () => { handlers.onSelectLevel && handlers.onSelectLevel(i); });
      grid.appendChild(cell);
    }
    hide(homeEl); show(lsEl);
  }

  function showHUD() { hide(homeEl); hide(lsEl); hide(resultEl); hide(pauseEl); show(hudEl); }
  function hideHUD() { hide(hudEl); }

  function updateHUD(d) {
    hudEl.querySelector(".js-level").textContent = d.level;
    hudEl.querySelector(".js-time").textContent = Math.ceil(d.time);
    hudEl.querySelector(".js-tasks").textContent = d.tasksDone + "/" + d.tasksTotal;
    const steady = hudEl.querySelector(".js-steady");
    let html = "";
    for (let i = 0; i < d.stabilityMax; i++) html += `<span class="heart ${i < d.stability ? "on" : "off"}">♥</span>`;
    steady.innerHTML = html;
    const hint = hudEl.querySelector(".js-hint");
    if (d.exitOpen) { hint.textContent = i18n().t("hud.exit"); hint.classList.add("show"); }
    else if (d.nearTask) { hint.textContent = i18n().t("hud.interactHint"); hint.classList.add("show"); }
    else hint.classList.remove("show");
  }

  // —— 引导 ——
  const GUIDE_STEPS = [
    { key: "WASD", textKey: "tutorial.move", ev: "move" },
    { key: "E / ⎵", textKey: "tutorial.interact", ev: "interact" },
    { key: "⚠", textKey: "tutorial.avoid", ev: "avoid" },
    { key: "🚪", textKey: "tutorial.exit", ev: "exit" }
  ];
  function startGuide() {
    guideStep = 0; guideActive = true; guideSkipped = false;
    show(guideEl); renderGuide();
  }
  function renderGuide() {
    const s = GUIDE_STEPS[guideStep];
    if (!s) { endGuide(); return; }
    guideEl.querySelector(".js-gkey").textContent = s.key;
    guideEl.querySelector(".js-gtext").textContent = i18n().t(s.textKey);
    // 每步超时自动推进：玩家不操作也能看全四步说明（E/空格 说明不会漏）
    clearTimeout(guideTimer);
    guideTimer = setTimeout(() => advanceGuide(s.ev), 4500);
  }
  function advanceGuide(ev) {
    if (!guideActive || guideSkipped) return;
    if (GUIDE_STEPS[guideStep] && GUIDE_STEPS[guideStep].ev === ev) {
      guideStep++;
      if (guideStep >= GUIDE_STEPS.length) endGuide();
      else renderGuide();
    }
  }
  function endGuide() {
    guideActive = false;
    clearTimeout(guideTimer);
    hide(guideEl);
  }
  function skipGuide() {
    guideSkipped = true; guideActive = false;
    clearTimeout(guideTimer);
    hide(guideEl);
    const b = h("button", "btn btn-mini guide-fab", "?");
    b.title = i18n().t("tutorial.title");
    b.addEventListener("click", () => { guideSkipped = false; startGuide(); });
    hudEl.appendChild(b);
  }
  function showTutorialPrompt() {} // 预留

  // —— 暂停 / 结算 ——
  function showPause() { show(pauseEl); refreshMute(); }
  function hidePause() { hide(pauseEl); }
  function showResult(d) {
    hide(hudEl);
    const m = resultEl.querySelector(".result-modal");
    m.querySelector(".js-rtitle").textContent = d.title;
    m.querySelector(".js-rscore").textContent = d.score | 0;
    m.querySelector(".js-rbest").textContent = d.best | 0;
    m.querySelector(".js-badge").textContent = d.won ? "🎉" : "💥";
    m.querySelector(".js-rstars").innerHTML = d.won
      ? Array.from({ length: 3 }, (_, i) => `<span class="star ${i < d.stars ? "on" : "off"}">★</span>`).join("")
      : "";
    resultEl.querySelector(".js-rnext").style.display = d.won && d.hasNext ? "" : "none";
    show(resultEl);
  }
  function hideResult() { hide(resultEl); }

  // —— 分享 ——
  function openShare(score) {
    currentScore = (score != null) ? score : (window.__game ? window.__game.getScore() : 0);
    show(shareEl);
    const prev = shareEl.querySelector(".js-scard");
    prev.classList.add("hidden"); prev.innerHTML = "";
  }
  function hideShare() { hide(shareEl); }
  let currentScore = 0;
  function toggleMute() {
    if (window.G.Core.audio) { const m = window.G.Core.audio.toggleMute(); }
    refreshMute();
  }
  function refreshMute() {
    const muted = window.G.Core.audio && window.G.Core.audio.isMuted();
    const icon = muted ? "🔇" : "🔊";
    const hm = hudEl.querySelector(".js-mute"); if (hm) hm.textContent = icon;
    const pm = pauseEl.querySelector(".js-pmute"); if (pm) pm.textContent = i18n().t(muted ? "pause.unmute" : "pause.mute");
    const hb = homeEl.querySelector('[data-act="mute"]'); if (hb) hb.textContent = icon;
  }
  function onPlatform(id) {
    const nick = (shareEl.querySelector(".js-nick").value || "").trim();
    if (window.G.Core.storage) window.G.Core.storage.setNick(nick);
    const S = window.G.Core.share;
    const navShare = (typeof navigator !== "undefined" && navigator.share);
    if (navShare && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) {
      S.webShare(nick, currentScore); return;
    }
    if (NO_INTENT.indexOf(id) >= 0) {
      // 生成分享卡片 + 复制链接
      const snap = window.__game ? window.__game.snapshot() : null;
      const dataUrl = S.makeCard(snap, nick, currentScore);
      const prev = shareEl.querySelector(".js-scard");
      prev.innerHTML = `<img src="${dataUrl}" alt="card"><div class="scard-actions"><a class="btn btn-primary js-copy" data-act="copy" data-i18n="share.link" href="javascript:void(0)">Copy Link</a></div>`;
      prev.classList.remove("hidden");
      S.copyLink(nick, currentScore);
      toast(i18n().t("share.copyOk"));
      if (window.G.Core.storage) window.G.Core.storage.registerShare();
    } else {
      S.openPlatform(id, nick, currentScore);
      if (window.G.Core.storage) window.G.Core.storage.registerShare();
    }
  }
  function copyLink() {
    const nick = (shareEl.querySelector(".js-nick").value || "").trim();
    const ok = window.G.Core.share.copyLink(nick, currentScore);
    toast(ok ? i18n().t("share.copyOk") : i18n().t("share.copyFail"));
    if (window.G.Core.storage) window.G.Core.storage.registerShare();
  }

  // —— 跳转提示 ——
  function onRedirect(sec, tick) {
    show(redirectEl);
    const t = redirectEl.querySelector(".js-rdtext");
    if (tick) t.textContent = i18n().t("toast.redirect") + " " + (window.G.config.domains ? window.G.config.domains.redirectUrl : "pipygames.com") + " · " + sec + "s";
    else t.textContent = i18n().t("toast.locked");
  }

  function toast(msg, ms) {
    toastEl.textContent = msg; toastEl.classList.add("show");
    clearTimeout(toastEl._t); toastEl._t = setTimeout(() => toastEl.classList.remove("show"), ms || 1800);
  }

  function setHandlers(h) { handlers = h || {}; }
  function getGuideActive() { return guideActive; }
  function getGuideSkipped() { return guideSkipped; }
  function guideEvent(ev) { advanceGuide(ev); }

  return {
    init, setLoading, hideLoading, showHome, hideHome, refreshBest, showLevelSelect,
    showHUD, hideHUD, updateHUD, startGuide, skipGuide, guideEvent, endGuide,
    showPause, hidePause, showResult, hideResult, openShare, hideShare,
    onRedirect, toast, setHandlers, refreshMute, guideEvent,
    get guideActive() { return guideActive; }
  };
})();
