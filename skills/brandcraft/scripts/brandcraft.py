#!/usr/bin/env python3
"""
BrandCraft Core Engine v1.3.0 (Zero-Dependency Python 3 + Optional Playwright Live Verifier)
Commands:
- list     : List all 12 curated world-class brand design systems
- match    : Auto-match any brief to the best master brand system + signature motions + calibrated tokens
- tokens   : Emit ready-to-use CSS / Tailwind v4 / Tailwind v3 design tokens
- scaffold : Generate a 100/100 Grade-S starter with 2 runnable brand signature motions (HTML/React/Vue)
- redesign : Diagnose an existing page/project (stack + content inventory + audit + target brand)
- audit    : Deterministic 41-rule Anti-AI-Slop code auditor (17 Floor + 17 Reflex + 7 Finish)
- verify   : Live headless browser (Edge/Chrome) DOM geometry, contrast, reduced-motion & screenshot verifier
"""

from __future__ import annotations

import argparse
import functools
import http.server
import json
import os
import re
import socketserver
import sys
import threading
import urllib.parse
from pathlib import Path
from typing import Any

SCRIPT_DIR = Path(__file__).resolve().parent
BRANDS_PATH = SCRIPT_DIR.parent / "references" / "brands.json"

SUPPORTED_EXTS = {".html", ".htm", ".css", ".scss", ".js", ".jsx", ".ts", ".tsx", ".vue", ".svelte", ".astro"}
SKIP_DIRS = {"node_modules", ".git", "dist", "build", ".next", ".nuxt", ".venv", "__pycache__", ".cache", "coverage"}
GLOBAL_CSS_NAMES = {"globals.css", "global.css", "index.css", "main.css", "app.css", "style.css", "styles.css", "tokens.css", "theme.css", "variables.css"}

EMOJI_UI_RE = re.compile(r"[\U0001F300-\U0001FAFF\u2600-\u27BF]")

AI_BUZZWORDS = [
    # Chinese AI marketing cliches
    "一站式解决方案", "全面赋能", "重塑未来", "开启智能新时代", "颠覆性体验",
    "无缝衔接", "智慧赋能", "重新定义您的", "开启全新纪元", "引领行业变革",
    "全方位助力", "打造极致的", "赋能未来", "智能驱动未来", "极致丝滑",
    "赋能数字化", "开启新篇章", "智享未来",
    # English AI marketing cliches
    "unleash the power", "elevate your", "seamless workflow", "reimagined for",
    "game-changer", "revolutionize your", "supercharge your", "next-generation ai",
    "unlock the power", "lorem ipsum", "feature one", "feature two", "feature three",
    "transform the way you", "cutting-edge solution", "delve into", "empower your team",
]

FAKE_METRIC_RE = re.compile(
    r"(?:\b10x\s+faster\b|\b99\.99?%\s*uptime\b|\b100,?000\+\s*(?:users|teams|customers)\b|"
    r"\b10,?000\+\s*(?:companies|teams)\b|10\s*倍效率提升|99\.99?%\s*(?:可用性|满意度|好评率)|"
    r"100万\+\s*用户|10万\+\s*企业信赖)",
    re.IGNORECASE,
)

PURPLE_COLOR_RE = re.compile(
    r"(?:#(?:6366f1|4f46e5|8b5cf6|7c3aed|a855f7|9333ea|6d28d9|5b21b6|818cf8|c084fc)\b|"
    r"rgba?\(\s*(?:99\s*,\s*102\s*,\s*241|79\s*,\s*70\s*,\s*229|139\s*,\s*92\s*,\s*246|124\s*,\s*58\s*,\s*237|168\s*,\s*85\s*,\s*247)\b)",
    re.IGNORECASE,
)
PURPLE_TW_RE = re.compile(
    r"\b(?:(?:from|via|to)-(?:indigo|purple|violet|fuchsia)-(?:300|400|500|600|700|800)|"
    r"shadow-(?:indigo|purple|violet|fuchsia)-500\/(?:40|50|60))\b"
)
GRADIENT_RE = re.compile(r"(?:linear-gradient|radial-gradient|conic-gradient)", re.IGNORECASE)

PLACEHOLDER_IMG_RE = re.compile(
    r"(?:via\.placeholder\.com|placehold\.co|picsum\.photos|dummyimage\.com|source\.unsplash\.com|"
    r"images\.unsplash\.com/photo-1[0-9]{12}|src=\s*[\"']\s*[\"']|src=\{\s*[\"']\s*[\"']\s*\}|"
    r"src=\s*[\"'][A-Za-z]:\\|src=\s*[\"']/Users/)",
    re.IGNORECASE,
)

CJK_FONT_HINTS = (
    "noto sans sc", "noto serif sc", "source han", "pingfang sc",
    "hiragino sans gb", "songti sc", "stzhongsong", "stsong", "lxgw", "misans",
    "microsoft yahei", "alibaba puhuiti", "harmonyos sans", "oppo sans",
)

ASCII_TOKEN_RE = re.compile(r"^[a-z0-9 .+/&-]+$", re.IGNORECASE)

GENERIC_CONTAINER_KEYWORDS = {
    "个人主页", "个人网站", "官网", "企业官网", "品牌官网", "软件官网",
    "活动官网", "插件官网", "主页", "网站", "homepage", "website", "personal site",
}

VISUAL_CHECKLIST = [
    "主图裁切检查：查看桌面端与移动端截图，确认人物/角色主图未发生切脸、切头顶或切掉核心主体（必要时微调 object-position）。",
    "标题遮挡检查：确认首屏与章节大标题落在干净留白或柔光渐隐区，未遮挡人物五官或核心视觉主体。",
    "配色与主题一致性：确认实际渲染的明暗基调、强调色与锁定品牌及用户情绪主题一致，无违和跳色。",
    "导航可读性检查：确认顶栏导航在背景图或深浅底色上对比度充足、单行不挤压、所有链接清晰可读可点。",
    "动效克制与减少动效可读性：确认页面动效克制高级、不抢戏、不遮挡正文阅读，且在 prefers-reduced-motion: reduce 减少动效模式下页面内容完整可读。",
]

EXTERNAL_MOTION_LIB_RE = re.compile(
    r"(?:<(?:script|link)\b[^>]*(?:src|href)\s*=\s*[\"'][^\"']*(?:gsap|scrolltrigger|framer-motion|anime(?:\.min)?\.js|animejs|scrollreveal|lottie(?:-web|-player)?|animate\.css|locomotive-scroll|lenis|wow(?:\.min)?\.js|/aos(?:@[\d.]+)?/|(?:/|^)aos(?:\.min)?\.(?:js|css)\b)[^\"']*[\"']|"
    r"(?:import\s+[^;\n]*\bfrom\s+|require\s*\(\s*|@import\s+(?:url\s*\(\s*)?)[\"'](?:gsap(?:/[^\"']*)?|framer-motion(?:/[^\"']*)?|motion/react|animejs(?:/[^\"']*)?|aos(?:/[^\"']*)?|scrollreveal|lottie-web|animate\.css|(?:@studio-freight/)?lenis|locomotive-scroll)[\"'])",
    re.IGNORECASE,
)

LAYOUT_PROP_RE = re.compile(
    r"(?<![a-z-])(?:width|height|min-width|max-width|min-height|max-height|top|left|right|bottom|"
    r"margin(?:-(?:top|right|bottom|left))?|padding(?:-(?:top|right|bottom|left))?)(?=[\s,;:)]|$)",
    re.IGNORECASE,
)

KEYFRAME_LAYOUT_PROP_RE = re.compile(
    r"(?<![a-z-])(?:width|height|min-width|max-width|min-height|max-height|top|left|right|bottom|"
    r"margin(?:-(?:top|right|bottom|left))?|padding(?:-(?:top|right|bottom|left))?)\s*:",
    re.IGNORECASE,
)

HIDDEN_COPY_SEL_RE = re.compile(
    r"(?:^|[\s,>+~])(?:h[1-6]|p|main|article|section|\.[a-z0-9_-]*(?:hero|title|heading|lead|copy|text|reveal|fade|animat|slide|rise|scroll|card|block|item|aos)[a-z0-9_-]*)(?=[\s,.:#\[>+~]|$)",
    re.IGNORECASE,
)

TIME_TOKEN_RE = re.compile(r"(?<![\w.-])((?:\d+(?:\.\d+)?|\.\d+))(ms|s)\b", re.IGNORECASE)
TAILWIND_EXCESSIVE_DUR_RE = re.compile(
    r"\bduration-(?:(?:1000|1200|1500|2000|3000)\b|\[(?:(?:90[1-9]|9[1-9]\d|[1-9]\d{3,})ms|(?:0?\.9(?:[1-9]\d*|0+[1-9]\d*)|[1-9]\d*(?:\.\d+)?)s)\](?![\w-]))"
)
TAILWIND_LAYOUT_TRANSITION_RE = re.compile(
    r"\btransition-\[[^\]\"']*(?<![a-z-])(?:width|height|min-width|max-width|min-height|max-height|top|left|right|bottom|margin(?:-(?:top|right|bottom|left))?|padding(?:-(?:top|right|bottom|left))?)(?![a-z-])[^\]\"']*\]",
    re.IGNORECASE,
)
WAAPI_LAYOUT_RE = re.compile(
    r"\.\s*animate\s*\(\s*\[[^\]]*?(?<![a-zA-Z0-9_-])(?:width|height|minWidth|maxWidth|minHeight|maxHeight|top|left|right|bottom|margin(?:Top|Right|Bottom|Left)?|padding(?:Top|Right|Bottom|Left)?)\s*:",
    re.DOTALL,
)
WAAPI_INFINITE_RE = re.compile(
    r"\.\s*animate\s*\([^;]*\biterations\s*:\s*Infinity\b",
    re.DOTALL,
)


def load_brands() -> list[dict[str, Any]]:
    data = json.loads(BRANDS_PATH.read_text(encoding="utf-8"))
    return data["brands"]


def detect_language(text: str, explicit: str = "auto") -> str:
    if explicit in ("zh", "en"):
        return explicit
    cjk_count = len(re.findall(r"[\u4e00-\u9fff]", text or ""))
    return "zh" if cjk_count >= 2 else "en"


def has_keyword(brief_lower: str, brief_raw: str, keyword: str) -> bool:
    kw = keyword.strip()
    if not kw:
        return False
    kl = kw.lower()
    if re.search(r"[\u4e00-\u9fff]", kw):
        return kl in brief_lower or kw in brief_raw
    if ASCII_TOKEN_RE.match(kl):
        if len(kl) >= 4 and " " not in kl and not kl.endswith("s"):
            pat = r"(?<![a-z0-9])" + re.escape(kl) + r"(?:es|s)?(?![a-z0-9])"
        else:
            pat = r"(?<![a-z0-9])" + re.escape(kl) + r"(?![a-z0-9])"
        return re.search(pat, brief_lower) is not None
    return kl in brief_lower


def infer_mode(brief: str) -> str:
    raw = brief or ""
    low = raw.lower()
    operate_keys = [
        "后台", "管理系统", "管理后台", "看板", "仪表盘", "控制台", "计算器", "换算器", "规划器", "工作台", "教务系统",
        "dashboard", "admin", "console", "workbench", "calculator", "planner", "utility", "crm", "erp", "backoffice",
    ]
    if any(has_keyword(low, raw, k) for k in operate_keys):
        return "operate"

    read_keys = [
        "简历", "个人简历", "博客", "文档", "文档站", "知识库", "杂志", "期刊", "新闻", "论文", "学术", "课题组", "科研",
        "resume", "cv", "blog", "docs", "documentation", "magazine", "news", "article", "academic", "research group", "faculty",
    ]
    if any(has_keyword(low, raw, k) for k in read_keys):
        return "read"

    exp_keys = [
        "电影", "影视", "摄影集", "摄影画廊", "独立游戏", "游戏", "画廊", "展览", "艺术展", "国风", "新中式", "东方美学", "茶品牌", "春茶", "茶室", "博物馆", "非遗",
        "浪漫", "梦幻", "月光", "夜色", "紫罗兰", "星空", "故事感", "世界观", "设定集", "角色主页", "龙娘", "二次元", "虚拟主播", "vtuber",
        "cinema", "film", "indie game", "photography", "gallery", "exhibition", "museum", "heritage", "oriental", "synthesizer",
        "romantic", "dreamy", "ethereal", "moonlight", "violet", "fantasy", "cinematic",
    ]
    if any(has_keyword(low, raw, k) for k in exp_keys):
        return "experience"

    return "persuade"


def build_font_link_html(google_fonts_url: str) -> str:
    return (
        '  <link rel="preconnect" href="https://fonts.googleapis.com">\n'
        '  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
        f'  <link rel="stylesheet" href="{google_fonts_url}" media="print" onload="this.media=\'all\'">\n'
        f'  <noscript><link rel="stylesheet" href="{google_fonts_url}"></noscript>'
    )


def build_css_tokens(brand: dict[str, Any], lang: str = "zh", target: str = "css") -> str:
    t = brand["tokens"]
    ty = brand["typography"]
    is_zh = lang == "zh"
    hero_tracking = ty["heroTrackingCjk"] if is_zh else ty["heroTrackingLatin"]
    body_lh = ty["bodyLineHeightCjk"] if is_zh else ty["bodyLineHeightLatin"]
    accent_ink = t.get("accentInk", "#ffffff")
    mono_line = f"  --font-mono: {ty['monoFont']};\n" if ty.get("monoFont") else ""

    root_block = f"""/* BrandCraft System: {brand['name']} ({brand['zhName']}) | lang={lang} */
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
  --accent-ink: {accent_ink};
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
}}"""

    reset_block = """*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; padding: 0; overflow-x: clip; background: var(--bg); color: var(--ink); font-family: var(--font-body); font-size: var(--text-body); line-height: var(--leading-body); -webkit-font-smoothing: antialiased; }
img, picture, svg, video { display: block; max-width: 100%; }
.tabular-nums { font-variant-numeric: tabular-nums; }
:where(a, button, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
}"""

    if target == "tailwind-v4":
        theme_block = """@theme inline {
  --color-bg: var(--bg);
  --color-bg-alt: var(--bg-alt);
  --color-bg-dark: var(--bg-dark);
  --color-surface: var(--surface);
  --color-surface-dark: var(--surface-dark);
  --color-ink: var(--ink);
  --color-muted: var(--ink-muted);
  --color-ink-on-dark: var(--ink-on-dark);
  --color-muted-on-dark: var(--ink-muted-on-dark);
  --color-accent: var(--accent);
  --color-accent-hover: var(--accent-hover);
  --color-accent-ink: var(--accent-ink);
  --color-hairline: var(--hairline);
  --font-display: var(--font-display);
  --font-sans: var(--font-body);
  --radius-sm: var(--radius-sm);
  --radius-md: var(--radius-md);
  --radius-pill: var(--radius-pill);
}"""
        return f'@import "tailwindcss";\n\n{root_block}\n\n{theme_block}\n\n{reset_block}\n'

    if target == "tailwind-v3":
        return f"""// tailwind.config.js — BrandCraft {brand['name']} ({brand['zhName']})
// Pair with :root tokens in your global stylesheet (run `brandcraft tokens {brand['id']} --target css`)
module.exports = {{
  content: ['./index.html', './src/**/*.{{js,ts,jsx,tsx,vue,svelte,astro}}'],
  theme: {{
    extend: {{
      colors: {{
        bg: 'var(--bg)',
        'bg-alt': 'var(--bg-alt)',
        'bg-dark': 'var(--bg-dark)',
        surface: 'var(--surface)',
        'surface-dark': 'var(--surface-dark)',
        ink: 'var(--ink)',
        muted: 'var(--ink-muted)',
        'ink-on-dark': 'var(--ink-on-dark)',
        accent: 'var(--accent)',
        'accent-hover': 'var(--accent-hover)',
        'accent-ink': 'var(--accent-ink)',
        hairline: 'var(--hairline)',
      }},
      fontFamily: {{
        display: 'var(--font-display)',
        sans: 'var(--font-body)',
      }},
      borderRadius: {{
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        pill: 'var(--radius-pill)',
      }},
      transitionTimingFunction: {{
        craft: 'var(--ease-craft)',
      }},
    }},
  }},
}};
"""

    return f"{root_block}\n\n{reset_block}\n"


def build_selection_reason(
    brand: dict[str, Any],
    lang: str,
    inferred_mode: str,
    mood_hits: list[str],
    domain_hits: list[str],
    direct_hits: list[str],
    inspired_hits: list[str],
    is_fallback: bool = False,
) -> str:
    is_zh = lang == "zh"
    short_zh = brand["summary"].split("，")[0]
    short_en = brand.get("summaryEn", brand["summary"]).split(".")[0]
    specific_domains = [d for d in domain_hits if d.lower() not in GENERIC_CONTAINER_KEYWORDS]

    if is_fallback:
        if is_zh:
            return f"需求未限定具体行业或情绪词，按 `{inferred_mode}` 页面模式默认选用稳健耐看的 {brand['zhName']}（{short_zh}）。"
        return f"No explicit domain or mood cues detected; defaulted to {brand['name']} for `{inferred_mode}` mode ({short_en})."

    if direct_hits or inspired_hits:
        refs = (direct_hits + inspired_hits)[:3]
        if is_zh:
            return f"检测到需求点名了「{'、'.join(refs)}」风格标杆，直接锁定 {brand['zhName']}（{short_zh}）。"
        return f"Matched explicit style reference ({', '.join(refs)}), locking directly onto {brand['name']} ({short_en})."

    if mood_hits and specific_domains:
        if is_zh:
            return f"综合「{'、'.join(mood_hits[:4])}」的情绪色彩意境与「{'、'.join(specific_domains[:3])}」主题特征，选用 {brand['zhName']}（{short_zh}），兼顾氛围张力与高级克制感。"
        return f"Combined mood cues ({', '.join(mood_hits[:4])}) with subject signals ({', '.join(specific_domains[:3])}) to select {brand['name']} ({short_en})."

    if mood_hits:
        if is_zh:
            return f"识别到「{'、'.join(mood_hits[:4])}」的情绪与画面氛围诉求，选用 {brand['zhName']}（{short_zh}），避免冷硬白底平面模板冲淡浪漫或叙事意境。"
        return f"Matched emotional and atmospheric cues ({', '.join(mood_hits[:4])}), selecting {brand['name']} ({short_en})."

    chosen_domains = (specific_domains or domain_hits)[:4]
    if is_zh:
        return f"依据需求中的「{'、'.join(chosen_domains)}」场景特征与 `{inferred_mode}` 模式，匹配契合度最高的 {brand['zhName']}（{short_zh}）。"
    return f"Matched domain signals ({', '.join(chosen_domains)}) and `{inferred_mode}` mode to {brand['name']} ({short_en})."


def match_brand(brief: str, forced_id: str | None = None, lang: str = "auto", token_target: str = "css") -> dict[str, Any]:
    brands = load_brands()
    detected_lang = detect_language(brief, lang)
    inferred_mode = infer_mode(brief)

    if forced_id:
        for b in brands:
            if b["id"] == forced_id:
                reason = (
                    f"按显式指定的品牌编号 `{forced_id}` 锁定 {b['zhName']}（{b['name']}），直接启用其标准色彩令牌与版式规范。"
                    if detected_lang == "zh"
                    else f"Locked directly onto {b['name']} (`{forced_id}`) as explicitly requested."
                )
                return {
                    "brief": brief,
                    "language": detected_lang,
                    "inferredMode": inferred_mode,
                    "matchedKeywords": [f"direct:{forced_id}"],
                    "matchedMoods": [],
                    "selectionReason": reason,
                    "selected": b,
                    "alternatives": [x for x in brands if x["id"] != forced_id][:2],
                    "cssTokens": build_css_tokens(b, detected_lang, target=token_target),
                }
        raise ValueError(f"Unknown brand id: {forced_id}. Available: {', '.join(x['id'] for x in brands)}")

    raw = brief or ""
    low = raw.lower()
    scored: list[tuple[float, dict[str, Any], dict[str, list[str]]]] = []

    for b in brands:
        score = 0.0
        hits: list[str] = []
        direct_hits: list[str] = []
        inspired_hits: list[str] = []
        mood_hits: list[str] = []
        domain_hits: list[str] = []

        if has_keyword(low, raw, b["id"]) or has_keyword(low, raw, b["name"]) or b["zhName"] in raw:
            score += 40.0
            direct_hits.append(b["id"])
            hits.append(f"direct:{b['id']}")

        for ref in b.get("inspiredBy", []):
            parts = [p.strip() for p in re.split(r"[/]", ref) if p.strip()]
            if any(has_keyword(low, raw, p) for p in parts):
                score += 28.0
                inspired_hits.append(ref)
                hits.append(f"inspired:{ref}")

        for mk in b.get("moodKeywords", []):
            if has_keyword(low, raw, mk):
                score += 12.5
                mood_hits.append(mk)
                hits.append(f"mood:{mk}")

        for kw in b.get("keywords", []):
            if has_keyword(low, raw, kw):
                if kw.lower() in GENERIC_CONTAINER_KEYWORDS:
                    weight = 3.5
                else:
                    is_cjk = bool(re.search(r"[\u4e00-\u9fff]", kw))
                    weight = 9.0 if (is_cjk and len(kw) >= 2) or len(kw) >= 5 else 6.5
                score += weight
                domain_hits.append(kw)
                hits.append(kw)

        for bf in b.get("bestFor", []):
            if has_keyword(low, raw, bf):
                score += 6.0
                if bf not in domain_hits:
                    domain_hits.append(bf)
                if bf not in hits:
                    hits.append(bf)

        if b.get("mode") == inferred_mode:
            score += 3.5

        scored.append((score, b, {
            "hits": hits,
            "direct": direct_hits,
            "inspired": inspired_hits,
            "mood": mood_hits,
            "domain": domain_hits,
        }))

    scored.sort(key=lambda item: item[0], reverse=True)
    top_score, top_brand, top_detail = scored[0]
    is_fallback = top_score <= 3.5

    if is_fallback:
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

    reason = build_selection_reason(
        top_brand,
        detected_lang,
        inferred_mode,
        top_detail["mood"],
        top_detail["domain"],
        top_detail["direct"],
        top_detail["inspired"],
        is_fallback=is_fallback,
    )

    return {
        "brief": brief,
        "language": detected_lang,
        "inferredMode": inferred_mode,
        "matchedKeywords": top_detail["hits"][:8],
        "matchedMoods": top_detail["mood"][:6],
        "selectionReason": reason,
        "selected": top_brand,
        "alternatives": alternatives,
        "cssTokens": build_css_tokens(top_brand, detected_lang, target=token_target),
    }


def strip_comments(text: str, ext: str) -> str:
    def repl(m: re.Match[str]) -> str:
        return "\n" * m.group(0).count("\n")

    cleaned = text
    if ext in (".html", ".htm", ".vue", ".svelte", ".astro"):
        cleaned = re.sub(r"<!--[\s\S]*?-->", repl, cleaned)
    cleaned = re.sub(r"/\*[\s\S]*?\*/", repl, cleaned)
    if ext in (".js", ".jsx", ".ts", ".tsx"):
        # Avoid stripping https:// inside strings by requiring whitespace or line start not preceded by ':'
        cleaned = re.sub(r"(?m)(^|[ \t])//[^\n]*", lambda m: m.group(1), cleaned)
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


def extract_visible_text(text: str, ext: str) -> list[tuple[int, str]]:
    def repl_newlines(m: re.Match[str]) -> str:
        return "\n" * m.group(0).count("\n")

    if ext in (".js", ".ts"):
        chunks: list[tuple[int, str]] = []
        for idx, raw_line in enumerate(text.splitlines(), start=1):
            stripped = raw_line.strip()
            if stripped.startswith(("import ", "export type ", "type ", "interface ")):
                continue
            lits = re.findall(r"[\"']([^\"'\n]{3,})[\"']", raw_line)
            if lits:
                chunks.append((idx, " ".join(lits)))
        return chunks

    body = re.sub(r"<(script|style|noscript)[^>]*>[\s\S]*?</\1>", repl_newlines, text, flags=re.IGNORECASE)
    body = re.sub(r"<!--[\s\S]*?-->", repl_newlines, body)
    chunks = []
    for idx, raw_line in enumerate(body.splitlines(), start=1):
        s = raw_line.strip()
        if ext in (".jsx", ".tsx") and s.startswith(("import ", "export type ", "interface ", "type ")):
            continue
        plain = re.sub(r"<(?:[^>\"]|\"[^\"]*\"|'[^']*')+>", " ", raw_line)
        plain = re.sub(r"\s+", " ", plain).strip()
        if plain:
            chunks.append((idx, plain))
    return chunks


def _blank_preserving_newlines(s: str) -> str:
    return "\n" * s.count("\n")


def _extract_at_blocks(css: str, header_re: re.Pattern[str]) -> tuple[list[tuple[int, str]], str]:
    """Extract balanced-brace @-rule blocks while returning css with those blocks newline-preserved blanked."""
    blocks: list[tuple[int, str]] = []
    out_parts: list[str] = []
    pos = 0
    n = len(css)
    for m in header_re.finditer(css):
        if m.start() < pos:
            continue
        brace_open = css.find("{", m.end() - 1)
        if brace_open == -1:
            continue
        depth = 0
        idx = brace_open
        while idx < n:
            ch = css[idx]
            if ch == "{":
                depth += 1
            elif ch == "}":
                depth -= 1
                if depth == 0:
                    idx += 1
                    break
            idx += 1
        out_parts.append(css[pos:m.start()])
        block_text = css[m.start():idx]
        blocks.append((line_of(css, m.start()), block_text))
        out_parts.append(_blank_preserving_newlines(block_text))
        pos = idx
    out_parts.append(css[pos:])
    return blocks, "".join(out_parts)


def _duration_to_ms(val: str, unit: str) -> float:
    num = float(val)
    return num if unit.lower() == "ms" else num * 1000.0


def _split_top_level_commas(text: str) -> list[str]:
    parts: list[str] = []
    depth = 0
    start = 0
    for i, ch in enumerate(text):
        if ch == "(":
            depth += 1
        elif ch == ")" and depth > 0:
            depth -= 1
        elif ch == "," and depth == 0:
            parts.append(text[start:i])
            start = i + 1
    parts.append(text[start:])
    return parts


def extract_css_segments(text: str, ext: str) -> list[tuple[int, str]]:
    if ext in (".css", ".scss"):
        return [(1, text)]
    segments: list[tuple[int, str]] = []
    for m in re.finditer(r"<style[^>]*>([\s\S]*?)</style>", text, re.IGNORECASE):
        body = m.group(1)
        if ext in (".jsx", ".tsx") and body.lstrip().startswith("{"):
            continue
        segments.append((line_of(text, m.start(1)), body))
    if ext in (".jsx", ".tsx", ".js", ".ts"):
        for m in re.finditer(r"`([\s\S]*?)`", text):
            cand = m.group(1)
            if re.search(r"(?::root\s*\{|@media\s*\(|\.[a-zA-Z_-][\w-]*\s*\{[^}]*:)", cand):
                segments.append((line_of(text, m.start(1)), cand))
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


def discover_ancestor_globals(single_file: Path) -> dict[str, bool]:
    """When auditing a single component (.vue/.tsx/.jsx), inspect nearby global CSS / Tailwind config."""
    info = {"tokens": False, "reducedMotion": False, "focusVisible": False, "cjkFont": False, "tabularNums": False, "mediaQuery": False}
    cur = single_file.parent
    checked = 0
    for _ in range(4):
        if not cur.exists():
            break
        for tw_name in ("tailwind.config.js", "tailwind.config.ts", "tailwind.config.mjs", "tailwind.config.cjs"):
            if (cur / tw_name).is_file():
                info["tokens"] = True
        for sub in ("", "styles", "css", "assets", "app", "src", "src/styles", "src/assets", "src/app"):
            cand_dir = cur / sub if sub else cur
            if not cand_dir.is_dir():
                continue
            for gname in GLOBAL_CSS_NAMES:
                gp = cand_dir / gname
                if gp.is_file() and gp != single_file:
                    checked += 1
                    txt = gp.read_text(encoding="utf-8", errors="replace")
                    if re.search(r":root\s*\{[^}]*--[a-z0-9-]+\s*:", txt, re.IGNORECASE) or "@theme" in txt:
                        info["tokens"] = True
                    if re.search(r"prefers-reduced-motion", txt, re.IGNORECASE):
                        info["reducedMotion"] = True
                    if re.search(r":focus-visible", txt, re.IGNORECASE):
                        info["focusVisible"] = True
                    if re.search(r"tabular-nums", txt, re.IGNORECASE):
                        info["tabularNums"] = True
                    if re.search(r"@media\s*\([^)]*(?:max-width|min-width)", txt, re.IGNORECASE):
                        info["mediaQuery"] = True
                    if any(h in txt.lower() for h in CJK_FONT_HINTS):
                        info["cjkFont"] = True
        if checked >= 6 or (cur / "package.json").is_file():
            break
        if cur.parent == cur:
            break
        cur = cur.parent
    return info


def local_asset_exists(asset_ref: str, source_file: Path, target_root: Path) -> bool:
    ref = asset_ref.strip().strip("\"'")
    if not ref or ref.startswith(("http://", "https://", "//", "data:", "blob:", "mailto:", "tel:", "#", "{", "$")):
        return True
    if "${" in ref or "{{" in ref or "%" in ref:
        return True
    clean_ref = ref.split("?", 1)[0].split("#", 1)[0].strip()
    if not clean_ref:
        return True
    # Only check static image/media/font/svg extensions
    if Path(clean_ref).suffix.lower() not in {".png", ".jpg", ".jpeg", ".webp", ".avif", ".gif", ".svg", ".mp4", ".webm", ".woff2", ".woff"}:
        return True

    candidates = [source_file.parent / clean_ref]
    if clean_ref.startswith("/"):
        rel_root = clean_ref.lstrip("/")
        base_dir = target_root if target_root.is_dir() else target_root.parent
        candidates.extend([base_dir / rel_root, base_dir / "public" / rel_root, source_file.parent / "public" / rel_root])
    elif target_root.is_dir():
        candidates.extend([target_root / clean_ref, target_root / "public" / clean_ref])

    return any(c.is_file() for c in candidates)


def audit_target(target_path: str) -> dict[str, Any]:
    target = Path(target_path).resolve()
    if not target.exists():
        raise FileNotFoundError(f"Path not found: {target}")

    files = collect_files(target)
    if not files:
        raise ValueError(f"No supported web files found under: {target}")

    findings: list[dict[str, Any]] = []
    by_code: dict[str, dict[str, Any]] = {}

    def add(tier: str, code: str, file_rel: str, line: int, msg: str, fix: str, snippet: str = "", waived: bool = False) -> None:
        loc = f"{file_rel}:{line}"
        effective_waived = False if tier == "FLOOR" else waived
        if code in by_code:
            entry = by_code[code]
            if loc not in entry["locations"] and len(entry["locations"]) < 8:
                entry["locations"].append(loc)
            if not effective_waived and entry["waived"]:
                entry["waived"] = False
            return
        entry = {
            "tier": tier,
            "code": code,
            "file": file_rel,
            "line": line,
            "locations": [loc],
            "message": msg,
            "fix": fix,
            "snippet": snippet.strip()[:120],
            "waived": effective_waived,
        }
        by_code[code] = entry
        findings.append(entry)

    is_single_component = target.is_file() and target.suffix.lower() in {".jsx", ".tsx", ".vue", ".svelte", ".astro"}
    anc = discover_ancestor_globals(target) if is_single_component else {
        "tokens": False, "reducedMotion": False, "focusVisible": False, "cjkFont": False, "tabularNums": False, "mediaQuery": False
    }
    if target.is_dir():
        for tw_name in ("tailwind.config.js", "tailwind.config.ts", "tailwind.config.mjs", "tailwind.config.cjs"):
            if (target / tw_name).is_file():
                anc["tokens"] = True

    has_any_css = False
    has_design_tokens = anc["tokens"]
    has_reduced_motion = anc["reducedMotion"]
    has_focus_visible = anc["focusVisible"]
    has_animations = False
    has_interactive = False
    has_media_query = anc["mediaQuery"]
    has_tabular_nums = anc["tabularNums"]
    has_cjk_text = False
    has_cjk_font = anc["cjkFont"]
    all_waivers: set[str] = set()
    backdrop_count = 0
    literal_hex_outside_root = 0
    font_families_seen: set[str] = set()
    glued_arrow_count = 0
    em_dash_count = 0
    first_html_rel = ""

    ui_tag_re = re.compile(
        r"<(h[1-6]|button|a|li|span|label|th)\b(?:[^>\"]|\"[^\"]*\"|'[^']*'|\{[^}]*\})*>([^<]{1,140})</\1>",
        re.IGNORECASE,
    )
    attr_cls = r"(?:class|className|:class)"

    for fpath in files:
        rel = str(fpath.relative_to(target)).replace("\\", "/") if target.is_dir() else fpath.name
        ext = fpath.suffix.lower()
        raw = fpath.read_text(encoding="utf-8", errors="replace")
        waivers = extract_waivers(raw)
        all_waivers.update(waivers)
        cleaned = strip_comments(raw, ext)
        is_html_like = ext in (".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte", ".astro")
        is_code_with_copy = is_html_like or ext in (".js", ".ts")
        if ext in (".html", ".htm") and not first_html_rel:
            first_html_rel = rel

        # 1) F01: Purple/Indigo AI slop gradient (Tailwind utilities or scoped CSS declaration block)
        for m in PURPLE_TW_RE.finditer(cleaned):
            add("FLOOR", "F01_PURPLE_SLOP_GRADIENT", rel, line_of(cleaned, m.start()),
                "检测到典型 AI 紫蓝/靛紫渐变或霓虹紫色投影（Default Indigo/Purple Slop）。",
                "改用品牌主中性色画布 + 单一克制主题强调色，移除紫蓝渐变。",
                m.group(0))
        for m_blk in re.finditer(r"\{[^{}]*\}|style\s*=\s*[\"'][^\"']+[\"']", cleaned):
            blk = m_blk.group(0)
            if GRADIENT_RE.search(blk) and PURPLE_COLOR_RE.search(blk):
                pm = PURPLE_COLOR_RE.search(blk)
                add("FLOOR", "F01_PURPLE_SLOP_GRADIENT", rel, line_of(cleaned, m_blk.start() + (pm.start() if pm else 0)),
                    "检测到典型 AI 紫蓝/靛紫渐变配色（Default Indigo/Purple Slop）。",
                    "改用品牌主中性色画布 + 单一克制主题强调色，移除紫蓝渐变。",
                    blk.strip()[:100])

        # 2) F03: transition: all / transition-all
        for m in re.finditer(r"(?:transition\s*:\s*all\b|\btransition-all\b)", cleaned, re.IGNORECASE):
            add("FLOOR", "F03_TRANSITION_ALL", rel, line_of(cleaned, m.start()),
                "使用了 `transition: all` / `transition-all`，易引发重排抖动与性能问题。",
                "显式列出需要过渡的属性，如 `transition: transform 200ms var(--ease-craft), opacity 200ms var(--ease-craft)`。",
                m.group(0))

        # 3) F04: overflow-x: hidden on html/body or width: 100vw
        for m in re.finditer(r"(?:^|[,\s}])(?:html|body)(?=[\s,{])[^}{]*\{[^}]*overflow-x\s*:\s*hidden", cleaned, re.IGNORECASE | re.MULTILINE):
            add("FLOOR", "F04_OVERFLOW_HIDDEN_OR_100VW", rel, line_of(cleaned, m.start()),
                "在 `html`/`body` 上使用了 `overflow-x: hidden`，会破坏 `position: sticky`。",
                "改用 `overflow-x: clip`。",
                m.group(0)[:90])
        for m in re.finditer(r"(?:width|min-width)\s*:\s*100vw\b|\bw-screen\b", cleaned):
            add("FLOOR", "F04_OVERFLOW_HIDDEN_OR_100VW", rel, line_of(cleaned, m.start()),
                "使用了 `100vw` / `w-screen`，在 Windows 有滚动条时会产生横向溢出。",
                "改用 `width: 100%` 并配合 `overflow-x: clip`。",
                m.group(0))

        # 4) F09: Left-border accent card
        for m in re.finditer(r"(?:border-left\s*:\s*[3-8]px\s+solid\b|\bborder-l-[48]\b)", cleaned, re.IGNORECASE):
            add("FLOOR", "F09_BORDER_LEFT_ACCENT_CARD", rel, line_of(cleaned, m.start()),
                "检测到 AI 仪表盘常见套路：圆角卡片左侧粗彩条边框。",
                "改用整体 1px 极细发丝线边框、浅底色分区或清晰标题层级。",
                m.group(0))

        # 5) F11: Placeholder / guessed stock image URLs
        for m in PLACEHOLDER_IMG_RE.finditer(cleaned):
            add("FLOOR", "F11_BROKEN_PLACEHOLDER_IMAGE", rel, line_of(cleaned, m.start()),
                "检测到占位图网址、空图片 src、疑似瞎编的外链图或本机绝对路径。",
                "改用项目内相对路径真实图片、生图工具产出的配图，或精致手写 SVG/Canvas。",
                m.group(0))

        # 5b) F17: External third-party motion libraries (GSAP / AOS / Framer Motion / Anime.js / Lottie / Animate.css)
        for m in EXTERNAL_MOTION_LIB_RE.finditer(cleaned):
            add("FLOOR", "F17_EXTERNAL_MOTION_LIBRARY", rel, line_of(cleaned, m.start()),
                "检测到外部第三方动效库引用（如 GSAP / Framer Motion / AOS / Anime.js / Lottie / Animate.css）。",
                "移除外部动效库，改用零依赖纯 CSS `@keyframes`/`transition` 与原生 JS（`IntersectionObserver` / `rAF`）实现品牌招牌动效。",
                m.group(0)[:100])

        if re.search(r"\.\s*animate\s*\(", cleaned):
            has_animations = True
            for m in WAAPI_LAYOUT_RE.finditer(cleaned):
                add("FLOOR", "F16_LAYOUT_THRASHING_ANIMATION", rel, line_of(cleaned, m.start()),
                    "检测到原生 JS `element.animate()` 中动画了触发布局重排的属性（width/height/top/left/margin/padding）。",
                    "动画只操作 GPU 合成属性 `transform` 和 `opacity`。",
                    m.group(0)[:100])
            for m in WAAPI_INFINITE_RE.finditer(cleaned):
                add("REFLEX", "R17_INFINITE_ATTENTION_ANIMATION", rel, line_of(cleaned, m.start()),
                    "检测到原生 JS `element.animate()` 使用 `iterations: Infinity` 无限循环动画，持续抢夺视觉注意力。",
                    "改为有限次或单次克制触发的品牌动效。",
                    m.group(0)[:100], waived=("R17" in waivers))

        # 6) Check CSS segments
        for base_line, css in extract_css_segments(cleaned, ext):
            has_any_css = True
            if re.search(r":root\s*\{[^}]*--[a-z0-9-]+\s*:", css, re.IGNORECASE) or "@theme" in css:
                has_design_tokens = True
            if is_single_component and re.search(r"var\(\s*--[a-z0-9-]+", css, re.IGNORECASE):
                has_design_tokens = True
            if re.search(r"prefers-reduced-motion", css, re.IGNORECASE):
                has_reduced_motion = True
            if re.search(r":focus-visible", css, re.IGNORECASE):
                has_focus_visible = True
            if re.search(r"(?:@keyframes|animation(?:-name)?\s*:|transition(?:-property)?\s*:)", css, re.IGNORECASE):
                has_animations = True
            if re.search(r"@media\s*\([^)]*(?:max-width|min-width)", css, re.IGNORECASE):
                has_media_query = True
            if re.search(r"tabular-nums", css, re.IGNORECASE):
                has_tabular_nums = True

            kf_blocks, css_no_kf = _extract_at_blocks(css, re.compile(r"@(?:-webkit-)?keyframes\b[^{]*\{", re.IGNORECASE))
            _, css_no_rm = _extract_at_blocks(css, re.compile(r"@media\b[^{]*prefers-reduced-motion[^{]*\{", re.IGNORECASE))
            _, css_plain_rules = _extract_at_blocks(css_no_kf, re.compile(r"@media\b[^{]*prefers-reduced-motion[^{]*\{", re.IGNORECASE))

            # F16: Layout-thrashing animations (width/height/top/left/margin/padding in transition or @keyframes)
            for m_trp in re.finditer(r"transition(?:-property)?\s*:\s*([^;}{]+)", css_no_rm, re.IGNORECASE):
                val = m_trp.group(1)
                if LAYOUT_PROP_RE.search(val):
                    add("FLOOR", "F16_LAYOUT_THRASHING_ANIMATION", rel, base_line + line_of(css_no_rm, m_trp.start()) - 1,
                        f"在 `transition` 中对布局属性（width/height/top/left/margin/padding）做动画，易触发整页重排掉帧：`{val.strip()[:60]}`。",
                        "动画只操作 GPU 合成属性 `transform` 和 `opacity`（如用 `transform: translateX() scaleX()` 替代 `left`/`width`）。",
                        m_trp.group(0)[:100])
            for kf_line, kf_txt in kf_blocks:
                m_kl = KEYFRAME_LAYOUT_PROP_RE.search(kf_txt)
                if m_kl:
                    add("FLOOR", "F16_LAYOUT_THRASHING_ANIMATION", rel, base_line + kf_line + line_of(kf_txt, m_kl.start()) - 2,
                        f"`@keyframes` 中动画了触发布局重排的属性 `{m_kl.group(0).strip()}`。",
                        "改为仅用 `transform`（`translate3d`/`scaleX`/`scaleY`）和 `opacity` 实现关键帧动画。",
                        m_kl.group(0))

            # F15: Headings/body/reveal sections hidden at initial CSS opacity: 0 waiting for JS rescue
            for m_rule in re.finditer(r"([^{}@;]+)\{([^{}]+)\}", css_plain_rules):
                sel_raw = m_rule.group(1).strip()
                decl_raw = m_rule.group(2)
                if not re.search(r"\bopacity\s*:\s*0(?:\.0+)?\s*(?:;|!important|$)", decl_raw, re.IGNORECASE):
                    continue
                for sel_part in sel_raw.split(","):
                    sp = sel_part.strip()
                    spl = sp.lower()
                    if not sp or any(skip in spl for skip in ("::before", "::after", ":before", ":after", "[hidden]", ".sr-only", ".visually-hidden", ".is-hidden", ".hidden", ".tooltip", ".modal", ".toast", ".dropdown", ".popover", ":hover", ":focus")):
                        continue
                    if HIDDEN_COPY_SEL_RE.search(sp):
                        add("FLOOR", "F15_INITIAL_HIDDEN_COPY", rel, base_line + line_of(css_plain_rules, m_rule.start()) - 1,
                            f"选择器 `{sp}` 将标题/正文或入场容器初始写死为 `opacity: 0`，等待 JS 救活会在慢网或禁用动效时造成内容空白。",
                            "保持标题与正文初始态可见（Visible At Rest），入场动效改用轻量 `transform` 位移或高基线透明度过渡。",
                            f"{sp} {{ opacity: 0 }}")
                        break

            # R16: Single-element entrance animation duration > 900ms
            for m_anim in re.finditer(r"animation\s*:\s*([^;}{]+)", css_no_rm, re.IGNORECASE):
                val = m_anim.group(1)
                for seg in _split_top_level_commas(val):
                    if re.search(r"\binfinite\b", seg, re.IGNORECASE):
                        continue
                    tm = TIME_TOKEN_RE.search(seg)
                    if tm and _duration_to_ms(tm.group(1), tm.group(2)) > 900.0:
                        add("REFLEX", "R16_EXCESSIVE_ENTRANCE_DURATION", rel, base_line + line_of(css_no_rm, m_anim.start()) - 1,
                            f"单元素入场动画时长达到 `{tm.group(0)}`（超过 `900ms` 上限），拖沓不干脆。",
                            "将单元素入场时长压缩至 `900ms` 以内（建议 `220ms ~ 860ms`）。",
                            m_anim.group(0)[:100], waived=("R16" in waivers))
                        break
            for m_adur in re.finditer(r"animation-duration\s*:\s*([^;}{]+)", css_no_rm, re.IGNORECASE):
                val = m_adur.group(1)
                for tm in TIME_TOKEN_RE.finditer(val):
                    if _duration_to_ms(tm.group(1), tm.group(2)) > 900.0:
                        add("REFLEX", "R16_EXCESSIVE_ENTRANCE_DURATION", rel, base_line + line_of(css_no_rm, m_adur.start()) - 1,
                            f"`animation-duration` 时长 `{tm.group(0)}` 超过 `900ms` 上限。",
                            "单元素入场时长请严格控制在 `<= 900ms`。",
                            m_adur.group(0)[:100], waived=("R16" in waivers))
                        break

            # R17: Infinite attention-grabbing animations (breathing glow / strobe / infinite loop)
            for m_inf in re.finditer(r"(?:animation\s*:[^;}{]*\binfinite\b|animation-iteration-count\s*:[^;}{]*\binfinite\b)", css_no_rm, re.IGNORECASE):
                add("REFLEX", "R17_INFINITE_ATTENTION_ANIMATION", rel, base_line + line_of(css_no_rm, m_inf.start()) - 1,
                    "检测到无限循环动画（`infinite` 呼吸光晕/闪烁/漂浮），持续抢夺用户阅读注意力。",
                    "改为首屏入场、滚动入视口、悬停或真实数据更新时的单次触发动效，完成后页面归于沉静。",
                    m_inf.group(0)[:100], waived=("R17" in waivers))

            for fm in re.finditer(r"(?:font-family|--font[a-z0-9-]*)\s*:\s*([^;}{]+)", css, re.IGNORECASE):
                val = fm.group(1).strip()
                if fm.group(0).lower().startswith("font-family") and "var(" not in val.lower():
                    font_families_seen.add(val.lower())
                if any(hint in val.lower() for hint in CJK_FONT_HINTS):
                    has_cjk_font = True

            backdrop_count += len(re.findall(r"backdrop-filter\s*:\s*blur", css, re.IGNORECASE))

            # Strip :root, @theme, and custom property token definitions (--foo: #...) before counting literal hex leaks
            css_no_tokens = re.sub(r"(?::root|@theme(?:\s+inline)?)\s*\{[\s\S]*?\}", "", css, flags=re.IGNORECASE)
            css_no_tokens = re.sub(r"--[a-zA-Z0-9_-]+\s*:\s*[^;}{]+", "", css_no_tokens)
            literal_hex_outside_root += len(re.findall(r"#[0-9a-fA-F]{3,8}\b", css_no_tokens))

            # F14 (CSS url local assets)
            for m_url in re.finditer(r"url\(\s*([\"']?[^)\"']+[\"']?)\s*\)", css, re.IGNORECASE):
                raw_ref = m_url.group(1)
                if not local_asset_exists(raw_ref, fpath, target):
                    add("FLOOR", "F14_BROKEN_LOCAL_ASSET_OR_HIDDEN_CONTENT", rel, base_line + line_of(css, m_url.start()) - 1,
                        f"CSS 引用的本地资源文件不存在：`{raw_ref.strip()}`（渲染会出现断图/空白）。",
                        "核对相对路径并确保对应图片/SVG/字体文件已真实写入磁盘。",
                        m_url.group(0))

            # R06: Gradient text clip
            for m in re.finditer(r"(?:-webkit-)?background-clip\s*:\s*text", css, re.IGNORECASE):
                add("REFLEX", "R06_GRADIENT_TEXT_CLIP", rel, base_line + line_of(css, m.start()) - 1,
                    "使用了 `background-clip: text` 渐变发光字，极易显得廉价且有 AI 味。",
                    "改用纯粹高对比实色大标题，靠字号、字重与留白撑起气场。",
                    m.group(0), waived=("R06" in waivers))

            # R07: Neon blur blobs
            for m in re.finditer(r"filter\s*:\s*blur\(\s*(?:[6-9]\d|[1-9]\d{2,})px\s*\)", css, re.IGNORECASE):
                add("REFLEX", "R07_NEON_BLUR_BLOB", rel, base_line + line_of(css, m.start()) - 1,
                    "检测到超大高斯模糊背景光斑（`blur(60px+)`），属于典型 AI 装饰套路。",
                    "移除漂浮模糊光团，改用干净材质底色、1px 结构线或真实摄影画面。",
                    m.group(0), waived=("R07" in waivers))

            # R13: Bouncy overshoot or sluggish/ease-in UI transitions
            for m_mot in re.finditer(
                r"(?:cubic-bezier\(\s*[0-9.]+\s*,\s*-?[0-9.]+\s*,\s*[0-9.]+\s*,\s*1\.(?:[3-9]\d|\d{3,})\s*\)|"
                r"transition\s*:[^;}{]*\b(?:ease-in(?!-out)|0\.[89]s|[1-9](?:\.\d+)?s|[89]\d{2}ms|[1-9]\d{3,}ms)\b)",
                css,
                re.IGNORECASE,
            ):
                add("REFLEX", "R13_BOUNCY_OR_SLOPPY_MOTION", rel, base_line + line_of(css, m_mot.start()) - 1,
                    "检测到弹簧过冲、反直觉 `ease-in` 或迟钝（`>= 800ms`）的过渡曲线。",
                    "改用干脆克制的 `cubic-bezier(0.22, 1, 0.36, 1)`（`140ms ~ 280ms`）。",
                    m_mot.group(0)[:90], waived=("R13" in waivers))

            # F12: CJK crushed tracking & cramped body line-height
            if re.search(r"[\u4e00-\u9fff]", raw):
                for m_tr in re.finditer(r"letter-spacing\s*:\s*-(?:0\.0[4-9]|0\.[1-9]|[3-9]px)", css, re.IGNORECASE):
                    add("FLOOR", "F12_CJK_CRUSHED_TRACKING", rel, base_line + line_of(css, m_tr.start()) - 1,
                        "中文页面使用了过紧的英文负字距（`<= -0.04em` 或 `<= -3px`），会导致汉字挤压粘连。",
                        "中文无衬线标题建议 `-0.015em ~ 0em`，宋体标题建议 `+0.02em ~ +0.08em`，正文 `0em`。",
                        m_tr.group(0))
                for m_lh in re.finditer(r"(?:^|[,\s}])(?:html|body|p)(?=[\s,{])[^}{]*\{[^}]*line-height\s*:\s*(1\.[0-4]\d?|0\.\d+)", css, re.IGNORECASE | re.MULTILINE):
                    add("FLOOR", "F12_CJK_CRUSHED_TRACKING", rel, base_line + line_of(css, m_lh.start()) - 1,
                        f"中文页面正文行高过紧（`line-height: {m_lh.group(1)}`），阅读非常憋闷。",
                        "中文正文行高建议保持在 `1.75 ~ 1.92` 之间。",
                        m_lh.group(0)[:80])

        # 7) HTML / JSX / Vue / Svelte / Astro checks
        if is_html_like:
            if re.search(r"<(?:button|a|input|select|textarea)\b", cleaned, re.IGNORECASE):
                has_interactive = True
            if re.search(r"\b(?:sm|md|lg|xl):|@media", cleaned):
                has_media_query = True
            if re.search(r"\btabular-nums\b", cleaned):
                has_tabular_nums = True
            if re.search(r"\bfocus-visible:", cleaned):
                has_focus_visible = True
            if re.search(r"\bmotion-reduce:", cleaned):
                has_reduced_motion = True

            backdrop_count += len(re.findall(r"\bbackdrop-blur(?:-[a-z0-9]+)?\b", cleaned))

            for m in re.finditer(r"\bbg-clip-text\b", cleaned):
                add("REFLEX", "R06_GRADIENT_TEXT_CLIP", rel, line_of(cleaned, m.start()),
                    "使用了 Tailwind `bg-clip-text` 渐变文字。",
                    "改用干净高对比纯色文字。",
                    m.group(0), waived=("R06" in waivers))

            for m in re.finditer(r"\b(?:blur-3xl|blur-\[(?:[6-9]\d|[1-9]\d{2,})px\])", cleaned):
                add("REFLEX", "R07_NEON_BLUR_BLOB", rel, line_of(cleaned, m.start()),
                    "检测到 Tailwind `blur-3xl` 装饰性霓虹模糊光斑。",
                    "删掉模糊光斑，靠版面比例、留白与真实图像建立层次。",
                    m.group(0), waived=("R07" in waivers))

            for m in re.finditer(r"\banimate-bounce\b", cleaned):
                add("REFLEX", "R13_BOUNCY_OR_SLOPPY_MOTION", rel, line_of(cleaned, m.start()),
                    "检测到 Tailwind `animate-bounce` 弹跳动画，极其破坏大品牌克制感。",
                    "删除无休止的上下弹跳动画，保持界面安静沉稳。",
                    m.group(0), waived=("R13" in waivers))

            if re.search(r"\b(?:transition-(?:transform|opacity|colors|shadow|\[[^\]]+\])|animate-(?:spin|ping|pulse|bounce|\[[^\]]+\]))\b", cleaned):
                has_animations = True

            for m in re.finditer(r"\b(?:animate-pulse|animate-ping)\b", cleaned):
                add("REFLEX", "R17_INFINITE_ATTENTION_ANIMATION", rel, line_of(cleaned, m.start()),
                    f"检测到 Tailwind `{m.group(0)}` 无限循环闪烁/脉冲动画，持续抢夺视觉注意力。",
                    "移除常驻闪烁类动画，改为单次克制触发的品牌动效。",
                    m.group(0), waived=("R17" in waivers))

            for m in TAILWIND_LAYOUT_TRANSITION_RE.finditer(cleaned):
                add("FLOOR", "F16_LAYOUT_THRASHING_ANIMATION", rel, line_of(cleaned, m.start()),
                    f"检测到 Tailwind 布局属性过渡类 `{m.group(0)}`（width/height/top/left/margin/padding），易触发布局重排。",
                    "改用 `transition-transform` 或 `transition-opacity`。",
                    m.group(0))

            for m in TAILWIND_EXCESSIVE_DUR_RE.finditer(cleaned):
                add("REFLEX", "R16_EXCESSIVE_ENTRANCE_DURATION", rel, line_of(cleaned, m.start()),
                    f"检测到过长的 Tailwind 动画时长类 `{m.group(0)}`（超过 `900ms` 上限）。",
                    "将单元素动效时长控制在 `900ms` 以内（如 `duration-300` / `duration-500`）。",
                    m.group(0), waived=("R16" in waivers))

            for m in re.finditer(r"<(?:h[1-6]|p|main|section|article)\b[^>]*" + attr_cls + r"=\s*[\"'][^\"']*(?<![a-z0-9:-])opacity-0\b", cleaned, re.IGNORECASE):
                add("FLOOR", "F15_INITIAL_HIDDEN_COPY", rel, line_of(cleaned, m.start()),
                    "标题/正文或内容区块初始挂了 Tailwind `opacity-0`，依赖 JS 救活会在慢网或降级模式下造成空白。",
                    "移除初始 `opacity-0`，保证文字初始态即清晰可见。",
                    m.group(0)[:100])

            for m in re.finditer(r"<div\b[^>]*" + attr_cls + r"=\s*[\"'][^\"']*(?<![a-z0-9:-])opacity-0\b[^>]*>\s*<(?:h[1-6]|p|main|section|article)\b", cleaned, re.IGNORECASE):
                add("FLOOR", "F15_INITIAL_HIDDEN_COPY", rel, line_of(cleaned, m.start()),
                    "包裹标题/正文的外层容器初始挂了 Tailwind `opacity-0`，依赖 JS 救活会在慢网或降级模式下造成空白。",
                    "移除外层初始 `opacity-0`，保证内容初始态清晰可见。",
                    m.group(0)[:100])

            for m in re.finditer(r"<(?:h[1-6]|p|main|section|article)\b[^>]*\bstyle\s*=\s*(?:[\"'][^\"']*\bopacity\s*:\s*0(?:\.0+)?(?:\s*[;\"']|\s*$)|\{\{\s*[^}]*\bopacity\s*:\s*[\"']?0(?:\.0+)?[\"']?(?:\s*[,}]|\s*$))", cleaned, re.IGNORECASE):
                add("FLOOR", "F15_INITIAL_HIDDEN_COPY", rel, line_of(cleaned, m.start()),
                    "标题/正文或内容区块通过内联 `style` 写死 `opacity: 0` 隐藏初始态，违反初始可见铁律。",
                    "移除初始 `opacity: 0`，保持标题与正文默认清晰可见。",
                    m.group(0)[:100])

            if re.search(r"[\u4e00-\u9fff]", raw):
                for m_tw_tr in re.finditer(r"\btracking-tighter\b", cleaned):
                    add("FLOOR", "F12_CJK_CRUSHED_TRACKING", rel, line_of(cleaned, m_tw_tr.start()),
                        "中文页面使用了 Tailwind `tracking-tighter`（`-0.05em`），会导致汉字挤压。",
                        "改用 `tracking-normal` 或微调字距。",
                        m_tw_tr.group(0))
                for m_tw_lh in re.finditer(r"<p\b[^>]*" + attr_cls + r"=\s*[\"'][^\"']*\bleading-(?:none|tight|snug)\b", cleaned, re.IGNORECASE):
                    add("FLOOR", "F12_CJK_CRUSHED_TRACKING", rel, line_of(cleaned, m_tw_lh.start()),
                        "中文段落 `<p>` 使用了过紧的 Tailwind 行高（`leading-none/tight/snug`）。",
                        "中文正文段落改用 `leading-relaxed` / `leading-loose`（`1.75 ~ 1.92`）。",
                        m_tw_lh.group(0)[:90])

            # F02: Emoji inside UI tags (arrow-function safe)
            for m in ui_tag_re.finditer(cleaned):
                if EMOJI_UI_RE.search(m.group(2)):
                    add("FLOOR", "F02_EMOJI_UI_ICON", rel, line_of(cleaned, m.start()),
                        "在标题/按钮/导航/列表中滥用 Emoji 当作 UI 图标，AI 味极重。",
                        "移除 Emoji，改用纯文字排版或统一 1.5px 描边的精致内联 SVG。",
                        m.group(0)[:90])

            # F10: Card nested inside card (HTML + React className + Tailwind rounded-xl border/shadow)
            nest_patterns = [
                r"<(?:div|article|section)[^>]*" + attr_cls + r"=\s*[\"'][^\"']*\bcard\b[^\"']*[\"'][^>]*>[\s\S]{0,600}?<(?:div|article|section)[^>]*" + attr_cls + r"=\s*[\"'][^\"']*\bcard\b[^\"']*[\"']",
                r"<div[^>]*" + attr_cls + r"=\s*[\"'][^\"']*\brounded-(?:xl|2xl|3xl)\b[^\"']*\b(?:border|shadow-(?:md|lg|xl|2xl))\b[^\"']*[\"'][^>]*>[\s\S]{0,500}?<div[^>]*" + attr_cls + r"=\s*[\"'][^\"']*\brounded-(?:xl|2xl|3xl)\b[^\"']*\b(?:border|shadow-(?:md|lg|xl|2xl))\b",
            ]
            for npat in nest_patterns:
                for m_nest in re.finditer(npat, cleaned, re.IGNORECASE):
                    add("FLOOR", "F10_NESTED_CARD_CAGE", rel, line_of(cleaned, m_nest.start()),
                        "检测到卡片套卡片（Nested Card Cage）。",
                        "拆掉内层卡片边框与阴影，改用留白、1px 细分割线或微弱底色区分层次。",
                        m_nest.group(0)[:90])

            # F14: Broken local <img src>, <video poster>, <source src> (inline opacity: 0 is unified under F15)
            for m_src in re.finditer(r"<(?:img|source|video)\b[^>]*?\b(?:src|poster)\s*=\s*[\"']([^\"']+)[\"']", cleaned, re.IGNORECASE):
                asset_val = m_src.group(1)
                if not local_asset_exists(asset_val, fpath, target):
                    add("FLOOR", "F14_BROKEN_LOCAL_ASSET_OR_HIDDEN_CONTENT", rel, line_of(cleaned, m_src.start()),
                        f"页面引用的本地图片/媒体文件不存在：`{asset_val}`（浏览器中会显示裂图）。",
                        "生成或放入对应相对路径图片资产，或改用内联建筑感 SVG。",
                        m_src.group(0)[:100])

            # R01: Eyebrow / kicker above headings
            for m_eye in re.finditer(attr_cls + r"=\s*[\"'][^\"']*\b(?:eyebrow|kicker|section-tag|hero-tag|hero-badge|sub-badge|overtitle)\b[^\"']*[\"']", cleaned, re.IGNORECASE):
                add("REFLEX", "R01_EYEBROW_KICKER", rel, line_of(cleaned, m_eye.start()),
                    "检测到标题上方的 `.eyebrow` / `.kicker` / `.hero-badge` 眉标套路。",
                    "直接以 `<h1>`/`<h2>` 开篇，靠字号、字重与留白建立层级，不挂小眉标。",
                    m_eye.group(0), waived=("R01" in waivers))

            # R02: Decorative non-interactive badge/pill/chip
            for m_pill in re.finditer(r"<(?:span|div)[^>]*" + attr_cls + r"=\s*[\"'][^\"']*\b(?:badge|chip|pill-tag|status-pill|feature-tag)\b[^\"']*[\"']", cleaned, re.IGNORECASE):
                add("REFLEX", "R02_DECORATIVE_PILL_BADGE", rel, line_of(cleaned, m_pill.start()),
                    "检测到装饰性不可交互胶囊标签（badge/chip/pill）。",
                    "改用克制的纯文字层级展示分类或属性，仅在真实可交互控件或数据表状态列使用边框胶囊。",
                    m_pill.group(0), waived=("R02" in waivers))

            # R03: Generic 3-column icon-card grid
            has_three_col = bool(re.search(r"(?:\bgrid-cols-3\b|\bfeatures?-grid\b|repeat\(\s*3\s*,)", cleaned, re.IGNORECASE))
            icon_boxes = list(re.finditer(attr_cls + r"=\s*[\"'][^\"']*\b(?:icon-box|feature-icon|card-icon|icon-wrapper|icon-badge)\b[^\"']*[\"']", cleaned, re.IGNORECASE))
            if has_three_col and len(icon_boxes) >= 3:
                add("REFLEX", "R03_THREE_COLUMN_ICON_CARD_GRID", rel, line_of(cleaned, icon_boxes[0].start()),
                    "检测到典型 AI 三列均分「小图标盒 + 圆角卡片」套路（3-Column Icon Card Grid）。",
                    "改用非对称 5:7 图文分栏、全出血深浅交替章节、分段交互演示或 1px 发丝线名录。",
                    icon_boxes[0].group(0), waived=("R03" in waivers))

            # R04: 50/50 split hero + bottom 3-4 KPI stat strip
            m_hkpi = re.search(attr_cls + r"=\s*[\"'][^\"']*\b(?:hero-stats|hero-kpis?|kpi-strip|stats-strip|hero-metrics)\b[^\"']*[\"']", cleaned, re.IGNORECASE)
            if m_hkpi:
                add("REFLEX", "R04_SPLIT_HERO_KPI_STRIP", rel, line_of(cleaned, m_hkpi.start()),
                    "检测到首屏底部拼接 KPI 统计条套路（Split Hero + KPI Strip）。",
                    "首屏只保留核心大标题、一句具象价值描述与单一主行动点，删掉首屏底部三四列数据条。",
                    m_hkpi.group(0), waived=("R04" in waivers))

            # R05: <h1> / <h2> with <br><em> italic split cliche
            for m_it in re.finditer(r"<h[12][^>]*>[^<]*<br\s*/?>\s*<(?:em|i)\b[^>]*>", cleaned, re.IGNORECASE):
                add("REFLEX", "R05_ITALIC_SPLIT_HEADLINE", rel, line_of(cleaned, m_it.start()),
                    "主标题使用了 `<br><em>` 折行斜体拼接套路。",
                    "保持主标题字体气质统一完整，不要刻意把半句劈成斜体强调。",
                    m_it.group(0), waived=("R05" in waivers))

            # R08: Decorative 01 / 02 / 03 numbering
            num_matches = list(re.finditer(r">\s*(?:\[\s*)?0[1-4](?:\s*/\s*0[3-6]\s*\])?\s*<", cleaned))
            if len(num_matches) >= 3:
                add("REFLEX", "R08_DECORATIVE_NUMBERING", rel, line_of(cleaned, num_matches[0].start()),
                    "检测到重复的 `01 / 02 / 03` 装饰性编号前缀。",
                    "除非是严格先后步骤流程，否则去掉无意义的 01/02 装饰编号。",
                    "01 / 02 / 03", waived=("R08" in waivers))

            # R09: Fake LIVE / SCROLL DOWN cue
            for m_fake in re.finditer(r">\s*(?:SCROLL(?:\s+DOWN|\s+TO\s+EXPLORE|\s*↓)?|LIVE(?:\s+NOW)?)\s*<", cleaned):
                add("REFLEX", "R09_FAKE_LIVE_OR_SCROLL_CUE", rel, line_of(cleaned, m_fake.start()),
                    "检测到 AI 惯用装饰语 `SCROLL DOWN` 或伪 `LIVE` 提示。",
                    "直接删除，让首屏构图自然引导视线向下阅读。",
                    m_fake.group(0), waived=("R09" in waivers))

            # R12: Button wall (3+ sibling CTA buttons, excluding role="tab" segmented tabs)
            btn_wall_re = re.compile(
                r"(?:<(?:a|button)\b(?![^>]*\brole\s*=\s*[\"']tab[\"'])[^>]*" + attr_cls + r"=\s*[\"'][^\"']*\b(?:btn|button|cta)\b[^\"']*[\"'][^>]*>[\s\S]{0,120}?</(?:a|button)>\s*){3,}",
                re.IGNORECASE,
            )
            for m_btns in btn_wall_re.finditer(cleaned):
                add("REFLEX", "R12_BUTTON_WALL", rel, line_of(cleaned, m_btns.start()),
                    "同一区块连续堆砌了 3 个以上平级按钮（按钮墙）。",
                    "每个内容区块最多保留 1 个主 CTA 按钮，模式/筛选切换改用分段控件（`role=\"tablist\"`）或标签页。",
                    m_btns.group(0)[:90], waived=("R12" in waivers))

            # P01 & P07 on full HTML documents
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

                # P07: Synchronous render-blocking Google Fonts <link> outside <noscript>
                no_noscript = re.sub(r"<noscript[^>]*>[\s\S]*?</noscript>", lambda m: "\n" * m.group(0).count("\n"), cleaned, flags=re.IGNORECASE)
                for m_gf in re.finditer(r"<link\b[^>]*fonts\.googleapis\.com[^>]*>", no_noscript, re.IGNORECASE):
                    tag_str = m_gf.group(0)
                    if re.search(r"rel\s*=\s*[\"']stylesheet[\"']", tag_str, re.IGNORECASE) and not re.search(r"media\s*=\s*[\"']print[\"']", tag_str, re.IGNORECASE):
                        add("FINISH", "P07_RENDER_BLOCKING_WEB_FONT", rel, line_of(no_noscript, m_gf.start()),
                            "同步加载 `fonts.googleapis.com` 样式表，在国内网络或离线演示时会阻塞首屏渲染长达 20 秒。",
                            "在 `<link>` 上添加 `media=\"print\" onload=\"this.media='all'\"` 并配 `<noscript>` 回退，实现 0ms 秒开。",
                            tag_str[:100], waived=("P07" in waivers))

        # 8) Visible copy & data string checks (HTML/JSX/Vue + JS/TS data files)
        if is_code_with_copy:
            for ln, txt in extract_visible_text(cleaned, ext):
                if re.search(r"[\u4e00-\u9fff]", txt):
                    has_cjk_text = True
                tl = txt.lower()
                for bw in AI_BUZZWORDS:
                    if bw in tl:
                        add("FLOOR", "F07_AI_BUZZWORD_COPY", rel, ln,
                            f"文案中出现典型 AI 空洞套话：`{bw}`。",
                            "替换为具体的材质、动作、事实或用户可直接感知的结果。",
                            txt[:100])
                        break
                mm = FAKE_METRIC_RE.search(txt)
                if mm:
                    add("FLOOR", "F08_FAKE_METRIC_SLOP", rel, ln,
                        f"检测到疑似编造的 AI 模板指标：`{mm.group(0)}`。",
                        "删除未经证实的夸大数字，改用真实参数或真实产品特性描述。",
                        txt[:100])
                em_dash_count += len(re.findall(r"—+", txt))
                glued_arrow_count += len(re.findall(r"[\u4e00-\u9fffA-Za-z0-9]\s*[→↗]", txt))

    # Project-level checks
    report_file = first_html_rel or (files[0].name if files else "project")

    if has_any_css and not has_design_tokens:
        add("FLOOR", "F13_NO_DESIGN_TOKENS", report_file, 1,
            "样式表未在 `:root`（或 `@theme`）中声明设计令牌（CSS 变量）。",
            "将背景、表面、墨色、强调色（含 `--accent-ink`）、字体、字号和圆角统一收口到 `:root` 变量中。",
            ":root { --bg: ...; --ink: ...; }")

    if has_animations and not has_reduced_motion:
        add("FLOOR", "F05_NO_REDUCED_MOTION", report_file, 1,
            "页面存在动效或过渡，但缺少 `@media (prefers-reduced-motion: reduce)` 无障碍降级。",
            "添加 `@media (prefers-reduced-motion: reduce)` 规则关闭或缩短动效。",
            "@media (prefers-reduced-motion: reduce)")

    if has_interactive and has_any_css and not has_focus_visible:
        add("FLOOR", "F06_NO_FOCUS_VISIBLE", report_file, 1,
            "存在可交互控件，但缺少清晰的 `:focus-visible`（或 `focus-visible:`）键盘聚焦样式。",
            "添加 `:where(a, button, input, select, textarea):focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }`。",
            ":focus-visible")

    if backdrop_count >= 4:
        add("REFLEX", "R15_EXCESSIVE_GLASSMORPHISM", report_file, 1,
            f"全站过度滥用毛玻璃模糊（检测到 {backdrop_count} 处 `backdrop-filter: blur` / `backdrop-blur`）。",
            "克制使用毛玻璃（最多仅保留滚动导航栏 1 处），其余区块改用清晰实色表面与 1px 细线。",
            f"backdrop-filter x {backdrop_count}", waived=("R15" in all_waivers))

    if em_dash_count >= 6:
        add("REFLEX", "R11_EM_DASH_OVERUSE", report_file, 1,
            f"正文频繁使用长破折号（共 {em_dash_count} 处 `—` / `——`），带有明显大模型写作腔。",
            "改用干净的句号、逗号或直接拆成简洁短句。",
            f"em-dash x {em_dash_count}", waived=("R11" in all_waivers))

    if glued_arrow_count >= 4:
        add("REFLEX", "R14_GLUED_ARROW_LINK", report_file, 1,
            f"链接/按钮文案反复拼接箭头符号（共 {glued_arrow_count} 处 `→`/`↗`）。",
            "去掉文案中硬粘的字符箭头，仅在必要时用极细 SVG 图标或在 hover 时微动。",
            f"arrows x {glued_arrow_count}", waived=("R14" in all_waivers))

    if has_cjk_text and has_any_css and not has_cjk_font:
        add("FINISH", "P02_MISSING_CJK_FONT_FALLBACK", report_file, 1,
            "检测到中文页面内容，但字体栈中未显式指定优雅的中文字体（如 Noto Sans SC / Noto Serif SC / PingFang SC / STZhongsong）。",
            "在 `--font-display` 与 `--font-body` 中补充 Windows + macOS 双端中文字体回退栈。",
            "font-family", waived=("P02" in all_waivers))

    if font_families_seen and all(
        (re.search(r"\binter\b(?!\s+tight)", f) or "roboto" in f or "arial" in f)
        and not re.search(r"(?<!sans-)serif|grotesk|jakarta|manrope|archivo|dm sans|plex|sf pro|fraunces|newsreader|cormorant|instrument", f)
        for f in font_families_seen
    ):
        add("REFLEX", "R10_DEFAULT_INTER_ONLY", report_file, 1,
            "全站仅使用了默认 `Inter` / `Roboto` / `Arial`，缺乏品牌专属字体辨识度。",
            "按品牌气质挑选有性格的主字体（如 SF Pro / Plus Jakarta Sans / Cormorant Garamond / Archivo / Noto Serif SC）。",
            next(iter(font_families_seen))[:80], waived=("R10" in all_waivers))

    if has_any_css and not has_media_query:
        add("FINISH", "P06_MISSING_MEDIA_QUERY_RESPONSIVE", report_file, 1,
            "未检测到响应式断点（`@media` 或响应式工具类），移动端极易崩版。",
            "补充至少一组移动端断点（如 `@media (max-width: 768px)`）并在 390×844 下实测。",
            "@media (max-width: 768px)", waived=("P06" in all_waivers))

    if literal_hex_outside_root > 12 and has_design_tokens:
        add("FINISH", "P05_LITERAL_COLOR_LEAK", report_file, 1,
            f"在设计令牌定义之外仍散落了 {literal_hex_outside_root} 处硬编码色值。",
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

    score = 100
    counts = {"FLOOR": 0, "REFLEX": 0, "FINISH": 0, "WAIVED": 0}
    for item in findings:
        if item["waived"]:
            counts["WAIVED"] += 1
            continue
        t = item["tier"]
        counts[t] += 1
        score -= 12 if t == "FLOOR" else (5 if t == "REFLEX" else 2)
    score = max(0, score)

    verdict = "FAIL" if counts["FLOOR"] > 0 else ("PASS" if score >= 92 else "NEEDS_POLISH")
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
        "rulesChecked": 41,
        "score": score,
        "grade": grade,
        "verdict": verdict,
        "counts": counts,
        "findings": findings,
    }


def _pick_scaffold_moves(brand: dict[str, Any]) -> tuple[dict[str, Any], dict[str, Any]]:
    moves = brand.get("motion", {}).get("signatureMoves", [])
    hero_move = next((m for m in moves if m.get("slot") == "hero"), None) or (
        moves[0] if moves else {"id": "hero-settle", "name": "首屏定格", "trigger": "首屏入场", "easing": brand["motion"]["easing"], "duration": "480ms", "elements": "首屏主体"}
    )
    scroll_move = next((m for m in moves if m.get("slot") == "scroll"), None) or (
        moves[1] if len(moves) > 1 else {"id": "scroll-rise", "name": "章节轻浮", "trigger": "滚动入视口", "easing": brand["motion"]["easing"], "duration": "420ms", "elements": "正文区块"}
    )
    return hero_move, scroll_move


def _build_scaffold_motion_css(brand: dict[str, Any], hero_move: dict[str, Any], scroll_move: dict[str, Any]) -> str:
    h_dur, h_ease = hero_move["duration"], hero_move["easing"]
    s_dur, s_ease = scroll_move["duration"], scroll_move["easing"]
    h_preset = hero_move.get("preset", "focal-push")
    s_preset = scroll_move.get("preset", "crisp-rise")

    hero_templates = {
        "ink-veil": f"""/* Signature Motion #1 ({hero_move['name']}) | {hero_move['trigger']} | {h_dur} */
.bc-hero-motion {{ position: relative; overflow: hidden; }}
.bc-hero-motion::before {{ content: ""; position: absolute; inset: 0; pointer-events: none; background: radial-gradient(68% 72% at 24% 38%, var(--bg-alt), transparent 72%); transform-origin: center; animation: bcInkVeil {h_dur} {h_ease} both; }}
.bc-hero-motion .hero-inner, .workspace-head.bc-hero-motion > * {{ position: relative; z-index: 1; animation: bcHeroSettle {h_dur} {h_ease} both; }}
@keyframes bcInkVeil {{ from {{ opacity: 0.36; transform: scale(1.045); }} to {{ opacity: 0; transform: scale(1); }} }}
@keyframes bcHeroSettle {{ from {{ opacity: 0.92; transform: translate3d(0, 14px, 0); }} to {{ opacity: 1; transform: translate3d(0, 0, 0); }} }}""",
        "hairline-shimmer": f"""/* Signature Motion #1 ({hero_move['name']}) | {hero_move['trigger']} | {h_dur} */
.bc-hero-motion {{ position: relative; overflow: hidden; }}
.bc-hero-motion::after {{ content: ""; position: absolute; inset: 0 0 auto 0; height: 1px; pointer-events: none; background: linear-gradient(90deg, transparent, var(--accent-on-dark), transparent); animation: bcShimmerSweep {h_dur} {h_ease} both; }}
.bc-hero-motion .hero-inner, .workspace-head.bc-hero-motion > * {{ position: relative; z-index: 1; animation: bcHeroSettle {h_dur} {h_ease} both; }}
@keyframes bcShimmerSweep {{ from {{ opacity: 0.9; transform: translate3d(-100%, 0, 0); }} to {{ opacity: 0; transform: translate3d(110%, 0, 0); }} }}
@keyframes bcHeroSettle {{ from {{ opacity: 0.92; transform: translate3d(0, 12px, 0); }} to {{ opacity: 1; transform: translate3d(0, 0, 0); }} }}""",
        "grid-draw": f"""/* Signature Motion #1 ({hero_move['name']}) | {hero_move['trigger']} | {h_dur} */
.bc-hero-motion {{ position: relative; }}
.bc-hero-motion::after {{ content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 1px; background: var(--ink); transform-origin: left center; animation: bcGridDraw {h_dur} {h_ease} both; }}
@keyframes bcGridDraw {{ from {{ transform: scaleX(0); opacity: 0.6; }} to {{ transform: scaleX(1); opacity: 1; }} }}""",
        "ocean-drift": f"""/* Signature Motion #1 ({hero_move['name']}) | {hero_move['trigger']} | {h_dur} */
.bc-hero-motion {{ position: relative; overflow: hidden; }}
.bc-hero-motion::before {{ content: ""; position: absolute; inset: -16% -8% auto -8%; height: 220px; pointer-events: none; background: linear-gradient(108deg, rgba(0, 105, 217, 0.08), rgba(0, 212, 182, 0.07), transparent 68%); animation: bcOceanDrift {h_dur} {h_ease} both; }}
.bc-hero-motion .hero-inner, .workspace-head.bc-hero-motion > * {{ position: relative; z-index: 1; animation: bcHeroSettle {h_dur} {h_ease} both; }}
@keyframes bcOceanDrift {{ from {{ opacity: 0.55; transform: translate3d(-4%, 0, 0) scale(1.02); }} to {{ opacity: 1; transform: translate3d(0, 0, 0) scale(1); }} }}
@keyframes bcHeroSettle {{ from {{ opacity: 0.92; transform: translate3d(0, 12px, 0); }} to {{ opacity: 1; transform: translate3d(0, 0, 0); }} }}""",
        "detent-lock": f"""/* Signature Motion #1 ({hero_move['name']}) | {hero_move['trigger']} | {h_dur} */
.bc-hero-motion .hero-inner, .workspace-head.bc-hero-motion {{ animation: bcDetentLock {h_dur} {h_ease} both; }}
@keyframes bcDetentLock {{ from {{ opacity: 0.94; transform: translate3d(-10px, 0, 0); }} to {{ opacity: 1; transform: translate3d(0, 0, 0); }} }}""",
        "workspace-mount": f"""/* Signature Motion #1 ({hero_move['name']}) | {hero_move['trigger']} | {h_dur} */
.bc-hero-motion {{ animation: bcWorkspaceMount {h_dur} {h_ease} both; }}
@keyframes bcWorkspaceMount {{ from {{ opacity: 0.92; transform: translate3d(0, 6px, 0); }} to {{ opacity: 1; transform: translate3d(0, 0, 0); }} }}""",
        "focal-push": f"""/* Signature Motion #1 ({hero_move['name']}) | {hero_move['trigger']} | {h_dur} */
.bc-hero-motion .hero-inner, .workspace-head.bc-hero-motion {{ animation: bcFocalPush {h_dur} {h_ease} both; }}
@keyframes bcFocalPush {{ from {{ opacity: 0.92; transform: scale(1.025) translate3d(0, 10px, 0); }} to {{ opacity: 1; transform: scale(1) translate3d(0, 0, 0); }} }}""",
    }
    scroll_keyframes = {
        "hard-cut": "@keyframes bcScrollReveal { from { opacity: 0.92; transform: translate3d(-12px, 0, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }",
        "data-flash": "@keyframes bcScrollReveal { from { opacity: 0.72; transform: translate3d(0, 4px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }",
        "scale-reveal": "@keyframes bcScrollReveal { from { opacity: 0.92; transform: scale(0.975) translate3d(0, 12px, 0); } to { opacity: 1; transform: scale(1) translate3d(0, 0, 0); } }",
        "slow-float": "@keyframes bcScrollReveal { from { opacity: 0.88; transform: translate3d(0, 18px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }",
        "crisp-rise": "@keyframes bcScrollReveal { from { opacity: 0.9; transform: translate3d(0, 14px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }",
    }
    hero_css = hero_templates.get(h_preset, hero_templates["focal-push"])
    scroll_kf = scroll_keyframes.get(s_preset, scroll_keyframes["crisp-rise"])
    scroll_css = f"""/* Signature Motion #2 ({scroll_move['name']}) | {scroll_move['trigger']} | {s_dur} */
.bc-scroll-motion {{ opacity: 1; }}
.bc-scroll-motion.is-inview {{ animation: bcScrollReveal {s_dur} {s_ease} both; }}
{scroll_kf}"""
    return f"{hero_css}\n{scroll_css}"


def build_scaffold_html(
    brief: str,
    forced_id: str | None = None,
    lang: str = "auto",
    title: str | None = None,
    framework: str = "html",
) -> dict[str, Any]:
    matched = match_brand(brief, forced_id=forced_id, lang=lang)
    b = matched["selected"]
    det_lang = matched["language"]
    mode = matched["inferredMode"]
    tokens_css = matched["cssTokens"].strip()
    html_lang = "zh-CN" if det_lang == "zh" else "en"
    page_title = title or (brief.strip()[:28] if brief and brief.strip() else (b["zhName"] if det_lang == "zh" else b["name"]))
    is_zh = det_lang == "zh"
    is_dark = b["theme"] == "dark"
    hero_move, scroll_move = _pick_scaffold_moves(b)
    motion_css = _build_scaffold_motion_css(b, hero_move, scroll_move)

    cta_bg = "var(--accent)" if is_dark else "var(--ink)"
    cta_fg = "var(--accent-ink)" if is_dark else "var(--ink-on-dark)"

    style_rules = f"""{tokens_css}

{motion_css}

.container {{ width: 100%; max-width: var(--container-max); margin-inline: auto; padding-inline: clamp(20px, 4.5vw, 56px); }}
.bar {{ position: sticky; top: 0; z-index: 30; border-bottom: 1px solid var(--hairline); background: var(--bg); }}
.bar-inner {{ display: flex; align-items: center; justify-content: space-between; height: {"58px" if mode == "operate" else "68px"}; gap: 20px; }}
.wordmark {{ font-family: var(--font-display); font-size: 1.2rem; font-weight: 600; color: var(--ink); text-decoration: none; letter-spacing: 0.01em; }}
.nav {{ display: flex; align-items: center; gap: 28px; font-size: var(--text-sm); }}
.nav a {{ color: var(--ink-muted); text-decoration: none; transition: color var(--dur-craft) var(--ease-craft); }}
.nav a:hover {{ color: var(--ink); }}
.hero {{ padding-block: clamp(72px, 12vh, 144px); }}
.hero-inner {{ max-width: 780px; }}
h1 {{ margin: 0; font-family: var(--font-display); font-size: var(--text-hero); letter-spacing: var(--tracking-hero); line-height: {"1.2" if is_zh else "1.06"}; text-wrap: balance; }}
h2 {{ margin: 0 0 18px; font-family: var(--font-display); font-size: var(--text-heading); line-height: 1.3; text-wrap: balance; }}
.lead {{ margin: 22px 0 34px; max-width: 34em; color: var(--ink-muted); }}
.muted {{ margin: 0; color: var(--ink-muted); max-width: 38em; }}
.cta {{ display: inline-flex; align-items: center; justify-content: center; padding: 12px 26px; background: {cta_bg}; color: {cta_fg}; border: 1px solid {cta_bg}; border-radius: var(--radius-pill); font-size: var(--text-sm); font-weight: 500; text-decoration: none; cursor: pointer; transition: opacity var(--dur-craft) var(--ease-craft), transform var(--dur-craft) var(--ease-craft); }}
.cta:hover {{ opacity: 0.88; transform: translateY(-1px); }}
.chapter {{ padding-block: var(--section-gap); border-top: 1px solid var(--hairline); }}
.chapter-grid {{ display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: clamp(28px, 5vw, 76px); align-items: start; }}
.workspace {{ padding-block: 32px 64px; }}
.workspace-head {{ display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 24px; padding-bottom: 16px; }}
.segments {{ display: inline-grid; grid-auto-flow: column; border: 1px solid var(--hairline); border-radius: var(--radius-sm); background: var(--surface); padding: 2px; }}
.seg {{ appearance: none; border: 0; background: transparent; color: var(--ink-muted); padding: 7px 14px; border-radius: var(--radius-sm); font-family: inherit; font-size: var(--text-sm); cursor: pointer; transition: background-color var(--dur-craft) var(--ease-craft), color var(--dur-craft) var(--ease-craft); }}
.seg[aria-selected="true"] {{ background: {cta_bg}; color: {cta_fg}; }}
.panel {{ background: var(--surface); border: 1px solid var(--hairline); border-radius: var(--radius-md); padding: clamp(20px, 3vw, 32px); }}
.ledger {{ width: 100%; border-collapse: collapse; font-size: var(--text-sm); margin-top: 16px; }}
.ledger th, .ledger td {{ text-align: left; padding: 12px 10px; border-bottom: 1px solid var(--hairline); }}
.ledger th {{ color: var(--ink-muted); font-weight: 500; }}
.footer {{ border-top: 1px solid var(--hairline); padding-block: 36px; font-size: var(--text-sm); color: var(--ink-muted); }}
.footer-inner {{ display: flex; flex-wrap: wrap; justify-content: space-between; gap: 16px; }}
@media (max-width: 768px) {{
  .chapter-grid {{ grid-template-columns: minmax(0, 1fr); }}
  .nav {{ gap: 16px; }}
}}"""

    if framework == "react":
        code = f"""import React, {{ useEffect, useState }} from 'react';

const STYLES = `{style_rules}`;

export default function BrandCraftPage() {{
  const [tab, setTab] = useState<'overview' | 'specs'>('overview');
  useEffect(() => {{
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const els = document.querySelectorAll('.bc-scroll-motion');
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => {{
      entries.forEach((e) => {{ if (e.isIntersecting) {{ e.target.classList.add('is-inview'); io.unobserve(e.target); }} }});
    }}, {{ threshold: 0.15 }});
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }}, []);
  return (
    <>
      <style>{{STYLES}}</style>
      <header className="bar">
        <div className="container bar-inner">
          <a className="wordmark" href="#top">{page_title}</a>
          <nav className="nav" aria-label="Primary">
            <a href="#main">{"概览" if is_zh else "Overview"}</a>
            <a href="#details">{"明细" if is_zh else "Details"}</a>
          </nav>
        </div>
      </header>
      <main id="main" className="{ 'container workspace' if mode in ('operate', 'read') else '' }">
        {f'''<div className="workspace-head bc-hero-motion" data-bc-motion-hero="{hero_move['id']}">
          <h1>{page_title}</h1>
          <div className="segments" role="tablist" aria-label="View mode">
            <button type="button" role="tab" className="seg" aria-selected={{tab === 'overview'}} onClick={{() => setTab('overview')}}>{"实时视图" if is_zh else "Live view"}</button>
            <button type="button" role="tab" className="seg" aria-selected={{tab === 'specs'}} onClick={{() => setTab('specs')}}>{"结构明细" if is_zh else "Ledger"}</button>
          </div>
        </div>
        <section className="panel bc-scroll-motion" id="details" data-bc-motion-scroll="{scroll_move['id']}">
          <p className="muted">{{tab === 'overview' ? '{"直接展示真实工作台控件与结构化数据，零营销首屏横幅。" if is_zh else "Direct workspace controls and tabular data with zero marketing hero."}' : '{"切换分段视图查看对齐的等宽参数与历史记录。" if is_zh else "Inspect aligned tabular records and edge states."}'}}</p>
          <p className="tabular-nums">2027 · 01</p>
        </section>''' if mode in ('operate', 'read') else f'''<section className="hero bc-hero-motion" id="top" data-bc-motion-hero="{hero_move['id']}">
          <div className="container hero-inner">
            <h1>{page_title}</h1>
            <p className="lead">{"用一句具体的材质、动作或真实结果替代空洞口号。" if is_zh else "State clearly what the product does and why it matters in one concrete sentence."}</p>
            <a href="#details" className="cta">{"深入了解" if is_zh else "Explore"}</a>
          </div>
        </section>
        <section className="chapter bc-scroll-motion" id="details" data-bc-motion-scroll="{scroll_move['id']}">
          <div className="container chapter-grid">
            <div>
              <h2>{"核心体验与真实细节" if is_zh else "Designed around the actual work"}</h2>
              <p className="muted">{"以留白、1px 结构细线与分段交互承接阅读节奏。" if is_zh else "Use generous spacing, 1px hairlines, and interactive stages."}</p>
            </div>
            <div className="panel">
              <div className="segments" role="tablist" aria-label="Preview">
                <button type="button" role="tab" className="seg" aria-selected={{tab === 'overview'}} onClick={{() => setTab('overview')}}>{"工艺" if is_zh else "Craft"}</button>
                <button type="button" role="tab" className="seg" aria-selected={{tab === 'specs'}} onClick={{() => setTab('specs')}}>{"参数" if is_zh else "Specs"}</button>
              </div>
              <p className="muted tabular-nums" style={{{{ marginTop: '18px' }}}}>{{tab === 'overview' ? '{"在此放入真实摄影画面或可交互画布。" if is_zh else "Place art-directed imagery or an interactive product stage here."}' : '01 · 2027 Edition'}}</p>
            </div>
          </div>
        </section>'''}
      </main>
    </>
  );
}}
"""
        return {"brand": b["id"], "brandName": f"{b['name']} ({b['zhName']})", "language": det_lang, "mode": mode, "framework": "react", "signatureMoves": [hero_move, scroll_move], "html": code}

    if framework == "vue":
        code = f"""<script setup lang="ts">
import {{ onMounted, ref }} from 'vue';
const tab = ref<'overview' | 'specs'>('overview');
onMounted(() => {{
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {{
    entries.forEach((e) => {{ if (e.isIntersecting) {{ e.target.classList.add('is-inview'); io.unobserve(e.target); }} }});
  }}, {{ threshold: 0.15 }});
  document.querySelectorAll('.bc-scroll-motion').forEach((el) => io.observe(el));
}});
</script>

<template>
  <header class="bar">
    <div class="container bar-inner">
      <a class="wordmark" href="#top">{page_title}</a>
      <nav class="nav" aria-label="Primary">
        <a href="#main">{"概览" if is_zh else "Overview"}</a>
        <a href="#details">{"明细" if is_zh else "Details"}</a>
      </nav>
    </div>
  </header>

  <main id="main" class="{'container workspace' if mode in ('operate', 'read') else ''}">
    {f'''<div class="workspace-head bc-hero-motion" data-bc-motion-hero="{hero_move['id']}">
      <h1>{page_title}</h1>
      <div class="segments" role="tablist" aria-label="View mode">
        <button type="button" role="tab" class="seg" :aria-selected="tab === 'overview'" @click="tab = 'overview'">{"实时视图" if is_zh else "Live view"}</button>
        <button type="button" role="tab" class="seg" :aria-selected="tab === 'specs'" @click="tab = 'specs'">{"结构明细" if is_zh else "Ledger"}</button>
      </div>
    </div>
    <section class="panel bc-scroll-motion" id="details" data-bc-motion-scroll="{scroll_move['id']}">
      <p class="muted">{{{{ tab === 'overview' ? '{"直接展示真实工作台控件与结构化数据，零营销首屏横幅。" if is_zh else "Direct workspace controls and tabular data with zero marketing hero."}' : '{"对齐等宽参数与完整空态处理。" if is_zh else "Aligned tabular records and clean empty states."}' }}}}</p>
      <p class="tabular-nums">2027 · 01</p>
    </section>''' if mode in ('operate', 'read') else f'''<section class="hero bc-hero-motion" id="top" data-bc-motion-hero="{hero_move['id']}">
      <div class="container hero-inner">
        <h1>{page_title}</h1>
        <p class="lead">{"用一句具体的材质、动作或真实结果替代空洞口号。" if is_zh else "State clearly what the product does and why it matters in one concrete sentence."}</p>
        <a href="#details" class="cta">{"深入了解" if is_zh else "Explore"}</a>
      </div>
    </section>
    <section class="chapter bc-scroll-motion" id="details" data-bc-motion-scroll="{scroll_move['id']}">
      <div class="container chapter-grid">
        <div>
          <h2>{"核心体验与真实细节" if is_zh else "Designed around the actual work"}</h2>
          <p class="muted">{"以留白、1px 结构细线与分段交互承接阅读节奏。" if is_zh else "Use generous spacing, 1px hairlines, and interactive stages."}</p>
        </div>
        <div class="panel">
          <div class="segments" role="tablist" aria-label="Preview">
            <button type="button" role="tab" class="seg" :aria-selected="tab === 'overview'" @click="tab = 'overview'">{"工艺" if is_zh else "Craft"}</button>
            <button type="button" role="tab" class="seg" :aria-selected="tab === 'specs'" @click="tab = 'specs'">{"参数" if is_zh else "Specs"}</button>
          </div>
          <p class="muted tabular-nums" style="margin-top: 18px">{{{{ tab === 'overview' ? '{"在此放入真实摄影画面或可交互画布。" if is_zh else "Place art-directed imagery or an interactive product stage here."}' : '01 · 2027 Edition' }}}}</p>
        </div>
      </div>
    </section>'''}
  </main>
</template>

<style>
{style_rules}
</style>
"""
        return {"brand": b["id"], "brandName": f"{b['name']} ({b['zhName']})", "language": det_lang, "mode": mode, "framework": "vue", "signatureMoves": [hero_move, scroll_move], "html": code}

    # Default: Standalone HTML5 with non-blocking Google Fonts & 2 runnable signature motions
    if mode in ("operate", "read"):
        main_block = f"""  <header class="bar">
    <div class="container bar-inner">
      <a class="wordmark" href="#workspace">{page_title}</a>
      <nav class="nav" aria-label="Primary">
        <a href="#workspace">{"概览" if is_zh else "Overview"}</a>
        <a href="#details">{"明细" if is_zh else "Details"}</a>
      </nav>
    </div>
  </header>
  <main id="workspace" class="container workspace">
    <div class="workspace-head bc-hero-motion" data-bc-motion-hero="{hero_move['id']}">
      <h1>{page_title}</h1>
      <div class="segments" role="tablist" aria-label="{"视图切换" if is_zh else "View switcher"}">
        <button type="button" role="tab" class="seg" aria-selected="true" data-view="active">{"活跃条目" if is_zh else "Active"}</button>
        <button type="button" role="tab" class="seg" aria-selected="false" data-view="archive">{"归档记录" if is_zh else "Archived"}</button>
      </div>
    </div>
    <section class="panel bc-scroll-motion" id="details" data-bc-motion-scroll="{scroll_move['id']}" aria-label="Workspace">
      <p class="muted" id="viewSummary">{"在此填入真实工作台控件、结构化数据表或阅读正文，彻底跳过营销首屏横幅。" if is_zh else "Place live workspace controls, structured tables, or editorial content here with zero marketing hero."}</p>
      <table class="ledger tabular-nums">
        <thead>
          <tr><th>{"项目" if is_zh else "Item"}</th><th>{"状态" if is_zh else "State"}</th><th>{"更新时间" if is_zh else "Updated"}</th></tr>
        </thead>
        <tbody>
          <tr><td>{page_title}</td><td>{"就绪" if is_zh else "Ready"}</td><td>2027-01-02</td></tr>
        </tbody>
      </table>
    </section>
  </main>"""
    else:
        main_block = f"""  <header class="bar">
    <div class="container bar-inner">
      <a class="wordmark" href="#top">{page_title}</a>
      <nav class="nav" aria-label="Primary">
        <a href="#chapter">{"理念" if is_zh else "Craft"}</a>
        <a href="#details">{"参数" if is_zh else "Specs"}</a>
      </nav>
    </div>
  </header>
  <main id="top">
    <section class="hero bc-hero-motion" data-bc-motion-hero="{hero_move['id']}">
      <div class="container hero-inner">
        <h1>{page_title}</h1>
        <p class="lead">{"用一句具体的材质、动作或结果替代空洞口号。" if is_zh else "Replace this line with one concrete sentence stating what the product does and why it matters."}</p>
        <a href="#chapter" class="cta">{"深入了解" if is_zh else "Explore"}</a>
      </div>
    </section>
    <section class="chapter bc-scroll-motion" id="chapter" data-bc-motion-scroll="{scroll_move['id']}">
      <div class="container chapter-grid">
        <div>
          <h2>{"核心体验与真实细节" if is_zh else "Designed around the actual work"}</h2>
          <p class="muted">{"以留白、1px 细线与真实视觉画面承接阅读节奏，拒绝三列套娃卡片。" if is_zh else "Use generous spacing, 1px structural hairlines, and bespoke visuals instead of generic 3-column card rows."}</p>
        </div>
        <div class="panel" id="details">
          <div class="segments" role="tablist" aria-label="{"切换参数视图" if is_zh else "Preview mode"}">
            <button type="button" role="tab" class="seg" aria-selected="true" data-view="craft">{"材质与工艺" if is_zh else "Materials"}</button>
            <button type="button" role="tab" class="seg" aria-selected="false" data-view="spec">{"精确参数" if is_zh else "Dimensions"}</button>
          </div>
          <p class="muted tabular-nums" id="viewSummary" style="margin-top: 18px">{"此处放置真实配图、交互工作台或精确参数表（2027 批次）。" if is_zh else "Place art-directed photography, interactive product canvas, or a crisp tabular specification ledger here (2027)."}</p>
        </div>
      </div>
    </section>
  </main>"""

    font_links = build_font_link_html(b["typography"]["googleFonts"])
    html = f"""<!DOCTYPE html>
<html lang="{html_lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{page_title}</title>
{font_links}
  <style>
{style_rules}
  </style>
</head>
<body>
{main_block}
  <footer class="footer">
    <div class="container footer-inner">
      <span>{page_title}</span>
      <span class="tabular-nums">2027</span>
    </div>
  </footer>
  <script>
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReducedMotion && 'IntersectionObserver' in window) {{
      const io = new IntersectionObserver((entries) => {{
        entries.forEach((entry) => {{
          if (entry.isIntersecting) {{
            entry.target.classList.add('is-inview');
            io.unobserve(entry.target);
          }}
        }});
      }}, {{ threshold: 0.15 }});
      document.querySelectorAll('.bc-scroll-motion').forEach((el) => io.observe(el));
    }}
    document.querySelectorAll('.seg').forEach((btn) => {{
      btn.addEventListener('click', () => {{
        document.querySelectorAll('.seg').forEach((b) => b.setAttribute('aria-selected', 'false'));
        btn.setAttribute('aria-selected', 'true');
        if (!prefersReducedMotion) {{
          const panel = document.getElementById('details');
          if (panel && panel.classList.contains('bc-scroll-motion')) {{
            panel.classList.remove('is-inview');
            void panel.offsetWidth;
            panel.classList.add('is-inview');
          }}
        }}
      }});
    }});
  </script>
</body>
</html>
"""
    return {
        "brand": b["id"],
        "brandName": f"{b['name']} ({b['zhName']})",
        "language": det_lang,
        "mode": mode,
        "framework": "html",
        "signatureMoves": [hero_move, scroll_move],
        "html": html,
    }


def inspect_project_context(target: Path, files: list[Path]) -> dict[str, Any]:
    exts = {f.suffix.lower() for f in files}
    has_tw = False
    base_dir = target if target.is_dir() else target.parent
    for tw in ("tailwind.config.js", "tailwind.config.ts", "tailwind.config.mjs", "tailwind.config.cjs"):
        if (base_dir / tw).is_file():
            has_tw = True
    headings: list[str] = []
    nav_items: list[str] = []
    title_text = ""

    for f in files[:12]:
        txt = f.read_text(encoding="utf-8", errors="replace")
        if "@theme" in txt or "tailwindcss" in txt:
            has_tw = True
        if not title_text:
            mt = re.search(r"<title[^>]*>([^<]+)</title>", txt, re.IGNORECASE)
            if mt:
                title_text = mt.group(1).strip()
        for mh in re.finditer(r"<h[1-3][^>]*>([\s\S]{1,120}?)</h[1-3]>", txt, re.IGNORECASE):
            plain = re.sub(r"<[^>]+>", " ", mh.group(1))
            plain = re.sub(r"\s+", " ", plain).strip()
            if plain and plain not in headings and len(headings) < 10:
                headings.append(plain)
        for mn in re.finditer(r"<nav\b[^>]*>([\s\S]{1,800}?)</nav>", txt, re.IGNORECASE):
            for ma in re.finditer(r"<a\b[^>]*>([^<]{1,40})</a>", mn.group(1), re.IGNORECASE):
                item = ma.group(1).strip()
                if item and item not in nav_items and len(nav_items) < 8:
                    nav_items.append(item)

    if ".tsx" in exts or ".jsx" in exts:
        stack = "React (JSX/TSX)" + (" + Tailwind CSS" if has_tw else "")
    elif ".vue" in exts:
        stack = "Vue 3 SFC" + (" + Tailwind CSS" if has_tw else "")
    elif ".svelte" in exts:
        stack = "Svelte" + (" + Tailwind CSS" if has_tw else "")
    elif ".astro" in exts:
        stack = "Astro" + (" + Tailwind CSS" if has_tw else "")
    else:
        stack = "HTML / CSS / JS" + (" + Tailwind CSS" if has_tw else "")

    return {
        "stack": stack,
        "usesTailwind": has_tw,
        "title": title_text,
        "headings": headings,
        "navItems": nav_items,
    }


def redesign_plan(target_path: str, brief: str | None = None, forced_id: str | None = None, lang: str = "auto") -> dict[str, Any]:
    target = Path(target_path).resolve()
    audit_res = audit_target(target_path)
    files = collect_files(target)
    ctx = inspect_project_context(target, files)
    inferred_text = " ".join(filter(None, [brief, ctx["title"], " ".join(ctx["headings"][:3])]))
    effective_brief = inferred_text.strip() or target.stem.replace("-", " ").replace("_", " ")
    token_target = "tailwind-v4" if ctx["usesTailwind"] else "css"
    match_res = match_brand(effective_brief, forced_id=forced_id, lang=lang, token_target=token_target)
    return {
        "target": audit_res["target"],
        "projectContext": ctx,
        "currentScore": audit_res["score"],
        "currentGrade": audit_res["grade"],
        "currentVerdict": audit_res["verdict"],
        "audit": audit_res,
        "targetBrand": match_res,
    }


# ---------------------------------------------------------------------------
# Live Headless Browser Pixel, Geometry & Contrast Verifier (`verify`)
# ---------------------------------------------------------------------------

BROWSER_PROBE_JS = """
(mode) => {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const docWidth = document.documentElement.scrollWidth;
  const issues = [];

  const parseRgba = (str) => {
    if (!str) return [0, 0, 0, 0];
    const m = str.match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([0-9.]+))?\\)/);
    if (!m) return [0, 0, 0, 0];
    return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])];
  };

  const effectiveBg = (el) => {
    const layers = [];
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const cs = getComputedStyle(cur);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') {
        return null; // Skip gradient/photo containers where pixel background varies
      }
      const rgba = parseRgba(cs.backgroundColor);
      if (rgba[3] > 0) {
        layers.push(rgba);
        if (rgba[3] >= 0.99) break;
      }
      cur = cur.parentElement;
    }
    let base = [255, 255, 255];
    for (let i = layers.length - 1; i >= 0; i--) {
      const [r, g, b, a] = layers[i];
      base = [
        Math.round(r * a + base[0] * (1 - a)),
        Math.round(g * a + base[1] * (1 - a)),
        Math.round(b * a + base[2] * (1 - a)),
      ];
    }
    return base;
  };

  const lum = ([r, g, b]) => {
    const f = (v) => {
      const s = v / 255;
      return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };

  const contrast = (fg, bg) => {
    const l1 = lum(fg);
    const l2 = lum(bg);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };

  // V02: Horizontal overflow
  if (docWidth > vw + 1) {
    issues.push({
      code: 'V02_HORIZONTAL_OVERFLOW',
      message: `视口 ${vw}x${vh} 出现横向溢出（scrollWidth=${docWidth}px > ${vw}px）。`,
      fix: '检查超出视口宽度的定宽元素、100vw 或未设置 minmax(0, 1fr) 的网格列。'
    });
  }

  // V03: Broken images
  for (const img of document.querySelectorAll('img')) {
    const rect = img.getBoundingClientRect();
    const cs = getComputedStyle(img);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    if (!img.complete || img.naturalWidth === 0) {
      issues.push({
        code: 'V03_BROKEN_IMAGE_RENDER',
        message: `图片渲染失败或尺寸为 0：${img.getAttribute('src') || '<empty>'}`,
        fix: '确认图片路径可访问、格式有效且本地静态服务器根目录正确。'
      });
    }
  }

  // V04: Wrapped desktop navbar
  if (vw >= 1200) {
    const nav = document.querySelector('header nav, .site-nav, .nav');
    if (nav) {
      const links = [...nav.querySelectorAll('a, button')].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(el).display !== 'none';
      });
      if (links.length >= 2) {
        const tops = links.map((el) => Math.round(el.getBoundingClientRect().top + el.getBoundingClientRect().height / 2));
        const spread = Math.max(...tops) - Math.min(...tops);
        if (spread > 26) {
          issues.push({
            code: 'V04_WRAPPED_DESKTOP_NAV',
            message: `桌面端顶栏导航发生多行折行（垂直错位 ${spread}px）。`,
            fix: '精简顶栏导航项数量或间距，确保桌面端顶栏保持紧凑单行。'
          });
        }
      }
    }
  }

  // V05: Primary H1 visibility at rest
  const h1 = document.querySelector('h1');
  if (h1) {
    const cs = getComputedStyle(h1);
    const r = h1.getBoundingClientRect();
    if (Number(cs.opacity) < 0.15 || cs.visibility === 'hidden' || r.height < 8) {
      issues.push({
        code: 'V05_HIDDEN_HERO_HEADLINE',
        message: '首屏主标题 <h1> 在初始静止态不可见（opacity 过低或高度为 0）。',
        fix: '确保主标题在无滚动触发时默认清晰可见（Visible At Rest）。'
      });
    }
  }

  // V06 & V07: Above-the-fold tiny text + real rendered WCAG contrast check
  let tinyFlagged = false;
  let contrastFlagged = false;
  const textEls = document.querySelectorAll('h1, h2, h3, p, a, button, th, td, dt, dd');
  for (const el of textEls) {
    const txt = (el.innerText || '').trim();
    if (!txt) continue;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.2) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) continue;
    const fs = parseFloat(cs.fontSize || '16');

    if (!tinyFlagged && r.top >= 0 && r.bottom <= vh && fs < 12) {
      issues.push({
        code: 'V06_TINY_ABOVE_FOLD_TEXT',
        message: `首屏存在小于 12px 的蚂蚁字（实测 ${fs.toFixed(1)}px：“${txt.slice(0, 24)}”）。`,
        fix: '首屏文字字号至少保持在 13px（0.8125rem）以上。'
      });
      tinyFlagged = true;
    }

    if (!contrastFlagged && r.top < vh * 2.5) {
      const bg = effectiveBg(el);
      const fgRgba = parseRgba(cs.color);
      if (bg && fgRgba[3] >= 0.75) {
        const cr = contrast(fgRgba.slice(0, 3), bg);
        const isLarge = fs >= 24 || (fs >= 18.66 && Number(cs.fontWeight) >= 700);
        const minReq = isLarge ? 3.0 : 4.2;
        if (cr < minReq) {
          issues.push({
            code: 'V07_LOW_RENDERED_CONTRAST',
            message: `真实渲染对比度不足（${cr.toFixed(2)}:1 < ${minReq}:1）：“${txt.slice(0, 26)}”`,
            fix: '加深文字颜色或改用高对比令牌（按钮文字请使用 var(--accent-ink)）。'
          });
          contrastFlagged = true;
        }
      }
    }
  }

  // V08: Operate mode hero bloat check
  if (mode === 'operate' && vw >= 1200) {
    const ctrl = document.querySelector('table, input, select, textarea, [role="tablist"], canvas, form');
    if (ctrl) {
      const r = ctrl.getBoundingClientRect();
      if (r.top > 480) {
        issues.push({
          code: 'V08_OPERATE_MODE_HERO_BLOAT',
          message: `工具/工作台模式（operate）首屏控件被推到了 y=${Math.round(r.top)}px 以下，疑似误加了营销大横幅。`,
          fix: 'Operate 模式应跳过营销 Hero，在 y=0 顶栏下方直接进入可用工作台与数据表。'
        });
      }
    }
  }

  return { vw, vh, scrollWidth: docWidth, scrollHeight: document.documentElement.scrollHeight, issues };
}
"""


class _QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args: Any) -> None:  # noqa: A002
        pass


class _ReusableThreadingServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def verify_target(
    target_or_url: str,
    out_dir: str | None = None,
    mode: str = "auto",
) -> dict[str, Any]:
    try:
        from playwright.sync_api import sync_playwright  # type: ignore
    except Exception as exc:
        return {
            "available": False,
            "verdict": "SKIPPED",
            "reason": f"本机 Python 环境未安装 Playwright（{exc}）。静态 41 项审计仍可独立使用。",
            "issues": [],
            "screenshots": [],
            "visualChecklist": VISUAL_CHECKLIST,
        }

    is_url = target_or_url.startswith(("http://", "https://"))
    server = None
    url = target_or_url

    if not is_url:
        p = Path(target_or_url).resolve()
        if not p.exists():
            raise FileNotFoundError(f"Path not found: {p}")
        if p.is_file():
            serve_root = p.parent
            rel_entry = p.name
        else:
            serve_root = p
            if (p / "index.html").is_file():
                rel_entry = "index.html"
            else:
                htmls = sorted(p.rglob("*.html"))
                if not htmls:
                    raise ValueError(f"No .html entry found under {p} (for React/Vite/Next projects, pass the dev server URL or built dist/ folder).")
                rel_entry = str(htmls[0].relative_to(p)).replace("\\", "/")

        handler = functools.partial(_QuietHandler, directory=str(serve_root))
        server = _ReusableThreadingServer(("127.0.0.1", 0), handler)
        port = server.server_address[1]
        threading.Thread(target=server.serve_forever, daemon=True).start()
        encoded_rel = "/".join(urllib.parse.quote(seg) for seg in rel_entry.split("/"))
        url = f"http://127.0.0.1:{port}/{encoded_rel}"

    screenshots: list[str] = []
    all_issues: list[dict[str, Any]] = []
    console_errors: list[str] = []
    viewports_summary: dict[str, Any] = {}

    try:
        with sync_playwright() as pw:
            browser = None
            for ch in ("msedge", "chrome", None):
                try:
                    browser = pw.chromium.launch(channel=ch, headless=True) if ch else pw.chromium.launch(headless=True)
                    break
                except Exception:
                    continue
            if browser is None:
                return {
                    "available": False,
                    "verdict": "SKIPPED",
                    "reason": "未找到可用的无头浏览器（Microsoft Edge / Chrome / Chromium）。",
                    "issues": [],
                    "screenshots": [],
                    "visualChecklist": VISUAL_CHECKLIST,
                }

            try:
                out_path = Path(out_dir).resolve() if out_dir else None
                if out_path:
                    out_path.mkdir(parents=True, exist_ok=True)

                for label, vw, vh in [("desktop", 1440, 900), ("mobile", 390, 844)]:
                    ctx = browser.new_context(viewport={"width": vw, "height": vh}, device_scale_factor=2)
                    page = ctx.new_page()

                    # Prevent unreachable external Google Fonts from stalling headless verification in Mainland China
                    def handle_font_route(route: Any) -> None:
                        req_url = route.request.url
                        if "fonts.googleapis.com" in req_url or "fonts.gstatic.com" in req_url:
                            route.abort()
                        else:
                            route.continue_()

                    page.route("**/*", handle_font_route)
                    page.on("pageerror", lambda err: console_errors.append(f"[{label}] Uncaught error: {err}"))
                    page.on("console", lambda msg: console_errors.append(f"[{label}] console.error: {msg.text}") if msg.type == "error" and "ERR_FAILED" not in msg.text else None)

                    page.goto(url, wait_until="load", timeout=15000)
                    page.wait_for_timeout(250)

                    probe = page.evaluate(BROWSER_PROBE_JS, mode)
                    viewports_summary[label] = {
                        "viewport": f"{vw}x{vh}",
                        "scrollWidth": probe["scrollWidth"],
                        "scrollHeight": probe["scrollHeight"],
                    }
                    for iss in probe["issues"]:
                        iss["viewport"] = label
                        all_issues.append(iss)

                    if out_path:
                        if label == "desktop":
                            p_hero = out_path / "desktop-hero.png"
                            page.screenshot(path=str(p_hero), full_page=False)
                            screenshots.append(str(p_hero))
                            total_h = probe["scrollHeight"]
                            if total_h > vh * 1.35:
                                mid_y = min(max(int(vh * 0.85), int(total_h * 0.42)), max(0, total_h - vh))
                                page.evaluate(f"window.scrollTo(0, {mid_y})")
                                page.wait_for_timeout(150)
                                p_mid = out_path / "desktop-mid.png"
                                page.screenshot(path=str(p_mid), full_page=False)
                                screenshots.append(str(p_mid))
                            if total_h > vh * 2.1:
                                foot_y = max(0, total_h - vh)
                                page.evaluate(f"window.scrollTo(0, {foot_y})")
                                page.wait_for_timeout(150)
                                p_foot = out_path / "desktop-footer.png"
                                page.screenshot(path=str(p_foot), full_page=False)
                                screenshots.append(str(p_foot))
                        else:
                            p_mob = out_path / "mobile.png"
                            page.screenshot(path=str(p_mob), full_page=False)
                            screenshots.append(str(p_mob))

                    # V09: Reload under prefers-reduced-motion: reduce to verify initial visibility
                    if label == "desktop":
                        page.emulate_media(reduced_motion="reduce")
                        page.reload(wait_until="domcontentloaded", timeout=15000)
                        page.wait_for_timeout(120)
                        rm_hidden = page.evaluate(
                            """() => {
                              const els = [...document.querySelectorAll('h1, main p')].slice(0, 4);
                              return els.some((el) => {
                                const cs = getComputedStyle(el);
                                const r = el.getBoundingClientRect();
                                return cs.display !== 'none' && r.height > 0 && Number(cs.opacity) < 0.5;
                              });
                            }"""
                        )
                        if rm_hidden:
                            all_issues.append({
                                "viewport": "desktop-reduced-motion",
                                "code": "V09_REDUCED_MOTION_HIDDEN_CONTENT",
                                "message": "在 prefers-reduced-motion: reduce 模式下首次加载时，主标题或首段正文透明度过低/被隐藏。",
                                "fix": "移除依赖动画或 JS 救活才显示文字的 opacity: 0，保证减少动效模式下页面完整可读。",
                            })
                        page.emulate_media(reduced_motion="no-preference")

                    ctx.close()
            finally:
                browser.close()
    finally:
        if server is not None:
            server.shutdown()
            server.server_close()

    for cerr in console_errors:
        all_issues.insert(0, {
            "viewport": "runtime",
            "code": "V01_RUNTIME_ERROR",
            "message": f"浏览器运行时报错：{cerr}",
            "fix": "打开控制台修复对应的 JS 异常或缺失资源引用。",
        })

    verdict = "PASS" if not all_issues else "FAIL"
    return {
        "available": True,
        "target": target_or_url,
        "verdict": verdict,
        "viewports": viewports_summary,
        "issueCount": len(all_issues),
        "issues": all_issues,
        "screenshots": screenshots,
        "visualChecklist": VISUAL_CHECKLIST,
    }


# ---------------------------------------------------------------------------
# Markdown Renderers
# ---------------------------------------------------------------------------

def render_match_md(res: dict[str, Any]) -> str:
    b = res["selected"]
    alts = " / ".join(f"`{x['id']}`（{x['zhName']}）" for x in res["alternatives"])
    cadence = "\n".join(f"  {i+1}. {c}" for i, c in enumerate(b["layoutCadence"]))
    forb = "\n".join(f"  - {x}" for x in b["forbidden"])
    mood_line = f"- **命中情绪词**：{', '.join(f'`{m}`' for m in res['matchedMoods'])}\n" if res.get("matchedMoods") else ""
    moves = b.get("motion", {}).get("signatureMoves", [])
    moves_rows = "\n".join(
        f"| {m['name']} | `{m.get('slot', 'interaction')}` | {m['trigger']} | `{m['easing']}` | `{m['duration']}` | {m['elements']} |"
        for m in moves
    )
    moves_section = (
        f"## 招牌动效清单（构建必用 >= 2 个：首屏 1 + 滚动区 1，纯 CSS/原生 JS 零外库）\n"
        f"| 动效名称 | 槽位 | 触发方式 | 曲线 | 时长 | 适用元素 |\n"
        f"| --- | --- | --- | --- | --- | --- |\n"
        f"{moves_rows}\n\n"
        if moves else ""
    )
    return (
        f"# BrandCraft 自动品牌匹配结果\n\n"
        f"- **需求**：{res['brief']}\n"
        f"- **语言 / 模式**：`{res['language']}` / `{res['inferredMode']}`\n"
        f"{mood_line}"
        f"- **锁定品牌体系**：**{b['name']}（{b['zhName']}）** (`{b['id']}`)\n"
        f"- **选择理由**：{res['selectionReason']}\n"
        f"- **灵感来源**：{', '.join(b['inspiredBy'])}\n"
        f"- **备选风格**：{alts}\n"
        f"- **美学定位**：{b['summary']}\n\n"
        f"## 首屏构图法则\n{b['heroPattern']}\n\n"
        f"## 整页节奏编排\n{cadence}\n\n"
        f"## 文案与动效气质\n"
        f"- **文案口吻**：{b['copyVoice']}\n"
        f"- **基础曲线**：`{b['motion']['easing']}`（`{b['motion']['duration']}`）— {b['motion']['signature']}\n"
        f"- **国内零阻塞字体加载**：\n```html\n{build_font_link_html(b['typography']['googleFonts'])}\n```\n\n"
        f"{moves_section}"
        f"## 本体系硬红线\n{forb}\n\n"
        f"## 开箱即用设计令牌\n```css\n{res['cssTokens'].strip()}\n```\n"
    )


def render_audit_md(res: dict[str, Any]) -> str:
    c = res["counts"]
    lines = [
        "# BrandCraft 去 AI 味质检报告（Sloplint · 41 项全量基准）",
        "",
        f"- **扫描目标**：`{res['target']}`（共 {res['filesScanned']} 个文件）",
        f"- **综合评分**：**{res['score']} / 100**（评级 **{res['grade']}** · 结论 **`{res['verdict']}`**）",
        f"- **问题统计**：红线 FLOOR `{c['FLOOR']}` · 惯性 REFLEX `{c['REFLEX']}` · 精修 FINISH `{c['FINISH']}` · 已豁免 `{c['WAIVED']}`",
        "",
    ]
    if not res["findings"]:
        lines.append("全部 41 项去 AI 味、工艺与动效基准零违规，已达到大师级静态交付底线。")
        return "\n".join(lines) + "\n"

    for tier, title in [
        ("FLOOR", "红线违规（FLOOR · 必须清零）"),
        ("REFLEX", "AI 惯性套路（REFLEX · 强烈建议消除）"),
        ("FINISH", "大师级质感精修（FINISH）"),
    ]:
        items = [f for f in res["findings"] if f["tier"] == tier]
        if not items:
            continue
        lines.append(f"## {title}")
        for it in items:
            tag = " [已豁免]" if it["waived"] else ""
            locs = ", ".join(f"`{x}`" for x in it.get("locations", [f"{it['file']}:{it['line']}"]))
            lines.append(f"- **`{it['code']}`**{tag} {locs} — {it['message']}")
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


def render_redesign_md(res: dict[str, Any]) -> str:
    b = res["targetBrand"]["selected"]
    c = res["audit"]["counts"]
    ctx = res.get("projectContext", {})
    lines = [
        "# BrandCraft 一键旧项目去 AI 味精修方案（Redesign Plan）",
        "",
        f"- **待改造目标**：`{res['target']}`",
        f"- **识别技术栈**：`{ctx.get('stack', 'HTML / CSS')}`",
        f"- **当前工艺分**：**{res['currentScore']} / 100**（评级 **{res['currentGrade']}** · `{res['currentVerdict']}` · 红线 `{c['FLOOR']}` / 惯性 `{c['REFLEX']}` / 精修 `{c['FINISH']}`）",
        f"- **建议升级至**：**{b['name']}（{b['zhName']}）** (`{b['id']}`) · 模式 `{res['targetBrand']['inferredMode']}`",
    ]
    if ctx.get("headings") or ctx.get("navItems"):
        lines.extend(["", "## 需完整保留的原有业务内容清单"])
        if ctx.get("title"):
            lines.append(f"- **页面标题**：{ctx['title']}")
        if ctx.get("navItems"):
            lines.append(f"- **导航结构**：{' / '.join(ctx['navItems'])}")
        if ctx.get("headings"):
            lines.append(f"- **核心章节**：{' · '.join(ctx['headings'])}")

    lines.extend(["", "## 第一步：一次性清除全部 AI 味病灶"])
    unwaived = [it for it in res["audit"]["findings"] if not it["waived"]]
    if not unwaived:
        lines.append("- 当前代码无机械规则违规，可直接按下方品牌体系升级视觉张力与排版细节。")
    else:
        for it in unwaived:
            locs = ", ".join(f"`{x}`" for x in it.get("locations", [f"{it['file']}:{it['line']}"]))
            lines.append(f"- **[{it['tier']}] `{it['code']}`** {locs} — {it['message']} → {it['fix']}")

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
        "## 第三步：双阶段验收门禁",
        "1. 代码审计：`brandcraft.py audit <target> --strict` 达到 **95+ 分（S 级 PASS，0 红线）**；",
        "2. 真机像素验收：`brandcraft.py verify <target> --out-dir ./shots` 验证桌面 `1440×900` 与移动 `390×844` 零溢出、零断图、高对比度。",
    ])
    return "\n".join(lines) + "\n"


def render_verify_md(res: dict[str, Any]) -> str:
    checklist = res.get("visualChecklist", VISUAL_CHECKLIST)
    checklist_lines = [
        "",
        "## 智能体截图肉眼自检清单（必查 5 项）",
        "请智能体直接查看桌面端（`1440×900`）与移动端（`390×844`）渲染截图，逐项确认：",
        *[f"- [ ] {item}" for item in checklist],
    ]
    if not res.get("available"):
        return "\n".join([
            "# BrandCraft 真机像素验收（已跳过无头渲染）",
            "",
            f"- **原因**：{res.get('reason')}",
            *checklist_lines,
        ]) + "\n"
    lines = [
        "# BrandCraft 真机无头浏览器像素与几何验收报告",
        "",
        f"- **验收目标**：`{res['target']}`",
        f"- **结论**：**`{res['verdict']}`**（检出问题 `{res['issueCount']}` 项）",
    ]
    for vp_name, vp_info in res.get("viewports", {}).items():
        lines.append(f"- **{vp_name} (`{vp_info['viewport']}`)**：`scrollWidth={vp_info['scrollWidth']}px`, `scrollHeight={vp_info['scrollHeight']}px`")
    if res.get("screenshots"):
        lines.append(f"- **输出实拍截图**：{', '.join(f'`{s}`' for s in res['screenshots'])}")
    lines.append("")
    if not res["issues"]:
        lines.append("桌面端（1440×900）与移动端（390×844）零运行时报错、零横向溢出、零裂图、顶栏单行紧凑且实测文字对比度全部达标。")
    else:
        lines.append("## 检出的真实渲染问题")
        for iss in res["issues"]:
            lines.append(f"- **`{iss['code']}`** [`{iss.get('viewport', 'all')}`] — {iss['message']}")
            lines.append(f"  - 修复建议：{iss['fix']}")
    lines.extend(checklist_lines)
    return "\n".join(lines) + "\n"


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="brandcraft", description="BrandCraft v1.3.0 — World-class anti-AI-slop web design engine.")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_list = sub.add_parser("list", help="List all 12 curated brand design systems")
    p_list.add_argument("--format", choices=["md", "json"], default="md")

    p_match = sub.add_parser("match", help="Auto-match a project brief to the best brand design system")
    p_match.add_argument("brief", nargs="+", help="Describe the website you want to design")
    p_match.add_argument("--brand", default=None, help="Force a specific brand ID")
    p_match.add_argument("--lang", choices=["auto", "zh", "en"], default="auto")
    p_match.add_argument("--target", choices=["css", "tailwind-v4", "tailwind-v3"], default="css")
    p_match.add_argument("--format", choices=["md", "json"], default="md")

    p_tok = sub.add_parser("tokens", help="Emit calibrated CSS or Tailwind design tokens for a brand ID")
    p_tok.add_argument("brand", help="Brand ID (run `list` to view all IDs)")
    p_tok.add_argument("--lang", choices=["zh", "en"], default="zh")
    p_tok.add_argument("--target", choices=["css", "tailwind-v4", "tailwind-v3"], default="css")

    p_aud = sub.add_parser("audit", help="Run 41-rule deterministic Anti-AI-Slop & motion linter on a file or directory")
    p_aud.add_argument("path", help="File or directory to audit")
    p_aud.add_argument("--format", choices=["md", "json"], default="md")
    p_aud.add_argument("--strict", action="store_true", help="Exit with code 2 unless verdict is PASS")

    p_scf = sub.add_parser("scaffold", help="Generate a 100-score Grade-S starter in HTML, React (TSX), or Vue 3 (SFC)")
    p_scf.add_argument("brief", nargs="+", help="Describe the website")
    p_scf.add_argument("--brand", default=None, help="Force a specific brand ID")
    p_scf.add_argument("--lang", choices=["auto", "zh", "en"], default="auto")
    p_scf.add_argument("--title", default=None, help="Explicit page title")
    p_scf.add_argument("--framework", choices=["html", "react", "vue"], default="html")
    p_scf.add_argument("--out", default=None, help="Optional file path to write the starter file")

    p_red = sub.add_parser("redesign", help="Audit an existing page/project and generate a unified brand redesign plan")
    p_red.add_argument("path", help="Existing HTML/React/Vue/project path to redesign")
    p_red.add_argument("--brief", default=None, help="Optional target brief or style direction")
    p_red.add_argument("--brand", default=None, help="Optional explicit target brand ID")
    p_red.add_argument("--lang", choices=["auto", "zh", "en"], default="auto")
    p_red.add_argument("--format", choices=["md", "json"], default="md")

    p_ver = sub.add_parser("verify", help="Run live headless browser (Edge/Chrome) geometry, contrast & screenshot audit")
    p_ver.add_argument("target", help="Local HTML file, project folder, or live URL (e.g. http://localhost:5173)")
    p_ver.add_argument("--out-dir", default=None, help="Optional directory to save desktop & mobile screenshots")
    p_ver.add_argument("--mode", choices=["auto", "persuade", "experience", "read", "operate"], default="auto")
    p_ver.add_argument("--format", choices=["md", "json"], default="md")
    p_ver.add_argument("--strict", action="store_true", help="Exit with code 2 if rendered layout/contrast fails")

    args = parser.parse_args(argv)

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
        res = match_brand(brief, forced_id=args.brand, lang=args.lang, token_target=args.target)
        print(json.dumps(res, ensure_ascii=False, indent=2) if args.format == "json" else render_match_md(res))
        return 0

    if args.cmd == "tokens":
        brands = load_brands()
        brand = next((b for b in brands if b["id"] == args.brand), None)
        if not brand:
            sys.stderr.write(f"Unknown brand ID: {args.brand}\n")
            return 1
        print(build_css_tokens(brand, args.lang, target=args.target))
        return 0

    if args.cmd == "audit":
        res = audit_target(args.path)
        print(json.dumps(res, ensure_ascii=False, indent=2) if args.format == "json" else render_audit_md(res))
        return 2 if (args.strict and res["verdict"] != "PASS") else 0

    if args.cmd == "scaffold":
        res = build_scaffold_html(
            " ".join(args.brief),
            forced_id=args.brand,
            lang=args.lang,
            title=args.title,
            framework=args.framework,
        )
        if args.out:
            out_p = Path(args.out)
            out_p.parent.mkdir(parents=True, exist_ok=True)
            out_p.write_text(res["html"], encoding="utf-8")
            print(f"Wrote BrandCraft starter ({res['brandName']}, mode={res['mode']}, framework={res['framework']}) -> {out_p}")
        else:
            print(res["html"])
        return 0

    if args.cmd == "redesign":
        res = redesign_plan(args.path, brief=args.brief, forced_id=args.brand, lang=args.lang)
        print(json.dumps(res, ensure_ascii=False, indent=2) if args.format == "json" else render_redesign_md(res))
        return 0

    if args.cmd == "verify":
        res = verify_target(args.target, out_dir=args.out_dir, mode=args.mode)
        print(json.dumps(res, ensure_ascii=False, indent=2) if args.format == "json" else render_verify_md(res))
        return 2 if (args.strict and res.get("available") and res["verdict"] != "PASS") else 0

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
