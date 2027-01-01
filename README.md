<div align="center">
  <img src="assets/icon-256.png" width="96" height="96" alt="BrandCraft Icon" />
  <h1>BrandCraft</h1>
  <p><strong>大品牌级、零 AI 味的跨平台通用网页设计插件</strong><br/>
  Zero-Slop, Brand-Grade Universal Web Design Plugin for Antigravity, DeepSeek Harness (DSH), Claude Code, Cursor & Codex</p>

  <p>
    <a href="https://github.com/Huxavier666/brandcraft/actions/workflows/ci.yml"><img src="https://github.com/Huxavier666/brandcraft/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
    <img src="https://img.shields.io/badge/dependencies-0-10b981" alt="Zero Dependencies" />
    <img src="https://img.shields.io/badge/brands-12%20Master%20Systems-141413" alt="12 Brand Systems" />
    <img src="https://img.shields.io/badge/sloplint-32%20Rules-d92b21" alt="32 Sloplint Rules" />
    <img src="https://img.shields.io/badge/CJK-Typography%20Calibrated-9e3329" alt="CJK Calibrated" />
    <img src="https://img.shields.io/badge/License-MIT-blue" alt="MIT License" />
  </p>
</div>

---

## 为什么做 BrandCraft？

默认状态下的 AI 写网页，十个有九个长着同一张“AI 模板脸”：紫蓝渐变、霓虹模糊光斑、标题上硬挂英文大写小眉标、Emoji 当图标、卡片套卡片、千篇一律的 50/50 首屏配三列假数据 KPI、满口「全面赋能 / 一站式解决方案 / seamless」。而现有的欧美去 AI 味工具要么配置繁琐（要初始化、背二十多个命令），要么**完全不懂中文排版**（中文硬套英文负字距和紧行高，一渲染就发挤）。

**BrandCraft 是专为“装完就能懒人出大片”打造的跨平台通用插件**：

- **真·懒人零配置**：装好后只需说一句自然语言（如「帮我做一个精品咖啡馆官网」「把当前页面改高级、去掉 AI 味」），自动匹配最契合的顶级大品牌设计基因、吐出校准后的 `:root` CSS 设计令牌与版式蓝图，不弹冗长问卷、不用背命令。
- **12 套顶级大品牌设计基因库**：深度拆解 Apple、Linear、Stripe、Aesop、Teenage Engineering、DJI、Pentagram 瑞士平面、观夏当代新中式、Vercel、A24、SSENSE/Kinfolk、IBM Carbon 控制台的真实色彩系统、字阶比例、留白节奏与动效物理曲线。
- **独家中文与中英混排排版校准**：针对汉字方块光学重心单独校准字距、行高（`1.75–1.92`）、思源宋体/黑体/苹方字族栈，以及中英文双语「AI 套话」红黑榜。
- **32 项确定性去 AI 味质检器（`sloplint`）**：不靠模型自己夸自己，直接用零依赖脚本扫描 HTML / CSS / JS / JSX / TSX / Vue / Astro 代码，按 **红线 `FLOOR` / 惯性 `REFLEX` / 精修 `FINISH`** 三级给出 `0–100` 工艺分和精确行号修复建议；未达 **95 分且 0 红线** 自动返工。
- **一套仓库，五端原生通用**：原生支持 **Google Antigravity**、**DeepSeek Harness (DSH 0.2/0.3/0.4)**、**Claude Code**、**Cursor**、**Codex / OpenCode**，并提供 **Python 3 + Node.js 18+ 双端零依赖内核**（没装 Node 的电脑也能直接跑）。

---

## 同题前后对比（Without BrandCraft vs With BrandCraft）

同一个需求（「做一个本地 Agent 延迟与词元剖析器官网」）：左侧是无约束 AI 的典型默认模板输出（`Sloplint 0/100 FAIL`，14 项红线违规），右侧是启用 BrandCraft 自动匹配 `linear-obsidian` 体系后的真实渲染（`Sloplint 100/100 S 级 PASS`）：

![Before vs After BrandCraft](assets/before-after.png)

## 实拍效果验收（中式极简 + 黑曜石科技双样板）

以下均为 BrandCraft 自动匹配并实测 `sloplint 100/100 S 级` 的真实浏览器渲染截图（源码在 `examples/yunxiu-tea` 与 `examples/kestrel-studio`）：

| 新中式画册风首屏 (`1440×900`) | 黑曜石科技风首屏 (`1280×800`) | 移动端原生适配 (`390×844`) |
| :---: | :---: | :---: |
| ![Yunxiu Hero](assets/showcase-desktop-hero.png) | ![Kestrel Hero](assets/showcase-kestrel-hero.png) | ![Mobile](assets/showcase-mobile.png) |

---

## 极速安装（各平台一键启用）

### 1. Google Antigravity（反重力桌面端）

将本仓库复制到反重力全局插件目录（Windows）：

```powershell
# 克隆或复制整个 brandcraft 文件夹到：
# %USERPROFILE%\.gemini\config\plugins\brandcraft
```

启用后插件自带 `rules/AGENTS.md` 常驻工艺底线与 `skills/brandcraft/SKILL.md`，以后在反重力里**直接用大白话提网页需求即可自动触发**，无需任何额外命令。

### 2. DeepSeek Harness（DSH 桌面端 / Web）

- **桌面端**：打开左侧 **Plugins（插件）** → **Add plugin** → 输入 `github:Huxavier666/brandcraft` → **Install & Enable**。
- **命令行**：
  ```bash
  dsh plugin --profile web add github:Huxavier666/brandcraft
  ```
- 默认启用 `compact` 省词元模式，仅注册 `brandcraft_design` 与 `brandcraft_audit` 两个高能工具，比全量注册节省 80%+ 工具定义 Token。

### 3. Claude Code / Cursor / Codex / OpenCode

- **Claude Code**：将仓库添加到本地插件目录或通过 `.claude-plugin/plugin.json` 加载。
- **Cursor / Codex / Windsurf**：直接将 `skills/brandcraft` 复制到项目的 `.agents/skills/brandcraft` 或将 `AGENTS.md` 引入项目根目录。

### 4. 独立命令行（Python 或 Node.js 任选其一，零依赖）

```bash
# 1) 查看全部 12 套大品牌体系
python skills/brandcraft/scripts/brandcraft.py list
# 或 node skills/brandcraft/scripts/brandcraft.mjs list

# 2) 一句话自动匹配大品牌设计系统 + 校准版 CSS Tokens
python skills/brandcraft/scripts/brandcraft.py match "帮我做一个极简高山乌龙茶品牌官网"

# 3) 一键生成 100 分零红线大品牌起手骨架（可选）
python skills/brandcraft/scripts/brandcraft.py scaffold "极简 AI 工具官网" --out index.html

# 4) 一句话诊断旧网页并输出去 AI 味改造方案
python skills/brandcraft/scripts/brandcraft.py redesign ./old-page.html --brief "升级为 Apple 画廊风"

# 5) 对已有网页目录做 32 项确定性去 AI 味体检（严格模式）
python skills/brandcraft/scripts/brandcraft.py audit ./examples --strict
```

---

## 12 套内置顶级大品牌设计基因库

| ID | 体系名称 | 灵感标杆 | 主题 | 页面模式 | 最适合做什么 |
| --- | --- | --- | --- | --- | --- |
| `apple-gallery` | 苹果画廊极简风 | Apple / B&O / Leica | 黑白交替 | `persuade` | 消费硬件、旗舰新品发布、高端官网 |
| `linear-obsidian` | Linear 黑曜石精密风 | Linear / Raycast / Arc | 深黑 | `persuade` | AI 产品、开发者工具、效率 SaaS |
| `stripe-kinetic` | Stripe 金融工程风 | Stripe / Plaid / Mercury | 明亮 | `persuade` | 金融科技、B2B 平台、云与 API 服务 |
| `aesop-editorial` | Aesop 植物画册风 | Aesop / Kinfolk / Cereal | 暖纸 | `read` | 咖啡馆、香氛护肤、精品酒店、品牌故事 |
| `teenage-hardware` | 工业精密仪器风 | Teenage Engineering / Braun / Nothing | 浅灰 | `experience` | 音频工具、智能硬件、极客作品集 |
| `dji-showroom` | 大疆工程展厅风 | DJI / Sony / Polestar | 纯白 | `persuade` | 无人机、影像器材、户外与 3C 硬件 |
| `swiss-editorial` | 瑞士平面策展风 | Pentagram / Monocle | 画廊白 | `read` | 设计工作室、展览活动、期刊、高级简历 |
| `guoxue-atelier` | 当代东方新中式极简风 | 观夏 / 上下 / 故宫文创 | 宣纸/黛墨 | `experience` | 茶品牌、东方香氛、非遗文创、博物馆 |
| `vercel-monochrome` | Vercel 极简黑白风 | Vercel / Geist / Resend | 黑白 | `read` | 开源项目、技术文档、CLI 工具、博客 |
| `a24-cinema` | A24 电影暗房画廊风 | A24 / MUBI / Criterion | 暗房黑 | `experience` | 影视、独立游戏、摄影集、音乐专辑 |
| `atelier-commerce` | 买手店精品电商风 | SSENSE / COS / HAY | 纯白 | `persuade` | 独立服饰、家居器物、精品零售商店 |
| `console-precision` | 专业级工具工作台风 | IBM Carbon / Supabase / Retool | 浅灰 | `operate` | 后台管理、数据看板、在线计算/规划工具 |

---

## 32 项三阶去 AI 味质检体系（`sloplint`）

- **红线 `FLOOR`（-12 分/项，不可豁免，出现即 `FAIL`）**：紫蓝/靛紫默认渐变、UI 滥用 Emoji 当图标、`transition: all`、`overflow-x: hidden` / `100vw`、缺少 `prefers-reduced-motion`、缺少 `:focus-visible`、中英文 AI 空洞套话、编造 `10x faster` / `99.99%` 假指标、圆角卡片左侧粗彩条、卡片套卡片、占位图/瞎编图链、中文页面过紧负字距或憋闷行高、样式表缺少 `:root` 设计令牌。
- **惯性 `REFLEX`（-5 分/项，可用 `brandcraft-waive` 留痕豁免）**：标题上方 `.eyebrow` 眉标、装饰性胶囊标签、`<br><em>` 劈裂斜体标题、`background-clip: text` 炫彩渐变字、`blur(60px+)` 霓虹光斑、重复 `01/02/03` 装饰编号、假 `LIVE`/`SCROLL DOWN`、按钮墙、全站仅默认 `Inter`、滥用长破折号、滥用字符箭头、全站过度毛玻璃。
- **精修 `FINISH`（-2 分/项）**：`lang` 与 `viewport` 声明、中文字体栈显式声明、`tabular-nums` 等宽数字、硬编码字族上限、`:root` 外散落色值控制、响应式媒体查询。

---

## 本地测试

```bash
# Python 零依赖测试
python test/test_python.py

# Node.js + DSH 协议测试
node test/test_node.mjs
```

---

## License

MIT © [Huxavier666](https://github.com/Huxavier666)
