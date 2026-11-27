// ============================================================================
// 游戏总配置（纯数据）。全部可调参数集中于此，方便手感调校。
// 玩法对标 House of Hazards：在房间里完成 chores（任务），躲避 household hazards，
// 全部完成后冲向出口大门即通关。原作核心手感（移动 / 判定 / 循环）严格保留。
// 美术为全新原创重绘（AI 生成），不临摹原图造型。
// 该文件同时挂到 window.G.config.game，供各模块读取。
// ============================================================================
window.G = window.G || {};
G.config = G.config || {};

export const GAME_CONFIG = {
  // —— 基础信息 ——
  appId: "hazard-manor",
  title: "Hazard Manor",
  subtitle: "Dodge the Mayhem, Finish the Chores",
  version: "1.0.0",

  // —— 多语言（默认英文，游戏内无切换按钮，由 ?lang= 或配置控制）——
  locale: {
    default: "en",
    supported: ["en", "zh"],
    queryParam: "lang"
  },

  // 本地存档键
  saveKey: "hazard_manor_save",

  // —— 音频默认值 ——
  audio: { music: 0.3, sfx: 0.85, startMusicOnPlay: true },

  // —— 世界 / 房间尺寸（单位 = 米，2D 平面 x 横向 / z 纵深）——
  world: {
    minX: -8, maxX: 8,
    minZ: -5.5, maxZ: 5.5,
    exit: { x: 0, z: -5.2 },     // 出口大门
    spawn: { x: 0, z: 4.6 },     // 出生点
    wallHeight: 3.2
  },

  // —— 玩家（判定 / 手感，对齐原作“轻快但会被 hazard 打断”的节奏）——
  player: {
    speed: 7.2,          // 最大移动速度 (m/s)
    accel: 60,           // 加速度
    damp: 12,            // 阻尼（松手减速）
    radius: 0.62,        // 碰撞半径
    interactRange: 1.25, // 进入任务区判定距离
    taskHold: 1.1,       // 每个任务需持续交互秒数
    stunTime: 1.35,      // 被 hazard 击中后硬直秒数
    baseStability: 3,    // 初始“稳定值”（被击中 -1）
    regenPerTask: 0.5,   // 每完成一个任务回一点稳定
    maxStability: 6
  },

  // —— 任务类型（道具造型 + 名称 key + 交互时长）——
  tasks: {
    coffee:  { asset: "task_coffee",  nameKey: "task.coffee",  duration: 1.0 },
    toilet:  { asset: "task_toilet",  nameKey: "task.toilet",  duration: 1.0 },
    tv:      { asset: "task_tv",      nameKey: "task.tv",      duration: 0.9 },
    shower:  { asset: "task_shower",  nameKey: "task.shower",  duration: 1.2 },
    plant:   { asset: "task_plant",   nameKey: "task.plant",   duration: 0.9 },
    fridge:  { asset: "task_fridge",  nameKey: "task.fridge",  duration: 1.0 },
    book:    { asset: "task_book",    nameKey: "task.book",    duration: 1.1 }
  },

  // —— 危险类型（造型 + 行为参数）——
  // 行为统一抽象为：每隔 period 秒，经过 windup 后 strike 一次，命中 dangerZone 内的玩家。
  hazards: {
    lamp:     { asset: "haz_lamp",     nameKey: "haz.lamp",     dangerR: 1.5, windup: 0.55, period: 2.6, slam: true },
    pendulum: { asset: "haz_pendulum", nameKey: "haz.pendulum", dangerR: 1.4, windup: 0.4,  period: 2.2, sweep: true },
    roller:   { asset: "haz_roller",   nameKey: "haz.roller",   dangerR: 1.2, windup: 0.3,  period: 2.0, roll: true },
    water:    { asset: "haz_water",    nameKey: "haz.water",    dangerR: 1.6, windup: 0.5,  period: 2.4, spray: true },
    toast:    { asset: "haz_toast",    nameKey: "haz.toast",    dangerR: 1.1, windup: 0.45, period: 2.3, pop: true },
    spike:    { asset: "haz_spike",    nameKey: "haz.spike",    dangerR: 1.3, windup: 0.35, period: 2.1, burst: true }
  },

  // —— 房间主题（背景 / 地板 / 墙 美术套系，循环复用）——
  themes: [
    { key: "kitchen",  nameKey: "theme.kitchen",  bg: "bg_room_1" },
    { key: "bathroom", nameKey: "theme.bathroom", bg: "bg_room_2" },
    { key: "living",   nameKey: "theme.living",   bg: "bg_room_3" },
    { key: "bedroom",  nameKey: "theme.bedroom",  bg: "bg_room_1" },
    { key: "attic",    nameKey: "theme.attic",    bg: "bg_room_3" }
  ],
  floorAsset: "floor",
  wallAsset: "wall",

  // —— 通用美术尺寸（世界中 sprite 的显示尺寸，单位米）——
  art: {
    playerSize: 1.7,
    taskSize: 1.5,
    hazardSize: 1.6,
    exitSize: 2.2
  },

  // —— 计分 ——
  score: {
    perTask: 100,
    perSecondLeft: 8,
    noHitBonus: 250,
    stabilityBonus: 60
  },

  // —— UI 配色（与游戏卡通风格统一）——
  ui: {
    accent: "#ffce3a",
    accent2: "#ff5d73",
    panel: "#2a2140",
    panelLight: "#3a2f5c"
  },

  // —— 难度曲线默认值（关卡生成会在此基础上叠加）——
  difficulty: {
    hazardSpeedScale: 0.012,   // 每关 hazard 周期缩短比例
    timeBase: 26,              // 基础时间
    timePerTask: 9             // 每个任务附加时间
  },

  levelCount: 50
};

G.config.game = GAME_CONFIG;
