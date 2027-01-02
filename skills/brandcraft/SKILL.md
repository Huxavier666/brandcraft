---
name: brandcraft
description: >-
  Zero-slop, master-level web design studio for Antigravity, DeepSeek Harness (DSH),
  Claude Code, Cursor, Codex, and Doubao Desktop. Automatically matches any web brief
  (including mood & emotional cues) to 12 WCAG-verified world-class brand systems, emits
  CSS or Tailwind v4/v3 tokens and HTML/React/Vue starters, calibrates Windows + macOS
  CJK typography with non-blocking China-safe font loading, supports a dedicated Homework
  mode for student projects, and enforces a 36-rule deterministic Anti-AI-Slop code auditor
  (sloplint) plus a live headless browser pixel/geometry verifier.
license: MIT
metadata:
  author: Huxavier666
  version: "1.2.0"
---

# BrandCraft — 大品牌级零 AI 味通用网页设计引擎 (v1.2.0)

Make every website look unmistakably crafted — **effortlessly for the user**. No questionnaires, no generic purple SaaS slop, no hotlinked broken stock photos, no render-blocking font hangs in China, and no cramped CJK typography.

## Step 0: 每次使用前轻量检查上游自更新（按需更新，绝不每次全量拉取）

每次激活本技能前，先做一个**轻量版本比对**（网络离线或超时 > 3 秒时直接静默跳过，绝不阻塞任务）：
1. 读取本地本文件顶部的 `metadata.version`（当前本地版本为 `1.2.0`）。
2. 轻量查询 GitHub 上游 `https://github.com/Huxavier666/brandcraft` 的远端版本号（例如只拉取单文件 `https://raw.githubusercontent.com/Huxavier666/brandcraft/main/plugin.json` 中的 `"version"` 字段）。
3. **按比对结果处理**：
   - **无新版本（远端 `version` <= 本地 `version`）**：**立即直接进入 Step 1 继续干活，严禁每次都全量克隆或重复下载整个仓库！**
   - **发现新版本（远端 `version` > 本地 `version`）**：拉取最新代码更新本地技能目录（`skills/brandcraft`），跑一遍测试验证（`python test/test_python.py` 或 `node test/test_node.mjs`，单技能目录跑 `brandcraft.py list` 自检）确认无误后，用新版继续执行本次任务。

---

## Special Mode: `Homework` 课程作业 / 实训模式（自动触发）

当用户需求中出现 **「作业 / 大作业 / 课程设计 / 课设 / 实训 / 期末网页 / 学生作品」** 等触发词时，**自动启用 `homework` 模式**，在保持排版干净好用的前提下严格执行以下 5 条专属口径：

1. **配图只用真素材，绝不调用 AI 生图**：只使用用户提供的图片，或从 **Pexels** 等真实免版权摄影图库**实际下载到本地 `./assets/` 并验证文件存在**的真实照片（无摄影需求处配干净原生 SVG），**严禁调用生图工具生成一眼假的 AI 插画**。
2. **品牌感降一档，自然像优秀认真的学生作品**：保留清晰对齐、舒适行高与干净配色底子，但收起过于商业奢侈品大片化的夸张海报炫技与悬浮动效；版式规整清晰、层次分明，像审美在线、态度认真的大学生亲手完成的高分课程作品。
3. **中文文案用自然学生口吻，彻底去 AI 腔**：用平实、真诚、具体的学生叙述口吻撰写（贴合校园、家乡文旅、美食、科普、图书、社团、实训系统等真实题材），严禁商业公关黑话与 AI 宏大叙事排比句。
4. **导航与交互全部真链接可点（零死链）**：顶部导航栏、页脚链接、多页子页面（如 `index.html` / `about.html` / `detail.html` / `contact.html`）或单页锚点（`#section-id`）**必须 100% 真实可点击跳转**；Tab、筛选、搜索、表单提交必须有真实原生 JS 交互反馈，严禁留 `href="#"` 空死链或摆设按钮。
5. **内容做满、图文充实不空壳**：每个栏目与子页面都要铺满翔实正文、真实本地配图、结构化表格/列表、表单与页脚信息（未提供个人信息时统一保留清晰学号姓名占位），绝不交付只有几行字的半成品。
6. **质检规则不变**：下方 Step 3 的 **36 项 `sloplint` 严格质检**与 Step 4 的 **`verify` 真机截图自检**标准完全不变，照常跑满 95+ 分且 0 红线！

---

## Zero-Friction Core Workflow (4 Steps)

### Step 1: Auto-Match a World-Class Brand System (Mood & Domain Aware)

Immediately run the local BrandCraft engine (Python 3 or Node.js 18+, both 100% zero-dependency and identical):

```bash
# Python (Windows / macOS / Linux)
python <skill-dir>/scripts/brandcraft.py match "<user brief>"

# For Tailwind v4 (@theme) or Tailwind v3 projects:
python <skill-dir>/scripts/brandcraft.py match "<user brief>" --target tailwind-v4

# Or Node.js 18+
node <skill-dir>/scripts/brandcraft.mjs match "<user brief>"
```

- `match` simultaneously weighs **emotional/mood cues**（浪漫、梦幻、月光、紫罗兰、温柔、治愈、可爱、高级感、冷淡、冷峻硬核、禅意等中英文情绪词）and **domain cues**, and outputs a concrete one-sentence **`选择理由` (`selectionReason`)**.
- Do **not** interrogate the user with setup questionnaires. Lock onto the matched brand system, briefly state the selected archetype + its `选择理由` (noting the 2 alternatives they can switch to anytime), and start building immediately.

### Step 2: Load Craft Playbooks & Build With Real Assets

Before writing HTML/CSS/JSX/Vue, honor the matched `:root` tokens and consult:
- `<skill-dir>/references/anti-slop-manifesto.md` — Page Modes (`Persuade` / `Experience` / `Read` / `Operate`), 14 Floor rules (`F01`–`F14`), and 15 AI-reflex replacements (`R01`–`R15`).
- `<skill-dir>/references/cjk-typography.md` — Windows + macOS CJK font stacks (`PingFang SC` + `STZhongsong` + `Microsoft YaHei UI` + `Noto`), non-blocking `media="print" onload="this.media='all'"` Google Fonts loading (`P07`), comfortable CJK line-heights (`1.75–1.92`), and authentic Chinese copywriting.

**Core construction & visual asset rules:**
1. **Paste & honor `:root` (or `@theme`) tokens verbatim** from Step 1, including `var(--accent-ink)` for guaranteed `>= 4.5:1` WCAG AA text contrast on accent buttons.
2. **Non-blocking China-safe font loading**: Always load Google Fonts asynchronously using `media="print" onload="this.media='all'"` + `<noscript>` so pages render in `< 50ms` offline or on Mainland China networks.
3. **Strict 4-Tier Visual Asset Priority（配图真素材铁律）**:
   - **优先级**：**① 用户提供的图 > ② 真素材摄影图库（Pexels 优先，下载到本地 `./assets/` 并确认文件存在） > ③ 生图工具（`homework` 作业模式下禁用） > ④ 建筑感内联 SVG / Canvas**。
   - **三大禁令**：
     - **严禁热链外链图片**：HTML / CSS / JSX 代码中绝不允许直接引用 `https://...` 外网图片链接（防盗链、防慢网裂图）；
     - **严禁瞎编图库 URL 或使用 `placehold.co` / `picsum.photos` 占位图**（`F11`）；
     - **必须实际下载落盘并验证文件存在**：凡是从 Pexels 等真素材库获取或生成的配图，必须真实下载写入项目 `./assets/...` 目录，并在磁盘上确认文件存在且字节数 > 0（`F14` 会机械校验每一个本地相对路径）。
4. **Format-authentic opening screen**:
   - `Persuade` / `Experience`: bold full-bleed stage or wide display headline bleeding to `y = 0`, `<= 25` words (or `<= 36` Chinese chars) + **1 primary CTA**. Never a 50/50 split hero + bottom KPI strip (`R04`).
   - `Read` / `Operate`: **zero 100vh marketing hero banner**. Open directly into the live masthead, reading column, or operational workspace.
5. **Sustain craft below the fold**: Vary section cadence (asymmetric 5:7 splits, dark/light chapter flips, `role="tablist"` segmented controls, `1px` hairline ledgers). Never drop into a generic 3-column icon-card grid (`R03`).

### Step 3: Mandatory 36-Rule Deterministic Code Audit (`sloplint`)

After writing the files (`.html`, `.css`, `.jsx`, `.tsx`, `.vue`, `.svelte`, `.astro`), **always** run the 36-rule auditor:

```bash
python <skill-dir>/scripts/brandcraft.py audit <file-or-dir> --strict
# or
node <skill-dir>/scripts/brandcraft.mjs audit <file-or-dir> --strict
```

- **Every `FLOOR` violation (`F01`–`F14`) is non-waivable** and MUST be fixed to `0`.
- Eliminate `REFLEX` (`R01`–`R15`) and `FINISH` (`P01`–`P07`) findings until **Craft Score >= 95 (`Grade S`, `PASS`)**.

### Step 4: Live Browser Verification (`verify`) & Mandatory 4-Item Screenshot Self-Check

Whenever Python + Playwright + a local browser (Edge / Chrome / Chromium) is available, run `verify` and export Desktop (`1440×900`) + Mobile (`390×844`) screenshots:

```bash
python <skill-dir>/scripts/brandcraft.py verify <file-dir-or-url> --out-dir <shots-dir> --strict
```

After `verify` passes automated DOM geometry & WCAG contrast checks, **the agent MUST open and inspect the exported desktop & mobile screenshots against the 4-item visual checklist**:
- [ ] **主图裁切是否切脸**：人物/角色主图在桌面端与手机端比例下是否切脸、切头顶或切掉关键主体（如有，立即微调 `object-position`，如 `center 20%`）。
- [ ] **标题是否遮挡主体**：首屏与章节大标题、按钮是否落在干净留白或柔光渐隐区，有没有硬压在人物五官或核心视觉焦点上。
- [ ] **配色是否与主题一致**：页面实际渲染出的明暗氛围、点缀色是否与锁定品牌体系及用户情绪主题（如紫罗兰月光、温润宣纸、黑曜石等）协调一致。
- [ ] **导航是否清晰可读**：桌面与移动端顶栏导航文字与背景对比度是否充足、单行不挤压折行、所有导航链接真实可读可点。

If any of the 4 visual checks shows a flaw, fix it in one focused pass and re-run `audit --strict` + `verify --strict` before delivering.

## Fast Starters & Existing Project Redesigns

- **"快速起一个 100 分大品牌骨架（支持 HTML / React / Vue）"**:
  `python <skill-dir>/scripts/brandcraft.py scaffold "<brief>" --framework html|react|vue --out <path>`
- **"把这个旧网页 / React / Vue 项目改高级、去 AI 味"**:
  `python <skill-dir>/scripts/brandcraft.py redesign <path> --brief "<goal>"`
