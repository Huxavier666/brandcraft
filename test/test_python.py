#!/usr/bin/env python3
"""Zero-dependency test suite for BrandCraft Python core engine."""

from __future__ import annotations

import json
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ENGINE = ROOT / "skills" / "brandcraft" / "scripts" / "brandcraft.py"
sys.path.insert(0, str(ENGINE.parent))

import brandcraft as bc  # noqa: E402


SLOPPY_HTML = """<!DOCTYPE html>
<html>
<head>
<style>
html, body { overflow-x: hidden; width: 100vw; font-family: 'Inter', sans-serif; line-height: 1.3; letter-spacing: -0.05em; }
.hero { background: linear-gradient(135deg, #6366f1, #8b5cf6); transition: all 0.3s; }
.hero h1 { background: linear-gradient(90deg, #6366f1, #06b6d4); -webkit-background-clip: text; }
.blob { filter: blur(90px); }
.card { border-left: 4px solid #6366f1; border-radius: 16px; backdrop-filter: blur(12px); }
.glass1 { backdrop-filter: blur(10px); }
.glass2 { backdrop-filter: blur(10px); }
.glass3 { backdrop-filter: blur(10px); }
</style>
</head>
<body>
  <section class="hero">
    <span class="eyebrow">AI POWERED</span>
    <h1>🚀 重新定义您的业务<br><em>开启智能新时代</em></h1>
    <p>我们提供一站式解决方案，全面赋能企业实现 10x faster 增长，99.99% uptime 保障。</p>
    <div class="blob"></div>
    <img src="https://via.placeholder.com/800x600" alt="demo">
    <a class="btn">开始体验 →</a>
    <a class="btn">预约演示 →</a>
    <a class="btn">查看价格 →</a>
    <a class="btn">联系我们 →</a>
    <div>SCROLL DOWN</div>
  </section>
  <div class="card">
    <span class="badge">✨ Hot</span>
    <span>01</span><span>02</span><span>03</span>
    <div class="card">Nested card inside card</div>
  </div>
</body>
</html>
"""

CLEAN_HTML = """<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Clean Studio</title>
  <style>
    :root {
      --bg: #f7f5f0;
      --ink: #1f2321;
      --accent: #9e3329;
      --font-display: 'Noto Serif SC', 'Songti SC', serif;
      --font-body: 'Noto Sans SC', 'PingFang SC', sans-serif;
    }
    html, body { margin: 0; overflow-x: clip; background: var(--bg); color: var(--ink); font-family: var(--font-body); line-height: 1.85; }
    h1 { font-family: var(--font-display); letter-spacing: 0.04em; }
    .num { font-variant-numeric: tabular-nums; }
    a { color: var(--accent); transition: opacity 200ms cubic-bezier(0.22, 1, 0.36, 1); }
    a:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    @media (max-width: 768px) { body { font-size: 16px; } }
    @media (prefers-reduced-motion: reduce) { a { transition: none; } }
  </style>
</head>
<body>
  <main>
    <h1>武夷山春茶手采记录</h1>
    <p>清明前七日采摘，炭火慢焙十二小时，汤色澄明。</p>
    <p class="num">2027 年首焙 · 180g</p>
    <a href="#order">查看茶单</a>
  </main>
</body>
</html>
"""


def run_tests() -> None:
    # 1. Load 12 brands
    brands = bc.load_brands()
    assert len(brands) == 12, f"Expected 12 brands, got {len(brands)}"
    ids = [b["id"] for b in brands]
    assert len(set(ids)) == 12, "Duplicate brand IDs"

    # 2. Smart auto-matching across domains & languages
    cases = [
        ("帮我做一个精品咖啡馆官网", "aesop-editorial", "zh"),
        ("做一个像 Linear 一样的 AI 开发者工具暗黑官网", "linear-obsidian", "zh"),
        ("新中式茶品牌与非遗瓷器美学官网", "guoxue-atelier", "zh"),
        ("做一个数据统计后台管理系统看板", "console-precision", "zh"),
        ("minimalist swiss design studio portfolio and resume", "swiss-editorial", "en"),
        ("flagship wireless headphone hardware launch page", "apple-gallery", "en"),
        ("open source CLI library documentation website", "vercel-monochrome", "en"),
        ("B2B fintech payments API platform", "stripe-kinetic", "en"),
    ]
    for brief, expected_id, expected_lang in cases:
        res = bc.match_brand(brief)
        assert res["selected"]["id"] == expected_id, f"Brief '{brief}' matched '{res['selected']['id']}', expected '{expected_id}'"
        assert res["language"] == expected_lang, f"Brief '{brief}' lang={res['language']}, expected={expected_lang}"
        assert ":root {" in res["cssTokens"]
        assert "overflow-x: clip" in res["cssTokens"]
        assert "prefers-reduced-motion" in res["cssTokens"]

    # 3. Audit sloppy AI HTML -> must FAIL loudly with multiple Floor & Reflex violations
    with tempfile.TemporaryDirectory() as td:
        slop_file = Path(td) / "slop.html"
        slop_file.write_text(SLOPPY_HTML, encoding="utf-8")
        res_slop = bc.audit_target(str(slop_file))
        codes = {f["code"] for f in res_slop["findings"]}
        assert res_slop["verdict"] == "FAIL", f"Sloppy HTML should FAIL, got {res_slop['verdict']}"
        assert res_slop["score"] <= 20, f"Sloppy HTML score too high: {res_slop['score']}"
        for must_catch in [
            "F01_PURPLE_SLOP_GRADIENT",
            "F02_EMOJI_UI_ICON",
            "F03_TRANSITION_ALL",
            "F04_OVERFLOW_HIDDEN_OR_100VW",
            "F05_NO_REDUCED_MOTION",
            "F06_NO_FOCUS_VISIBLE",
            "F07_AI_BUZZWORD_COPY",
            "F08_FAKE_METRIC_SLOP",
            "F09_BORDER_LEFT_ACCENT_CARD",
            "F10_NESTED_CARD_CAGE",
            "F11_BROKEN_PLACEHOLDER_IMAGE",
            "F12_CJK_CRUSHED_TRACKING",
            "F13_NO_DESIGN_TOKENS",
            "R01_EYEBROW_KICKER",
            "R02_DECORATIVE_PILL_BADGE",
            "R05_ITALIC_SPLIT_HEADLINE",
            "R06_GRADIENT_TEXT_CLIP",
            "R07_NEON_BLUR_BLOB",
            "R08_DECORATIVE_NUMBERING",
            "R09_FAKE_LIVE_OR_SCROLL_CUE",
            "R12_BUTTON_WALL",
            "R15_EXCESSIVE_GLASSMORPHISM",
        ]:
            assert must_catch in codes, f"Expected rule {must_catch} to fire, got: {sorted(codes)}"

        # 4. Audit clean master-craft HTML -> must score 100, Grade S, PASS
        clean_file = Path(td) / "clean.html"
        clean_file.write_text(CLEAN_HTML, encoding="utf-8")
        res_clean = bc.audit_target(str(clean_file))
        assert res_clean["verdict"] == "PASS", f"Clean HTML failed: {res_clean}"
        assert res_clean["score"] == 100, f"Expected 100, got {res_clean['score']}: {res_clean['findings']}"
        assert res_clean["grade"] == "S"

        # 5. CLI smoke test (JSON + strict exit codes)
        p_ok = subprocess.run([sys.executable, str(ENGINE), "audit", str(clean_file), "--strict", "--format", "json"], capture_output=True, text=True, encoding="utf-8")
        assert p_ok.returncode == 0, p_ok.stderr
        parsed = json.loads(p_ok.stdout)
        assert parsed["score"] == 100

        p_fail = subprocess.run([sys.executable, str(ENGINE), "audit", str(slop_file), "--strict"], capture_output=True, text=True, encoding="utf-8")
        assert p_fail.returncode == 2, f"Expected exit code 2 for sloppy HTML, got {p_fail.returncode}"

        # 6. Scaffold must generate a 100/100 PASS starter HTML for both persuade and operate modes
        for idx, brief in enumerate(["极简 AI 开发者暗黑官网", "数据统计后台管理系统看板"]):
            scf_file = Path(td) / f"scaffold_{idx}.html"
            scf = bc.build_scaffold_html(brief)
            scf_file.write_text(scf["html"], encoding="utf-8")
            aud = bc.audit_target(str(scf_file))
            assert aud["verdict"] == "PASS" and aud["score"] == 100, f"Scaffold failed for '{brief}': {aud}"

        # 7. Redesign combines audit + target brand match cleanly
        red = bc.redesign_plan(str(slop_file), brief="精品咖啡馆品牌官网")
        assert red["currentVerdict"] == "FAIL"
        assert red["targetBrand"]["selected"]["id"] == "aesop-editorial"
        assert "Aesop Editorial" in bc.render_redesign_md(red)

    print("ALL PYTHON BRANDCRAFT TESTS PASSED (7/7 groups, 32-rule auditor + scaffold + redesign verified).")


if __name__ == "__main__":
    run_tests()
