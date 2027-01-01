# BrandCraft Anti-Slop Craft Manifesto

Why do 95% of AI-generated websites look cheap and unmistakably machine-made?
Because LLMs regress to the **statistical average** of generic SaaS templates: default indigo-purple gradients, rounded cards nested inside cards, eyebrow tags above every heading, 50/50 split hero + 3-column icon grid + fake metrics, and hollow buzzword copy.

World-class brands (**Apple, Linear, Stripe, Aesop, Teenage Engineering, DJI, Pentagram, Vercel, A24, To Summer**) do the exact opposite: **radical restraint, unmistakable architectural point of view, calibrated typography, real visual craft, and zero decorative noise.**

---

## 1. Match Ambition to Page Mode (Format First)

Never force every brief into a marketing landing page. Pick the right mode immediately:

| Mode | Examples | Opening Viewport Rule |
|---|---|---|
| **Persuade (品牌/产品官网)** | Product launches, SaaS, hardware, flagship stores | Bold full-bleed or wide monumental hero bleeding to `y = 0`; headline + 1 crisp sentence (<= 25 words) + 1 primary CTA. Never a cramped 50/50 split + 3-column KPI strip. |
| **Experience (视觉展厅/文化叙事)** | Photography, cinema, Oriental craft, interactive lab, lookbooks | Photography or living interactive canvas leads; generous negative space (35–45%); quiet horizon-anchored typography. |
| **Read (内容阅读/编辑出版)** | Blogs, news, documentation, essays, resumes/CVs, portfolios | **Skip the 100vh marketing hero banner entirely.** Open directly into a commanding masthead, crisp grid index, or live reading canvas. |
| **Operate (工具/后台/看板)** | Dashboards, calculators, planners, admin consoles, utilities | **Zero hero banner.** Open directly at `y = 0` into a compact operational bar + working controls + real tabular data with explicit loading/empty/error states. |

---

## 2. The 14 Non-Negotiable Floor Rules (Zero Tolerance)

Every page built or redesigned with BrandCraft must pass **all 14 Floor rules** (enforced mechanically by `sloplint`):

1. **No Purple/Indigo AI Gradients** — Never default to `#6366f1` / `#4f46e5` / `#8b5cf6` paired with blue/cyan/pink gradients or glowing hero meshes.
2. **No Emoji as UI Icons** — Never put ✨ 🚀 ⚡ 🧠 🔥 💡 🎯 inside headings, buttons, nav items, or feature bullets. Use clean `1.5px` stroke bespoke inline SVGs or pure typography.
3. **No Card-in-Card Cages** — Never nest bordered/shadowed cards inside another card. Use whitespace, `1px` hairlines, or subtle surface tint shifts.
4. **No Left-Border Accent Cards** — Never put a colored `border-left: 3px/4px solid` stripe on a rounded box.
5. **All Tokens in `:root`** — Declare every palette color, surface, ink, hairline, font family, and radius as CSS custom properties at `:root`. Avoid scattered literal hex codes.
6. **Explicit Transitions Only** — Never write `transition: all` or Tailwind `transition-all`. Name exact properties (`transform`, `opacity`, `border-color`, `background-color`) with brisk ease-out (`cubic-bezier(0.22, 1, 0.36, 1)`, `140ms–240ms`).
7. **Reduced Motion & Instant Focus** — Always include `@media (prefers-reduced-motion: reduce)` and crisp `:focus-visible` outlines on every interactive element.
8. **Overflow Hygiene** — Use `overflow-x: clip` on `html, body` (never `overflow-x: hidden`, which breaks `position: sticky`, and never `width: 100vw`, which triggers scrollbar overflow).
9. **Zero AI Buzzword Copy** — Ban hollow clichés in both Chinese (`一站式解决方案`, `全面赋能`, `重塑未来`, `开启智能新时代`, `颠覆性体验`, `无缝衔接`) and English (`unleash`, `elevate`, `reimagined`, `seamless`, `game-changer`, `lorem ipsum`, `Feature One`).
10. **Zero Invented Metrics or Fake Logo Walls** — Never fabricate `"10× faster"`, `"99.99% uptime"`, `"100,000+ users"`, or fake testimonials unless provided by the user.
11. **Real Imagery or Crafted Visuals Only** — Never invent external Unsplash URLs, never use `via.placeholder.com` / `placehold.co`, and never hardcode local `C:\` paths. When an image tool is available, generate bespoke, palette-matched art-directed images saved to relative project paths; otherwise craft clean architectural SVG/Canvas visuals.
12. **Contrast & Figure-Ground Protection** — Body text `>= 4.5:1`, large display `>= 3:1`. Text placed over photography must sit in a clear negative-space area or over a subtle directional edge gradient — never muddy gray text over busy imagery.
13. **CJK Typography Protection** — On Chinese pages, never apply harsh Latin negative letter-spacing (`-0.04em` or tighter) to Chinese body/headings and never crush Chinese body line-height below `1.65`.
14. **Visible At Rest** — Never leave primary content stuck at `opacity: 0` waiting for JS scroll observers. Content must render legibly even before animation triggers.

---

## 3. Breaking the 10 Deepest AI Reflexes

Even when Floor rules pass, models still fall into subconscious "template habits". Replace every one on sight:

| AI Reflex (Don't) | Master Craft Alternative (Do) |
|---|---|
| `.eyebrow` / `ALL CAPS` kicker or pill badge above every `<h1>`/`<h2>` | Start sections **directly with `<h1>`/`<h2>`**. Let scale, contrast, and spacing establish hierarchy. |
| 50/50 split hero (`left text + 3 KPI stats` / `right rounded box`) | Full-bleed photographic stage, monumental wide centered headline + interactive stage, or asymmetric editorial grid. |
| `<h1>` with `<br><em>italic word</em>` or `background-clip: text` rainbow gradient | Keep display headlines whole, crisp, high-contrast solid ink. |
| 3 identical equal-height rounded cards with small square icon tiles | Vary cadence below the fold: asymmetric 5:7 split, full-bleed dark chapter, interactive tabbed/segmented demo, hairline specification table. |
| Floating `blur-3xl` purple/cyan orbs behind dark glass cards | Use subtle architectural light (`radial-gradient` at `<= 5%` opacity) or clean solid obsidian surfaces with `1px` hairlines. |
| `01` / `02` / `03` or `[ 01 / 04 ]` decorative prefixes & blinking `"LIVE"` dots | Only number genuine step sequences. Drop synthetic telemetry theater completely. |
| 2–4 sibling buttons clustered in every section ("Learn more" + "Watch demo" + "Contact") | **At most 1 primary CTA per content section.** Use segmented controls, tabs, or understated text links for secondary choices. |
| `Inter` alone for every element at 7 inconsistent font sizes | Lock at most **2 font families** (plus optional mono strictly for code/data) and **3 body size steps** below the hero (`heading`, `body`, `small`). |
| Repeating `Learn more →` glued arrows and `—` em-dashes in every sentence | Clean, direct link labels (`查看参数`, `阅读全文`, `Explore system`) and crisp punctuation. |
| Identical desktop layout squeezed awkwardly onto mobile | Proper responsive breakpoints, fluid `clamp()` typography, `minmax(0, 1fr)` grid tracks, verified at both `1440×900` and `390×844`. |

---

## 4. Visual Critique Loop (Mandatory Before Delivery)

Code audit catches mechanical slop; **looking at the actual rendered pixels** catches visual slop:

1. Run `sloplint` first until **Score >= 95** and **Floor violations = 0**.
2. Open the page via a local HTTP server (so web fonts and relative images load cleanly) and inspect:
   - **Desktop Opening Viewport (`1440×900`)**: Single-line navbar? Wordmark clearly stronger than links? Headline + sentence + primary CTA all legible above the fold? Zero clipping or awkward wrapping?
   - **Desktop Mid & Footer Scroll**: Does visual craft stay just as strong below the fold, or did it quietly collapse into generic 3-column boxes?
   - **Mobile Viewport (`390×844`)**: Zero horizontal overflow? Comfortable touch targets? Readable Chinese/English line lengths?
3. Fix every visual defect in one focused pass, re-run `sloplint`, and ship.
