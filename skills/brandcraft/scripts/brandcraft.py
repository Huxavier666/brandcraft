#!/usr/bin/env python3
"""
BrandCraft Core Engine (Zero-Dependency Python 3)
- match  : Auto-match any brief to the best master brand design system + calibrated tokens
- tokens : Emit ready-to-use :root CSS tokens + craft reset for any brand archetype
- list   : List all 12 curated world-class brand systems
- audit  : Deterministic 32-rule Anti-AI-Slop code auditor (Floor / Reflex / Finish)
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
from pathlib import Path
from typing import Any

SCRIPT_DIR = Path(__file__).resolve().parent
BRANDS_PATH = SCRIPT_DIR.parent / "references" / "brands.json"

SUPPORTED_EXTS = {".html", ".htm", ".css", ".scss", ".js", ".jsx", ".ts", ".tsx", ".vue", ".svelte", ".astro"}
SKIP_DIRS = {"node_modules", ".git", "dist", "build", ".next", ".nuxt", ".venv", "__pycache__", ".cache"}

EMOJI_UI_RE = re.compile(
    r"[\U0001F300-\U0001FAFF\u2600-\u27BF]"
)

AI_BUZZWORDS = [
    # Chinese AI marketing cliches
    "一站式解决方案", "全面赋能", "重塑未来", "开启智能新时代", "颠覆性体验",
    "无缝衔接", "智慧赋能", "重新定义您的", "开启全新纪元", "引领行业变革",
    "全方位助力", "打造极致的", "赋能未来", "智能驱动未来",
    # English AI marketing cliches
    "unleash the power", "elevate your", "seamless workflow", "reimagined for",
    "game-changer", "revolutionize your", "supercharge your", "next-generation ai",
    "unlock the power", "lorem ipsum", "feature one", "feature two", "feature three",
    "transform the way you", "cutting-edge solution",
]

FAKE_METRIC_RE = re.compile(
    r"(?:\b10x\s+faster\b|\b99\.99?%\s*uptime\b|\b100,?000\+\s*(?:users|teams|customers)\b|"
    r"\b10,?000\+\s*(?:companies|teams)\b|10\s*倍效率提升|99\.99?%\s*(?:可用性|满意度|好评率)|"
    r"100万\+\s*用户|10万\+\s*企业信赖)",
    re.IGNORECASE,
)

PURPLE_HEX_RE = re.compile(r"#(?:6366f1|4f46e5|8b5cf6|7c3aed|a855f7|9333ea|6d28d9|5b21b6)", re.IGNORECASE)
PURPLE_TW_RE = re.compile(r"\b(?:from|via|to)-(?:indigo|purple|violet|fuchsia)-(?:400|500|600|700)\b")
GRADIENT_RE = re.compile(r"(?:linear-gradient|radial-gradient|conic-gradient|bg-gradient-to-)", re.IGNORECASE)

PLACEHOLDER_IMG_RE = re.compile(
    r"(?:via\.placeholder\.com|placehold\.co|picsum\.photos|source\.unsplash\.com|"
    r"images\.unsplash\.com/photo-1[0-9]{12}|src=[\"']\s*[\"']|src=[\"'][A-Za-z]:\\)",
    re.IGNORECASE,
)

CJK_FONT_HINTS = (
    "noto sans sc", "noto serif sc", "source han", "pingfang sc",
    "hiragino sans gb", "songti sc", "stsong", "lxgw", "misans",
    "microsoft yahei", "alibaba puhuiti", "harmonyos sans", "oppo sans",
)


def load_brands() -> list[dict[str, Any]]:
    data = json.loads(BRANDS_PATH.read_text(encoding="utf-8"))
    return data["brands"]


def detect_language(text: str, explicit: str = "auto") -> str:
    if explicit in ("zh", "en"):
        return explicit
    cjk_count = len(re.findall(r"[\u4e00-\u9fff]", text))
    return "zh" if cjk_count >= 2 else "en"


def infer_mode(brief: str) -> str:
    b = brief.lower()
    if any(k in b for k in ["后台", "管理系统", "看板", "仪表盘", "控制台", "计算器", "规划器", "dashboard", "admin", "console", "workbench", "calculator", "planner", "utility"]):
        return "operate"
    if any(k in b for k in ["简历", "博客", "文档", "杂志", "期刊", "新闻", "论文", "resume", "cv", "blog", "docs", "documentation", "magazine", "news", "article"]):
        return "read"
    if any(k in b for k in ["电影", "影视", "摄影", "游戏", "画廊", "展览", "国风", "新中式", "茶", "香氛", "博物馆", "cinema", "film", "photography", "gallery", "exhibition", "museum", "heritage"]):
        return "experience"
    return "persuade"


def match_brand(brief: str, forced_id: str | None = None, lang: str = "auto") -> dict[str, Any]:
    brands = load_brands()
    detected_lang = detect_language(brief, lang)
    inferred_mode = infer_mode(brief)

    if forced_id:
        for b in brands:
            if b["id"] == forced_id:
                return {
                    "brief": brief,
                    "language": detected_lang,
                    "inferredMode": inferred_mode,
                    "selected": b,
                    "alternatives": [x for x in brands if x["id"] != forced_id][:2],
                    "cssTokens": build_css_tokens(b, detected_lang),
                }
        raise ValueError(f"Unknown brand id: {forced_id}. Available: {', '.join(x['id'] for x in brands)}")

    brief_lower = brief.lower()
    scored: list[tuple[float, dict[str, Any], list[str]]] = []

    for b in brands:
        score = 0.0
        hits: list[str] = []

        if b["id"] in brief_lower or b["name"].lower() in brief_lower or b["zhName"] in brief:
            score += 40.0
            hits.append(f"direct:{b['id']}")

        for ref in b.get("inspiredBy", []):
            if ref.lower() in brief_lower:
                score += 30.0
                hits.append(f"inspired:{ref}")

        for kw in b.get("keywords", []):
            kl = kw.lower()
            if kl in brief_lower:
                weight = 8.0 if len(kl) >= 3 or re.search(r"[\u4e00-\u9fff]", kl) else 5.0
                score += weight
                hits.append(kw)

        for bf in b.get("bestFor", []):
            if bf.lower() in brief_lower:
                score += 6.0
                if bf not in hits:
                    hits.append(bf)

        if b.get("mode") == inferred_mode:
            score += 3.5

        scored.append((score, b, hits))

    scored.sort(key=lambda item: item[0], reverse=True)
    top_score, top_brand, top_hits = scored[0]

    # Sensible non-slop default when brief is completely generic
    if top_score <= 3.5:
        default_id = {
            "operate": "console-precision",
            "read": "swiss-editorial",
            "experience": "aesop-editorial",
            "persuade": "apple-gallery",
        }[inferred_mode]
        top_brand = next(b for b in brands if b["id"] == default_id)
        alternatives = [b for b in brands if b["id"] != top_brand["id"]][:2]
    else:
        alternatives = [item[1] for item in scored[1:3]]

    return {
        "brief": brief,
        "language": detected_lang,
        "inferredMode": inferred_mode,
        "matchedKeywords": top_hits[:8],
        "selected": top_brand,
        "alternatives": alternatives,
        "cssTokens": build_css_tokens(top_brand, detected_lang),
    }


def build_css_tokens(brand: dict[str, Any], lang: str = "zh") -> str:
    t = brand["tokens"]
    ty = brand["typography"]
    is_zh = lang == "zh"
    hero_tracking = ty["heroTrackingCjk"] if is_zh else ty["heroTrackingLatin"]
    body_lh = ty["bodyLineHeightCjk"] if is_zh else ty["bodyLineHeightLatin"]
    mono_line = f"  --font-mono: {ty['monoFont']};\n" if ty.get("monoFont") else ""

    return f"""/* BrandCraft System: {brand['name']} ({brand['zhName']}) | lang={lang} */
:root {{
  --bg: {t['bg']};
  --bg-alt: {t['bgAlt']};
  --bg-dark: {t['bgDark']};
  --surface: {t['surface']};
  --surface-dark: {t['surfaceDark']};
  --ink: {t['ink']};
  --ink-muted: {t['inkMuted']};
  --ink-on-dark: {t['inkOnDark']};
  --ink-muted-on-dark: {t['inkMutedOnDark']};
  --accent: {t['accent']};
  --accent-hover: {t['accentHover']};
  --accent-on-dark: {t['accentOnDark']};
  --hairline: {t['hairline']};
  --hairline-on-dark: {t['hairlineOnDark']};

  --font-display: {ty['displayFont']};
  --font-body: {ty['bodyFont']};
{mono_line}  --text-hero: {ty['heroSize']};
  --text-heading: {ty['headingSize']};
  --text-body: {ty['bodySize']};
  --text-sm: {ty['smallSize']};
  --tracking-hero: {hero_tracking};
  --leading-body: {body_lh};

  --radius-sm: {t['radiusSm']};
  --radius-md: {t['radiusMd']};
  --radius-pill: {t['radiusPill']};
  --container-max: {t['maxWidth']};
  --section-gap: {t['sectionGap']};
  --ease-craft: {brand['motion']['easing']};
  --dur-craft: {brand['motion']['duration']};
}}

*, *::before, *::after {{ box-sizing: border-box; }}
html, body {{ margin: 0; padding: 0; overflow-x: clip; background: var(--bg); color: var(--ink); font-family: var(--font-body); font-size: var(--text-body); line-height: var(--leading-body); -webkit-font-smoothing: antialiased; }}
img, picture, svg, video {{ display: block; max-width: 100%; }}
.tabular-nums {{ font-variant-numeric: tabular-nums; }}
:where(a, button, input, select, textarea, [tabindex]):focus-visible {{ outline: 2px solid var(--accent); outline-offset: 2px; }}
@media (prefers-reduced-motion: reduce) {{
  *, *::before, *::after {{ animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }}
}}
"""


def strip_comments(text: str, ext: str) -> str:
    # Preserve line count when stripping comments so reported line numbers stay exact
    def repl(m: re.Match[str]) -> str:
        return "\n" * m.group(0).count("\n")

    cleaned = text
    if ext in (".html", ".htm", ".vue", ".svelte", ".astro"):
        cleaned = re.sub(r"<!--[\s\S]*?-->", repl, cleaned)
    cleaned = re.sub(r"/\*[\s\S]*?\*/", repl, cleaned)
    if ext in (".js", ".jsx", ".ts", ".tsx"):
        cleaned = re.sub(r"(?m)(^|\s)//[^\n]*", lambda m: m.group(1), cleaned)
    return cleaned


def extract_waivers(text: str) -> set[str]:
    waivers: set[str] = set()
    for m in re.finditer(r"brandcraft-waive\s*:\s*([A-Z0-9_,\s-]+)", text, re.IGNORECASE):
        for tok in re.split(r"[\s,]+", m.group(1).strip()):
            if re.match(r"^[RP]\d{2}", tok.upper()):
                waivers.add(tok.upper()[:3])
    return waivers


def line_of(text: str, offset: int) -> int:
    return text.count("\n", 0, max(0, offset)) + 1


def extract_visible_text(html: str) -> list[tuple[int, str]]:
    """Return (line_no, visible_text_chunk) outside <script> and <style> blocks."""
    def repl_newlines(m: re.Match[str]) -> str:
        return "\n" * m.group(0).count("\n")

    body = re.sub(r"<(script|style|noscript)[^>]*>[\s\S]*?</\1>", repl_newlines, html, flags=re.IGNORECASE)
    body = re.sub(r"<!--[\s\S]*?-->", repl_newlines, body)
    chunks: list[tuple[int, str]] = []
    for idx, raw_line in enumerate(body.splitlines(), start=1):
        plain = re.sub(r"<[^>]+>", " ", raw_line)
        plain = re.sub(r"\s+", " ", plain).strip()
        if plain:
            chunks.append((idx, plain))
    return chunks


def extract_css_segments(text: str, ext: str) -> list[tuple[int, str]]:
    if ext in (".css", ".scss"):
        return [(1, text)]
    segments: list[tuple[int, str]] = []
    for m in re.finditer(r"<style[^>]*>([\s\S]*?)</style>", text, re.IGNORECASE):
        start_line = line_of(text, m.start(1))
        segments.append((start_line, m.group(1)))
    return segments


def collect_files(target: Path) -> list[Path]:
    if target.is_file():
        return [target]
    files: list[Path] = []
    for root, dirs, filenames in os.walk(target):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS and not d.startswith(".")]
        for fn in sorted(filenames):
            p = Path(root) / fn
            if p.suffix.lower() in SUPPORTED_EXTS:
                files.append(p)
    return files


def audit_target(target_path: str) -> dict[str, Any]:
    target = Path(target_path).resolve()
    if not target.exists():
        raise FileNotFoundError(f"Path not found: {target}")

    files = collect_files(target)
    if not files:
        raise ValueError(f"No supported web files found under: {target}")

    findings: list[dict[str, Any]] = []

    def add(tier: str, code: str, file_rel: str, line: int, msg: str, fix: str, snippet: str = "", waived: bool = False) -> None:
        findings.append({
            "tier": tier,
            "code": code,
            "file": file_rel,
            "line": line,
            "message": msg,
            "fix": fix,
            "snippet": snippet.strip()[:120],
            "waived": waived,
        })

    # Aggregate project-level signals across HTML + CSS files
    has_any_css = False
    has_design_tokens = False
    has_reduced_motion = False
    has_focus_visible = False
    has_animations = False
    has_interactive = False
    has_media_query = False
    has_tabular_nums = False
    has_cjk_text = False
    has_cjk_font = False
    all_waivers: set[str] = set()
    backdrop_count = 0
    literal_hex_outside_root = 0
    font_families_seen: set[str] = set()
    glued_arrow_count = 0
    em_dash_count = 0
    first_html_rel = ""

    for fpath in files:
        rel = str(fpath.relative_to(target)) if target.is_dir() else fpath.name
        ext = fpath.suffix.lower()
        raw = fpath.read_text(encoding="utf-8", errors="replace")
        waivers = extract_waivers(raw)
        all_waivers.update(waivers)
        cleaned = strip_comments(raw, ext)
        is_html_like = ext in (".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte", ".astro")
        if ext in (".html", ".htm") and not first_html_rel:
            first_html_rel = rel

        # 1) F01: Purple/Indigo AI slop gradient
        if (PURPLE_HEX_RE.search(cleaned) and GRADIENT_RE.search(cleaned)) or PURPLE_TW_RE.search(cleaned):
            m = PURPLE_TW_RE.search(cleaned) or PURPLE_HEX_RE.search(cleaned)
            ln = line_of(cleaned, m.start()) if m else 1
            add("FLOOR", "F01_PURPLE_SLOP_GRADIENT", rel, ln,
                "检测到典型 AI 紫蓝/靛紫渐变配色（Default Indigo/Purple Slop）。",
                "改用品牌主中性色画布 + 单一克制主题强调色，移除紫蓝渐变。",
                m.group(0) if m else "")

        # 2) F03: transition: all / transition-all
        for m in re.finditer(r"(?:transition\s*:\s*all\b|\btransition-all\b)", cleaned, re.IGNORECASE):
            add("FLOOR", "F03_TRANSITION_ALL", rel, line_of(cleaned, m.start()),
                "使用了 `transition: all` / `transition-all`，易引发重排抖动与性能问题。",
                "显式列出需要过渡的属性，如 `transition: transform 200ms var(--ease-craft), opacity 200ms var(--ease-craft)`。",
                m.group(0))
            break

        # 3) F04: overflow-x: hidden on html/body or width: 100vw
        for m in re.finditer(r"(?:^|[,\s}])(?:html|body)(?=[\s,{])[^}{]*\{[^}]*overflow-x\s*:\s*hidden", cleaned, re.IGNORECASE | re.MULTILINE):
            add("FLOOR", "F04_OVERFLOW_HIDDEN_OR_100VW", rel, line_of(cleaned, m.start()),
                "在 `html`/`body` 上使用了 `overflow-x: hidden`，会破坏 `position: sticky`。",
                "改用 `overflow-x: clip`。",
                m.group(0)[:90])
            break
        for m in re.finditer(r"(?:width|min-width)\s*:\s*100vw\b|\bw-screen\b", cleaned):
            add("FLOOR", "F04_OVERFLOW_HIDDEN_OR_100VW", rel, line_of(cleaned, m.start()),
                "使用了 `100vw` / `w-screen`，在 Windows 有滚动条时会产生横向溢出。",
                "改用 `width: 100%` 并配合 `overflow-x: clip`。",
                m.group(0))
            break

        # 4) F09: Left-border accent card
        for m in re.finditer(r"(?:border-left\s*:\s*[3-6]px\s+solid\b|\bborder-l-[48]\b)", cleaned, re.IGNORECASE):
            add("FLOOR", "F09_BORDER_LEFT_ACCENT_CARD", rel, line_of(cleaned, m.start()),
                "检测到 AI 仪表盘常见套路：圆角卡片左侧粗彩条边框。",
                "改用整体 1px 极细发丝线边框、浅底色分区或清晰标题层级。",
                m.group(0))
            break

        # 5) F11: Placeholder / guessed stock image URLs
        for m in PLACEHOLDER_IMG_RE.finditer(cleaned):
            add("FLOOR", "F11_BROKEN_PLACEHOLDER_IMAGE", rel, line_of(cleaned, m.start()),
                "检测到占位图网址、空图片 src、疑似瞎编的外链图或本机绝对路径。",
                "改用项目内相对路径真实图片、生图工具产出的配图，或精致手写 SVG/Canvas。",
                m.group(0))
            break

        # 6) Check CSS segments
        for base_line, css in extract_css_segments(cleaned, ext):
            has_any_css = True
            if re.search(r":root\s*\{[^}]*--[a-z0-9-]+\s*:", css, re.IGNORECASE) or "@theme" in css:
                has_design_tokens = True
            if re.search(r"prefers-reduced-motion", css, re.IGNORECASE):
                has_reduced_motion = True
            if re.search(r":focus-visible", css, re.IGNORECASE):
                has_focus_visible = True
            if re.search(r"(?:@keyframes|animation\s*:|transition\s*:)", css, re.IGNORECASE):
                has_animations = True
            if re.search(r"@media\s*\([^)]*(?:max-width|min-width)", css, re.IGNORECASE):
                has_media_query = True
            if re.search(r"tabular-nums", css, re.IGNORECASE):
                has_tabular_nums = True

            # Font families (including --font-* custom property declarations)
            for fm in re.finditer(r"(?:font-family|--font[a-z0-9-]*)\s*:\s*([^;}{]+)", css, re.IGNORECASE):
                val = fm.group(1).strip()
                if fm.group(0).lower().startswith("font-family") and "var(" not in val.lower():
                    font_families_seen.add(val.lower())
                if any(hint in val.lower() for hint in CJK_FONT_HINTS):
                    has_cjk_font = True

            # Backdrop filter count
            backdrop_count += len(re.findall(r"backdrop-filter\s*:\s*blur", css, re.IGNORECASE))

            # Literal hex count outside :root
            css_no_root = re.sub(r":root\s*\{[\s\S]*?\}", "", css, flags=re.IGNORECASE)
            literal_hex_outside_root += len(re.findall(r"#[0-9a-fA-F]{3,8}\b", css_no_root))

            # R06: Gradient text clip
            m = re.search(r"(?:-webkit-)?background-clip\s*:\s*text", css, re.IGNORECASE)
            if m:
                add("REFLEX", "R06_GRADIENT_TEXT_CLIP", rel, base_line + line_of(css, m.start()) - 1,
                    "使用了 `background-clip: text` 渐变发光字，极易显得廉价且有 AI 味。",
                    "改用纯粹高对比实色大标题，靠字号、字重与留白撑起气场。",
                    m.group(0), waived=("R06" in waivers))

            # R07: Neon blur blobs
            m = re.search(r"filter\s*:\s*blur\(\s*(?:[6-9]\d|[1-9]\d{2,})px\s*\)", css, re.IGNORECASE)
            if m:
                add("REFLEX", "R07_NEON_BLUR_BLOB", rel, base_line + line_of(css, m.start()) - 1,
                    "检测到超大高斯模糊背景光斑（`blur(60px+)`），属于典型 AI 装饰套路。",
                    "移除漂浮模糊光团，改用干净材质底色、1px 结构线或真实摄影画面。",
                    m.group(0), waived=("R07" in waivers))

            # F12 check: harsh negative tracking on CJK later once has_cjk_text is known
            # Store locally for CJK check
            if re.search(r"letter-spacing\s*:\s*-(?:0\.0[4-9]|0\.[1-9]|[3-9]px)", css, re.IGNORECASE):
                m_tr = re.search(r"letter-spacing\s*:\s*-(?:0\.0[4-9]|0\.[1-9]|[3-9]px)", css, re.IGNORECASE)
                # Checked against CJK below
                if m_tr and re.search(r"[\u4e00-\u9fff]", raw):
                    add("FLOOR", "F12_CJK_CRUSHED_TRACKING", rel, base_line + line_of(css, m_tr.start()) - 1,
                        "中文页面使用了过紧的英文负字距（`<= -0.04em` 或 `<= -3px`），会导致汉字挤压粘连。",
                        "中文无衬线标题建议 `-0.015em ~ 0em`，宋体标题建议 `+0.02em ~ +0.08em`，正文 `0em`。",
                        m_tr.group(0))

            # F12b: cramped body line-height on CJK
            m_lh = re.search(r"(?:^|[,\s}])(?:html|body|p)(?=[\s,{])[^}{]*\{[^}]*line-height\s*:\s*(1\.[0-4]\d?|0\.\d+)", css, re.IGNORECASE | re.MULTILINE)
            if m_lh and re.search(r"[\u4e00-\u9fff]", raw):
                add("FLOOR", "F12_CJK_CRUSHED_TRACKING", rel, base_line + line_of(css, m_lh.start()) - 1,
                    f"中文页面正文行高过紧（`line-height: {m_lh.group(1)}`），阅读非常憋闷。",
                    "中文正文行高建议保持在 `1.75 ~ 1.92` 之间。",
                    m_lh.group(0)[:80])

        # 7) HTML / JSX structural & copy checks
        if is_html_like:
            if re.search(r"<(?:button|a|input|select|textarea)\b", cleaned, re.IGNORECASE):
                has_interactive = True
            if re.search(r"\b(?:sm|md|lg|xl):|@media", cleaned):
                has_media_query = True
            if re.search(r"\btabular-nums\b", cleaned):
                has_tabular_nums = True
            if re.search(r"\bbg-clip-text\b", cleaned):
                m = re.search(r"\bbg-clip-text\b", cleaned)
                add("REFLEX", "R06_GRADIENT_TEXT_CLIP", rel, line_of(cleaned, m.start()),
                    "使用了 Tailwind `bg-clip-text` 渐变文字。",
                    "改用干净高对比纯色文字。",
                    m.group(0), waived=("R06" in waivers))
            if re.search(r"\bblur-3xl\b", cleaned):
                m = re.search(r"\bblur-3xl\b", cleaned)
                add("REFLEX", "R07_NEON_BLUR_BLOB", rel, line_of(cleaned, m.start()),
                    "检测到 Tailwind `blur-3xl` 装饰性霓虹模糊光斑。",
                    "删掉模糊光斑，靠版面比例、留白与真实图像建立层次。",
                    m.group(0), waived=("R07" in waivers))

            # F02: Emoji inside headings, buttons, nav, list items
            for m in re.finditer(r"<(h[1-6]|button|a|li|span)[^>]*>([^<]{0,120})</\1>", cleaned, re.IGNORECASE):
                if EMOJI_UI_RE.search(m.group(2)):
                    add("FLOOR", "F02_EMOJI_UI_ICON", rel, line_of(cleaned, m.start()),
                        "在标题/按钮/导航/列表中滥用 Emoji 当作 UI 图标，AI 味极重。",
                        "移除 Emoji，改用纯文字排版或统一 1.5px 描边的精致内联 SVG。",
                        m.group(0)[:90])
                    break

            # F10: Card nested inside card (simple structural check)
            m_nest = re.search(r"<div[^>]*class=[\"'][^\"']*\bcard\b[^\"']*[\"'][^>]*>[\s\S]{0,600}?<div[^>]*class=[\"'][^\"']*\bcard\b[^\"']*[\"']", cleaned, re.IGNORECASE)
            if m_nest:
                add("FLOOR", "F10_NESTED_CARD_CAGE", rel, line_of(cleaned, m_nest.start()),
                    "检测到卡片套卡片（Nested Card Cage）。",
                    "拆掉内层卡片，改用留白、1px 细分割线或微弱底色区分层次。",
                    m_nest.group(0)[:90])

            # R01: Eyebrow / kicker above headings
            m_eye = re.search(r"class=[\"'][^\"']*\b(?:eyebrow|kicker|section-tag|hero-tag|hero-badge)\b[^\"']*[\"']", cleaned, re.IGNORECASE)
            if m_eye:
                add("REFLEX", "R01_EYEBROW_KICKER", rel, line_of(cleaned, m_eye.start()),
                    "检测到标题上方的 `.eyebrow` / `.kicker` / `.hero-badge` 眉标套路。",
                    "直接以 `<h1>`/`<h2>` 开篇，靠字号、字重与留白建立层级，不挂小眉标。",
                    m_eye.group(0), waived=("R01" in waivers))

            # R02: Decorative non-interactive badge/pill/chip
            m_pill = re.search(r"<(?:span|div)[^>]*class=[\"'][^\"']*\b(?:badge|chip|pill-tag|status-pill|feature-tag)\b[^\"']*[\"']", cleaned, re.IGNORECASE)
            if m_pill:
                add("REFLEX", "R02_DECORATIVE_PILL_BADGE", rel, line_of(cleaned, m_pill.start()),
                    "检测到装饰性不可交互胶囊标签（badge/chip/pill）。",
                    "改用克制的纯文字层级展示分类或属性，仅在真实可交互控件或数据表状态列使用边框胶囊。",
                    m_pill.group(0), waived=("R02" in waivers))

            # R05: <h1> / <h2> with <br><em> italic split cliché
            m_it = re.search(r"<h[12][^>]*>[^<]*<br\s*/?>\s*<(?:em|i)\b[^>]*>", cleaned, re.IGNORECASE)
            if m_it:
                add("REFLEX", "R05_ITALIC_SPLIT_HEADLINE", rel, line_of(cleaned, m_it.start()),
                    "主标题使用了 `<br><em>` 折行斜体拼接套路。",
                    "保持主标题字体气质统一完整，不要刻意把半句劈成斜体强调。",
                    m_it.group(0), waived=("R05" in waivers))

            # R08: Decorative 01 / 02 / 03 numbering
            num_matches = re.findall(r">\s*(?:\[\s*)?0[1-4](?:\s*/\s*0[3-6]\s*\])?\s*<", cleaned)
            if len(num_matches) >= 3:
                m_num = re.search(r">\s*(?:\[\s*)?01(?:\s*/\s*0[3-6]\s*\])?\s*<", cleaned)
                add("REFLEX", "R08_DECORATIVE_NUMBERING", rel, line_of(cleaned, m_num.start()) if m_num else 1,
                    "检测到重复的 `01 / 02 / 03` 装饰性编号前缀。",
                    "除非是严格先后步骤流程，否则去掉无意义的 01/02 装饰编号。",
                    "01 / 02 / 03", waived=("R08" in waivers))

            # R09: Fake LIVE / SCROLL DOWN cue
            m_fake = re.search(r">\s*(?:SCROLL(?:\s+DOWN|\s*↓)?|LIVE(?:\s+NOW)?)\s*<", cleaned)
            if m_fake:
                add("REFLEX", "R09_FAKE_LIVE_OR_SCROLL_CUE", rel, line_of(cleaned, m_fake.start()),
                    "检测到 AI 惯用装饰语 `SCROLL DOWN` 或伪 `LIVE` 提示。",
                    "直接删除，让首屏构图自然引导视线向下阅读。",
                    m_fake.group(0), waived=("R09" in waivers))

            # R12: Button wall (3+ sibling buttons in one container)
            m_btns = re.search(r"(?:<(?:a|button)[^>]*class=[\"'][^\"']*\bbtn\b[^\"']*[\"'][^>]*>[\s\S]{0,120}?</(?:a|button)>\s*){3,}", cleaned, re.IGNORECASE)
            if m_btns:
                add("REFLEX", "R12_BUTTON_WALL", rel, line_of(cleaned, m_btns.start()),
                    "同一区块连续堆砌了 3 个以上平级按钮（按钮墙）。",
                    "每个内容区块最多保留 1 个主 CTA 按钮，模式/筛选切换改用分段控件（Segmented Control）或标签页。",
                    m_btns.group(0)[:90], waived=("R12" in waivers))

            # P01: Missing lang or viewport on full HTML documents
            if ext in (".html", ".htm") and "<html" in cleaned.lower():
                if not re.search(r"<html[^>]*\blang=", cleaned, re.IGNORECASE):
                    add("FINISH", "P01_MISSING_LANG_OR_VIEWPORT", rel, 1,
                        "HTML 根节点缺少 `lang` 属性（如 `lang=\"zh-CN\"`）。",
                        "在 `<html>` 上显式声明 `lang=\"zh-CN\"` 或 `lang=\"en\"`。",
                        "<html>", waived=("P01" in waivers))
                if not re.search(r"<meta[^>]*name=[\"']viewport[\"']", cleaned, re.IGNORECASE):
                    add("FINISH", "P01_MISSING_LANG_OR_VIEWPORT", rel, 1,
                        "缺少移动端视口声明 `<meta name=\"viewport\">`。",
                        "在 `<head>` 添加 `<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">`。",
                        "<head>", waived=("P01" in waivers))

            # Visible copy checks (F07 buzzwords, F08 fake metrics, R11 em-dash, R14 glued arrows)
            visible_lines = extract_visible_text(cleaned)
            buzz_flagged = False
            metric_flagged = False
            for ln, txt in visible_lines:
                if re.search(r"[\u4e00-\u9fff]", txt):
                    has_cjk_text = True
                tl = txt.lower()
                if not buzz_flagged:
                    for bw in AI_BUZZWORDS:
                        if bw in tl:
                            add("FLOOR", "F07_AI_BUZZWORD_COPY", rel, ln,
                                f"文案中出现典型 AI 空洞套话：`{bw}`。",
                                "替换为具体的材质、动作、事实或用户可直接感知的结果。",
                                txt[:100])
                            buzz_flagged = True
                            break
                if not metric_flagged:
                    mm = FAKE_METRIC_RE.search(txt)
                    if mm:
                        add("FLOOR", "F08_FAKE_METRIC_SLOP", rel, ln,
                            f"检测到疑似编造的 AI 模板指标：`{mm.group(0)}`。",
                            "删除未经证实的夸大数字，改用真实参数或真实产品特性描述。",
                            txt[:100])
                        metric_flagged = True
                em_dash_count += txt.count("—")
                glued_arrow_count += len(re.findall(r"[\u4e00-\u9fffA-Za-z0-9]\s*[→↗]", txt))

    # Project-level checks
    report_file = first_html_rel or (files[0].name if files else "project")

    if has_any_css and not has_design_tokens:
        add("FLOOR", "F13_NO_DESIGN_TOKENS", report_file, 1,
            "样式表未在 `:root`（或 `@theme`）中声明设计令牌（CSS 变量）。",
            "将背景、表面、墨色、强调色、字体、字号和圆角统一收口到 `:root` 变量中。",
            ":root { --bg: ...; --ink: ...; }")

    if has_animations and not has_reduced_motion:
        add("FLOOR", "F05_NO_REDUCED_MOTION", report_file, 1,
            "页面存在动效或过渡，但缺少 `@media (prefers-reduced-motion: reduce)` 无障碍降级。",
            "添加 `@media (prefers-reduced-motion: reduce)` 规则关闭或缩短动效。",
            "@media (prefers-reduced-motion: reduce)")

    if has_interactive and has_any_css and not has_focus_visible:
        add("FLOOR", "F06_NO_FOCUS_VISIBLE", report_file, 1,
            "存在可交互控件，但缺少清晰的 `:focus-visible` 键盘聚焦样式。",
            "添加 `:where(a, button, input, select, textarea):focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }`。",
            ":focus-visible")

    if backdrop_count >= 4:
        add("REFLEX", "R15_EXCESSIVE_GLASSMORPHISM", report_file, 1,
            f"全站过度滥用毛玻璃模糊（检测到 {backdrop_count} 处 `backdrop-filter: blur`）。",
            "克制使用毛玻璃（最多仅保留滚动导航栏 1 处），其余区块改用清晰实色表面与 1px 细线。",
            f"backdrop-filter x {backdrop_count}", waived=("R15" in all_waivers))

    if em_dash_count >= 6:
        add("REFLEX", "R11_EM_DASH_OVERUSE", report_file, 1,
            f"正文频繁使用长破折号（共 {em_dash_count} 处 `—`），带有明显大模型写作腔。",
            "改用干净的句号、逗号或直接拆成简洁短句。",
            f"em-dash x {em_dash_count}", waived=("R11" in all_waivers))

    if glued_arrow_count >= 4:
        add("REFLEX", "R14_GLUED_ARROW_LINK", report_file, 1,
            f"链接/按钮文案反复拼接箭头符号（共 {glued_arrow_count} 处 `→`/`↗`）。",
            "去掉文案中硬粘的字符箭头，仅在必要时用极细 SVG 图标或在 hover 时微动。",
            f"arrows x {glued_arrow_count}", waived=("R14" in all_waivers))

    if has_cjk_text and has_any_css and not has_cjk_font:
        add("FINISH", "P02_MISSING_CJK_FONT_FALLBACK", report_file, 1,
            "检测到中文页面内容，但字体栈中未显式指定优雅的中文字体（如 Noto Sans SC / Noto Serif SC / PingFang SC）。",
            "在 `--font-display` 与 `--font-body` 中补充 `'PingFang SC', 'Noto Sans SC'` 或 `'Noto Serif SC', 'Songti SC'`。",
            "font-family", waived=("P02" in all_waivers))

    if font_families_seen and all(("inter" in f or "roboto" in f) and "serif" not in f and "grotesk" not in f and "jakarta" not in f and "manrope" not in f and "archivo" not in f and "dm sans" not in f and "plex" not in f and "sf pro" not in f for f in font_families_seen):
        add("REFLEX", "R10_DEFAULT_INTER_ONLY", report_file, 1,
            "全站仅使用了默认 `Inter` / `Roboto`，缺乏品牌专属字体辨识度。",
            "按品牌气质挑选有性格的主字体（如 SF Pro / Plus Jakarta Sans / Cormorant Garamond / Archivo / Noto Serif SC）。",
            next(iter(font_families_seen))[:80], waived=("R10" in all_waivers))

    if has_any_css and not has_media_query:
        add("FINISH", "P06_MISSING_MEDIA_QUERY_RESPONSIVE", report_file, 1,
            "未检测到响应式断点（`@media` 或响应式工具类），移动端极易崩版。",
            "补充至少一组移动端断点（如 `@media (max-width: 768px)`）并在 390×844 下实测。",
            "@media (max-width: 768px)", waived=("P06" in all_waivers))

    if literal_hex_outside_root > 12 and has_design_tokens:
        add("FINISH", "P05_LITERAL_COLOR_LEAK", report_file, 1,
            f"在 `:root` 之外仍散落了 {literal_hex_outside_root} 处硬编码色值。",
            "将散落的硬编码色值收口为 `var(--...)` 令牌，保证主题一致性。",
            f"literal hex count = {literal_hex_outside_root}", waived=("P05" in all_waivers))

    if len(font_families_seen) > 3:
        add("FINISH", "P04_TOO_MANY_FONT_FAMILIES", report_file, 1,
            f"检测到 {len(font_families_seen)} 组不同的硬编码 `font-family` 声明，字族过多易显杂乱。",
            "全站收口至最多 2 组主字族（仅代码/数据场景额外允许 1 组等宽字族），统一通过 `var(--font-*)` 调用。",
            f"font declarations = {len(font_families_seen)}", waived=("P04" in all_waivers))

    if has_any_css and not has_tabular_nums:
        add("FINISH", "P03_MISSING_TABULAR_NUMS", report_file, 1,
            "未检测到 `font-variant-numeric: tabular-nums`，价格/日期/统计数字可能左右错位。",
            "为数字列或 `.tabular-nums` 添加 `font-variant-numeric: tabular-nums;`。",
            "tabular-nums", waived=("P03" in all_waivers))

    # Calculate score
    score = 100
    counts = {"FLOOR": 0, "REFLEX": 0, "FINISH": 0, "WAIVED": 0}
    for item in findings:
        if item["waived"]:
            counts["WAIVED"] += 1
            continue
        t = item["tier"]
        counts[t] += 1
        if t == "FLOOR":
            score -= 12
        elif t == "REFLEX":
            score -= 5
        else:
            score -= 2
    score = max(0, score)

    if counts["FLOOR"] > 0:
        verdict = "FAIL"
    elif score >= 92:
        verdict = "PASS"
    else:
        verdict = "NEEDS_POLISH"

    if score >= 95 and counts["FLOOR"] == 0:
        grade = "S"
    elif score >= 88 and counts["FLOOR"] == 0:
        grade = "A"
    elif score >= 75:
        grade = "B"
    elif score >= 60:
        grade = "C"
    else:
        grade = "D"

    return {
        "target": str(target),
        "filesScanned": len(files),
        "score": score,
        "grade": grade,
        "verdict": verdict,
        "counts": counts,
        "findings": findings,
    }


def render_match_md(res: dict[str, Any]) -> str:
    b = res["selected"]
    alts = " / ".join(f"`{x['id']}`（{x['zhName']}）" for x in res["alternatives"])
    cadence = "\n".join(f"  {i+1}. {c}" for i, c in enumerate(b["layoutCadence"]))
    forb = "\n".join(f"  - {x}" for x in b["forbidden"])
    return (
        f"# BrandCraft 自动品牌匹配结果\n\n"
        f"- **需求**：{res['brief']}\n"
        f"- **语言 / 模式**：`{res['language']}` / `{res['inferredMode']}`\n"
        f"- **锁定品牌体系**：**{b['name']}（{b['zhName']}）** (`{b['id']}`)\n"
        f"- **灵感来源**：{', '.join(b['inspiredBy'])}\n"
        f"- **备选风格**：{alts}\n"
        f"- **美学定位**：{b['summary']}\n\n"
        f"## 首屏构图法则\n{b['heroPattern']}\n\n"
        f"## 整页节奏编排\n{cadence}\n\n"
        f"## 文案与动效气质\n"
        f"- **文案口吻**：{b['copyVoice']}\n"
        f"- **动效曲线**：`{b['motion']['easing']}`（`{b['motion']['duration']}`）— {b['motion']['signature']}\n"
        f"- **字体外链**：`{b['typography']['googleFonts']}`\n\n"
        f"## 本体系硬红线\n{forb}\n\n"
        f"## 开箱即用 CSS 设计令牌\n```css\n{res['cssTokens'].strip()}\n```\n"
    )


def render_audit_md(res: dict[str, Any]) -> str:
    c = res["counts"]
    lines = [
        "# BrandCraft 去 AI 味质检报告（Sloplint）",
        "",
        f"- **扫描目标**：`{res['target']}`（共 {res['filesScanned']} 个文件）",
        f"- **综合评分**：**{res['score']} / 100**（评级 **{res['grade']}** · 结论 **`{res['verdict']}`**）",
        f"- **问题统计**：红线 FLOOR `{c['FLOOR']}` · 惯性 REFLEX `{c['REFLEX']}` · 精修 FINISH `{c['FINISH']}` · 已豁免 `{c['WAIVED']}`",
        "",
    ]
    if not res["findings"]:
        lines.append("全部 32 项去 AI 味与工艺基准零违规，已达到大师级交付底线。")
        return "\n".join(lines) + "\n"

    for tier, title in [("FLOOR", "红线违规（FLOOR · 必须修复）"), ("REFLEX", "AI 惯性套路（REFLEX · 强烈建议消除）"), ("FINISH", "大师级质感精修（FINISH）")]:
        items = [f for f in res["findings"] if f["tier"] == tier]
        if not items:
            continue
        lines.append(f"## {title}")
        for it in items:
            tag = " [已豁免]" if it["waived"] else ""
            lines.append(f"- **`{it['code']}`**{tag} `{it['file']}:{it['line']}` — {it['message']}")
            lines.append(f"  - 修复建议：{it['fix']}")
        lines.append("")
    return "\n".join(lines)


def render_list_md(brands: list[dict[str, Any]]) -> str:
    lines = [
        "# BrandCraft 12 套大品牌网页设计基因库",
        "",
        "| ID | 体系名称 | 灵感标杆 | 主题 | 模式 | 适用场景 |",
        "| --- | --- | --- | --- | --- | --- |",
    ]
    for b in brands:
        lines.append(
            f"| `{b['id']}` | {b['zhName']} ({b['name']}) | {', '.join(b['inspiredBy'])} | {b['theme']} | `{b['mode']}` | {' / '.join(b['bestFor'][:4])} |"
        )
    return "\n".join(lines) + "\n"


def build_scaffold_html(brief: str, forced_id: str | None = None, lang: str = "auto", title: str | None = None) -> dict[str, Any]:
    matched = match_brand(brief, forced_id=forced_id, lang=lang)
    b = matched["selected"]
    det_lang = matched["language"]
    mode = matched["inferredMode"]
    tokens_css = matched["cssTokens"].strip()
    html_lang = "zh-CN" if det_lang == "zh" else "en"
    page_title = title or (brief[:28] if brief else b["zhName"])
    is_workspace = mode in ("operate", "read")
    is_dark = b["theme"] == "dark"

    if is_workspace:
        main_block = f"""  <header class="bar">
    <div class="container bar-inner">
      <a class="wordmark" href="#top">{page_title}</a>
      <nav class="nav" aria-label="Primary">
        <a href="#workspace">{"概览" if det_lang == "zh" else "Overview"}</a>
        <a href="#details">{"明细" if det_lang == "zh" else "Details"}</a>
      </nav>
    </div>
  </header>
  <main id="workspace" class="container workspace">
    <div class="workspace-head">
      <h1>{page_title}</h1>
      <button type="button" class="cta">{"新建条目" if det_lang == "zh" else "New item"}</button>
    </div>
    <section class="panel" id="details" aria-label="Workspace">
      <p class="muted">{"在此填入真实工作台控件、结构化数据表或阅读内容，不加营销首屏横幅。" if det_lang == "zh" else "Place live workspace controls, structured tables, or editorial content here with zero marketing hero."}</p>
      <p class="tabular-nums">01 · 2027</p>
    </section>
  </main>"""
    else:
        main_block = f"""  <header class="bar">
    <div class="container bar-inner">
      <a class="wordmark" href="#top">{page_title}</a>
      <nav class="nav" aria-label="Primary">
        <a href="#chapter">{"理念" if det_lang == "zh" else "Craft"}</a>
        <a href="#details">{"参数" if det_lang == "zh" else "Specs"}</a>
      </nav>
    </div>
  </header>
  <main id="top">
    <section class="hero">
      <div class="container hero-inner">
        <h1>{page_title}</h1>
        <p class="lead">{"用一句具体的材质、动作或结果替代空洞口号。" if det_lang == "zh" else "Replace this line with one concrete sentence stating what the product does and why it matters."}</p>
        <a href="#chapter" class="cta">{"深入了解" if det_lang == "zh" else "Explore"}</a>
      </div>
    </section>
    <section class="chapter" id="chapter">
      <div class="container chapter-grid">
        <div>
          <h2>{"核心体验与真实细节" if det_lang == "zh" else "Designed around the actual work"}</h2>
          <p class="muted">{"以留白、1px 细线与真实视觉画面承接阅读节奏，拒绝三列套娃卡片。" if det_lang == "zh" else "Use generous spacing, 1px structural hairlines, and bespoke visuals instead of generic 3-column card rows."}</p>
        </div>
        <div class="panel" id="details">
          <p class="tabular-nums">{"此处放置真实配图、交互工作台或精确参数表。" if det_lang == "zh" else "Place art-directed photography, interactive product canvas, or a crisp tabular specification ledger here."}</p>
        </div>
      </div>
    </section>
  </main>"""

    cta_bg = "var(--accent)" if is_dark else "var(--ink)"
    cta_fg = "var(--ink-on-dark)"

    html = f"""<!DOCTYPE html>
<html lang="{html_lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{page_title}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="{b['typography']['googleFonts']}" rel="stylesheet">
  <style>
{tokens_css}

.container {{ width: 100%; max-width: var(--container-max); margin-inline: auto; padding-inline: clamp(20px, 4.5vw, 56px); }}
.bar {{ border-bottom: 1px solid var(--hairline); background: var(--bg); }}
.bar-inner {{ display: flex; align-items: center; justify-content: space-between; height: 68px; }}
.wordmark {{ font-family: var(--font-display); font-size: 1.25rem; font-weight: 600; color: var(--ink); text-decoration: none; }}
.nav {{ display: flex; gap: 28px; font-size: var(--text-sm); }}
.nav a {{ color: var(--ink-muted); text-decoration: none; transition: color var(--dur-craft) var(--ease-craft); }}
.nav a:hover {{ color: var(--ink); }}
.hero {{ padding-block: clamp(72px, 12vh, 140px); }}
.hero-inner {{ max-width: 780px; }}
h1 {{ margin: 0; font-family: var(--font-display); font-size: var(--text-hero); letter-spacing: var(--tracking-hero); line-height: {"1.2" if det_lang == "zh" else "1.06"}; text-wrap: balance; }}
h2 {{ margin: 0 0 18px; font-family: var(--font-display); font-size: var(--text-heading); line-height: 1.3; text-wrap: balance; }}
.lead {{ margin: 20px 0 32px; max-width: 34em; color: var(--ink-muted); }}
.muted {{ color: var(--ink-muted); max-width: 38em; }}
.cta {{ display: inline-flex; align-items: center; padding: 12px 26px; background: {cta_bg}; color: {cta_fg}; border: 1px solid {cta_bg}; border-radius: var(--radius-pill); font-size: var(--text-sm); text-decoration: none; cursor: pointer; transition: opacity var(--dur-craft) var(--ease-craft); }}
.cta:hover {{ opacity: 0.88; }}
.chapter {{ padding-block: var(--section-gap); border-top: 1px solid var(--hairline); }}
.chapter-grid {{ display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: clamp(28px, 5vw, 72px); align-items: start; }}
.workspace {{ padding-block: 36px; }}
.workspace-head {{ display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 24px; }}
.panel {{ background: var(--surface); border: 1px solid var(--hairline); border-radius: var(--radius-md); padding: 28px; }}
@media (max-width: 768px) {{
  .chapter-grid {{ grid-template-columns: minmax(0, 1fr); }}
  .nav {{ gap: 16px; }}
}}
  </style>
</head>
<body>
{main_block}
</body>
</html>
"""
    return {
        "brand": b["id"],
        "brandName": f"{b['name']} ({b['zhName']})",
        "language": det_lang,
        "mode": mode,
        "html": html,
    }


def redesign_plan(target_path: str, brief: str | None = None, forced_id: str | None = None, lang: str = "auto") -> dict[str, Any]:
    audit_res = audit_target(target_path)
    effective_brief = brief or Path(target_path).stem.replace("-", " ").replace("_", " ")
    match_res = match_brand(effective_brief, forced_id=forced_id, lang=lang)
    return {
        "target": audit_res["target"],
        "currentScore": audit_res["score"],
        "currentGrade": audit_res["grade"],
        "currentVerdict": audit_res["verdict"],
        "audit": audit_res,
        "targetBrand": match_res,
    }


def render_redesign_md(res: dict[str, Any]) -> str:
    b = res["targetBrand"]["selected"]
    c = res["audit"]["counts"]
    lines = [
        "# BrandCraft 一键旧页去 AI 味改造方案（Redesign Plan）",
        "",
        f"- **待改造目标**：`{res['target']}`",
        f"- **当前工艺分**：**{res['currentScore']} / 100**（评级 **{res['currentGrade']}** · `{res['currentVerdict']}` · 红线 `{c['FLOOR']}` / 惯性 `{c['REFLEX']}` / 精修 `{c['FINISH']}`）",
        f"- **建议升级至**：**{b['name']}（{b['zhName']}）** (`{b['id']}`) · 模式 `{res['targetBrand']['inferredMode']}`",
        "",
        "## 第一步：必须优先清除的 AI 味病灶",
    ]
    if not res["audit"]["findings"]:
        lines.append("- 当前代码无机械规则违规，可直接按下方品牌体系升级视觉张力与排版细节。")
    else:
        for it in res["audit"]["findings"]:
            if not it["waived"]:
                lines.append(f"- **[{it['tier']}] `{it['code']}`** `{it['file']}:{it['line']}` — {it['message']} → {it['fix']}")
    lines.extend([
        "",
        "## 第二步：替换成目标大品牌构图与设计令牌",
        f"- **首屏法则**：{b['heroPattern']}",
        f"- **文案口吻**：{b['copyVoice']}",
        "",
        "```css",
        res["targetBrand"]["cssTokens"].strip(),
        "```",
        "",
        "## 第三步：验收标准",
        "- 保留原有全部真实业务内容与交互逻辑，改完后执行 `audit <target> --strict` 达到 **95+ 分（S 级 PASS）** 并双视口审图。",
    ])
    return "\n".join(lines) + "\n"


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="brandcraft", description="BrandCraft — World-class anti-AI-slop web design engine.")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_list = sub.add_parser("list", help="List all 12 curated brand design systems")
    p_list.add_argument("--format", choices=["md", "json"], default="md")

    p_match = sub.add_parser("match", help="Auto-match a project brief to the best brand design system")
    p_match.add_argument("brief", nargs="+", help="Describe the website you want to design")
    p_match.add_argument("--brand", default=None, help="Force a specific brand ID")
    p_match.add_argument("--lang", choices=["auto", "zh", "en"], default="auto")
    p_match.add_argument("--format", choices=["md", "json"], default="md")

    p_tok = sub.add_parser("tokens", help="Emit calibrated :root CSS tokens for a brand ID")
    p_tok.add_argument("brand", help="Brand ID (run `list` to view all IDs)")
    p_tok.add_argument("--lang", choices=["zh", "en"], default="zh")

    p_aud = sub.add_parser("audit", help="Run 32-rule deterministic Anti-AI-Slop linter on a file or directory")
    p_aud.add_argument("path", help="File or directory to audit")
    p_aud.add_argument("--format", choices=["md", "json"], default="md")
    p_aud.add_argument("--strict", action="store_true", help="Exit with code 2 unless verdict is PASS")

    p_scf = sub.add_parser("scaffold", help="Generate a 100-score Floor-compliant starter HTML shell for a brief")
    p_scf.add_argument("brief", nargs="+", help="Describe the website")
    p_scf.add_argument("--brand", default=None, help="Force a specific brand ID")
    p_scf.add_argument("--lang", choices=["auto", "zh", "en"], default="auto")
    p_scf.add_argument("--title", default=None, help="Explicit page title")
    p_scf.add_argument("--out", default=None, help="Optional file path to write the starter HTML")

    p_red = sub.add_parser("redesign", help="Audit an existing page and generate a unified brand redesign plan")
    p_red.add_argument("path", help="Existing HTML/CSS/project path to redesign")
    p_red.add_argument("--brief", default=None, help="Optional target brief or style direction")
    p_red.add_argument("--brand", default=None, help="Optional explicit target brand ID")
    p_red.add_argument("--lang", choices=["auto", "zh", "en"], default="auto")
    p_red.add_argument("--format", choices=["md", "json"], default="md")

    args = parser.parse_args(argv)

    # Ensure UTF-8 stdout on Windows PowerShell
    if hasattr(sys.stdout, "reconfigure"):
        try:
            sys.stdout.reconfigure(encoding="utf-8")
        except Exception:
            pass

    if args.cmd == "list":
        brands = load_brands()
        print(json.dumps(brands, ensure_ascii=False, indent=2) if args.format == "json" else render_list_md(brands))
        return 0

    if args.cmd == "match":
        brief = " ".join(args.brief)
        res = match_brand(brief, forced_id=args.brand, lang=args.lang)
        print(json.dumps(res, ensure_ascii=False, indent=2) if args.format == "json" else render_match_md(res))
        return 0

    if args.cmd == "tokens":
        brands = load_brands()
        brand = next((b for b in brands if b["id"] == args.brand), None)
        if not brand:
            sys.stderr.write(f"Unknown brand ID: {args.brand}\n")
            return 1
        print(build_css_tokens(brand, args.lang))
        return 0

    if args.cmd == "audit":
        res = audit_target(args.path)
        print(json.dumps(res, ensure_ascii=False, indent=2) if args.format == "json" else render_audit_md(res))
        if args.strict and res["verdict"] != "PASS":
            return 2
        return 0

    if args.cmd == "scaffold":
        res = build_scaffold_html(" ".join(args.brief), forced_id=args.brand, lang=args.lang, title=args.title)
        if args.out:
            out_p = Path(args.out)
            out_p.parent.mkdir(parents=True, exist_ok=True)
            out_p.write_text(res["html"], encoding="utf-8")
            print(f"Wrote BrandCraft starter ({res['brandName']}, mode={res['mode']}) -> {out_p}")
        else:
            print(res["html"])
        return 0

    if args.cmd == "redesign":
        res = redesign_plan(args.path, brief=args.brief, forced_id=args.brand, lang=args.lang)
        print(json.dumps(res, ensure_ascii=False, indent=2) if args.format == "json" else render_redesign_md(res))
        return 0

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
