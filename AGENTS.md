# BrandCraft — Universal Agent Instructions

This repository ships **BrandCraft v1.2.0**, the universal anti-AI-slop web design plugin for **Antigravity, DeepSeek Harness (DSH), Claude Code, Cursor, Codex, and Doubao Desktop (`user_skills`)**.

## Using BrandCraft in Any Web Project

1. Check `skills/brandcraft/SKILL.md` (including lightweight upstream version check against `https://github.com/Huxavier666/brandcraft` and automatic `Homework` mode when the brief mentions `作业 / 课程设计 / 实训`).
2. Run `python skills/brandcraft/scripts/brandcraft.py match "<your brief>"` (add `--target tailwind-v4` for Tailwind projects, or use `node skills/brandcraft/scripts/brandcraft.mjs`) to lock onto one of 12 WCAG-verified, mood-aware brand systems with selection rationale and calibrated tokens.
3. Source visuals strictly in priority order: **User-provided images > Real stock photos (Pexels preferred, downloaded to `./assets/` and verified on disk; zero external hotlinking) > Image generation (disabled in Homework mode) > Inline SVG/Canvas**.
4. Before finishing any web deliverable, run `audit <target> --strict` until **Craft Score >= 95 (`Grade S`, `0` Floor violations)**, and run `verify <target-or-url> --out-dir <shots> --strict` (when Playwright is available) followed by the mandatory 4-item screenshot visual inspection (face cropping, title occlusion, palette-mood harmony, nav legibility).

## Repository Integrity Rules

- Keep `skills/brandcraft/scripts/brandcraft.py`, `skills/brandcraft/scripts/brandcraft.mjs`, and `index.js` synchronized across all 36 audit rules (do not alter rule codes or scoring weights), mood-aware brand matching, selection reasons, and verification checklists.
- Maintain zero third-party runtime dependencies.
- Run both `python test/test_python.py` and `node test/test_node.mjs` after edits.
