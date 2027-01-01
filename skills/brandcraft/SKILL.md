---
name: brandcraft
description: >-
  Zero-slop, master-level web design studio for Antigravity, DeepSeek Harness (DSH),
  Claude Code, Cursor, and Codex. Automatically matches any web brief to 12 curated
  world-class brand systems (Apple, Linear, Stripe, Aesop, Teenage Engineering, DJI,
  Swiss Editorial, Contemporary Eastern/Guoxue, Vercel, A24, Atelier Commerce, Console),
  calibrates Latin + Chinese (CJK) typography, enforces real visuals, and runs a
  deterministic 32-rule Anti-AI-Slop code audit (sloplint) before delivery. Use whenever
  creating, redesigning, polishing, or auditing any website, landing page, portfolio,
  or web UI.
license: MIT
metadata:
  author: Huxavier666
  version: "1.0.0"
---

# BrandCraft — 大品牌级零 AI 味通用网页设计引擎

Make every website look unmistakably designed by a senior brand art director — **effortlessly for the user**. No questionnaires, no memorizing 24 commands, no generic purple SaaS slop, and no cramped CJK typography.

## Zero-Friction Lazy Workflow (4 Steps)

### Step 1: Auto-Match a World-Class Brand System (0 Friction)

Immediately run the local BrandCraft engine (use Python if `python` is available, or Node.js if `node` is available — both are 100% zero-dependency and identical):

```bash
# Python (Windows / macOS / Linux)
python <skill-dir>/scripts/brandcraft.py match "<user brief>"

# Or Node.js 18+
node <skill-dir>/scripts/brandcraft.mjs match "<user brief>"
```

- If the user named a specific vibe or brand (e.g., "Apple风", "Linear暗黑", "观夏新中式", "Aesop", "瑞士平面", "工作台"), pass `--brand <id>` or include the keyword directly in `<user brief>` — `match` locks onto the exact brand system automatically.
- To see all 12 curated brand systems: run `brandcraft.py list` (or `brandcraft.mjs list`).
- Do **not** interrogate the user with 5 setup questions before building. Lock onto the top matched brand system, briefly tell the user which brand archetype you selected (and note the 2 close alternatives they can switch to anytime with one sentence), and start crafting immediately.

### Step 2: Load Craft Playbooks & Build With Brand Discipline

Before writing HTML/CSS/JSX, honor the matched brand tokens and consult:
- `<skill-dir>/references/anti-slop-manifesto.md` — Page Mode rules (`Persuade` / `Experience` / `Read` / `Operate`), 14 non-negotiable Floor rules, and 10 AI-reflex replacements.
- `<skill-dir>/references/cjk-typography.md` — Whenever the page contains Chinese text, follow CJK font stacks, comfortable line-heights (`1.75–1.92`), optical tracking, and authentic non-AI Chinese copywriting.

**Core construction rules:**
1. **Paste & honor `:root` tokens verbatim** from Step 1. Every color, surface, ink, hairline, font family, and radius flows through `:root` variables.
2. **Format-authentic opening screen**:
   - `Persuade` / `Experience` (brand sites, launches, portfolios, lookbooks): bold full-bleed stage or monumental wide display headline bleeding to `y = 0`, paired with `<= 25` words (or `<= 36` Chinese chars) and **1 primary CTA**. Never a 50/50 split hero + bottom 3-column KPI strip.
   - `Read` / `Operate` (docs, blogs, resumes, dashboards, calculators, tools): **zero 100vh marketing hero banner**. Open directly into the live masthead, reading column, or operational workspace.
3. **Real visuals, never fake stock placeholders**:
   - If an image generation tool (`image-generator` / `generate_image`) is available and photography elevates the page, generate bespoke, palette-consistent art-directed images saved to relative project paths (`./assets/...`).
   - Otherwise, craft clean architectural inline SVGs, tactile interactive demos, or subtle Canvas visuals. Never guess external Unsplash URLs, never use `placehold.co`, and never hardcode local absolute paths (`C:\...`).
4. **Sustain craft below the fold**: Vary section cadence (asymmetric 5:7 splits, full-bleed dark/light chapter flips, interactive segmented controls, clean 1px hairline tables). Never collapse into a repetitive 3-column rounded icon-card row.
5. **Authentic human copy**: Concrete materials, real actions, specific craft details. Zero AI buzzwords (`全面赋能`, `一站式解决方案`, `seamless`, `elevate`, `reimagined`), zero invented `"10x faster"` / `"99.9%"` stats, zero emoji icons.

### Step 3: Mandatory Deterministic Audit (`sloplint`)

After writing the page files, **always** run the deterministic 32-rule auditor before handing back:

```bash
python <skill-dir>/scripts/brandcraft.py audit <file-or-dir> --strict
# or
node <skill-dir>/scripts/brandcraft.mjs audit <file-or-dir> --strict
```

- **Every `FLOOR` violation is non-waivable** and MUST be fixed to `0`.
- Eliminate `REFLEX` and `FINISH` findings until **Craft Score >= 95 (`Grade S`, `PASS`)**.
- Only when a specific `REFLEX` / `FINISH` choice is genuinely requested by the user brief may you document an explicit waiver comment (`/* brandcraft-waive: R04 user requested split hero */`).

### Step 4: Live Visual Verification (When Browser/Render Tools Exist)

When a browser, Playwright, or screenshot tool is available:
1. Serve the project over a local HTTP server (so web fonts & relative assets load accurately).
2. Capture and inspect **Desktop (`1440×900` opening viewport + scrolled below-the-fold sections)** and **Mobile (`390×844`)**.
3. Verify: single-line desktop nav, strong wordmark hierarchy, crisp text contrast over imagery, zero horizontal overflow, clean CJK line wrapping, and sustained craft all the way to the footer.
4. Fix any visual flaw in one focused pass and re-verify `audit --strict` passes cleanly.

## Redesigning / Auditing an Existing Website

- **"把这个网页改高级 / 去 AI 味"**: Run the one-shot `redesign` command (`brandcraft.py redesign <path> --brief "<goal>"` or `brandcraft.mjs redesign <path>`) — it audits the current page AND matches a target Brand System in one step! Then refactor while preserving all real content and functional wiring, re-run `audit --strict`, and report the before → after score jump.
- **"快速起一个 100 分零红线网页骨架"**: Run `brandcraft.py scaffold "<brief>" --out index.html` (or `brandcraft.mjs scaffold`) to start from a Floor-compliant, CJK-calibrated shell before adding bespoke sections and art-directed visuals.
- **"帮我检查这个页面有没有 AI 味"**: Run `audit <path>` and present the exact score, grade, line-level findings, and prioritized fix plan.
