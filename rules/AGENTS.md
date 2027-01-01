# BrandCraft Always-On Web Craft Policy

Whenever the user asks to design, build, restyle, polish, or audit any website, landing page, portfolio, web app, dashboard, or HTML/CSS/React/Vue UI:

1. **Automatically activate the `brandcraft` skill** before writing UI code — no extra slash commands or setup prompts needed from the user.
2. **Never ship AI slop**:
   - Never use default Tailwind indigo/purple-to-blue gradients, emoji as UI icons, card-in-card nesting, left-bordered rounded cards, `transition: all`, `100vw`, eyebrow kickers above headings, decorative pill badges, fake `"10x faster"` / `"99.9%"` metrics, or hollow AI buzzwords (`一站式解决方案`, `全面赋能`, `重塑未来`, `seamless`, `elevate`, `reimagined`).
   - On Chinese or bilingual pages, always calibrate CJK typography explicitly (`PingFang SC` / `Noto Sans SC` / `Noto Serif SC`), keep CJK body `line-height` at `1.75–1.92`, and never crush Chinese characters with harsh Latin negative letter-spacing (`<= -0.04em`).
   - Match opening screen to page mode: skip marketing hero banners entirely for dashboards, utilities, documentation, blogs, and resumes.
3. **Mandatory mechanical gate**: Before finishing any web deliverable, run BrandCraft's deterministic `audit` engine (`brandcraft.py audit <target> --strict` or `brandcraft.mjs audit <target> --strict`) and fix every `FLOOR` violation until the Craft Score is **>= 95** (`PASS`).
