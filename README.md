<div align="center">
  <img src="assets/icon-256.png" width="96" height="96" alt="BrandCraft Icon" />
  <h1>BrandCraft</h1>
  <p><strong>大品牌级、零 AI 味的跨平台通用网页设计插件（v1.1.0 实战增强版）</strong><br/>
  Zero-Slop, Brand-Grade Universal Web Design Plugin for Antigravity, DeepSeek Harness (DSH), Claude Code, Cursor & Codex</p>

  <p>
    <a href="https://github.com/Huxavier666/brandcraft/actions/workflows/ci.yml"><img src="https://github.com/Huxavier666/brandcraft/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
    <img src="https://img.shields.io/badge/dependencies-0-10b981" alt="Zero Dependencies" />
    <img src="https://img.shields.io/badge/brands-12%20WCAG--AA%20Systems-141413" alt="12 Brand Systems" />
    <img src="https://img.shields.io/badge/sloplint-36%20Rules%20%2B%20Live%20Verify-d92b21" alt="36 Sloplint Rules" />
    <img src="https://img.shields.io/badge/stacks-HTML%20%7C%20React%20%7C%20Vue%20%7C%20Tailwind-0f62fe" alt="Multi-Framework" />
    <img src="https://img.shields.io/badge/CJK-Win%20%2B%20Mac%20%2B%20CN%200ms-9e3329" alt="CJK Calibrated" />
    <img src="https://img.shields.io/badge/License-MIT-blue" alt="MIT License" />
  </p>
</div>

---

## 为什么做 BrandCraft？

默认状态下的 AI 写网页，十个有九个长着同一张“AI 模板脸”：紫蓝渐变、霓虹模糊光斑、标题上硬挂英文大写小眉标、Emoji 当图标、卡片套卡片、千篇一律的 50/50 首屏配三列假数据 KPI、满口「全面赋能 / 一站式解决方案 / seamless」。而现有的欧美去 AI 味工具要么配置繁琐（要初始化、背二十多个命令），要么**完全不懂中文排版与国内网络环境**（Google Fonts 同步阻塞白屏 20 秒、Windows 退回粗糙 SimSun 宋体、汉字套英文负字距挤成一团）。

**BrandCraft 是专为“装完就能懒人出大片、直接上商业与项目实战”打造的跨平台通用插件**：

- **真·懒人零配置 + 词边界精准路由**：装好后只需说一句自然语言（如「帮我做一个精品咖啡馆官网」「做一个研发预算核销后台」「把当前 React 项目去 AI 味改高级」），自动按词边界匹配最契合的大品牌设计基因（覆盖消费硬件、AI/SaaS、金融律所、餐饮咖啡、医疗诊所、工业极客、高校学术课题组、新中式文旅、开源文档、影视游戏、精品电商、后台工作台）。
- **12 套全量 WCAG AA 数学验算的大品牌基因库**：深度拆解 Apple、Linear、Stripe、Aesop、Teenage Engineering、DJI、Pentagram 瑞士平面、观夏当代新中式、Vercel、A24、SSENSE/Toteme、IBM Carbon 控制台的色彩令牌（含专用按钮高对比前景色 `--accent-ink`）、字阶比例、留白节奏与动效物理曲线。
- **Windows + macOS 双端中文字体校准 & 国内网络 0ms 秒开**：同时配齐苹方 / 华文宋体（macOS）与华文中宋 `STZhongsong` / 鸿蒙黑体 / 微软雅黑 UI（Windows），配合异步 `media="print" onload="this.media='all'"` 字体加载，彻底杜绝国内离线白屏转圈与粗糙点阵宋体。
- **原生适配 HTML + React (JSX/TSX) + Vue 3 (SFC) + Tailwind v4/v3**：支持一键导出 `:root` CSS、Tailwind v4 `@theme` 或 Tailwind v3 配置，支持一键生成 `html` / `react` / `vue` 满分起手骨架，旧项目 `redesign` 自动识别技术栈并提取现有标题/导航清单防止丢内容。
- **36 项确定性代码质检（`audit`）+ 一键无头浏览器真机像素验收（`verify`）**：静态扫描覆盖 `F01–F14` 红线、`R01–R15` AI 惯性套路与 `P01–P07` 工艺精修（含本地漏图裂图检测、三列图标卡片检测、React `className` 与 JSX 箭头函数安全解析）；`verify` 一键启动本地服务 + 无头 Edge/Chrome，实测 `1440×900` 与 `390×844` 下的横向溢出、JS 报错、裂图、顶栏折行与真实渲染对比度并自动截图！

---

## 同题前后对比（Without BrandCraft vs With BrandCraft）

同一个需求（「做一个本地 Agent 延迟与词元剖析器官网」）：左侧是无约束 AI 的典型默认模板输出（`Sloplint 0/100 FAIL`），右侧是启用 BrandCraft 自动匹配 `linear-obsidian` 体系后的真实渲染（`Sloplint 100/100 S 级 PASS` + `Verify PASS`）：

![Before vs After BrandCraft](assets/before-after.png)

## 三大实战模式实拍样板（画册叙事 + 科技官网 + 实用工作台）

仓库 `examples/` 内置三套完整可交互、`audit 100/100 S 级` + `verify 真机像素全绿` 的参考样板：
- `examples/yunxiu-tea` — **东方新中式画册风**（`guoxue-atelier` · `Experience` 模式）
- `examples/kestrel-studio` — **黑曜石工程科技风**（`linear-obsidian` · `Persuade` 模式）
- `examples/meridian-console` — **零营销横幅专业工作台**（`console-precision` · `Operate` 模式，含状态筛选、等宽财务台账与完整空态）

| 新中式画册 (`1440×900`) | 黑曜石科技 (`1280×800`) | 专业工作台 (`1440×900`) | 移动端适配 (`390×844`) |
| :---: | :---: | :---: | :---: |
| ![Yunxiu Hero](assets/showcase-desktop-hero.png) | ![Kestrel Hero](assets/showcase-kestrel-hero.png) | ![Meridian Console](assets/showcase-meridian-console.png) | ![Mobile](assets/showcase-mobile.png) |

---

## 极速安装（各平台一键启用）

### 1. Google Antigravity（反重力桌面端）

将本仓库复制到反重力全局插件目录（Windows）：

```powershell
# 复制到：%USERPROFILE%\.gemini\config\plugins\brandcraft
```

启用后自带 `rules/AGENTS.md` 常驻工艺底线与 `skills/brandcraft/SKILL.md`，在反重力里**直接用中文大白话提网页需求即可自动触发**。

### 2. DeepSeek Harness（DSH 桌面端 / Web）

- **桌面端**：左侧 **Plugins（插件）** → **Add plugin** → 输入 `github:Huxavier666/brandcraft` → **Install & Enable**。
- **命令行**：`dsh plugin --profile web add github:Huxavier666/brandcraft`
- 默认启用 `compact` 省词元模式（仅注册 `brandcraft_design` 与 `brandcraft_audit` 两个高能聚合工具）。

### 3. Claude Code / Cursor / Codex / OpenCode

- **Claude Code**：通过 `.claude-plugin/plugin.json` 加载。
- **Cursor / Codex / Windsurf**：将 `skills/brandcraft` 复制到项目的 `.agents/skills/brandcraft` 或将 `AGENTS.md` 放入项目根目录。

### 4. 独立命令行（Python 3 或 Node.js 18+ 任选其一，零第三方依赖）

```bash
# 1) 查看全部 12 套大品牌体系
python skills/brandcraft/scripts/brandcraft.py list

# 2) 一句话自动匹配大品牌体系（可选导出 Tailwind v4 @theme 或 Tailwind v3 配置）
python skills/brandcraft/scripts/brandcraft.py match "帮我做一个高校人工智能课题组学术主页"
python skills/brandcraft/scripts/brandcraft.py tokens linear-obsidian --target tailwind-v4

# 3) 一键生成 100 分 S 级起手骨架（支持 html / react / vue）
python skills/brandcraft/scripts/brandcraft.py scaffold "研发预算核销后台工作台" --framework react --out src/App.tsx

# 4) 诊断旧项目（自动识别 React/Vue/Tailwind 技术栈 + 提取需保留的标题导航 + 输出改造方案）
python skills/brandcraft/scripts/brandcraft.py redesign ./legacy-site --brief "升级为 Stripe 金融工程风"

# 5) 36 项确定性去 AI 味静态质检（支持单文件或整个前端工程目录）
python skills/brandcraft/scripts/brandcraft.py audit ./examples --strict

# 6) 一键无头浏览器真机像素、对比度与双视口几何验收（支持本地目录或 localhost 开发服）
python skills/brandcraft/scripts/brandcraft.py verify ./examples/meridian-console --out-dir ./shots --strict
```

---

## 12 套内置顶级大品牌设计基因库

| ID | 体系名称 | 灵感标杆 | 主题 | 页面模式 | 最适合做什么 |
| --- | --- | --- | --- | --- | --- |
| `apple-gallery` | 苹果画廊极简风 | Apple / B&O / Leica | 黑白交替 | `persuade` | 消费硬件、旗舰新品发布、新能源汽车 |
| `linear-obsidian` | Linear 黑曜石精密风 | Linear / Raycast / Cursor | 深黑 | `persuade` | AI 产品、开发者工具、效率 SaaS |
| `stripe-kinetic` | Stripe 金融工程风 | Stripe / Plaid / Mercury | 明亮 | `persuade` | 金融科技、B2B 平台、律所咨询、云与 API |
| `aesop-editorial` | Aesop 植物画册风 | Aesop / Kinfolk / Cereal | 暖纸 | `persuade` | 咖啡烘焙、香氛护肤、医疗诊所、精品酒店 |
| `teenage-hardware` | 工业精密仪器风 | Teenage Engineering / Braun / Nothing | 浅灰 | `experience` | 音频合成器、机械键盘、硬件创客实验室 |
| `dji-showroom` | 大疆工程展厅风 | DJI / Sony / Polestar | 纯白 | `persuade` | 无人机、影像器材、机器人、3C 硬件 |
| `swiss-editorial` | 瑞士平面策展风 | Pentagram / Monocle | 画廊白 | `read` | 设计/建筑工作室、高校课题组学术页、高级简历 |
| `guoxue-atelier` | 当代东方新中式极简风 | 观夏 / 上下 / 故宫文创 | 宣纸/黛墨 | `experience` | 茶品牌、东方香氛、非遗文创、博物馆 |
| `vercel-monochrome` | Vercel 极简黑白风 | Vercel / Geist / Resend | 黑白 | `read` | 开源项目、技术文档、组件库、CLI 工具 |
| `a24-cinema` | A24 电影暗房画廊风 | A24 / MUBI / Criterion | 暗房黑 | `experience` | 影视作品、独立游戏、摄影画廊、音乐专辑 |
| `atelier-commerce` | 买手店精品电商风 | SSENSE / Toteme / HAY | 纯白 | `persuade` | 独立服饰、家居器物、珠宝腕表、买手店 |
| `console-precision` | 专业级工具工作台风 | IBM Carbon / Supabase / Retool | 浅灰 | `operate` | 后台管理、数据看板、财务/教务台、在线工具 |

---

## 36 项三阶静态质检（`audit`）+ 8 项真机像素质检（`verify`）

- **红线 `FLOOR`（`F01–F14`，-12 分/项，不可豁免，出现即 `FAIL`）**：紫蓝默认渐变/霓虹阴影、UI 滥用 Emoji 当图标、`transition: all`、`overflow-x: hidden` / `100vw`、缺少 `prefers-reduced-motion`、缺少 `:focus-visible`、中英文 AI 空洞套话、编造 `10x faster` / `99.99%` 假指标、圆角卡片左侧粗彩条、卡片套卡片、占位图/瞎编图链、中文负字距挤压或憋闷行高、缺少 `:root`/`@theme` 令牌、**引用的本地图片文件不存在（防裂图）或主标题初始写死 `opacity: 0`**。
- **惯性 `REFLEX`（`R01–R15`，-5 分/项，可用 `brandcraft-waive` 留痕豁免）**：标题上方 `.eyebrow` 眉标、装饰性胶囊标签、**三列均分图标卡片矩阵**、**50/50 首屏配底部 KPI 统计条**、`<br><em>` 劈裂斜体标题、`background-clip: text` 渐变字、`blur(60px+)` 霓虹光斑、重复 `01/02/03` 编号、假 `LIVE`/`SCROLL DOWN`、全站仅默认 `Inter`、滥用长破折号、按钮墙、**弹簧过冲/`animate-bounce`/迟钝过渡**、硬粘字符箭头、全站过度毛玻璃。
- **精修 `FINISH`（`P01–P07`，-2 分/项）**：`lang` 与 `viewport` 声明、Windows+macOS 中文字体栈、`tabular-nums` 等宽数字、硬编码字族上限、设计令牌外散落色值、响应式断点、**Google Fonts 国内零阻塞异步加载检测**。
- **真机渲染 `VERIFY`（`V01–V08`）**：无头浏览器实测运行时异常、桌面/移动横向滚动溢出、图片渲染失败、桌面顶栏折行、首屏标题不可见、首屏 `<12px` 蚂蚁字、实测像素级 WCAG 对比度不足、`Operate` 模式误加营销大横幅。

---

## 本地测试

```bash
python test/test_python.py
node test/test_node.mjs
```

---

## License

MIT © [Huxavier666](https://github.com/Huxavier666)
