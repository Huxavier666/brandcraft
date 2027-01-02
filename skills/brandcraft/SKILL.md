---
name: brandcraft
description: >-
  Zero-slop, master-level web design studio for Antigravity, DeepSeek Harness (DSH),
  Claude Code, Cursor, and Codex. Automatically matches any web brief to 12 WCAG-verified
  world-class brand systems (Apple, Linear, Stripe, Aesop, Teenage Engineering, DJI,
  Swiss Editorial, Contemporary Eastern/Guoxue, Vercel, A24, Atelier Commerce, Console),
  emits CSS or Tailwind v4/v3 tokens and HTML/React/Vue starters, calibrates Windows + macOS
  CJK typography with non-blocking China-safe font loading, and enforces a 36-rule deterministic
  Anti-AI-Slop code auditor (sloplint) plus a live headless browser pixel/geometry verifier.
  Use whenever creating, redesigning, polishing, or auditing any website, landing page,
  portfolio, dashboard, or HTML/CSS/React/Vue/Tailwind UI.
license: MIT
metadata:
  author: Huxavier666
  version: "1.1.0"
---

# BrandCraft — 大品牌级零 AI 味通用网页设计引擎 (v1.1.0)

Make every website look unmistakably designed by a senior brand art director — **effortlessly for the user**. No questionnaires, no memorizing 24 commands, no generic purple SaaS slop, no render-blocking font hangs in China, and no cramped CJK typography.

## Zero-Friction Lazy Workflow (4 Steps)

### Step 1: Auto-Match a World-Class Brand System (0 Friction)

Immediately run the local BrandCraft engine (use Python if `python` is available, or Node.js if `node` is available — both are 100% zero-dependency and identical):

```bash
# Python (Windows / macOS / Linux)
python <skill-dir>/scripts/brandcraft.py match "<user brief>"

# For Tailwind v4 (@theme) or Tailwind v3 projects:
python <skill-dir>/scripts/brandcraft.py match "<user brief>" --target tailwind-v4

# Or Node.js 18+
node <skill-dir>/scripts/brandcraft.mjs match "<user brief>"
```

- If the user named a specific vibe or brand (e.g., "Apple风", "Linear暗黑", "观夏新中式", "Aesop", "瑞士平面", "工作台"), pass `--brand <id>` or include the keyword directly in `<user brief>` — `match` locks onto the exact brand system with word-boundary precision.
- Do **not** interrogate the user with 5 setup questions before building. Lock onto the top matched brand system, briefly tell the user which brand archetype you selected (and note the 2 close alternatives they can switch to anytime with one sentence), and start crafting immediately.

### Step 2: Load Craft Playbooks & Build With Brand Discipline

Before writing HTML/CSS/JSX/Vue, honor the matched brand tokens and consult:
- `<skill-dir>/references/anti-slop-manifesto.md` — Page Mode rules (`Persuade` / `Experience` / `Read` / `Operate`), 14 non-negotiable Floor rules (`F01`–`F14`), and 15 AI-reflex replacements (`R01`–`R15`).
- `<skill-dir>/references/cjk-typography.md` — Windows + macOS CJK font stacks (`PingFang SC` + `STZhongsong` + `Microsoft YaHei UI` + `Noto`), non-blocking `media="print" onload="this.media='all'"` Google Fonts loading (`P07`), comfortable CJK line-heights (`1.75–1.92`), and authentic non-AI Chinese copywriting.

**Core construction rules:**
1. **Paste & honor `:root` (or `@theme`) tokens verbatim** from Step 1, including `var(--accent-ink)` for guaranteed `>= 4.5:1` WCAG AA text contrast on accent buttons.
2. **Non-blocking China-safe font loading**: Always load Google Fonts asynchronously using `media="print" onload="this.media='all'"` + `<noscript>` (emitted directly by `match` and `scaffold`) so pages render in `< 50ms` even offline or on Mainland China networks.
3. **Format-authentic opening screen**:
   - `Persuade` / `Experience` (brand sites, launches, cafes, clinics, lookbooks): bold full-bleed stage or monumental wide display headline bleeding to `y = 0`, paired with `<= 25` words (or `<= 36` Chinese chars) and **1 primary CTA**. Never a 50/50 split hero + bottom 3-column KPI strip (`R04`).
   - `Read` / `Operate` (docs, academic research labs, blogs, resumes, dashboards, calculators, admin consoles): **zero 100vh marketing hero banner**. Open directly into the live masthead, reading column, or operational workspace (including thoughtful empty states).
4. **Real verified visuals, never broken or fake placeholders**:
   - When an image generation tool (`image-generator` / `generate_image`) is available and photography elevates the page, generate bespoke, palette-consistent art-directed images saved to relative project paths (`./assets/...`) and confirm every file exists on disk (`F14`).
   - Otherwise, craft clean architectural inline SVGs, tactile interactive demos, or subtle Canvas visuals. Never guess external Unsplash URLs or use `placehold.co` (`F11`).
5. **Sustain craft below the fold**: Vary section cadence (asymmetric 5:7 splits, full-bleed dark/light chapter flips, connected `role="tablist"` segmented controls, clean `1px` hairline ledgers). Never collapse into a generic 3-column icon-card grid (`R03`).

### Step 3: Mandatory 36-Rule Deterministic Code Audit (`sloplint`)

After writing the files (`.html`, `.css`, `.jsx`, `.tsx`, `.vue`, `.svelte`, `.astro`), **always** run the 36-rule auditor:

```bash
python <skill-dir>/scripts/brandcraft.py audit <file-or-dir> --strict
# or
node <skill-dir>/scripts/brandcraft.mjs audit <file-or-dir> --strict
```

- **Every `FLOOR` violation (`F01`–`F14`) is non-waivable** and MUST be fixed to `0`.
- Eliminate `REFLEX` (`R01`–`R15`) and `FINISH` (`P01`–`P07`) findings in one batch (all line numbers are reported together in `locations`) until **Craft Score >= 95 (`Grade S`, `PASS`)**.
- Only when a specific `REFLEX` / `FINISH` choice was explicitly requested by the user may you document an explicit waiver comment (`/* brandcraft-waive: R04 user requested split hero */`).

### Step 4: One-Command Live Browser Pixel & Geometry Audit (`verify`)

Whenever Python + Playwright + a local browser (Edge / Chrome / Chromium) is available, run the built-in live verifier on the local HTML file, project folder, or running Vite/Next dev server URL (`http://localhost:5173`):

```bash
python <skill-dir>/scripts/brandcraft.py verify <file-dir-or-url> --out-dir <shots-dir> --strict
```

- `verify` automatically starts a non-hanging local HTTP server (aborting unreachable external font requests), renders **Desktop (`1440×900`)** and **Mobile (`390×844`)**, checks **zero JS runtime errors, zero horizontal overflow, zero broken images, single-line desktop nav, visible-at-rest `<h1>`, and real computed WCAG AA contrast**, and saves screenshots to `<shots-dir>` for visual inspection!

## Fast Starters & Existing Project Redesigns

- **"快速起一个 100 分大品牌骨架（支持 HTML / React / Vue）"**:
  `python <skill-dir>/scripts/brandcraft.py scaffold "<brief>" --framework html|react|vue --out <path>`
- **"把这个旧网页 / React / Vue 项目改高级、去 AI 味"**:
  `python <skill-dir>/scripts/brandcraft.py redesign <path> --brief "<goal>"` — detects the project stack (HTML / React / Vue / Tailwind), inventories all existing headings & nav items so zero business content is lost, lists every `sloplint` violation, and emits matched CSS or Tailwind v4 `@theme` tokens!
