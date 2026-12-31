/* ============================================================
 * Yukie ACG 状态页 · 站点与检测配置
 * ------------------------------------------------------------
 * 页面只做一件事：检测 yukie.moe 的服务器连通状态。
 * 想换探针地址、调整刷新参数、改文案，只需修改这个文件。
 * ============================================================ */
window.YUKIE_NAV = {
  site: {
    name: "Yukie ACG",
    url: "https://www.yukie.moe/",
    description: "动漫、游戏、音乐资源分享和交流论坛",
    keywords: ["新番", "番剧", "轻小说", "音乐", "游戏", "二次元", "ACG", "动漫论坛", "动漫bbs", "动漫新闻"],
    copyright: "© 2026 Yukie ACG · All rights reserved.",
    icp: { text: "萌ICP备20249394号", url: "https://icp.gov.moe/?keyword=20249394" },
    poweredBy: { text: "Discuz! X3.4", url: "https://www.discuz.vip" }
  },

  /* ---------- 连通检测配置 ---------- */
  probe: {
    timeout: 8000,              // 单次探测超时（毫秒）
    interval: 30000,            // 默认自动刷新间隔（毫秒）；0 表示关闭
    intervalOptions: [10000, 30000, 60000, 0],
    historyLimit: 30,           // 本地保留的检测记录条数
    endpoints: [
      {
        id: "home",
        name: "主站首页",
        url: "https://www.yukie.moe/",
        hint: "www.yukie.moe",
        desc: "论坛首页（PHP + 数据库），决定整体状态",
        icon: "home",
        accent: "indigo",
        main: true
      },
      {
        id: "guide",
        name: "论坛导读",
        url: "https://www.yukie.moe/forum.php?mod=guide&view=new",
        hint: "forum.php?mod=guide",
        desc: "最新回复动态页，验证论坛程序响应",
        icon: "news",
        accent: "sky"
      },
      {
        id: "avatar",
        name: "头像服务",
        url: "https://yukie.moe/uc_server/avatar.php?uid=1&size=small",
        hint: "yukie.moe/uc_server",
        desc: "裸域跳转与头像静态资源",
        icon: "userPlus",
        accent: "pink"
      }
    ]
  },

  /* ---------- 强调色（RGB 三元组，用于图标底与悬停光晕） ---------- */
  accents: {
    indigo: ["123,140,255", "177,140,255"],
    teal:   ["56,207,178", "88,201,224"],
    pink:   ["255,150,196", "255,118,150"],
    amber:  ["255,196,107", "255,157,107"],
    sky:    ["103,212,245", "90,168,255"]
  },

  /* ---------- 「关于」里的功能说明 ---------- */
  features: [
    { icon: "activity", accent: "teal",   title: "并行探针", text: "同时对主站首页、论坛导读、头像服务发起探测，主入口决定整体状态。" },
    { icon: "trend",    accent: "indigo", title: "延迟趋势", text: "记录每次往返耗时并绘制曲线，标注平均延迟与离线点。" },
    { icon: "refresh",  accent: "amber",  title: "自动刷新", text: "支持 10 / 30 / 60 秒自动检测；掉线自动加快重试，状态变化即时提醒。" },
    { icon: "clock",    accent: "pink",   title: "本地记录", text: "最近 30 次检测保存在浏览器本地，关掉页面再回来也能看到历史。" }
  ],

  /* ---------- 管理后台 · 云端配置（服务端生效） ---------- */
  admin: {
    repo: "usagawamizuki/yukie-nav",              // GitHub 仓库（owner/name）
    branch: "main",                                // Pages 发布分支
    configPath: "config.json",                     // 管理设置存放的文件
    tokenUrl: "https://github.com/settings/personal-access-tokens/new"
  },

  /* ---------- 管理设置的默认值（config.json 读取失败时使用） ---------- */
  defaults: {
    detection: true,
    interval: 30000,
    modules: { home: true, guide: true, avatar: true },
    showProbeNow: true
  }
};
