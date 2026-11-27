// ============================================================================
// 多语言文案（英文 / 中文）。同一页面只渲染单一语言，禁止中英混排。
// 游戏内无语言切换按钮：默认英文，可用 ?lang=zh 覆盖，最终由 game.config.locale 控制。
// ============================================================================
window.G = window.G || {};
G.config = G.config || {};

export const LOCALES = {
  en: {
    "meta.title": "Hazard Manor — Dodge the Mayhem, Finish the Chores",
    "meta.description": "Sprint through a booby-trapped mansion, finish every chore and escape the hazards. A chaotic single-player party game.",

    "menu.title": "HAZARD MANOR",
    "menu.subtitle": "Dodge the Mayhem, Finish the Chores",
    "menu.play": "PLAY",
    "menu.continue": "CONTINUE",
    "menu.level": "Level",
    "menu.selectLevel": "Select Level",
    "menu.loading": "Loading the manor…",
    "menu.best": "Best",
    "menu.tap": "Press anything to start",

    "hud.level": "Level",
    "hud.time": "Time",
    "hud.tasks": "Chores",
    "hud.stability": "Steady",
    "hud.exit": "Reach the door!",
    "hud.interactHint": "Hold E / Space to do this chore",

    "task.coffee": "Brew Coffee",
    "task.toilet": "Use Toilet",
    "task.tv": "Watch TV",
    "task.shower": "Take Shower",
    "task.plant": "Water Plant",
    "task.fridge": "Grab Snack",
    "task.book": "Read Book",

    "haz.lamp": "Falling Lamp",
    "haz.pendulum": "Swinging Mace",
    "haz.roller": "Rolling Pin",
    "haz.water": "Water Blast",
    "haz.toast": "Toaster Trap",
    "haz.spike": "Floor Spikes",

    "theme.kitchen": "Kitchen",
    "theme.bathroom": "Bathroom",
    "theme.living": "Living Room",
    "theme.bedroom": "Bedroom",
    "theme.attic": "Attic",

    "tutorial.title": "TUTORIAL",
    "tutorial.subtitle": "Learn the controls",
    "tutorial.skip": "SKIP",
    "tutorial.begin": "BEGIN",
    "tutorial.move": "Use W A S D or Arrow Keys to move",
    "tutorial.interact": "Stand on a chore and hold E / Space to do it",
    "tutorial.avoid": "Dodge the household hazards — getting hit stuns you!",
    "tutorial.exit": "Finish all chores, then run to the door",
    "tutorial.gesture": "Follow the arrow — then press the key",

    "share.title": "Share Hazard Manor",
    "share.invite": "invites you to play Hazard Manor!",
    "share.text": "I scored {score} in Hazard Manor!",
    "share.copyOk": "Link copied!",
    "share.copyFail": "Copy failed",
    "share.nickPlaceholder": "Your nickname",
    "share.cardTitle": "HAZARD MANOR",
    "share.subtitle": "Dodge the Mayhem, Finish the Chores",
    "share.platform": "Share to",
    "share.close": "Close",
    "share.link": "Copy Link",

    "toast.redirect": "Unauthorized domain, redirecting to",
    "toast.locked": "This game is locked to pipygames.com",
    "toast.taskDone": "Chore done!",
    "toast.hit": "Ouch!",

    "result.win": "ESCAPED!",
    "result.lose": "CAUGHT!",
    "result.timeUp": "Time's up!",
    "result.ko": "You got knocked out!",
    "result.score": "Score",
    "result.best": "Best",
    "result.stars": "Stars",
    "result.next": "NEXT LEVEL",
    "result.retry": "RETRY",
    "result.home": "HOME",
    "result.levelClear": "Level Clear",

    "pause.title": "PAUSED",
    "pause.resume": "RESUME",
    "pause.restart": "RESTART",
    "pause.home": "HOME",
    "pause.mute": "Sound: On",
    "pause.unmute": "Sound: Off",
    "pause.share": "SHARE",

    "common.ok": "OK",
    "common.cancel": "Cancel",
    "common.close": "Close",
    "common.share": "SHARE"
  },

  zh: {
    "meta.title": "危险庄园 — 躲避混乱，完成家务",
    "meta.description": "在布满陷阱的庄园里狂奔，做完所有家务并逃过重重危险。一款混乱搞笑的单人派对游戏。",

    "menu.title": "危险庄园",
    "menu.subtitle": "躲避混乱，完成家务",
    "menu.play": "开始游戏",
    "menu.continue": "继续",
    "menu.level": "关卡",
    "menu.selectLevel": "选择关卡",
    "menu.loading": "正在加载庄园…",
    "menu.best": "最佳",
    "menu.tap": "按任意键开始",

    "hud.level": "关卡",
    "hud.time": "时间",
    "hud.tasks": "家务",
    "hud.stability": "稳定",
    "hud.exit": "冲向大门！",
    "hud.interactHint": "按住 E / 空格 完成家务",

    "task.coffee": "煮咖啡",
    "task.toilet": "上厕所",
    "task.tv": "看电视",
    "task.shower": "洗澡",
    "task.plant": "浇花",
    "task.fridge": "拿零食",
    "task.book": "看书",

    "haz.lamp": "坠落台灯",
    "haz.pendulum": "摆动铁锤",
    "haz.roller": "滚动擀面杖",
    "haz.water": "喷水袭击",
    "haz.toast": "面包机陷阱",
    "haz.spike": "地刺陷阱",

    "theme.kitchen": "厨房",
    "theme.bathroom": "浴室",
    "theme.living": "客厅",
    "theme.bedroom": "卧室",
    "theme.attic": "阁楼",

    "tutorial.title": "新手教程",
    "tutorial.subtitle": "学习操作方式",
    "tutorial.skip": "跳过",
    "tutorial.begin": "开始",
    "tutorial.move": "用 W A S D 或方向键移动",
    "tutorial.interact": "站在家务上按住 E / 空格 来完成",
    "tutorial.avoid": "躲避各种家居危险——被击中会僵直！",
    "tutorial.exit": "做完所有家务后冲向大门",
    "tutorial.gesture": "跟着箭头提示，然后按下按键",

    "share.title": "分享危险庄园",
    "share.invite": "邀请你来玩危险庄园！",
    "share.text": "我在危险庄园拿到了 {score} 分！",
    "share.copyOk": "链接已复制！",
    "share.copyFail": "复制失败",
    "share.nickPlaceholder": "你的昵称",
    "share.cardTitle": "危险庄园",
    "share.subtitle": "躲避混乱，完成家务",
    "share.platform": "分享到",
    "share.close": "关闭",
    "share.link": "复制链接",

    "toast.redirect": "未授权域名，正在跳转至",
    "toast.locked": "本游戏仅限 pipygames.com 运行",
    "toast.taskDone": "家务完成！",
    "toast.hit": "哎哟！",

    "result.win": "成功逃脱！",
    "result.lose": "被抓住了！",
    "result.timeUp": "时间到！",
    "result.ko": "你被击倒了！",
    "result.score": "得分",
    "result.best": "最佳",
    "result.stars": "星级",
    "result.next": "下一关",
    "result.retry": "重来",
    "result.home": "主页",
    "result.levelClear": "过关",

    "pause.title": "已暂停",
    "pause.resume": "继续",
    "pause.restart": "重玩本关",
    "pause.home": "主页",
    "pause.mute": "声音：开",
    "pause.unmute": "声音：关",
    "pause.share": "分享",

    "common.ok": "确定",
    "common.cancel": "取消",
    "common.close": "关闭",
    "common.share": "分享"
  }
};

export const LOCALE_META = {
  en: { label: "English", htmlLang: "en" },
  zh: { label: "中文", htmlLang: "zh-CN" }
};

G.config.locales = LOCALES;
G.config.localeMeta = LOCALE_META;
