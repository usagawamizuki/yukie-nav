# Yukie ACG 服务器状态页 · 三套可切换风格

为 [Yukie ACG（yukie.moe）](https://www.yukie.moe/) 做的**纯服务器连通检测页**：首屏就是实时状态面板，展示在线状态、延迟趋势、探针结果与最近检测记录。页面支持三套一键切换的风格——**液态玻璃 / 像素风格 / 千禧复古**。纯 HTML / CSS / JS，零依赖、零构建，直接托管到 GitHub Pages。

![风格](https://img.shields.io/badge/skins-glass%20%C2%B7%20pixel%20%C2%B7%20y2k-7b8cff) ![依赖](https://img.shields.io/badge/dependencies-0-38cfb2) ![部署](https://img.shields.io/badge/deploy-GitHub%20Pages-ff95c8)

## 预览

| 液态玻璃 · 浅色（晴空） | 液态玻璃 · 夜间（星夜） |
| --- | --- |
| ![液态玻璃浅色](docs/preview-glass-light.jpg) | ![液态玻璃夜间](docs/preview-glass-dark.jpg) |
| **像素风格** | **千禧复古** |
| ![像素风格](docs/preview-pixel.jpg) | ![千禧复古](docs/preview-y2k.jpg) |

> 预览图由无头 Chrome 实际渲染；图中延迟与记录为演示用历史数据，实际数值以你的网络为准。

---

## 功能一览

| 模块 | 说明 |
| --- | --- |
| 服务器连通检测 | 并行探测主站首页、论坛导读、头像服务 3 个入口；主站首页决定整体状态，其余入口用于发现局部异常（在线 / 部分服务异常 / 无法连通） |
| 首屏状态面板 | 状态球 + 状态文案 + 大尺寸延迟曲线（标注平均线与离线点）+ 4 项指标：当前延迟、平均延迟、近期可用率、样本记录 + 当前探针列表 |
| 入口探针 | 3 张探针卡片：图标、名称、地址、说明、实时延迟、状态徽章与延迟条；离线显示「连接超时 / 连接失败」 |
| 检测记录 | 主站首页检测历史（最近 8 条：时间、延迟、状态），最多保留 30 条并存入 `localStorage`，支持一键清空 |
| 自动刷新 | 每 10 / 30 / 60 秒或关闭（默认 30 秒）；离线时自动以 15 秒间隔重试；回到前台、系统断网 / 恢复时立即补测 |
| 状态提醒 | 在线 ↔ 离线、部分服务异常时弹出 Toast；顶栏胶囊状态点、Dock 状态点与主面板同步 |
| 三套风格 | 顶栏分段器切换 **玻璃 / 像素 / 千禧**，选择记忆到本地；刷新后保持，首屏前生效不闪烁 |
| 响应式 | 桌面顶部胶囊导航；≤780px 切换为底部悬浮 Dock，卡片单列，2×2 指标网格 |
| 无障碍 | 语义化标签、跳转主内容链接、`aria-live` 状态播报、键盘可操作、`prefers-reduced-motion` 降级 |

---

## 三套风格

| 皮肤 | `data-skin` | 视觉特征 | 粒子 / 背景 | 配色 |
| --- | --- | --- | --- | --- |
| 液态玻璃（默认） | `glass` | 磨砂玻璃面板、渐变高光描边、指针追光、3D 倾斜探针卡 | 粉紫蓝光球漂移 + 樱花花瓣与星屑；**自动跟随系统浅色 / 夜间** | 浅色晴空 / 夜间星夜双主题 |
| 像素风格 | `pixel` | 不透明像素窗、粗黑边 + 内高光 + 硬投影、方块状态灯、方块按钮、等宽像素字体、CRT 扫描线 | 夜色网格 + 像素月亮与云 + 像素方块与十字星飘落 | 深蓝紫夜色 + 霓虹绿 / 黄 / 粉 |
| 千禧复古 | `y2k` | 亮面贴纸白面板、蓝色粗描边 + 硬底边、斜体粗字与铬金属渐变标题、贴纸按钮 | 银蓝天空 + 旋转镭射光盘 + 透视网格地面 + 四角星 + 气泡粒子 | 亮蓝 / 热粉 / 柠檬黄 / 银 |

- **切换方式**：点击顶栏右侧的「玻璃 / 像素 / 千禧」分段按钮；选择写入 `localStorage['yukie-nav:skin']`，下次打开自动恢复。手机端只显示图标，点击同样生效。
- **深浅色**：玻璃皮肤下没有手动开关，默认跟随系统 `prefers-color-scheme`（也支持 `?theme=dark|light` 临时指定）；像素与千禧各有固定配色。
- **3D 倾斜**：仅在玻璃与千禧（小幅度）下启用；像素风格关闭倾斜，改为硬阴影位移的悬停反馈。

---

## 目录结构

```
yukie-nav/
├─ index.html                  页面结构 + 首屏风格脚本 + SEO / JSON-LD
├─ assets/
│  ├─ style.css                全部样式：基础组件 + 玻璃 / 像素 / 千禧三套皮肤
│  ├─ app.js                   全部交互：皮肤切换、粒子、探针、曲线、记录
│  ├─ data.js                  ★ 配置：站点信息、探针地址、强调色、功能文案
│  ├─ logo.png                 站点 Logo（取自 yukie.moe）
│  └─ favicon.jpg              站点图标（取自 yukie.moe 的 favicon.ico，实为 JPEG）
├─ docs/                       README 用的四张预览图（不参与页面加载）
├─ .nojekyll                   告诉 GitHub Pages 不要用 Jekyll 处理
├─ .gitignore                  忽略编辑器 / 预览面板生成的 *.miora 文件
└─ README.md
```

所有资源均为相对路径（`./assets/...`），放在仓库根目录或子路径（`https://<用户名>.github.io/<仓库名>/`）都能正常加载。

---

## 本地预览

直接双击 `index.html` 即可（经典脚本，`file://` 下连通检测同样有效）。更接近线上的方式：

```bash
cd yukie-nav
npx serve .            # 或 python -m http.server 8080
```

---

## 部署到 GitHub Pages

### 方式 A：Deploy from a branch（推荐，最简单）

1. 在 GitHub 新建一个公开仓库，例如 `yukie-nav`（不要勾选 Add a README，避免冲突）。
2. 在本目录执行（把 `<你的用户名>` 换成自己的 GitHub 用户名）：

   ```bash
   cd yukie-nav
   git init -b main
   git add .
   git commit -m "feat: Yukie ACG 服务器状态页（玻璃 / 像素 / 千禧三风格）"
   git remote add origin https://github.com/<你的用户名>/yukie-nav.git
   git push -u origin main
   ```

3. 打开仓库 **Settings → Pages**：
   - **Source**：`Deploy from a branch`
   - **Branch**：`main`，目录选 `/ (root)`，点 **Save**。
4. 等待 1–2 分钟，访问 `https://<你的用户名>.github.io/yukie-nav/`。

> 想让地址变成 `https://<你的用户名>.github.io/`（不带仓库名），把仓库名改成 `<你的用户名>.github.io` 即可。

### 方式 B：GitHub Actions（可选）

1. 同样先把代码推到 GitHub。
2. 仓库 **Settings → Pages → Source** 选择 **GitHub Actions**。
3. 打开仓库 **Actions → New workflow**，搜索并选择官方模板 **Static HTML**，直接 Commit。
4. 之后每次 push 到 `main` 会自动发布；也可以在 **Actions** 页手动触发。

> 方式 A 与方式 B 二选一即可；仓库默认按方式 A 配置，不额外附带工作流文件。

### 绑定自定义域名（可选）

1. 在域名服务商添加 `CNAME` 记录指向 `<你的用户名>.github.io`（若用 `www` 子域）或添加 4 条 `A` 记录指向 GitHub Pages 的 IP。
2. 仓库 **Settings → Pages → Custom domain** 填入域名并 Save，等待证书签发后勾选 **Enforce HTTPS**。
3. 如需保留 `CNAME` 文件，在仓库根目录新建 `CNAME`，内容只写一行域名（例如 `status.yukie.moe`）。

---

## 自定义修改指南

### 1）改探针地址、文案 —— 只动 `assets/data.js`

| 字段 | 作用 | 说明 |
| --- | --- | --- |
| `site` | 站点信息 | 名称、网址、简介、关键词（显示在「关于」标签云）、备案、建站程序、版权 |
| `probe.timeout` | 单次探测超时 | 毫秒，默认 `8000` |
| `probe.interval / intervalOptions` | 自动刷新 | 默认间隔与下拉可选项，`0` 表示关闭 |
| `probe.historyLimit` | 本地记录上限 | 默认 30 条 |
| `probe.endpoints` | 探针列表 | `{ id, name, url, hint, desc, icon, accent, main }`；`main: true` 的一项决定整体状态（只能一个）；`url` 必须是 `https`（页面为 https 时浏览器会拦截 http 混合内容） |
| `accents` | 强调色 | 图标底色与悬停光晕，值为渐变起止色 `"R,G,B"` 字符串；`accent` 字段填这里的键名 |
| `features` | 「关于」功能列表 | `{ icon, accent, title, text }` |

**新增一个探针示例**（加在 `probe.endpoints` 里，`main` 不要重复）：

```js
{
  id: "sitemap",
  name: "站点地图",
  url: "https://www.yukie.moe/sitemap.xml",
  hint: "sitemap.xml",
  desc: "静态 XML 文件，验证静态资源服务",
  icon: "server",
  accent: "teal"
}
```

探针卡片数量随数组自动增减（≤900px 自动单列），无需改 HTML。

### 2）换图标

`assets/app.js` 顶部的 `ICONS` 对象里都是 24×24 线性 SVG（`stroke="currentColor"`），照格式加一条 `<path .../>` 即可，然后在 `data.js` 里按名字引用。

### 3）改皮肤配色 / 质感

`assets/style.css` 按注释分块，改色只需找对应变量：

- 玻璃浅色：顶部 `:root`；玻璃夜间：`[data-skin="glass"][data-theme="dark"]`
- 像素皮肤：`/* 16 Skin: Pixel */` 一段（`--px-*` 变量、背景、扫描线、边框与硬阴影）
- 千禧皮肤：`/* 17 Skin: Y2K */` 一段（`--y2k-*` 变量、镭射光盘、透视网格、贴纸面板）
- 状态色（在线 / 部分异常 / 离线 / 检测中）：`[data-state="..."]` 规则，按皮肤分别定义

### 4）换 Logo / 图标

覆盖 `assets/logo.png`（横向，约 3:1）与 `assets/favicon.jpg` 即可。若换了文件名，同步修改 `index.html` 中的 `<link rel="icon">` 与两处 `<img src>`。

### 5）调整默认风格

把 `index.html` 头部内联脚本里的 `if (skins.indexOf(skin) === -1) skin = "glass";` 改成 `"pixel"` 或 `"y2k"`，即成为未保存偏好访客的默认风格。

---

## 连通检测原理与限制

- **怎么做**：对每个探针 URL 追加 `_probe=时间戳` 防止缓存，调用 `fetch(url, { mode: "no-cors", cache: "no-store", signal })`；`no-cors` 返回 opaque 响应，只要能收到响应头就说明 TCP + TLS + HTTP 已打通，用 `performance.now()` 计算往返耗时；超时（默认 8 秒）或网络层报错记为不可达。拿到响应头后立即 `abort()`，不再下载正文。
- **为什么用 `no-cors`**：纯静态页没有后端，跨域读取响应内容会被 CORS 拦截；`no-cors` 只判断「能不能连上」，不读取内容，刚好满足连通性检测。
- **整体状态判定**：主站首页不可达 → 无法连通；主站可达但其余入口有失败 → 部分服务异常；全部可达 → 在线。
- **限制（请务必知悉）**：
  1. 结果是**访客本地视角**的连通性，受访客自身网络、代理、地区线路影响，**不是服务端监控**；不同人打开同一页面看到的状态可能不同。
  2. opaque 响应无法读取状态码，服务器返回 5xx 但网络可达时仍会显示「在线」（只能反映网络层连通与耗时）。
  3. 站点开启 Cloudflare 等防护或浏览器插件拦截请求时，可能出现误报。
  4. 如需多节点可用性监控与告警，请另配 Uptime Kuma、Better Stack 之类的服务端探活，本页只做访客侧参考。
- **历史数据**：延迟曲线与检测记录存在浏览器 `localStorage`（`yukie-nav:history`，最多 30 条），换设备或清缓存后重新累计；「清空记录」只影响本地。

---

## 调试参数（方便截图与验收）

| 参数 | 示例 | 效果 |
| --- | --- | --- |
| `skin` | `?skin=pixel` | 临时指定 `glass` / `pixel` / `y2k`，不写入本地记忆 |
| `theme` | `?theme=dark` | 仅玻璃皮肤：临时强制浅色 / 夜间 |
| `fx` | `?fx=0` | 关闭粒子特效 |
| `mock` | `?mock=offline` | 跳过真实网络，模拟 `online` / `degraded` / `offline` / `probing` |
| `ms` | `?mock=online&ms=186` | 配合 `mock` 指定主站延迟数值 |

`mock` 模式不会写入本地历史，也不会启动自动刷新；正常访问（不带 `mock`）不受影响。

---

## 常见问题

| 现象 | 排查 |
| --- | --- |
| Pages 显示 404 | 确认仓库根目录就是 `index.html` 所在目录；Pages Source 选 `main` + `/ (root)`；刚保存需等 1–2 分钟 |
| 样式 / 脚本丢失 | 确认 `assets/` 目录一起上传；路径不要改成绝对路径 `/assets/...`（子路径部署会 404） |
| 状态一直「无法连通」但电脑能打开站点 | 多为代理 / 插件 / 本地 DNS 问题；控制台看 `_probe=` 请求是否被拦截；`?mock=online` 可验证界面本身正常 |
| 切换皮肤后其他设备没变 | 皮肤偏好存在各自浏览器本地，不会跨设备同步；想改默认风格见「自定义修改指南 5」 |
| 改了文件线上没变化 | GitHub Pages 有缓存，等 1–2 分钟并强制刷新（`Ctrl/Cmd + Shift + R`） |
| 玻璃皮肤变成深色 / 浅色了 | 玻璃皮肤默认跟随系统深浅色，属正常行为；可用 `?theme=light` 验证 |

---

## 版权与说明

- 站点名称、Logo、图标与论坛内容版权归 **Yukie ACG** 所有；本页仅作为其服务器状态展示页。
- 页面代码可自由修改、二次使用；转载或公开部署时请保留页脚的站点归属信息。
