<div align="center">
  <img src="assets/icon-256.png" width="96" height="96" alt="BrandCraft Icon" />
  <h1>BrandCraft</h1>
  <p><strong>大品牌级、零 AI 味的跨平台通用网页设计插件（v1.2.0）</strong><br/>
  Zero-Slop, Brand-Grade Universal Web Design Plugin with 12 Master Brand Systems & 36-Rule Deterministic Sloplint Auditor — for Antigravity, DeepSeek Harness (DSH), Claude Code, Cursor, Codex & Doubao Desktop</p>

  <p>
    <a href="https://github.com/Huxavier666/brandcraft/actions/workflows/ci.yml"><img src="https://github.com/Huxavier666/brandcraft/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
    <img src="https://img.shields.io/badge/version-v1.2.0-111827" alt="v1.2.0" />
    <img src="https://img.shields.io/badge/dependencies-0-10b981" alt="Zero Dependencies" />
    <img src="https://img.shields.io/badge/brands-12%20WCAG--AA%20Systems-141413" alt="12 Brand Systems" />
    <img src="https://img.shields.io/badge/sloplint-36--rule%20%2B%20Live%20Verify-d92b21" alt="36-rule Sloplint" />
    <img src="https://img.shields.io/badge/stacks-HTML%20%7C%20React%20%7C%20Vue%20%7C%20Tailwind-0f62fe" alt="Multi-Framework" />
    <img src="https://img.shields.io/badge/CJK-Win%20%2B%20Mac%20%2B%20CN%200ms-9e3329" alt="CJK Calibrated" />
    <img src="https://img.shields.io/badge/License-MIT-blue" alt="MIT License" />
  </p>
</div>

---

## 为什么做 BrandCraft？

默认状态下的 AI 写网页，十个有九个长着同一张“AI 模板脸”：紫蓝渐变、霓虹模糊光斑、标题上硬挂英文大写小眉标、Emoji 当图标、卡片套卡片、千篇一律的 50/50 首屏配三列假数据 KPI、满口「全面赋能 / 一站式解决方案 / seamless」。而现有的欧美去 AI 味工具要么配置繁琐，要么**对中文情绪意境不敏感、不懂国内网络环境与学生课程作业场景**（Google Fonts 同步阻塞白屏 20 秒、外链图裂图、汉字负字距挤成一团）。

**BrandCraft `v1.2.0` 是专为“装完就能懒人出大片、商业项目与课程作业通吃”打造的零依赖通用插件**：

- **情绪词 + 行业词双维精准匹配（附选择理由）**：不仅识别行业品类，更对**浪漫、梦幻、月光、紫罗兰、温柔、治愈、可爱、高级感、冷淡、冷峻硬核、禅意**等中英文情绪与色彩氛围词赋予高权重（例如「银龙娘个人主页，紫罗兰与月光，浪漫梦幻」精准锁定暗调叙事画廊 `a24-cinema` 而非硬朗白底平面风），并自动输出一句清晰的**选择理由**。
- **12 套全量 WCAG AA 数学验算的大品牌基因库**：深度拆解 Apple、Linear、Stripe、Aesop、Teenage Engineering、DJI、Pentagram 瑞士平面、观夏当代新中式、Vercel、A24、SSENSE/Toteme、IBM Carbon 控制台的色彩令牌（含专用按钮高对比前景色 `--accent-ink`）、字阶比例、留白节奏与动效物理曲线。
- **真素材优先配图路线（零外链裂图）**：严格遵循 **用户提供的图 > 真素材图库（Pexels 优先，实际下载到本地 `./assets/` 并验证文件存在） > 生图工具 > 内联 SVG/Canvas**；严禁外链热链图片与瞎编 URL，`F14` 规则机械校验每一个本地资源文件真实落盘。
- **内置 `Homework` 课程作业 / 实训模式**：需求含「作业 / 课程设计 / 实训」时自动切换——配图只用真素材不生图、品牌感自然降一档贴合优秀学生作品、中文文案采用真诚学生口吻去 AI 腔、全站导航与交互 100% 真链接可点零死链、图文内容做满，同时照常通过 36 项质检！
- **Windows + macOS 双端中文字体校准 & 国内网络 0ms 秒开**：配齐苹方 / 华文宋体（macOS）与华文中宋 `STZhongsong` / 鸿蒙黑体 / 微软雅黑 UI（Windows），配合异步 `media="print" onload="this.media='all'"` 字体加载，彻底杜绝离线白屏转圈与粗糙点阵宋体。
- **原生适配 HTML + React (JSX/TSX) + Vue 3 (SFC) + Tailwind v4/v3**：支持导出 `:root` CSS、Tailwind v4 `@theme` 或 Tailwind v3 配置，一键生成 `html` / `react` / `vue` 满分骨架，旧项目 `redesign` 自动识别技术栈并保留原有标题导航。
- **36-rule 确定性代码质检（`audit`）+ 真机像素验收与 4 项截图自检清单（`verify`）**：静态扫描覆盖 `F01–F14` 红线、`R01–R15` 惯性套路与 `P01–P07` 精修；`verify` 一键拉起无头 Edge/Chrome 实测 `1440×900` 与 `390×844` 溢出/报错/裂图/对比度，并附 **4 项截图肉眼自检清单**（查切脸、查标题遮挡主体、查配色主题一致性、查导航可读性）。
- **按需轻量自更新检查**：每次调用前仅比对上游 `version` 字段，有新版才拉取更新并跑测试验证，无新版直接执行，绝不重复全量拉取。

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

## 六大平台极速安装指南（注意技能子目录 `skills/brandcraft` 路径）

> **路径结构说明**：本仓库为多平台一体包，外层根目录包含插件入口（`plugin.json`、`.claude-plugin/plugin.json`、`package.json`、`index.js`），**技能核心本体位于子目录 `skills/brandcraft/`**（内含 `SKILL.md`、`scripts/`、`references/`）。按完整插件安装时用**仓库根目录**；按纯技能目录（如 `skills` / `user_skills`）导入时，请复制**子目录 `skills/brandcraft`**！

### 1. Google Antigravity（反重力桌面端）

- **方式 A：完整插件安装（推荐，同时激活常驻 `rules/AGENTS.md` + `skills/brandcraft`）**
  将整个 `brandcraft` 仓库放到反重力全局插件目录：
  - Windows：`%USERPROFILE%\.gemini\config\plugins\brandcraft`
  - macOS / Linux：`~/.gemini/config/plugins/brandcraft`
- **方式 B：仅导入独立技能**
  将仓库内的子目录 `skills/brandcraft` 复制到 `%USERPROFILE%\.gemini\config\skills\brandcraft`（或 `~/.gemini/config/skills/brandcraft`）。

### 2. DeepSeek Harness（DSH 桌面端 / Web / CLI）

- **桌面端图形界面**：左侧 **Plugins（插件）** → **Add plugin** → 输入 `github:Huxavier666/brandcraft` → **Install & Enable**。
- **命令行**：
  ```bash
  dsh plugin --profile web add github:Huxavier666/brandcraft
  ```
- DSH 通过根目录 `package.json`、`cordis.patch.yml` 与 `index.js` 自动加载子目录 `skills/brandcraft`，默认开启 `compact` 省词元双工具模式（`brandcraft_design` + `brandcraft_audit`）。

### 3. Claude Code

- **方式 A：插件模式（自动识别 `.claude-plugin/plugin.json` 中的 `"skills": "./skills/"`）**
  在 Claude Code 中添加本仓库目录或 `Huxavier666/brandcraft` 作为插件源。
- **方式 B：技能目录导入（复制子目录 `skills/brandcraft`）**
  ```bash
  # 全局安装（所有项目可用）
  cp -r skills/brandcraft ~/.claude/skills/brandcraft

  # 或仅当前项目安装
  mkdir -p .claude/skills && cp -r skills/brandcraft .claude/skills/brandcraft
  ```

### 4. Cursor

将仓库内的子目录 **`skills/brandcraft`** 复制到项目的 `.cursor/skills/brandcraft`（或全局 `~/.cursor/skills/brandcraft`），并可选将根目录 `AGENTS.md` 放入项目根目录：

```bash
mkdir -p .cursor/skills
cp -r skills/brandcraft .cursor/skills/brandcraft
```

### 5. Codex（OpenAI Codex CLI / Desktop）

将仓库内的子目录 **`skills/brandcraft`** 复制到 Codex 技能目录（确保路径下直接可见 `SKILL.md`）：

- **全局安装**：`~/.codex/skills/brandcraft`（Windows：`%USERPROFILE%\.codex\skills\brandcraft`）
- **项目级安装**：项目根目录下的 `.agents/skills/brandcraft`（同时可将 `AGENTS.md` 置于项目根目录）。

### 6. 豆包电脑版（本地电脑模式 · `user_skills` 目录）

在豆包电脑版开启**「本地电脑模式」**后，豆包会从本地 `user_skills` 目录加载自定义技能：

- **手动导入路径**：将本仓库中的**子目录 `skills/brandcraft`** 完整复制到豆包本地电脑模式的 **`user_skills/brandcraft`** 文件夹下。
  - 正确结构示例：`user_skills/brandcraft/SKILL.md`、`user_skills/brandcraft/scripts/brandcraft.py`、`user_skills/brandcraft/references/brands.json`（注意：**不要**把外层仓库根目录直接套进去变成 `user_skills/brandcraft/skills/brandcraft/SKILL.md`）。
- **豆包电脑版（本地电脑模式）一键安装提示词示例**（直接复制下面这段话发给已开启本地电脑模式的豆包即可自动装好）：
  > 请帮我从 https://github.com/Huxavier666/brandcraft 获取最新版的 BrandCraft 网页设计插件，将仓库里的子目录 `skills/brandcraft` 完整复制到你的本地 `user_skills/brandcraft` 技能目录下（确保 `user_skills/brandcraft/SKILL.md`、`scripts/` 和 `references/` 都在该目录下一级），然后运行 `python user_skills/brandcraft/scripts/brandcraft.py list` 验证安装成功并汇报结果。

---

## 独立命令行速查（Python 3 或 Node.js 18+ 任选其一，零第三方依赖）

```bash
# 1) 查看全部 12 套大品牌体系
python skills/brandcraft/scripts/brandcraft.py list

# 2) 一句话自动匹配大品牌体系（支持情绪词权重 + 输出选择理由 + 可选 Tailwind v4/v3 令牌）
python skills/brandcraft/scripts/brandcraft.py match "银龙娘个人主页，紫罗兰与月光，浪漫梦幻"
python skills/brandcraft/scripts/brandcraft.py tokens linear-obsidian --target tailwind-v4

# 3) 一键生成 100 分 S 级起手骨架（支持 html / react / vue）
python skills/brandcraft/scripts/brandcraft.py scaffold "研发预算核销后台工作台" --framework react --out src/App.tsx

# 4) 诊断旧项目（自动识别 React/Vue/Tailwind 技术栈 + 提取需保留的标题导航 + 输出改造方案）
python skills/brandcraft/scripts/brandcraft.py redesign ./legacy-site --brief "升级为 Stripe 金融工程风"

# 5) 36-rule 确定性去 AI 味静态质检（支持单文件或整个前端工程目录）
python skills/brandcraft/scripts/brandcraft.py audit ./examples --strict

# 6) 一键无头浏览器真机像素验收 + 输出 4 项智能体截图肉眼自检清单
python skills/brandcraft/scripts/brandcraft.py verify ./examples/meridian-console --out-dir ./shots --strict
```

---

## 12 套内置顶级大品牌设计基因库

| ID | 体系名称 | 灵感标杆 | 主题 | 页面模式 | 最适合做什么（含情绪氛围） |
| --- | --- | --- | --- | --- | --- |
| `apple-gallery` | 苹果画廊极简风 | Apple / B&O / Leica | 黑白交替 | `persuade` | 消费硬件、旗舰新品发布、大气纯净展示 |
| `linear-obsidian` | Linear 黑曜石精密风 | Linear / Raycast / Cursor | 深黑 | `persuade` | AI 产品、开发者工具、冷峻硬核暗黑科技 |
| `stripe-kinetic` | Stripe 金融工程风 | Stripe / Plaid / Mercury | 明亮 | `persuade` | 金融科技、B2B 平台、律所咨询、稳重商务 |
| `aesop-editorial` | Aesop 植物画册风 | Aesop / Kinfolk / Cereal | 暖纸 | `persuade` | 咖啡烘焙、医疗诊所、温柔治愈、可爱松弛 |
| `teenage-hardware` | 工业精密仪器风 | Teenage Engineering / Braun / Nothing | 浅灰 | `experience` | 音频合成器、机械键盘、复古未来俏皮极客 |
| `dji-showroom` | 大疆工程展厅风 | DJI / Sony / Polestar | 纯白 | `persuade` | 无人机、影像器材、机器人、动感硬朗影棚 |
| `swiss-editorial` | 瑞士平面策展风 | Pentagram / Monocle | 画廊白 | `read` | 设计/建筑工作室、高校课题组学术页、理性先锋简历 |
| `guoxue-atelier` | 当代东方新中式极简风 | 观夏 / 上下 / 故宫文创 | 宣纸/黛墨 | `experience` | 茶品牌、东方香氛、非遗文创、禅意空灵古韵 |
| `vercel-monochrome` | Vercel 极简黑白风 | Vercel / Geist / Resend | 黑白 | `read` | 开源项目、技术文档、组件库、纯黑白极客 |
| `a24-cinema` | A24 电影暗房画廊风 | A24 / MUBI / Criterion | 暗房黑 | `experience` | 影视游戏、角色/OC 主页、浪漫梦幻、月光暗夜叙事 |
| `atelier-commerce` | 买手店精品电商风 | SSENSE / Toteme / HAY | 纯白 | `persuade` | 独立服饰、珠宝腕表、高级感、清冷性冷淡风 |
| `console-precision` | 专业级工具工作台风 | IBM Carbon / Supabase / Retool | 浅灰 | `operate` | 后台管理、数据看板、财务/教务台、高效实用工具 |

---

## 36-rule 三阶静态质检（`audit`）+ 真机像素与截图自检（`verify`）

- **红线 `FLOOR`（`F01–F14`，-12 分/项，不可豁免，出现即 `FAIL`）**：紫蓝默认渐变/霓虹阴影、UI 滥用 Emoji 当图标、`transition: all`、`overflow-x: hidden` / `100vw`、缺少 `prefers-reduced-motion`、缺少 `:focus-visible`、中英文 AI 空洞套话、编造 `10x faster` / `99.99%` 假指标、圆角卡片左侧粗彩条、卡片套卡片、占位图/瞎编图链、中文负字距挤压或憋闷行高、缺少 `:root`/`@theme` 令牌、引用的本地图片文件不存在（防裂图）或主标题初始写死 `opacity: 0`。
- **惯性 `REFLEX`（`R01–R15`，-5 分/项，可用 `brandcraft-waive` 留痕豁免）**：标题上方 `.eyebrow` 眉标、装饰性胶囊标签、三列均分图标卡片矩阵、50/50 首屏配底部 KPI 统计条、`<br><em>` 劈裂斜体标题、`background-clip: text` 渐变字、`blur(60px+)` 霓虹光斑、重复 `01/02/03` 编号、假 `LIVE`/`SCROLL DOWN`、全站仅默认 `Inter`、滥用长破折号、按钮墙、弹簧过冲/`animate-bounce`/迟钝过渡、硬粘字符箭头、全站过度毛玻璃。
- **精修 `FINISH`（`P01–P07`，-2 分/项）**：`lang` 与 `viewport` 声明、Windows+macOS 中文字体栈、`tabular-nums` 等宽数字、硬编码字族上限、设计令牌外散落色值、响应式断点、Google Fonts 国内零阻塞异步加载检测。
- **真机渲染与截图自检 `VERIFY`**：无头浏览器实测 `V01–V08` 几何/对比度指标，并附 **4 项截图肉眼自检清单**（主图裁切是否切脸、标题是否遮挡主体、配色是否与主题一致、导航是否清晰可读）。

---

## 本地测试

```bash
python test/test_python.py
node test/test_node.mjs
```

---

## License

MIT © [Huxavier666](https://github.com/Huxavier666)
