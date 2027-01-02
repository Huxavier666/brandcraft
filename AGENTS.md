# BrandCraft — Universal Agent Instructions

This repository ships **BrandCraft v1.1.0**, the universal anti-AI-slop web design plugin for **Antigravity, DeepSeek Harness (DSH), Claude Code, Cursor, Codex, and OpenCode**.

## Using BrandCraft in Any Web Project

1. Run `python skills/brandcraft/scripts/brandcraft.py match "<your brief>"` (add `--target tailwind-v4` for Tailwind projects, or use `node skills/brandcraft/scripts/brandcraft.mjs`) to lock onto one of 12 WCAG-verified world-class brand systems with CJK + Latin calibrated tokens.
2. Follow `skills/brandcraft/SKILL.md`, `skills/brandcraft/references/anti-slop-manifesto.md`, and `skills/brandcraft/references/cjk-typography.md`.
3. Before finishing any web page or UI change, run `audit <target> --strict` and resolve all `FLOOR` violations until **Craft Score >= 95 (`Grade S`, `PASS`)**.
4. Run `python skills/brandcraft/scripts/brandcraft.py verify <target-or-url> --strict` when Playwright + a browser are available to verify Desktop (`1440×900`) and Mobile (`390×844`) DOM geometry, asset integrity, and computed WCAG contrast.

## Repository Integrity Rules

- Keep `skills/brandcraft/scripts/brandcraft.py`, `skills/brandcraft/scripts/brandcraft.mjs`, and `index.js` synchronized on all 36 audit rules, token targets, scaffolds, and word-boundary brand matching.
- Maintain zero mandatory third-party runtime dependencies.
- Run both `python test/test_python.py` and `node test/test_node.mjs` after edits.
