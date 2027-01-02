#!/usr/bin/env python3
"""Comprehensive zero-dependency + optional live-browser test suite for BrandCraft v1.3.0."""

from __future__ import annotations

import json
import re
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
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap" rel="stylesheet">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<style>
html, body { overflow-x: hidden; width: 100vw; font-family: 'Inter', sans-serif; line-height: 1.3; letter-spacing: -0.05em; }
.hero { background: linear-gradient(135deg, #6366f1, #8b5cf6); transition: all 0.3s; }
.hero h1 { background: linear-gradient(90deg, #6366f1, #06b6d4); -webkit-background-clip: text; }
.hero-copy { opacity: 0; }
.slide-box { transition: width 240ms ease-out, left 240ms ease-out; animation: slowEntry 1.4s ease-out both; }
.glow-loop { animation: breatheGlow 2s ease-in-out infinite; }
@keyframes slowEntry { from { height: 0; opacity: 0; } to { height: 240px; opacity: 1; } }
@keyframes breatheGlow { 0%, 100% { opacity: 0.4; } 50% { opacity: 1; } }
.blob { filter: blur(90px); transition: transform 1.2s ease-in; }
.card { border-left: 4px solid #6366f1; border-radius: 16px; backdrop-filter: blur(12px); }
.glass1 { backdrop-filter: blur(10px); }
.glass2 { backdrop-filter: blur(10px); }
.glass3 { backdrop-filter: blur(10px); }
.features-grid { display: grid; grid-template-columns: repeat(3, 1fr); }
</style>
</head>
<body>
  <section class="hero">
    <span class="eyebrow">AI POWERED</span>
    <h1 style="opacity: 0">🚀 重新定义您的业务<br><em>开启智能新时代</em></h1>
    <p>我们提供一站式解决方案，全面赋能企业实现 10x faster 增长，99.99% uptime 保障 — 颠覆传统 — 重塑体验 — 极致进化 — 智享未来 — 引领变革 — 无所不能。</p>
    <div class="blob"></div>
    <img src="https://via.placeholder.com/800x600" alt="demo">
    <img src="./assets/non-existent-photo.jpg" alt="missing">
    <a class="btn">开始体验 →</a>
    <a class="btn">预约演示 →</a>
    <a class="btn">查看价格 →</a>
    <a class="btn">联系我们 →</a>
    <div class="hero-stats"><span>100k+</span><span>99.9%</span><span>24/7</span></div>
    <div>SCROLL DOWN</div>
  </section>
  <section class="features-grid">
    <div><div class="icon-box">A</div></div>
    <div><div class="icon-box">B</div></div>
    <div><div class="icon-box">C</div></div>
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
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;600&display=swap" media="print" onload="this.media='all'">
  <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;600&display=swap"></noscript>
  <style>
    :root {
      --bg: #f7f5f0;
      --ink: #1f2321;
      --accent: #9e3329;
      --accent-ink: #fcfbf8;
      --font-display: 'Noto Serif SC', 'Source Han Serif SC', 'Songti SC', 'STZhongsong', serif;
      --font-body: 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei UI', sans-serif;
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


def _parse_hex(c: str) -> tuple[int, int, int]:
    h = c.strip().lstrip("#")
    if len(h) == 3:
        h = "".join(x * 2 for x in h)
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def _wcag_ratio(c1: str, c2: str) -> float:
    def lum(rgb: tuple[int, int, int]) -> float:
        def ch(v: int) -> float:
            s = v / 255.0
            return s / 12.92 if s <= 0.04045 else ((s + 0.055) / 1.055) ** 2.4
        return 0.2126 * ch(rgb[0]) + 0.7152 * ch(rgb[1]) + 0.0722 * ch(rgb[2])

    l1, l2 = lum(_parse_hex(c1)), lum(_parse_hex(c2))
    return (max(l1, l2) + 0.05) / (min(l1, l2) + 0.05)


def run_tests() -> None:
    # 1. Load 12 brands & verify WCAG AA contrast (>= 4.5:1) across EVERY brand token pair!
    brands = bc.load_brands()
    assert len(brands) == 12, f"Expected 12 brands, got {len(brands)}"
    assert len({b["id"] for b in brands}) == 12, "Duplicate brand IDs"

    for b in brands:
        t = b["tokens"]
        assert "accentInk" in t, f"Missing accentInk in {b['id']}"
        moves = b.get("motion", {}).get("signatureMoves", [])
        assert 3 <= len(moves) <= 5, f"{b['id']} expected 3-5 signatureMoves, got {len(moves)}"
        assert any(m.get("slot") == "hero" for m in moves), f"{b['id']} missing hero signatureMove"
        assert any(m.get("slot") == "scroll" for m in moves), f"{b['id']} missing scroll signatureMove"
        for mv in moves:
            for field in ("id", "name", "trigger", "easing", "duration", "elements"):
                assert mv.get(field), f"{b['id']} signatureMove missing {field}"
            dm = re.match(r"^(\d+(?:\.\d+)?)(ms|s)$", mv["duration"])
            assert dm, f"Invalid duration {mv['duration']} in {b['id']}"
            dur_ms = float(dm.group(1)) if dm.group(2) == "ms" else float(dm.group(1)) * 1000
            assert dur_ms <= 900, f"{b['id']} {mv['id']} duration {dur_ms}ms > 900ms"
        pairs = [
            ("ink/bg", t["ink"], t["bg"]),
            ("ink/bgAlt", t["ink"], t["bgAlt"]),
            ("ink/surface", t["ink"], t["surface"]),
            ("inkMuted/bg", t["inkMuted"], t["bg"]),
            ("inkMuted/bgAlt", t["inkMuted"], t["bgAlt"]),
            ("inkMuted/surface", t["inkMuted"], t["surface"]),
            ("inkOnDark/bgDark", t["inkOnDark"], t["bgDark"]),
            ("inkOnDark/surfaceDark", t["inkOnDark"], t["surfaceDark"]),
            ("inkMutedOnDark/bgDark", t["inkMutedOnDark"], t["bgDark"]),
            ("inkMutedOnDark/surfaceDark", t["inkMutedOnDark"], t["surfaceDark"]),
            ("accentInk/accent", t["accentInk"], t["accent"]),
        ]
        for label, fg, bgc in pairs:
            cr = _wcag_ratio(fg, bgc)
            assert cr >= 4.5, f"WCAG AA failure in {b['id']} {label}: {cr:.2f} < 4.5 ({fg} on {bgc})"

    # 2. Word-boundary precision matching (including all historical English/Chinese substring traps!)
    cases = [
        ("帮我做一个精品咖啡馆官网", "aesop-editorial", "zh", "persuade"),
        ("artisanal sourdough bakery with daily fresh bread", "aesop-editorial", "en", "persuade"),
        ("dental clinic and healthcare booking website", "aesop-editorial", "en", "persuade"),
        ("luxury watch retail boutique store", "atelier-commerce", "en", "persuade"),
        ("bespoke menswear apparel lookbook", "atelier-commerce", "en", "persuade"),
        ("architecture photography portrait exhibition", "swiss-editorial", "en", "experience"),
        ("cinematic indie film and darkroom photography album", "a24-cinema", "en", "experience"),
        ("人工智能高校课题组实验室学术主页与论文展示", "swiss-editorial", "zh", "read"),
        ("律师事务所与商业法律咨询官网", "stripe-kinetic", "zh", "persuade"),
        ("做一个像 Linear 一样的 AI 开发者工具暗黑官网", "linear-obsidian", "zh", "persuade"),
        ("新中式茶品牌与非遗瓷器美学官网", "guoxue-atelier", "zh", "experience"),
        ("做一个数据统计后台管理系统看板", "console-precision", "zh", "operate"),
        ("minimalist swiss design studio portfolio and resume", "swiss-editorial", "en", "read"),
        ("flagship wireless headphones product launch page", "apple-gallery", "en", "persuade"),
        ("open source CLI library documentation website", "vercel-monochrome", "en", "read"),
        ("B2B fintech payments API platform", "stripe-kinetic", "en", "persuade"),
        ("teenage engineering style synthesizer and mechanical keyboard", "teenage-hardware", "en", "experience"),
        # v1.2.0 Mood & emotional routing regression cases
        ("银龙娘个人主页，紫罗兰与月光，浪漫梦幻", "a24-cinema", "zh", "experience"),
        ("温柔治愈的手作甜品小店，可爱松弛", "aesop-editorial", "zh", "persuade"),
        ("清冷高级感的性冷淡风独立首饰品牌", "atelier-commerce", "zh", "persuade"),
        ("dreamy moonlight violet romantic fantasy character homepage", "a24-cinema", "en", "experience"),
        ("aloof chic cool-toned luxury fashion boutique", "atelier-commerce", "en", "persuade"),
        # v1.3.0 Acceptance matching cases (cross-mood + explicit domain + signature motions)
        ("一家独立茶品牌官网，温柔治愈，东方美学", "guoxue-atelier", "zh", "experience"),
        ("AI开发者工具落地页，冷淡高级感", "linear-obsidian", "zh", "persuade"),
    ]
    for brief, expected_id, expected_lang, expected_mode in cases:
        res = bc.match_brand(brief)
        assert res["selected"]["id"] == expected_id, f"Brief '{brief}' matched '{res['selected']['id']}', expected '{expected_id}' (hits={res.get('matchedKeywords')})"
        assert res["language"] == expected_lang
        assert res["inferredMode"] == expected_mode, f"Brief '{brief}' mode={res['inferredMode']}, expected={expected_mode}"
        assert "--accent-ink:" in res["cssTokens"]
        assert res.get("selectionReason") and len(res["selectionReason"]) >= 12, f"Missing selectionReason for '{brief}'"

    dragon_match = bc.match_brand("银龙娘个人主页，紫罗兰与月光，浪漫梦幻")
    assert dragon_match["selected"]["id"] != "swiss-editorial"
    assert "浪漫" in dragon_match["matchedMoods"] and "梦幻" in dragon_match["matchedMoods"]
    assert "- **选择理由**：" in bc.render_match_md(dragon_match)

    tea_match = bc.match_brand("一家独立茶品牌官网，温柔治愈，东方美学")
    tea_md = bc.render_match_md(tea_match)
    assert tea_match["selected"]["id"] == "guoxue-atelier"
    assert "## 招牌动效清单" in tea_md and "水墨晕染渐显" in tea_md and "宣纸慢速上浮" in tea_md
    assert "- **选择理由**：" in tea_md

    dev_match = bc.match_brand("AI开发者工具落地页，冷淡高级感")
    dev_md = bc.render_match_md(dev_match)
    assert dev_match["selected"]["id"] == "linear-obsidian"
    assert "## 招牌动效清单" in dev_md and "发丝线微光扫过" in dev_md and "精密阻尼位移" in dev_md
    assert "- **选择理由**：" in dev_md

    # Verify v1.3.0 version sync across manifests
    for rel_manifest in ["package.json", "plugin.json", ".claude-plugin/plugin.json", "skills/brandcraft/references/brands.json"]:
        m_data = json.loads((ROOT / rel_manifest).read_text(encoding="utf-8"))
        assert m_data["version"] == "1.3.0", f"{rel_manifest} version is {m_data.get('version')}, expected 1.3.0"
    skill_md = (ROOT / "skills" / "brandcraft" / "SKILL.md").read_text(encoding="utf-8")
    assert 'version: "1.3.0"' in skill_md

    # 3. Tailwind v4 & v3 token emission
    tw4 = bc.build_css_tokens(brands[1], "zh", target="tailwind-v4")
    assert '@import "tailwindcss";' in tw4 and "@theme inline {" in tw4 and "--color-accent-ink: var(--accent-ink);" in tw4
    tw3 = bc.build_css_tokens(brands[1], "en", target="tailwind-v3")
    assert "module.exports =" in tw3 and "'accent-ink': 'var(--accent-ink)'" in tw3

    # 4. Audit sloppy HTML -> must catch ALL new & classic Floor, Reflex & Finish rules!
    with tempfile.TemporaryDirectory() as td:
        td_path = Path(td)
        slop_file = td_path / "slop.html"
        slop_file.write_text(SLOPPY_HTML, encoding="utf-8")
        res_slop = bc.audit_target(str(slop_file))
        codes = {f["code"] for f in res_slop["findings"]}
        assert res_slop["verdict"] == "FAIL"
        assert res_slop["rulesChecked"] == 41
        assert res_slop["score"] == 0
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
            "F14_BROKEN_LOCAL_ASSET_OR_HIDDEN_CONTENT",
            "F15_INITIAL_HIDDEN_COPY",
            "F16_LAYOUT_THRASHING_ANIMATION",
            "F17_EXTERNAL_MOTION_LIBRARY",
            "R01_EYEBROW_KICKER",
            "R02_DECORATIVE_PILL_BADGE",
            "R03_THREE_COLUMN_ICON_CARD_GRID",
            "R04_SPLIT_HERO_KPI_STRIP",
            "R05_ITALIC_SPLIT_HEADLINE",
            "R06_GRADIENT_TEXT_CLIP",
            "R07_NEON_BLUR_BLOB",
            "R08_DECORATIVE_NUMBERING",
            "R09_FAKE_LIVE_OR_SCROLL_CUE",
            "R10_DEFAULT_INTER_ONLY",
            "R11_EM_DASH_OVERUSE",
            "R12_BUTTON_WALL",
            "R13_BOUNCY_OR_SLOPPY_MOTION",
            "R14_GLUED_ARROW_LINK",
            "R15_EXCESSIVE_GLASSMORPHISM",
            "R16_EXCESSIVE_ENTRANCE_DURATION",
            "R17_INFINITE_ATTENTION_ANIMATION",
            "P01_MISSING_LANG_OR_VIEWPORT",
            "P02_MISSING_CJK_FONT_FALLBACK",
            "P03_MISSING_TABULAR_NUMS",
            "P06_MISSING_MEDIA_QUERY_RESPONSIVE",
            "P07_RENDER_BLOCKING_WEB_FONT",
        ]:
            assert must_catch in codes, f"Expected rule {must_catch} to fire, got: {sorted(codes)}"

        # 4b. Targeted motion rule unit tests (decimal .5s non-FP, Tailwind arbitrary duration, adversarial F15/F16/F17/R16/R17/F05)
        motion_bad = td_path / "motion_bad.tsx"
        motion_bad.write_text(
            """import gsap from 'gsap';
import Lenis from '@studio-freight/lenis';
export function BadMotion() {
  return (
    <section className="opacity-0 animate-pulse duration-[1500ms] duration-[1.2s] transition-[width]">
      <h1 style={{ opacity: 0 }}>Bad Motion</h1>
      <div className="opacity-0"><p>Wrapped hidden copy</p></div>
    </section>
  );
}""",
            encoding="utf-8",
        )
        mb_codes = {f["code"] for f in bc.audit_target(str(motion_bad))["findings"]}
        for expected_m in [
            "F05_NO_REDUCED_MOTION",
            "F15_INITIAL_HIDDEN_COPY",
            "F16_LAYOUT_THRASHING_ANIMATION",
            "F17_EXTERNAL_MOTION_LIBRARY",
            "R16_EXCESSIVE_ENTRANCE_DURATION",
            "R17_INFINITE_ATTENTION_ANIMATION",
        ]:
            assert expected_m in mb_codes, f"Motion TSX missed {expected_m}: {mb_codes}"

        # Valid shorthand decimals (.5s / .35s) & boundary duration-[900ms] must NOT false-positive R16
        motion_edge_ok = td_path / "motion_edge_ok.html"
        motion_edge_ok.write_text(
            CLEAN_HTML.replace(
                "a { color: var(--accent);",
                "@keyframes settle { from { opacity: 0.9; transform: translateY(8px); } to { opacity: 1; transform: none; } }\n"
                "    .ok-short { animation: settle .5s cubic-bezier(0.22, 1, 0.36, 1) both; }\n"
                "    .ok-dur { animation-name: settle; animation-duration: .35s; }\n"
                "    a { color: var(--accent);",
            ).replace("<h1>", '<h1 class="duration-[900ms]">'),
            encoding="utf-8",
        )
        ok_aud = bc.audit_target(str(motion_edge_ok))
        assert ok_aud["score"] == 100 and ok_aud["verdict"] == "PASS", f"Valid .5s / 900ms false-positived: {ok_aud}"

        # Multi-segment animation slow 2nd leg + .fade-up + local aos.js + WAAPI layout/infinite + single F15 (no F14 double penalty)
        motion_adv_html = td_path / "motion_adv.html"
        motion_adv_html.write_text(
            CLEAN_HTML.replace(
                "</head>",
                '<script src="./vendor/aos.js"></script></head>',
            ).replace(
                "a { color: var(--accent);",
                ".fade-up { opacity: 0; }\n"
                "    .multi-anim { animation: fastIn 300ms cubic-bezier(0.22, 1, 0.36, 1), slowSecond 1.5s ease-out; }\n"
                "    .multi-inf { animation-iteration-count: 1, infinite; }\n"
                "    a { color: var(--accent);",
            ).replace(
                "</body>",
                "<script>document.querySelector('h1').animate([{ width: '0px' }, { width: '100px' }], { duration: 400, iterations: Infinity });</script></body>",
            ),
            encoding="utf-8",
        )
        adv_codes = {f["code"] for f in bc.audit_target(str(motion_adv_html))["findings"]}
        for expected_adv in [
            "F15_INITIAL_HIDDEN_COPY",
            "F16_LAYOUT_THRASHING_ANIMATION",
            "F17_EXTERNAL_MOTION_LIBRARY",
            "R16_EXCESSIVE_ENTRANCE_DURATION",
            "R17_INFINITE_ATTENTION_ANIMATION",
        ]:
            assert expected_adv in adv_codes, f"Adversarial HTML missed {expected_adv}: {adv_codes}"

        single_hidden_h1 = td_path / "single_hidden_h1.html"
        single_hidden_h1.write_text(CLEAN_HTML.replace("<h1>", '<h1 style="opacity: 0">'), encoding="utf-8")
        sh_codes = [f["code"] for f in bc.audit_target(str(single_hidden_h1))["findings"]]
        assert sh_codes == ["F15_INITIAL_HIDDEN_COPY"], f"Expected single F15 without F14 double-penalty, got {sh_codes}"

        # 5. Clean HTML -> 100/100 Grade S PASS
        clean_file = td_path / "clean.html"
        clean_file.write_text(CLEAN_HTML, encoding="utf-8")
        res_clean = bc.audit_target(str(clean_file))
        assert res_clean["verdict"] == "PASS" and res_clean["score"] == 100 and res_clean["grade"] == "S", res_clean

        # 6. React (TSX) + Tailwind v4 multi-file project test (both clean & sloppy JSX arrow-function cases)
        react_dir = td_path / "react-app"
        (react_dir / "src" / "app").mkdir(parents=True)
        (react_dir / "src" / "components").mkdir(parents=True)
        (react_dir / "src" / "app" / "globals.css").write_text(
            bc.build_css_tokens(brands[1], "zh", target="tailwind-v4") + "\n@media (max-width: 768px) { .wrap { padding: 16px; } }\n",
            encoding="utf-8",
        )
        sloppy_tsx = react_dir / "src" / "components" / "BadHero.tsx"
        sloppy_tsx.write_text(
            """export function BadHero({ setOpen }: { setOpen: (v: boolean) => void }) {
  return (
    <section className="bg-gradient-to-r from-indigo-500 to-purple-600 transition-all">
      <span className="eyebrow">NEW</span>
      <button onClick={() => setOpen(true)}>🚀 全面赋能企业</button>
    </section>
  );
}""",
            encoding="utf-8",
        )
        bad_tsx_audit = bc.audit_target(str(sloppy_tsx))
        bad_tsx_codes = {f["code"] for f in bad_tsx_audit["findings"]}
        for expected_jsx_code in ["F01_PURPLE_SLOP_GRADIENT", "F02_EMOJI_UI_ICON", "F03_TRANSITION_ALL", "F07_AI_BUZZWORD_COPY", "R01_EYEBROW_KICKER"]:
            assert expected_jsx_code in bad_tsx_codes, f"React TSX missed {expected_jsx_code}: {bad_tsx_codes}"
        sloppy_tsx.unlink()

        clean_tsx = react_dir / "src" / "components" / "Hero.tsx"
        clean_tsx.write_text(
            """export function Hero({ onRun }: { onRun: () => void }) {
  return (
    <section className="md:py-20">
      <h1>本地毫秒级调用链路剖析</h1>
      <p className="tabular-nums">首字延迟 148 ms · 零云端日志上传</p>
      <button type="button" className="focus-visible:outline-2" onClick={() => onRun()}>启动本地采样</button>
    </section>
  );
}""",
            encoding="utf-8",
        )
        # Both single-component audit (inheriting globals.css!) and full directory audit must score 100 PASS!
        assert bc.audit_target(str(clean_tsx))["score"] == 100
        assert bc.audit_target(str(react_dir))["score"] == 100

        # 7. Scaffold across ALL 12 brands and ALL 3 frameworks (html, react, vue) -> 2 embedded signature motions + 100/100 PASS!
        scf_dir = td_path / "scaffolds"
        scf_dir.mkdir()
        for b in brands:
            for mv in b["motion"]["signatureMoves"]:
                if mv.get("slot") in ("hero", "scroll"):
                    assert mv.get("preset"), f"Missing reusable preset in {b['id']}.{mv['id']}"
            scf_h = bc.build_scaffold_html("品牌测试项目", forced_id=b["id"], framework="html")
            assert len(scf_h.get("signatureMoves", [])) == 2, f"Expected 2 signatureMoves for {b['id']}"
            assert "data-bc-motion-hero=" in scf_h["html"] and "data-bc-motion-scroll=" in scf_h["html"]
            p_h = scf_dir / f"{b['id']}.html"
            p_h.write_text(scf_h["html"], encoding="utf-8")
            aud_h = bc.audit_target(str(p_h))
            assert aud_h["score"] == 100 and aud_h["verdict"] == "PASS", f"HTML scaffold failed for {b['id']}: {aud_h}"
            # Also verify read/operate mode has live hero motion selector (never dead `.hero-inner`-only CSS)
            scf_read = bc.build_scaffold_html("技术文档博客", forced_id=b["id"], framework="html")
            css_block = scf_read["html"].split("<style>")[1].split("</style>")[0]
            if ".bc-hero-motion .hero-inner" in css_block:
                assert ".workspace-head.bc-hero-motion" in css_block, f"Dead .hero-inner selector in read mode for {b['id']}"

        # Acceptance tea scaffold test
        tea_scf = bc.build_scaffold_html("一家独立茶品牌官网，温柔治愈，东方美学", framework="html")
        assert tea_scf["brand"] == "guoxue-atelier"
        assert "data-bc-motion-hero=\"ink-wash-reveal\"" in tea_scf["html"]
        assert "data-bc-motion-scroll=\"rice-paper-float\"" in tea_scf["html"]
        tea_scf_path = scf_dir / "tea_acceptance.html"
        tea_scf_path.write_text(tea_scf["html"], encoding="utf-8")
        tea_aud = bc.audit_target(str(tea_scf_path))
        assert tea_aud["score"] == 100 and tea_aud["verdict"] == "PASS", tea_aud

        for fw, ext in [("react", ".tsx"), ("vue", ".vue")]:
            for brief in ["极简 AI 开发者暗黑官网", "研发预算后台管理系统看板"]:
                scf_fw = bc.build_scaffold_html(brief, framework=fw)
                p_fw = scf_dir / f"test_{fw}_{scf_fw['mode']}{ext}"
                p_fw.write_text(scf_fw["html"], encoding="utf-8")
                aud_fw = bc.audit_target(str(p_fw))
                assert aud_fw["score"] == 100 and aud_fw["verdict"] == "PASS", f"{fw} scaffold failed: {aud_fw}"

        # 8. Redesign detects stack, extracts existing headings/nav inventory, and emits Tailwind tokens when appropriate
        red_react = bc.redesign_plan(str(react_dir), brief="升级为 Stripe 金融工程风")
        assert "React" in red_react["projectContext"]["stack"] and "Tailwind" in red_react["projectContext"]["stack"]
        assert "本地毫秒级调用链路剖析" in red_react["projectContext"]["headings"]
        assert "@theme inline" in red_react["targetBrand"]["cssTokens"]
        assert red_react["targetBrand"]["selected"]["id"] == "stripe-kinetic"

        # 9. Audit all 3 real showcase examples in examples/ -> must score 100/100 Grade S PASS!
        examples_audit = bc.audit_target(str(ROOT / "examples"))
        assert examples_audit["score"] == 100 and examples_audit["verdict"] == "PASS", f"Examples audit failed: {examples_audit}"

        # 10. Live headless browser `verify` test + 5-item visual self-check checklist
        v_res = bc.verify_target(str(ROOT / "examples" / "meridian-console"), mode="operate")
        assert len(v_res.get("visualChecklist", [])) == 5
        v_md = bc.render_verify_md(v_res)
        assert "智能体截图肉眼自检清单（必查 5 项）" in v_md and "切脸" in v_md and "遮挡" in v_md and "减少动效" in v_md
        if v_res.get("available"):
            assert v_res["verdict"] == "PASS", f"Live verify failed on meridian-console: {v_res}"
            # Also verify it catches real horizontal overflow in browser!
            ovf_html = td_path / "overflow.html"
            ovf_html.write_text(
                '<!DOCTYPE html><html lang="zh-CN"><head><meta name="viewport" content="width=device-width,initial-scale=1"></head>'
                '<body style="margin:0"><div style="width:2200px;height:40px;background:#111;color:#fff">Wide</div></body></html>',
                encoding="utf-8",
            )
            v_bad = bc.verify_target(str(ovf_html))
            assert v_bad["verdict"] == "FAIL" and any(i["code"] == "V02_HORIZONTAL_OVERFLOW" for i in v_bad["issues"]), v_bad
            # Verify V09 catches JS-rescued hidden heading when reloaded under prefers-reduced-motion: reduce!
            rm_trap = td_path / "rm_trap.html"
            rm_trap.write_text(
                '<!DOCTYPE html><html lang="zh-CN"><head><meta name="viewport" content="width=device-width,initial-scale=1">'
                '<style>h1 { opacity: 0; } h1.shown { opacity: 1; }</style></head>'
                '<body><main><h1>JS Rescued Title</h1><p>Body copy</p></main>'
                '<script>if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) { document.querySelector("h1").classList.add("shown"); }</script></body></html>',
                encoding="utf-8",
            )
            v_rm = bc.verify_target(str(rm_trap))
            assert v_rm["verdict"] == "FAIL" and any(i["code"] == "V09_REDUCED_MOTION_HIDDEN_CONTENT" for i in v_rm["issues"]), v_rm

        # 11. CLI exit code checks
        p_ok = subprocess.run([sys.executable, str(ENGINE), "audit", str(clean_file), "--strict", "--format", "json"], capture_output=True, text=True, encoding="utf-8")
        assert p_ok.returncode == 0 and json.loads(p_ok.stdout)["score"] == 100
        p_fail = subprocess.run([sys.executable, str(ENGINE), "audit", str(slop_file), "--strict"], capture_output=True, text=True, encoding="utf-8")
        assert p_fail.returncode == 2

    print("ALL PYTHON BRANDCRAFT v1.3.0 TESTS PASSED (11/11 test suites: 132 WCAG pairs, 48 signature motions, mood+domain routing, 41 rules, React/Vue/Tailwind, 3 examples & 5-item verify checklist).")


if __name__ == "__main__":
    run_tests()
