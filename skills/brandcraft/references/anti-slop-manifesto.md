# BrandCraft Anti-Slop Craft Manifesto (v1.3.0)

Why do 95% of AI-generated websites look cheap and unmistakably machine-made?
Because LLMs regress to the **statistical average** of generic SaaS templates: default indigo-purple gradients, rounded cards nested inside cards, eyebrow tags above every heading, 50/50 split hero + 3-column icon grid + fake metrics, sluggish or strobing amateur animations, and hollow buzzword copy.

World-class brands (**Apple, Linear, Stripe, Aesop, Teenage Engineering, DJI, Pentagram, Vercel, A24, To Summer**) do the exact opposite: **radical restraint, unmistakable architectural point of view, calibrated typography, disciplined brand-matched motion choreography, real visual craft, and zero decorative noise.**

---

## 1. Match Ambition to Page Mode (Format First)

Never force every brief into a marketing landing page. Pick the right mode immediately:

| Mode | Examples | Opening Viewport Rule |
|---|---|---|
| **Persuade (品牌/产品官网)** | Product launches, SaaS, hardware, flagship stores, cafes, clinics | Bold full-bleed or wide monumental hero bleeding to `y = 0`; headline + 1 crisp sentence (<= 25 words / <= 36 Chinese chars) + 1 primary CTA. Never a cramped 50/50 split + 3-column KPI strip. |
| **Experience (视觉展厅/文化叙事)** | Photography, cinema, Oriental craft, interactive lab, lookbooks, indie games | Photography or living interactive canvas leads; generous negative space (35–45%); quiet horizon-anchored typography. |
| **Read (内容阅读/学术/编辑出版)** | Blogs, news, documentation, academic research groups, resumes/CVs, portfolios | **Skip the 100vh marketing hero banner entirely.** Open directly into a commanding masthead, crisp grid index, or live reading canvas. |
| **Operate (工具/后台/看板)** | Dashboards, calculators, planners, admin consoles, utilities, CRM/ERP | **Zero hero banner.** Open directly at `y = 0` into a compact operational bar + working controls + real tabular data with explicit loading/empty/error states. |

---

## 2. Motion Choreography Iron Laws（动效层铁律）

Great motion feels engineered and effortless — never gimmicky, never distracting, and never fragile. Every BrandCraft page MUST obey these **5 Motion Iron Laws** (all enforced mechanically by `sloplint` `41-rule` audit):

1. **Always Honor `prefers-reduced-motion` (`F05`)**: Every page containing transitions, `@keyframes`, or JS animations MUST declare `@media (prefers-reduced-motion: reduce)` (and guard JS animations with `window.matchMedia('(prefers-reduced-motion: reduce)').matches`) so users who prefer stillness see the complete layout instantly.
2. **Headings & Body Visible At Rest (`F15`)**: Never hide `h1`–`h6`, `p`, `<main>`, or content reveal sections at initial `opacity: 0` waiting for JavaScript to rescue them. Keep copy visible at rest (`opacity: 1`), using subtle `transform` settling or progressive enhancement so slow devices, bots, screenshots, and reduced-motion viewers never hit a blank screen.
3. **GPU-Composited Properties Only (`F16`)**: Animate ONLY `transform` and `opacity` (plus lightweight color/border cues on hover). Strictly forbid animating or transitioning layout-reflow properties (`width`, `height`, `top`, `left`, `right`, `bottom`, `margin`, `padding`) in `@keyframes` or `transition`.
4. **Zero External Motion Libraries (`F17`)**: Implement all signature choreography in **pure CSS + vanilla JS** (`IntersectionObserver`, `requestAnimationFrame`). Never pull in GSAP, ScrollTrigger, Framer Motion, AOS, Anime.js, Lottie, ScrollReveal, Lenis, or Animate.css.
5. **Single-Element Entrance <= `900ms` (`R16`) & Zero Infinite Attention-Grabbing Loops (`R17`)**: Keep every single-element entrance animation crisp at `<= 900ms` (UI hover transitions `140ms–280ms`), and ban infinite attention-stealing animations (breathing glows, full-screen strobes, `animate-pulse`, `animate-ping`, `animate-bounce`, permanent floating loops).

---

## 3. The 17 Non-Negotiable Floor Rules (`F01`–`F17`, Zero Tolerance)

Every page built or redesigned with BrandCraft must pass **all 17 Floor rules** (enforced mechanically by `sloplint`):

1. **`F01` No Purple/Indigo AI Gradients** — Never default to `#6366f1` / `#4f46e5` / `#8b5cf6` / `from-indigo-500` paired with purple/blue/pink gradients or neon purple shadows.
2. **`F02` No Emoji as UI Icons** — Never put ✨ 🚀 ⚡ 🧠 🔥 💡 🎯 inside headings, buttons, nav items, or feature bullets. Use clean `1.5px` stroke bespoke inline SVGs or pure typography.
3. **`F03` Explicit Transitions Only** — Never write `transition: all` or Tailwind `transition-all`. Name exact properties (`transform`, `opacity`, `border-color`, `background-color`) with brisk ease-out (`cubic-bezier(0.22, 1, 0.36, 1)`, `140ms–260ms`).
4. **`F04` Overflow Hygiene** — Use `overflow-x: clip` on `html, body` (never `overflow-x: hidden`, which breaks `position: sticky`, and never `width: 100vw` / `w-screen`, which triggers scrollbar overflow on Windows).
5. **`F05` Reduced Motion Safety** — Always include `@media (prefers-reduced-motion: reduce)` whenever transitions or animations exist.
6. **`F06` Keyboard Focus Clarity** — Always provide crisp `:focus-visible` (or `focus-visible:`) outlines on interactive elements.
7. **`F07` Zero AI Buzzword Copy** — Ban hollow clichés in both Chinese (`一站式解决方案`, `全面赋能`, `重塑未来`, `开启智能新时代`, `颠覆性体验`, `无缝衔接`, `极致丝滑`) and English (`unleash`, `elevate`, `reimagined`, `seamless workflow`, `game-changer`, `delve into`, `lorem ipsum`, `Feature One`).
8. **`F08` Zero Invented Metrics** — Never fabricate `"10× faster"`, `"99.99% uptime"`, `"100,000+ users"`, or fake testimonials unless supplied by the user.
9. **`F09` No Left-Border Accent Cards** — Never put a colored `border-left: 3px/4px solid` (`border-l-4`) stripe on a rounded box.
10. **`F10` No Card-in-Card Cages** — Never nest bordered/shadowed cards inside another card. Use whitespace, `1px` hairlines, or subtle surface tint shifts.
11. **`F11` Real Downloaded Assets Only (Zero Hotlinking or Fake Placeholders)** — Priority: **User-supplied images > Real stock photography (Pexels preferred, downloaded locally to `./assets/` and verified on disk) > Image generation tools (disabled in Homework mode) > Crafted inline SVG/Canvas**. Never hotlink external image URLs directly in HTML/CSS/JSX, never invent stock photo URLs, never use `via.placeholder.com` / `placehold.co` / `picsum.photos`, and never hardcode local `C:\` or `/Users/` paths.
12. **`F12` CJK Typography Protection** — On Chinese pages, never apply harsh Latin negative letter-spacing (`<= -0.04em` / `tracking-tighter`) to Chinese text and never crush Chinese body line-height below `1.5`.
13. **`F13` All Tokens in `:root` / `@theme`** — Centralize palette colors (including `--accent-ink` for guaranteed `>= 4.5:1` button contrast), fonts, and radii in `:root` or Tailwind `@theme`.
14. **`F14` Verified Local Assets & Visible At Rest** — Every relative image/video/SVG file referenced in code MUST exist on disk (zero broken 404 images), and primary above-the-fold headings/content must render visibly at rest (never stuck at inline `opacity: 0`).
15. **`F15` Zero Initial `opacity: 0` Hidden Copy** — Never hide headings (`h1–h6`), paragraphs (`p`), `<main>`, or reveal blocks at CSS `opacity: 0` / Tailwind `opacity-0` waiting for JS scroll observers to make them visible.
16. **`F16` Zero Layout-Thrashing Animations** — Never animate or transition `width`, `height`, `top`, `left`, `right`, `bottom`, `margin`, or `padding` in `@keyframes` or `transition`. Use GPU-composited `transform` (`translate3d` / `scaleX` / `scaleY`) and `opacity`.
17. **`F17` Zero External Motion Libraries** — Never import or link GSAP, Framer Motion, AOS, Anime.js, Lottie, ScrollReveal, Lenis, or Animate.css. Keep all brand choreography 100% pure CSS + vanilla JS.

---

## 4. Breaking the 17 AI Reflexes (`R01`–`R17`) & 7 Finish Gates (`P01`–`P07`)

| Rule | AI Reflex (Don't) | Master Craft Alternative (Do) |
|---|---|---|
| `R01` | `.eyebrow` / `.kicker` / `.hero-badge` perched above `<h1>`/`<h2>` | Start sections **directly with `<h1>`/`<h2>`**. |
| `R02` | Decorative non-interactive `.badge` / `.chip` / `.pill-tag` capsules | Use plain typographic weight & muted color for metadata. |
| `R03` | Generic 3-column equal-height icon-box card grid (`grid-cols-3` + icon cards) | Vary cadence: asymmetric 5:7 split, full-bleed dark chapter, interactive tabs, 1px hairline ledger. |
| `R04` | 50/50 split hero + bottom 3–4 KPI stat strip inside `.hero` | Let headline + lead visual command full width/depth; 1 sentence + 1 primary CTA. |
| `R05` | `<h1>` with `<br><em>italic word</em>` split | Keep display headlines whole, unified, and confident. |
| `R06` | `background-clip: text` / `bg-clip-text` rainbow gradient headlines | High-contrast solid ink (`var(--ink)` / `var(--ink-on-dark)`). |
| `R07` | Floating `blur(80px)` / `blur-3xl` neon blobs | Clean solid/mineral surfaces, `1px` hairlines, or real photography. |
| `R08` | `01` / `02` / `03` decorative numbering prefixes | Only number genuine step-by-step user procedures. |
| `R09` | Synthetic `SCROLL DOWN` or fake blinking `LIVE NOW` cues | Let visual composition naturally invite scrolling. |
| `R10` | `Inter` / `Roboto` alone for every element | Pair purposeful brand display + CJK-calibrated body stacks (max 2 families + mono for code/data). |
| `R11` | `—` / `——` em-dash overuse in generated copy | Crisp periods, commas, and concise clauses. |
| `R12` | Button walls (3+ sibling buttons in one block) | **1 primary CTA per section**; use segmented controls (`role="tablist"`) for mode/filter choices. |
| `R13` | Bouncy `animate-bounce`, overshoot springs, `ease-in`, or sluggish `800ms+` hovers | Brisk ease-out (`cubic-bezier(0.22, 1, 0.36, 1)`, `140ms–260ms`). |
| `R14` | Repeating `Learn more →` glued character arrows | Clean verb-noun labels (`查看茶单`, `Explore specs`) or subtle `1.5px` SVG icon. |
| `R15` | Excessive `backdrop-filter: blur` glassmorphism (`4+` blocks) | At most 1 subtle translucent sticky header; solid surfaces elsewhere. |
| `R16` | Sluggish single-element entrance animations `> 900ms` (`1.2s`, `2s`, `duration-1000`) | Keep every single-element entrance crisp and decisive within `220ms–860ms` (`<= 900ms`). |
| `R17` | Infinite attention-grabbing loops (`infinite` breathing glow, strobing flash, `animate-pulse`, `animate-ping`) | Trigger motion once on load, scroll, hover, or real data updates — let the page rest calmly afterwards. |
| `P01–P07` | Missing `lang`/`viewport`, missing CJK fallback, unaligned numbers, `4+` font families, scattered hex colors, missing responsive breakpoints, or **render-blocking Google Fonts `<link>`** | Complete HTML meta, Windows+macOS CJK stacks, `tabular-nums`, token discipline, `@media` responsiveness, and non-blocking `media="print" onload="this.media='all'"` font loading. |

---

## 5. Two-Stage Verification Gate (41-Rule Code Audit + Real Pixels + 5-Item Visual Checklist)

1. **Deterministic Static Audit (`audit --strict`)**: Must reach **Score >= 95 (`Grade S`, `PASS`)** with **`0` `FLOOR` violations** across all **41 rules** (`17 Floor + 17 Reflex + 7 Finish`).
2. **Live Browser Geometry, Contrast & Reduced-Motion Audit (`verify`)**: Whenever a local browser/Playwright is available, run `brandcraft.py verify <target> --out-dir <shots>` to verify **zero console errors, zero broken images, zero horizontal overflow at `1440×900` & `390×844`, single-line desktop nav, real computed WCAG AA text/button contrast, and full visibility under `prefers-reduced-motion: reduce`**, then visually inspect screenshots against the 5-item visual checklist (including motion restraint & reduced-motion legibility).
