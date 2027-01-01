# BrandCraft — Universal Agent Instructions

This repository ships the **BrandCraft** universal anti-AI-slop web design plugin for **Antigravity, DeepSeek Harness (DSH), Claude Code, Cursor, Codex, and OpenCode**.

## Using BrandCraft in Any Web Project

1. Run `python skills/brandcraft/scripts/brandcraft.py match "<your brief>"` (or `node skills/brandcraft/scripts/brandcraft.mjs match "<your brief>"`) to lock onto one of 12 curated world-class brand systems with CJK + Latin calibrated `:root` tokens.
2. Follow `skills/brandcraft/SKILL.md`, `skills/brandcraft/references/anti-slop-manifesto.md`, and `skills/brandcraft/references/cjk-typography.md`.
3. Before finishing any web page or UI change, run `audit <target> --strict` and resolve all `FLOOR` violations until **Craft Score >= 95 (`Grade S`, `PASS`)**.
4. Visually inspect the rendered site at Desktop (`1440×900`) and Mobile (`390×844`) viewports when browser/screenshot tools are available.

## Repository Integrity Rules

- Keep `skills/brandcraft/scripts/brandcraft.py`, `skills/brandcraft/scripts/brandcraft.mjs`, and `index.js` synchronized on all 32 audit rules and brand matching behavior.
- Maintain zero third-party runtime dependencies.
- Run both `python test/test_python.py` and `node test/test_node.mjs` after edits.
