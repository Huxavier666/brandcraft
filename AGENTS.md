# BrandCraft — Universal Agent Instructions

This repository ships **BrandCraft v1.3.0**, the universal anti-AI-slop web design plugin for **Antigravity, DeepSeek Harness (DSH), Claude Code, Cursor, Codex, and Doubao Desktop (`user_skills`)**.

## Using BrandCraft in Any Web Project

1. Check `skills/brandcraft/SKILL.md` (including lightweight upstream version check against `https://github.com/Huxavier666/brandcraft` and automatic `Homework` mode when the brief mentions `作业 / 课程设计 / 实训`).
2. Run `python skills/brandcraft/scripts/brandcraft.py match "<your brief>"` (add `--target tailwind-v4` for Tailwind projects, or use `node skills/brandcraft/scripts/brandcraft.mjs`) to lock onto one of 12 WCAG-verified, mood-aware brand systems with selection rationale, bespoke signature motion catalog, and calibrated tokens.
3. Build with **at least 2 brand signature motions** (1 hero + 1 scroll/interactive zone) in pure CSS + vanilla JS (zero GSAP/AOS/Framer Motion external libs; headings/body visible at rest; GPU `transform`/`opacity` only; `<= 900ms`; zero infinite attention-grabbing loops; honors `prefers-reduced-motion`).
4. Source visuals strictly in priority order: **User-provided images > Real stock photos (Pexels preferred, downloaded to `./assets/` and verified on disk; zero external hotlinking) > Image generation (disabled in Homework mode) > Inline SVG/Canvas**.
5. Before finishing any web deliverable, run `audit <target> --strict` until **Craft Score >= 95 (`Grade S`, `0` Floor violations across all 41 rules)**, and run `verify <target-or-url> --out-dir <shots> --strict` (when Playwright is available) followed by the mandatory 5-item screenshot visual inspection (face cropping, title occlusion, palette-mood harmony, nav legibility, motion restraint & reduced-motion legibility).

## Repository Integrity Rules

- Keep `skills/brandcraft/scripts/brandcraft.py`, `skills/brandcraft/scripts/brandcraft.mjs`, and `index.js` synchronized across all 41 audit rules (never alter existing rule codes `F01–F14`, `R01–R15`, `P01–P07` or scoring weights), mood-aware brand matching, signature motion choreography, selection reasons, and 5-item verification checklists.
- Maintain zero third-party runtime dependencies.
- Run both `python test/test_python.py` and `node test/test_node.mjs` after edits.
