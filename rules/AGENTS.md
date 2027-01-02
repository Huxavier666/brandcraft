# BrandCraft Always-On Web Craft Policy

Whenever the user asks to design, build, restyle, polish, or audit any website, landing page, portfolio, web app, dashboard, or HTML/CSS/React/Vue/Tailwind UI:

1. **Automatically activate the `brandcraft` skill** before writing UI code — no extra slash commands or setup prompts needed from the user.
2. **Never ship AI slop**:
   - Never use default Tailwind indigo/purple-to-blue gradients, emoji as UI icons, card-in-card nesting, left-bordered rounded cards, 3-column generic icon-card rows, 50/50 split heroes with bottom KPI strips, `transition: all`, `100vw`, eyebrow kickers above headings, decorative pill badges, fake `"10x faster"` / `"99.9%"` metrics, or hollow AI buzzwords (`一站式解决方案`, `全面赋能`, `重塑未来`, `极致丝滑`, `seamless`, `elevate`, `reimagined`).
   - On Chinese or bilingual pages, always calibrate Windows + macOS CJK typography (`PingFang SC` / `Noto Sans SC` / `Microsoft YaHei UI` for sans; `Noto Serif SC` / `Songti SC` / `STZhongsong` for serif), load Google Fonts non-blockingly (`media="print" onload="this.media='all'"`), keep CJK body `line-height` at `1.75–1.92`, and never crush Chinese characters with harsh Latin negative letter-spacing (`<= -0.04em`).
   - Match opening screen to page mode: skip marketing hero banners entirely for dashboards, utilities, documentation, academic pages, blogs, and resumes.
3. **Mandatory two-stage gate**: Before finishing any web deliverable, run BrandCraft's 36-rule deterministic `audit` (`brandcraft.py audit <target> --strict` or `brandcraft.mjs audit <target> --strict`) until Craft Score is **>= 95 (`Grade S`, `0` Floor violations)**, and when a local headless browser is available, run `brandcraft.py verify <target> --strict` to confirm zero overflow, zero broken assets, and real WCAG contrast across Desktop (`1440×900`) and Mobile (`390×844`).
