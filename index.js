'use strict';

/**
 * BrandCraft v1.3.0 — Universal Anti-AI-Slop Web Design Plugin
 * DeepSeek Harness (DSH 0.2 / 0.3 / 0.4) Cordis Plugin Entry + CommonJS Library API
 * Zero third-party dependencies.
 */

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const SKILLS_DIR = path.join(__dirname, 'skills', 'brandcraft');
const BRANDS_PATH = path.join(SKILLS_DIR, 'references', 'brands.json');
const MANIFESTO_PATH = path.join(SKILLS_DIR, 'references', 'anti-slop-manifesto.md');
const CJK_GUIDE_PATH = path.join(SKILLS_DIR, 'references', 'cjk-typography.md');
const PY_ENGINE_PATH = path.join(SKILLS_DIR, 'scripts', 'brandcraft.py');

const SUPPORTED_EXTS = new Set([
  '.html', '.htm', '.css', '.scss', '.js', '.jsx', '.ts', '.tsx', '.vue', '.svelte', '.astro',
]);
const SKIP_DIRS = new Set([
  'node_modules', '.git', 'dist', 'build', '.next', '.nuxt', '.venv', '__pycache__', '.cache', 'coverage',
]);
const GLOBAL_CSS_NAMES = [
  'globals.css', 'global.css', 'index.css', 'main.css', 'app.css', 'style.css', 'styles.css', 'tokens.css', 'theme.css', 'variables.css',
];
const STATIC_ASSET_EXTS = new Set([
  '.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif', '.svg', '.mp4', '.webm', '.woff2', '.woff',
]);

const EMOJI_UI_RE = /[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u;
const AI_BUZZWORDS = [
  '一站式解决方案', '全面赋能', '重塑未来', '开启智能新时代', '颠覆性体验',
  '无缝衔接', '智慧赋能', '重新定义您的', '开启全新纪元', '引领行业变革',
  '全方位助力', '打造极致的', '赋能未来', '智能驱动未来', '极致丝滑',
  '赋能数字化', '开启新篇章', '智享未来',
  'unleash the power', 'elevate your', 'seamless workflow', 'reimagined for',
  'game-changer', 'revolutionize your', 'supercharge your', 'next-generation ai',
  'unlock the power', 'lorem ipsum', 'feature one', 'feature two', 'feature three',
  'transform the way you', 'cutting-edge solution', 'delve into', 'empower your team',
];
const FAKE_METRIC_RE = /(?:\b10x\s+faster\b|\b99\.99?%\s*uptime\b|\b100,?000\+\s*(?:users|teams|customers)\b|\b10,?000\+\s*(?:companies|teams)\b|10\s*倍效率提升|99\.99?%\s*(?:可用性|满意度|好评率)|100万\+\s*用户|10万\+\s*企业信赖)/i;
const PURPLE_COLOR_RE = /(?:#(?:6366f1|4f46e5|8b5cf6|7c3aed|a855f7|9333ea|6d28d9|5b21b6|818cf8|c084fc)\b|rgba?\(\s*(?:99\s*,\s*102\s*,\s*241|79\s*,\s*70\s*,\s*229|139\s*,\s*92\s*,\s*246|124\s*,\s*58\s*,\s*237|168\s*,\s*85\s*,\s*247)\b)/i;
const PURPLE_TW_RE = /\b(?:(?:from|via|to)-(?:indigo|purple|violet|fuchsia)-(?:300|400|500|600|700|800)|shadow-(?:indigo|purple|violet|fuchsia)-500\/(?:40|50|60))\b/g;
const GRADIENT_RE = /(?:linear-gradient|radial-gradient|conic-gradient)/i;
const PLACEHOLDER_IMG_RE = /(?:via\.placeholder\.com|placehold\.co|picsum\.photos|dummyimage\.com|source\.unsplash\.com|images\.unsplash\.com\/photo-1[0-9]{12}|src=\s*["']\s*["']|src=\{\s*["']\s*["']\s*\}|src=\s*["'][A-Za-z]:\\|src=\s*["']\/Users\/)/gi;
const CJK_FONT_HINTS = [
  'noto sans sc', 'noto serif sc', 'source han', 'pingfang sc',
  'hiragino sans gb', 'songti sc', 'stzhongsong', 'stsong', 'lxgw', 'misans',
  'microsoft yahei', 'alibaba puhuiti', 'harmonyos sans', 'oppo sans',
];
const ASCII_TOKEN_RE = /^[a-z0-9 .+/&-]+$/i;
const GENERIC_CONTAINER_KEYWORDS = new Set([
  '个人主页', '个人网站', '官网', '企业官网', '品牌官网', '软件官网',
  '活动官网', '插件官网', '主页', '网站', 'homepage', 'website', 'personal site',
]);
const VISUAL_CHECKLIST = [
  '主图裁切检查：查看桌面端与移动端截图，确认人物/角色主图未发生切脸、切头顶或切掉核心主体（必要时微调 object-position）。',
  '标题遮挡检查：确认首屏与章节大标题落在干净留白或柔光渐隐区，未遮挡人物五官或核心视觉主体。',
  '配色与主题一致性：确认实际渲染的明暗基调、强调色与锁定品牌及用户情绪主题一致，无违和跳色。',
  '导航可读性检查：确认顶栏导航在背景图或深浅底色上对比度充足、单行不挤压、所有链接清晰可读可点。',
  '动效克制与减少动效可读性：确认页面动效克制高级、不抢戏、不遮挡正文阅读，且在 prefers-reduced-motion: reduce 减少动效模式下页面内容完整可读。',
];
const EXTERNAL_MOTION_LIB_RE = /(?:<(?:script|link)\b[^>]*(?:src|href)\s*=\s*["'][^"']*(?:gsap|scrolltrigger|framer-motion|anime(?:\.min)?\.js|animejs|scrollreveal|lottie(?:-web|-player)?|animate\.css|locomotive-scroll|lenis|wow(?:\.min)?\.js|\/aos(?:@[\d.]+)?\/|(?:\/|^)aos(?:\.min)?\.(?:js|css)\b)[^"']*["']|(?:import\s+[^;\n]*\bfrom\s+|require\s*\(\s*|@import\s+(?:url\s*\(\s*)?)["'](?:gsap(?:\/[^"']*)?|framer-motion(?:\/[^"']*)?|motion\/react|animejs(?:\/[^"']*)?|aos(?:\/[^"']*)?|scrollreveal|lottie-web|animate\.css|(?:@studio-freight\/)?lenis|locomotive-scroll)["'])/gi;
const LAYOUT_PROP_RE = /(?<![a-z-])(?:width|height|min-width|max-width|min-height|max-height|top|left|right|bottom|margin(?:-(?:top|right|bottom|left))?|padding(?:-(?:top|right|bottom|left))?)(?=[\s,;:)]|$)/i;
const KEYFRAME_LAYOUT_PROP_RE = /(?<![a-z-])(?:width|height|min-width|max-width|min-height|max-height|top|left|right|bottom|margin(?:-(?:top|right|bottom|left))?|padding(?:-(?:top|right|bottom|left))?)\s*:/i;
const HIDDEN_COPY_SEL_RE = /(?:^|[\s,>+~])(?:h[1-6]|p|main|article|section|\.[a-z0-9_-]*(?:hero|title|heading|lead|copy|text|reveal|fade|animat|slide|rise|scroll|card|block|item|aos)[a-z0-9_-]*)(?=[\s,.:#[>+~]|$)/i;
const TIME_TOKEN_RE = /(?<![\w.-])((?:\d+(?:\.\d+)?|\.\d+))(ms|s)\b/gi;
const TIME_TOKEN_SINGLE_RE = new RegExp(TIME_TOKEN_RE.source, 'i');
const TAILWIND_EXCESSIVE_DUR_RE = /\bduration-(?:(?:1000|1200|1500|2000|3000)\b|\[(?:(?:90[1-9]|9[1-9]\d|[1-9]\d{3,})ms|(?:0?\.9(?:[1-9]\d*|0+[1-9]\d*)|[1-9]\d*(?:\.\d+)?)s)\](?![\w-]))/g;
const TAILWIND_LAYOUT_TRANSITION_RE = /\btransition-\[[^\]"']*(?<![a-z-])(?:width|height|min-width|max-width|min-height|max-height|top|left|right|bottom|margin(?:-(?:top|right|bottom|left))?|padding(?:-(?:top|right|bottom|left))?)(?![a-z-])[^\]"']*\]/gi;
const WAAPI_LAYOUT_RE = /\.\s*animate\s*\(\s*\[[^\]]*?(?<![a-zA-Z0-9_-])(?:width|height|minWidth|maxWidth|minHeight|maxHeight|top|left|right|bottom|margin(?:Top|Right|Bottom|Left)?|padding(?:Top|Right|Bottom|Left)?)\s*:/gs;
const WAAPI_INFINITE_RE = /\.\s*animate\s*\([^;]*\biterations\s*:\s*Infinity\b/gs;

const TEXT_OUTPUT = (result) => {
  if (typeof result === 'string') return result;
  if (result && typeof result.text === 'string') return result.text;
  return JSON.stringify(result, null, 2);
};

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

let _cachedBrands = null;
function loadBrands() {
  if (!_cachedBrands) {
    _cachedBrands = JSON.parse(fs.readFileSync(BRANDS_PATH, 'utf8')).brands;
  }
  return _cachedBrands;
}

function detectLanguage(text, explicit = 'auto') {
  if (explicit === 'zh' || explicit === 'en') return explicit;
  const m = String(text || '').match(/[\u4e00-\u9fff]/g);
  return m && m.length >= 2 ? 'zh' : 'en';
}

function hasKeyword(briefLower, briefRaw, keyword) {
  const kw = String(keyword || '').trim();
  if (!kw) return false;
  const kl = kw.toLowerCase();
  if (/[\u4e00-\u9fff]/.test(kw)) {
    return briefLower.includes(kl) || briefRaw.includes(kw);
  }
  if (ASCII_TOKEN_RE.test(kl)) {
    const suffix = kl.length >= 4 && !kl.includes(' ') && !kl.endsWith('s') ? '(?:es|s)?' : '';
    const pat = new RegExp(`(?<![a-z0-9])${escapeRegex(kl)}${suffix}(?![a-z0-9])`, 'i');
    return pat.test(briefLower);
  }
  return briefLower.includes(kl);
}

function inferMode(brief) {
  const raw = String(brief || '');
  const low = raw.toLowerCase();
  const operateKeys = [
    '后台', '管理系统', '管理后台', '看板', '仪表盘', '控制台', '计算器', '换算器', '规划器', '工作台', '教务系统',
    'dashboard', 'admin', 'console', 'workbench', 'calculator', 'planner', 'utility', 'crm', 'erp', 'backoffice',
  ];
  if (operateKeys.some((k) => hasKeyword(low, raw, k))) return 'operate';
  const readKeys = [
    '简历', '个人简历', '博客', '文档', '文档站', '知识库', '杂志', '期刊', '新闻', '论文', '学术', '课题组', '科研',
    'resume', 'cv', 'blog', 'docs', 'documentation', 'magazine', 'news', 'article', 'academic', 'research group', 'faculty',
  ];
  if (readKeys.some((k) => hasKeyword(low, raw, k))) return 'read';
  const expKeys = [
    '电影', '影视', '摄影集', '摄影画廊', '独立游戏', '游戏', '画廊', '展览', '艺术展', '国风', '新中式', '东方美学', '茶品牌', '春茶', '茶室', '博物馆', '非遗',
    '浪漫', '梦幻', '月光', '夜色', '紫罗兰', '星空', '故事感', '世界观', '设定集', '角色主页', '龙娘', '二次元', '虚拟主播', 'vtuber',
    'cinema', 'film', 'indie game', 'photography', 'gallery', 'exhibition', 'museum', 'heritage', 'oriental', 'synthesizer',
    'romantic', 'dreamy', 'ethereal', 'moonlight', 'violet', 'fantasy', 'cinematic',
  ];
  if (expKeys.some((k) => hasKeyword(low, raw, k))) return 'experience';
  return 'persuade';
}

function buildFontLinkHtml(googleFontsUrl) {
  return [
    '  <link rel="preconnect" href="https://fonts.googleapis.com">',
    '  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
    `  <link rel="stylesheet" href="${googleFontsUrl}" media="print" onload="this.media='all'">`,
    `  <noscript><link rel="stylesheet" href="${googleFontsUrl}"></noscript>`,
  ].join('\n');
}

function buildCssTokens(brand, lang = 'zh', target = 'css') {
  const t = brand.tokens;
  const ty = brand.typography;
  const isZh = lang === 'zh';
  const heroTracking = isZh ? ty.heroTrackingCjk : ty.heroTrackingLatin;
  const bodyLh = isZh ? ty.bodyLineHeightCjk : ty.bodyLineHeightLatin;
  const accentInk = t.accentInk || '#ffffff';
  const monoLine = ty.monoFont ? `  --font-mono: ${ty.monoFont};\n` : '';

  const rootBlock = `/* BrandCraft System: ${brand.name} (${brand.zhName}) | lang=${lang} */
:root {
  --bg: ${t.bg};
  --bg-alt: ${t.bgAlt};
  --bg-dark: ${t.bgDark};
  --surface: ${t.surface};
  --surface-dark: ${t.surfaceDark};
  --ink: ${t.ink};
  --ink-muted: ${t.inkMuted};
  --ink-on-dark: ${t.inkOnDark};
  --ink-muted-on-dark: ${t.inkMutedOnDark};
  --accent: ${t.accent};
  --accent-hover: ${t.accentHover};
  --accent-ink: ${accentInk};
  --accent-on-dark: ${t.accentOnDark};
  --hairline: ${t.hairline};
  --hairline-on-dark: ${t.hairlineOnDark};

  --font-display: ${ty.displayFont};
  --font-body: ${ty.bodyFont};
${monoLine}  --text-hero: ${ty.heroSize};
  --text-heading: ${ty.headingSize};
  --text-body: ${ty.bodySize};
  --text-sm: ${ty.smallSize};
  --tracking-hero: ${heroTracking};
  --leading-body: ${bodyLh};

  --radius-sm: ${t.radiusSm};
  --radius-md: ${t.radiusMd};
  --radius-pill: ${t.radiusPill};
  --container-max: ${t.maxWidth};
  --section-gap: ${t.sectionGap};
  --ease-craft: ${brand.motion.easing};
  --dur-craft: ${brand.motion.duration};
}`;

  const resetBlock = `*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; padding: 0; overflow-x: clip; background: var(--bg); color: var(--ink); font-family: var(--font-body); font-size: var(--text-body); line-height: var(--leading-body); -webkit-font-smoothing: antialiased; }
img, picture, svg, video { display: block; max-width: 100%; }
.tabular-nums { font-variant-numeric: tabular-nums; }
:where(a, button, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
}`;

  if (target === 'tailwind-v4') {
    const themeBlock = `@theme inline {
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
}`;
    return `@import "tailwindcss";\n\n${rootBlock}\n\n${themeBlock}\n\n${resetBlock}\n`;
  }

  if (target === 'tailwind-v3') {
    return `// tailwind.config.js — BrandCraft ${brand.name} (${brand.zhName})
module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx,vue,svelte,astro}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)', 'bg-alt': 'var(--bg-alt)', 'bg-dark': 'var(--bg-dark)',
        surface: 'var(--surface)', 'surface-dark': 'var(--surface-dark)',
        ink: 'var(--ink)', muted: 'var(--ink-muted)', 'ink-on-dark': 'var(--ink-on-dark)',
        accent: 'var(--accent)', 'accent-hover': 'var(--accent-hover)', 'accent-ink': 'var(--accent-ink)',
        hairline: 'var(--hairline)',
      },
      fontFamily: { display: 'var(--font-display)', sans: 'var(--font-body)' },
      borderRadius: { sm: 'var(--radius-sm)', md: 'var(--radius-md)', pill: 'var(--radius-pill)' },
      transitionTimingFunction: { craft: 'var(--ease-craft)' },
    },
  },
};\n`;
  }

  return `${rootBlock}\n\n${resetBlock}\n`;
}

function buildSelectionReason(brand, lang, inferredMode, moodHits, domainHits, directHits, inspiredHits, isFallback = false) {
  const isZh = lang === 'zh';
  const shortZh = String(brand.summary || '').split('，')[0];
  const shortEn = String(brand.summaryEn || brand.summary || '').split('.')[0];
  const specificDomains = domainHits.filter((d) => !GENERIC_CONTAINER_KEYWORDS.has(d.toLowerCase()));

  if (isFallback) {
    return isZh
      ? `需求未限定具体行业或情绪词，按 \`${inferredMode}\` 页面模式默认选用稳健耐看的 ${brand.zhName}（${shortZh}）。`
      : `No explicit domain or mood cues detected; defaulted to ${brand.name} for \`${inferredMode}\` mode (${shortEn}).`;
  }
  if (directHits.length || inspiredHits.length) {
    const refs = [...directHits, ...inspiredHits].slice(0, 3);
    return isZh
      ? `检测到需求点名了「${refs.join('、')}」风格标杆，直接锁定 ${brand.zhName}（${shortZh}）。`
      : `Matched explicit style reference (${refs.join(', ')}), locking directly onto ${brand.name} (${shortEn}).`;
  }
  if (moodHits.length && specificDomains.length) {
    return isZh
      ? `综合「${moodHits.slice(0, 4).join('、')}」的情绪色彩意境与「${specificDomains.slice(0, 3).join('、')}」主题特征，选用 ${brand.zhName}（${shortZh}），兼顾氛围张力与高级克制感。`
      : `Combined mood cues (${moodHits.slice(0, 4).join(', ')}) with subject signals (${specificDomains.slice(0, 3).join(', ')}) to select ${brand.name} (${shortEn}).`;
  }
  if (moodHits.length) {
    return isZh
      ? `识别到「${moodHits.slice(0, 4).join('、')}」的情绪与画面氛围诉求，选用 ${brand.zhName}（${shortZh}），避免冷硬白底平面模板冲淡浪漫或叙事意境。`
      : `Matched emotional and atmospheric cues (${moodHits.slice(0, 4).join(', ')}), selecting ${brand.name} (${shortEn}).`;
  }
  const chosen = (specificDomains.length ? specificDomains : domainHits).slice(0, 4);
  return isZh
    ? `依据需求中的「${chosen.join('、')}」场景特征与 \`${inferredMode}\` 模式，匹配契合度最高的 ${brand.zhName}（${shortZh}）。`
    : `Matched domain signals (${chosen.join(', ')}) and \`${inferredMode}\` mode to ${brand.name} (${shortEn}).`;
}

function matchBrand(brief, { brandId = null, lang = 'auto', tokenTarget = 'css' } = {}) {
  const brands = loadBrands();
  const detectedLang = detectLanguage(brief, lang);
  const inferredMode = inferMode(brief);

  if (brandId) {
    const found = brands.find((b) => b.id === brandId);
    if (!found) throw new Error(`Unknown brand id: ${brandId}. Available: ${brands.map((x) => x.id).join(', ')}`);
    const selectionReason = detectedLang === 'zh'
      ? `按显式指定的品牌编号 \`${brandId}\` 锁定 ${found.zhName}（${found.name}），直接启用其标准色彩令牌与版式规范。`
      : `Locked directly onto ${found.name} (\`${brandId}\`) as explicitly requested.`;
    return {
      brief,
      language: detectedLang,
      inferredMode,
      matchedKeywords: [`direct:${brandId}`],
      matchedMoods: [],
      selectionReason,
      selected: found,
      alternatives: brands.filter((x) => x.id !== brandId).slice(0, 2),
      cssTokens: buildCssTokens(found, detectedLang, tokenTarget),
    };
  }

  const raw = String(brief || '');
  const low = raw.toLowerCase();
  const scored = brands.map((b) => {
    let score = 0;
    const hits = [];
    const directHits = [];
    const inspiredHits = [];
    const moodHits = [];
    const domainHits = [];

    if (hasKeyword(low, raw, b.id) || hasKeyword(low, raw, b.name) || raw.includes(b.zhName)) {
      score += 40;
      directHits.push(b.id);
      hits.push(`direct:${b.id}`);
    }
    for (const ref of b.inspiredBy || []) {
      const parts = ref.split('/').map((p) => p.trim()).filter(Boolean);
      if (parts.some((p) => hasKeyword(low, raw, p))) {
        score += 28;
        inspiredHits.push(ref);
        hits.push(`inspired:${ref}`);
      }
    }
    for (const mk of b.moodKeywords || []) {
      if (hasKeyword(low, raw, mk)) {
        score += 12.5;
        moodHits.push(mk);
        hits.push(`mood:${mk}`);
      }
    }
    for (const kw of b.keywords || []) {
      if (hasKeyword(low, raw, kw)) {
        if (GENERIC_CONTAINER_KEYWORDS.has(kw.toLowerCase())) {
          score += 3.5;
        } else {
          const isCjk = /[\u4e00-\u9fff]/.test(kw);
          score += (isCjk && kw.length >= 2) || kw.length >= 5 ? 9 : 6.5;
        }
        domainHits.push(kw);
        hits.push(kw);
      }
    }
    for (const bf of b.bestFor || []) {
      if (hasKeyword(low, raw, bf)) {
        score += 6;
        if (!domainHits.includes(bf)) domainHits.push(bf);
        if (!hits.includes(bf)) hits.push(bf);
      }
    }
    if (b.mode === inferredMode) score += 3.5;
    return { score, brand: b, hits, directHits, inspiredHits, moodHits, domainHits };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored[0];
  let selected = top.brand;
  let alternatives = scored.slice(1, 3).map((x) => x.brand);
  const isFallback = top.score <= 3.5;

  if (isFallback) {
    const defaults = { operate: 'console-precision', read: 'swiss-editorial', experience: 'aesop-editorial', persuade: 'apple-gallery' };
    selected = brands.find((b) => b.id === defaults[inferredMode]) || brands[0];
    alternatives = brands.filter((b) => b.id !== selected.id).slice(0, 2);
  }

  const selectionReason = buildSelectionReason(
    selected, detectedLang, inferredMode,
    top.moodHits, top.domainHits, top.directHits, top.inspiredHits, isFallback,
  );

  return {
    brief,
    language: detectedLang,
    inferredMode,
    matchedKeywords: top.hits.slice(0, 8),
    matchedMoods: top.moodHits.slice(0, 6),
    selectionReason,
    selected,
    alternatives,
    cssTokens: buildCssTokens(selected, detectedLang, tokenTarget),
  };
}

function lineOf(text, offset) {
  let count = 1;
  const end = Math.max(0, offset);
  for (let i = 0; i < end; i++) if (text.charCodeAt(i) === 10) count++;
  return count;
}

function stripComments(text, ext) {
  const keepLines = (m) => '\n'.repeat((m.match(/\n/g) || []).length);
  let cleaned = text;
  if (['.html', '.htm', '.vue', '.svelte', '.astro'].includes(ext)) cleaned = cleaned.replace(/<!--[\s\S]*?-->/g, keepLines);
  cleaned = cleaned.replace(/\/\*[\s\S]*?\*\//g, keepLines);
  if (['.js', '.jsx', '.ts', '.tsx'].includes(ext)) cleaned = cleaned.replace(/(^|[ \t])\/\/[^\n]*/gm, '$1');
  return cleaned;
}

function extractWaivers(text) {
  const set = new Set();
  const re = /brandcraft-waive\s*:\s*([A-Z0-9_,\s-]+)/gi;
  let m;
  while ((m = re.exec(text)) !== null) {
    for (const tok of m[1].trim().split(/[\s,]+/)) if (/^[RP]\d{2}/i.test(tok)) set.add(tok.toUpperCase().slice(0, 3));
  }
  return set;
}

function extractVisibleText(text, ext) {
  const keepLines = (m) => '\n'.repeat((m.match(/\n/g) || []).length);
  if (ext === '.js' || ext === '.ts') {
    const chunks = [];
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const s = lines[i].trim();
      if (s.startsWith('import ') || s.startsWith('export type ') || s.startsWith('type ') || s.startsWith('interface ')) continue;
      const lits = [...lines[i].matchAll(/["']([^"'\n]{3,})["']/g)].map((m) => m[1]);
      if (lits.length) chunks.push([i + 1, lits.join(' ')]);
    }
    return chunks;
  }
  let body = text.replace(/<(script|style|noscript)[^>]*>[\s\S]*?<\/\1>/gi, keepLines);
  body = body.replace(/<!--[\s\S]*?-->/g, keepLines);
  const chunks = [];
  const lines = body.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const s = lines[i].trim();
    if ((ext === '.jsx' || ext === '.tsx') && (s.startsWith('import ') || s.startsWith('export type ') || s.startsWith('interface ') || s.startsWith('type '))) continue;
    const plain = lines[i].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (plain) chunks.push([i + 1, plain]);
  }
  return chunks;
}

function extractAtBlocks(css, headerRe) {
  const blocks = [];
  const parts = [];
  let pos = 0;
  const n = css.length;
  const re = new RegExp(headerRe.source, headerRe.flags.includes('g') ? headerRe.flags : `${headerRe.flags}g`);
  let m;
  while ((m = re.exec(css)) !== null) {
    if (m.index < pos) continue;
    const braceOpen = css.indexOf('{', m.index + m[0].length - 1);
    if (braceOpen === -1) continue;
    let depth = 0;
    let idx = braceOpen;
    while (idx < n) {
      if (css[idx] === '{') depth++;
      else if (css[idx] === '}') {
        depth--;
        if (depth === 0) { idx++; break; }
      }
      idx++;
    }
    parts.push(css.slice(pos, m.index));
    const blockText = css.slice(m.index, idx);
    blocks.push([lineOf(css, m.index), blockText]);
    parts.push('\n'.repeat((blockText.match(/\n/g) || []).length));
    pos = idx;
  }
  parts.push(css.slice(pos));
  return [blocks, parts.join('')];
}

function durationToMs(val, unit) {
  const num = Number(val);
  return unit.toLowerCase() === 'ms' ? num : num * 1000;
}

function splitTopLevelCommas(text) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '(') depth++;
    else if (ch === ')' && depth > 0) depth--;
    else if (ch === ',' && depth === 0) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts;
}

function extractCssSegments(text, ext) {
  if (ext === '.css' || ext === '.scss') return [[1, text]];
  const segs = [];
  const re = /<style[^>]*>([\s\S]*?)<\/style>/gi;
  let m;
  while ((m = re.exec(text)) !== null) {
    if ((ext === '.jsx' || ext === '.tsx') && m[1].trimStart().startsWith('{')) continue;
    segs.push([lineOf(text, m.index + m[0].indexOf(m[1])), m[1]]);
  }
  if (['.jsx', '.tsx', '.js', '.ts'].includes(ext)) {
    const btRe = /`([\s\S]*?)`/g;
    let bm;
    while ((bm = btRe.exec(text)) !== null) {
      if (/(?::root\s*\{|@media\s*\(|\.[a-zA-Z_-][\w-]*\s*\{[^}]*:)/.test(bm[1])) {
        segs.push([lineOf(text, bm.index + 1), bm[1]]);
      }
    }
  }
  return segs;
}

function collectFiles(target) {
  const stat = fs.statSync(target);
  if (stat.isFile()) return [target];
  const out = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name) && !entry.name.startsWith('.')) walk(path.join(dir, entry.name));
      } else if (SUPPORTED_EXTS.has(path.extname(entry.name).toLowerCase())) {
        out.push(path.join(dir, entry.name));
      }
    }
  };
  walk(target);
  return out;
}

function discoverAncestorGlobals(singleFile) {
  const info = { tokens: false, reducedMotion: false, focusVisible: false, cjkFont: false, tabularNums: false, mediaQuery: false };
  let cur = path.dirname(singleFile);
  let checked = 0;
  for (let step = 0; step < 4; step++) {
    if (!fs.existsSync(cur)) break;
    for (const tw of ['tailwind.config.js', 'tailwind.config.ts', 'tailwind.config.mjs', 'tailwind.config.cjs']) {
      if (fs.existsSync(path.join(cur, tw))) info.tokens = true;
    }
    for (const sub of ['', 'styles', 'css', 'assets', 'app', 'src', 'src/styles', 'src/assets', 'src/app']) {
      const candDir = sub ? path.join(cur, sub) : cur;
      if (!fs.existsSync(candDir) || !fs.statSync(candDir).isDirectory()) continue;
      for (const gname of GLOBAL_CSS_NAMES) {
        const gp = path.join(candDir, gname);
        if (fs.existsSync(gp) && path.resolve(gp) !== path.resolve(singleFile)) {
          checked++;
          const txt = fs.readFileSync(gp, 'utf8');
          if (/:root\s*\{[^}]*--[a-z0-9-]+\s*:/i.test(txt) || txt.includes('@theme')) info.tokens = true;
          if (/prefers-reduced-motion/i.test(txt)) info.reducedMotion = true;
          if (/:focus-visible/i.test(txt)) info.focusVisible = true;
          if (/tabular-nums/i.test(txt)) info.tabularNums = true;
          if (/@media\s*\([^)]*(?:max-width|min-width)/i.test(txt)) info.mediaQuery = true;
          const low = txt.toLowerCase();
          if (CJK_FONT_HINTS.some((h) => low.includes(h))) info.cjkFont = true;
        }
      }
    }
    if (checked >= 6 || fs.existsSync(path.join(cur, 'package.json'))) break;
    const parent = path.dirname(cur);
    if (parent === cur) break;
    cur = parent;
  }
  return info;
}

function localAssetExists(assetRef, sourceFile, targetRoot) {
  const ref = String(assetRef || '').trim().replace(/^["']|["']$/g, '');
  if (!ref || /^(?:https?:\/\/|\/\/|data:|blob:|mailto:|tel:|#|\{|\$)/i.test(ref)) return true;
  if (ref.includes('${') || ref.includes('{{') || ref.includes('%')) return true;
  const cleanRef = ref.split('?')[0].split('#')[0].trim();
  if (!cleanRef) return true;
  if (!STATIC_ASSET_EXTS.has(path.extname(cleanRef).toLowerCase())) return true;

  const isTargetDir = fs.statSync(targetRoot).isDirectory();
  const baseDir = isTargetDir ? targetRoot : path.dirname(targetRoot);
  const candidates = [path.resolve(path.dirname(sourceFile), cleanRef)];
  if (cleanRef.startsWith('/')) {
    const rel = cleanRef.replace(/^\/+/, '');
    candidates.push(path.join(baseDir, rel), path.join(baseDir, 'public', rel), path.join(path.dirname(sourceFile), 'public', rel));
  } else if (isTargetDir) {
    candidates.push(path.join(targetRoot, cleanRef), path.join(targetRoot, 'public', cleanRef));
  }
  return candidates.some((c) => fs.existsSync(c) && fs.statSync(c).isFile());
}

function auditTarget(targetPath) {
  const target = path.resolve(targetPath);
  if (!fs.existsSync(target)) throw new Error(`Path not found: ${target}`);
  const isDir = fs.statSync(target).isDirectory();
  const files = collectFiles(target);
  if (!files.length) throw new Error(`No supported web files found under: ${target}`);

  const findings = [];
  const byCode = new Map();
  const add = (tier, code, fileRel, line, message, fix, snippet = '', waived = false) => {
    const loc = `${fileRel}:${line}`;
    const effectiveWaived = tier === 'FLOOR' ? false : Boolean(waived);
    if (byCode.has(code)) {
      const entry = byCode.get(code);
      if (!entry.locations.includes(loc) && entry.locations.length < 8) entry.locations.push(loc);
      if (!effectiveWaived && entry.waived) entry.waived = false;
      return;
    }
    const entry = { tier, code, file: fileRel, line, locations: [loc], message, fix, snippet: String(snippet).trim().slice(0, 120), waived: effectiveWaived };
    byCode.set(code, entry);
    findings.push(entry);
  };

  const singleExt = !isDir ? path.extname(target).toLowerCase() : '';
  const isSingleComponent = !isDir && ['.jsx', '.tsx', '.vue', '.svelte', '.astro'].includes(singleExt);
  const anc = isSingleComponent ? discoverAncestorGlobals(target) : {
    tokens: false, reducedMotion: false, focusVisible: false, cjkFont: false, tabularNums: false, mediaQuery: false,
  };
  if (isDir) {
    for (const tw of ['tailwind.config.js', 'tailwind.config.ts', 'tailwind.config.mjs', 'tailwind.config.cjs']) {
      if (fs.existsSync(path.join(target, tw))) anc.tokens = true;
    }
  }

  let hasAnyCss = false, hasDesignTokens = anc.tokens, hasReducedMotion = anc.reducedMotion, hasFocusVisible = anc.focusVisible;
  let hasAnimations = false, hasInteractive = false, hasMediaQuery = anc.mediaQuery, hasTabularNums = anc.tabularNums;
  let hasCjkText = false, hasCjkFont = anc.cjkFont;
  const allWaivers = new Set();
  let backdropCount = 0, literalHexOutsideRoot = 0, gluedArrowCount = 0, emDashCount = 0;
  const fontFamiliesSeen = new Set();
  let firstHtmlRel = '';
  const uiTagRe = /<(h[1-6]|button|a|li|span|label|th)\b(?:[^>"{]|"[^"]*"|'[^']*'|\{[^}]*\})*>([^<]{1,140})<\/\1>/gi;

  for (const fpath of files) {
    const rel = isDir ? path.relative(target, fpath).replace(/\\/g, '/') : path.basename(fpath);
    const ext = path.extname(fpath).toLowerCase();
    const raw = fs.readFileSync(fpath, 'utf8');
    const waivers = extractWaivers(raw);
    for (const w of waivers) allWaivers.add(w);
    const cleaned = stripComments(raw, ext);
    const isHtmlLike = ['.html', '.htm', '.jsx', '.tsx', '.vue', '.svelte', '.astro'].includes(ext);
    const isCodeWithCopy = isHtmlLike || ext === '.js' || ext === '.ts';
    if ((ext === '.html' || ext === '.htm') && !firstHtmlRel) firstHtmlRel = rel;

    for (const m of cleaned.matchAll(PURPLE_TW_RE)) {
      add('FLOOR', 'F01_PURPLE_SLOP_GRADIENT', rel, lineOf(cleaned, m.index),
        '检测到典型 AI 紫蓝/靛紫渐变或霓虹紫色投影（Default Indigo/Purple Slop）。',
        '改用品牌主中性色画布 + 单一克制主题强调色，移除紫蓝渐变。', m[0]);
    }
    for (const mb of cleaned.matchAll(/\{[^{}]*\}|style\s*=\s*["'][^"']+["']/g)) {
      const blk = mb[0];
      if (GRADIENT_RE.test(blk) && PURPLE_COLOR_RE.test(blk)) {
        const pm = blk.match(PURPLE_COLOR_RE);
        add('FLOOR', 'F01_PURPLE_SLOP_GRADIENT', rel, lineOf(cleaned, mb.index + (pm ? pm.index : 0)),
          '检测到典型 AI 紫蓝/靛紫渐变配色（Default Indigo/Purple Slop）。',
          '改用品牌主中性色画布 + 单一克制主题强调色，移除紫蓝渐变。', blk.slice(0, 100));
      }
    }

    for (const m of cleaned.matchAll(/(?:transition\s*:\s*all\b|\btransition-all\b)/gi)) {
      add('FLOOR', 'F03_TRANSITION_ALL', rel, lineOf(cleaned, m.index), '使用了 `transition: all` / `transition-all`。', '显式列出过渡属性（如 `transform`、`opacity`、`border-color`）。', m[0]);
    }
    for (const m of cleaned.matchAll(/(?:^|[,\s}])(?:html|body)(?=[\s,{])[^}{]*\{[^}]*overflow-x\s*:\s*hidden/gim)) {
      add('FLOOR', 'F04_OVERFLOW_HIDDEN_OR_100VW', rel, lineOf(cleaned, m.index), '在 `html`/`body` 使用了 `overflow-x: hidden`，会破坏 sticky。', '改用 `overflow-x: clip`。', m[0].slice(0, 90));
    }
    for (const m of cleaned.matchAll(/(?:width|min-width)\s*:\s*100vw\b|\bw-screen\b/g)) {
      add('FLOOR', 'F04_OVERFLOW_HIDDEN_OR_100VW', rel, lineOf(cleaned, m.index), '使用了 `100vw` / `w-screen`，Windows 滚动条下会横向溢出。', '改用 `width: 100%` 配合 `overflow-x: clip`。', m[0]);
    }
    for (const m of cleaned.matchAll(/(?:border-left\s*:\s*[3-8]px\s+solid\b|\bborder-l-[48]\b)/gi)) {
      add('FLOOR', 'F09_BORDER_LEFT_ACCENT_CARD', rel, lineOf(cleaned, m.index), '检测到圆角卡片左侧粗彩条边框。', '改用整体 1px 发丝线边框或留白分区。', m[0]);
    }
    for (const m of cleaned.matchAll(PLACEHOLDER_IMG_RE)) {
      add('FLOOR', 'F11_BROKEN_PLACEHOLDER_IMAGE', rel, lineOf(cleaned, m.index), '检测到占位图、空 src、疑似编造的外链图或本机绝对路径。', '改用相对路径真图、生图资产或精致内联 SVG。', m[0]);
    }
    for (const m of cleaned.matchAll(EXTERNAL_MOTION_LIB_RE)) {
      add('FLOOR', 'F17_EXTERNAL_MOTION_LIBRARY', rel, lineOf(cleaned, m.index), '检测到外部第三方动效库引用（如 GSAP / Framer Motion / AOS / Anime.js / Lottie / Animate.css）。', '移除外部动效库，改用零依赖纯 CSS 与原生 JS 实现品牌招牌动效。', m[0].slice(0, 100));
    }
    if (/\.\s*animate\s*\(/.test(cleaned)) {
      hasAnimations = true;
      for (const m of cleaned.matchAll(WAAPI_LAYOUT_RE)) {
        add('FLOOR', 'F16_LAYOUT_THRASHING_ANIMATION', rel, lineOf(cleaned, m.index), '检测到原生 JS `element.animate()` 动画了触发布局重排的属性。', '仅对 `transform` 和 `opacity` 做动画。', m[0].slice(0, 100));
      }
      for (const m of cleaned.matchAll(WAAPI_INFINITE_RE)) {
        add('REFLEX', 'R17_INFINITE_ATTENTION_ANIMATION', rel, lineOf(cleaned, m.index), '检测到原生 JS `element.animate()` 使用 `iterations: Infinity` 无限循环动画。', '改为有限次或单次克制触发的品牌动效。', m[0].slice(0, 100), waivers.has('R17'));
      }
    }

    for (const [baseLine, css] of extractCssSegments(cleaned, ext)) {
      hasAnyCss = true;
      if (/:root\s*\{[^}]*--[a-z0-9-]+\s*:/i.test(css) || css.includes('@theme')) hasDesignTokens = true;
      if (isSingleComponent && /var\(\s*--[a-z0-9-]+/i.test(css)) hasDesignTokens = true;
      if (/prefers-reduced-motion/i.test(css)) hasReducedMotion = true;
      if (/:focus-visible/i.test(css)) hasFocusVisible = true;
      if (/(?:@keyframes|animation(?:-name)?\s*:|transition(?:-property)?\s*:)/i.test(css)) hasAnimations = true;
      if (/@media\s*\([^)]*(?:max-width|min-width)/i.test(css)) hasMediaQuery = true;
      if (/tabular-nums/i.test(css)) hasTabularNums = true;

      const [kfBlocks, cssNoKf] = extractAtBlocks(css, /@(?:-webkit-)?keyframes\b[^{]*\{/gi);
      const [, cssNoRm] = extractAtBlocks(css, /@media\b[^{]*prefers-reduced-motion[^{]*\{/gi);
      const [, cssPlainRules] = extractAtBlocks(cssNoKf, /@media\b[^{]*prefers-reduced-motion[^{]*\{/gi);

      for (const mt of cssNoRm.matchAll(/transition(?:-property)?\s*:\s*([^;}{]+)/gi)) {
        if (LAYOUT_PROP_RE.test(mt[1])) {
          add('FLOOR', 'F16_LAYOUT_THRASHING_ANIMATION', rel, baseLine + lineOf(cssNoRm, mt.index) - 1, `在 \`transition\` 中对布局属性做动画，易触发整页重排：\`${mt[1].trim().slice(0, 60)}\`。`, '仅对 `transform` 和 `opacity` 做动画。', mt[0].slice(0, 100));
        }
      }
      for (const [kfLine, kfTxt] of kfBlocks) {
        const mkl = kfTxt.match(KEYFRAME_LAYOUT_PROP_RE);
        if (mkl) add('FLOOR', 'F16_LAYOUT_THRASHING_ANIMATION', rel, baseLine + kfLine + lineOf(kfTxt, mkl.index) - 2, `\`@keyframes\` 中动画了布局属性 \`${mkl[0].trim()}\`。`, '改为仅用 `transform` 和 `opacity`。', mkl[0]);
      }
      for (const mr of cssPlainRules.matchAll(/([^{}@;]+)\{([^{}]+)\}/g)) {
        const selRaw = mr[1].trim();
        if (!/\bopacity\s*:\s*0(?:\.0+)?\s*(?:;|!important|$)/i.test(mr[2])) continue;
        for (const selPart of selRaw.split(',')) {
          const sp = selPart.trim();
          const spl = sp.toLowerCase();
          if (!sp || ['::before', '::after', ':before', ':after', '[hidden]', '.sr-only', '.visually-hidden', '.is-hidden', '.hidden', '.tooltip', '.modal', '.toast', '.dropdown', '.popover', ':hover', ':focus'].some((sk) => spl.includes(sk))) continue;
          if (HIDDEN_COPY_SEL_RE.test(sp)) {
            add('FLOOR', 'F15_INITIAL_HIDDEN_COPY', rel, baseLine + lineOf(cssPlainRules, mr.index) - 1, `选择器 \`${sp}\` 将标题/正文初始写死为 \`opacity: 0\`，等 JS 救活会在降级时空白。`, '保持标题与正文初始态可见，改用轻量 `transform` 入场。', `${sp} { opacity: 0 }`);
            break;
          }
        }
      }
      for (const ma of cssNoRm.matchAll(/animation\s*:\s*([^;}{]+)/gi)) {
        for (const seg of splitTopLevelCommas(ma[1])) {
          if (/\binfinite\b/i.test(seg)) continue;
          const tm = seg.match(TIME_TOKEN_SINGLE_RE);
          if (tm && durationToMs(tm[1], tm[2]) > 900) {
            add('REFLEX', 'R16_EXCESSIVE_ENTRANCE_DURATION', rel, baseLine + lineOf(cssNoRm, ma.index) - 1, `单元素入场动画时长 \`${tm[0]}\` 超过 \`900ms\` 上限。`, '将单元素入场时长控制在 `<= 900ms`。', ma[0].slice(0, 100), waivers.has('R16'));
            break;
          }
        }
      }
      for (const md of cssNoRm.matchAll(/animation-duration\s*:\s*([^;}{]+)/gi)) {
        for (const tm of md[1].matchAll(TIME_TOKEN_RE)) {
          if (durationToMs(tm[1], tm[2]) > 900) {
            add('REFLEX', 'R16_EXCESSIVE_ENTRANCE_DURATION', rel, baseLine + lineOf(cssNoRm, md.index) - 1, `\`animation-duration\` 时长 \`${tm[0]}\` 超过 \`900ms\` 上限。`, '将单元素入场时长控制在 `<= 900ms`。', md[0].slice(0, 100), waivers.has('R16'));
            break;
          }
        }
      }
      for (const mi of cssNoRm.matchAll(/(?:animation\s*:[^;}{]*\binfinite\b|animation-iteration-count\s*:[^;}{]*\binfinite\b)/gi)) {
        add('REFLEX', 'R17_INFINITE_ATTENTION_ANIMATION', rel, baseLine + lineOf(cssNoRm, mi.index) - 1, '检测到无限循环动画（`infinite` 呼吸光晕/闪烁），持续抢夺视觉注意力。', '改为入场/滚动/交互的单次触发动效。', mi[0].slice(0, 100), waivers.has('R17'));
      }

      for (const fm of css.matchAll(/(?:font-family|--font[a-z0-9-]*)\s*:\s*([^;}{]+)/gi)) {
        const val = fm[1].trim().toLowerCase();
        if (fm[0].toLowerCase().startsWith('font-family') && !val.includes('var(')) fontFamiliesSeen.add(val);
        if (CJK_FONT_HINTS.some((h) => val.includes(h))) hasCjkFont = true;
      }
      backdropCount += (css.match(/backdrop-filter\s*:\s*blur/gi) || []).length;
      let cssNoTokens = css.replace(/(?::root|@theme(?:\s+inline)?)\s*\{[\s\S]*?\}/gi, '');
      cssNoTokens = cssNoTokens.replace(/--[a-zA-Z0-9_-]+\s*:\s*[^;}{]+/g, '');
      literalHexOutsideRoot += (cssNoTokens.match(/#[0-9a-fA-F]{3,8}\b/g) || []).length;

      for (const mu of css.matchAll(/url\(\s*(["']?[^)"']+["']?)\s*\)/gi)) {
        if (!localAssetExists(mu[1], fpath, target)) {
          add('FLOOR', 'F14_BROKEN_LOCAL_ASSET_OR_HIDDEN_CONTENT', rel, baseLine + lineOf(css, mu.index) - 1,
            `CSS 引用的本地资源文件不存在：\`${mu[1].trim()}\`。`, '核对相对路径并确保对应文件已写入磁盘。', mu[0]);
        }
      }
      for (const m of css.matchAll(/(?:-webkit-)?background-clip\s*:\s*text/gi)) {
        add('REFLEX', 'R06_GRADIENT_TEXT_CLIP', rel, baseLine + lineOf(css, m.index) - 1, '使用了 `background-clip: text` 渐变文字。', '改用纯粹高对比实色大标题。', m[0], waivers.has('R06'));
      }
      for (const m of css.matchAll(/filter\s*:\s*blur\(\s*(?:[6-9]\d|[1-9]\d{2,})px\s*\)/gi)) {
        add('REFLEX', 'R07_NEON_BLUR_BLOB', rel, baseLine + lineOf(css, m.index) - 1, '检测到超大模糊光斑（`blur(60px+)`）。', '移除模糊光斑，改用干净材质与结构线。', m[0], waivers.has('R07'));
      }
      for (const mm of css.matchAll(/(?:cubic-bezier\(\s*[0-9.]+\s*,\s*-?[0-9.]+\s*,\s*[0-9.]+\s*,\s*1\.(?:[3-9]\d|\d{3,})\s*\)|transition\s*:[^;}{]*\b(?:ease-in(?!-out)|0\.[89]s|[1-9](?:\.\d+)?s|[89]\d{2}ms|[1-9]\d{3,}ms)\b)/gi)) {
        add('REFLEX', 'R13_BOUNCY_OR_SLOPPY_MOTION', rel, baseLine + lineOf(css, mm.index) - 1, '检测到弹簧过冲、反直觉 `ease-in` 或迟钝过渡曲线。', '改用 `cubic-bezier(0.22, 1, 0.36, 1)`（140ms~280ms）。', mm[0].slice(0, 90), waivers.has('R13'));
      }

      if (/[\u4e00-\u9fff]/.test(raw)) {
        for (const mt of css.matchAll(/letter-spacing\s*:\s*-(?:0\.0[4-9]|0\.[1-9]|[3-9]px)/gi)) {
          add('FLOOR', 'F12_CJK_CRUSHED_TRACKING', rel, baseLine + lineOf(css, mt.index) - 1, '中文页面使用了过紧的负字距，导致汉字挤压。', '中文无衬线标题 `-0.015em ~ 0em`，宋体 `+0.02em ~ +0.08em`。', mt[0]);
        }
        for (const ml of css.matchAll(/(?:^|[,\s}])(?:html|body|p)(?=[\s,{])[^}{]*\{[^}]*line-height\s*:\s*(1\.[0-4]\d?|0\.\d+)/gim)) {
          add('FLOOR', 'F12_CJK_CRUSHED_TRACKING', rel, baseLine + lineOf(css, ml.index) - 1, `中文页面正文行高过紧（\`${ml[1]}\`）。`, '中文正文行高建议 `1.75 ~ 1.92`。', ml[0].slice(0, 80));
        }
      }
    }

    if (isHtmlLike) {
      if (/<(?:button|a|input|select|textarea)\b/i.test(cleaned)) hasInteractive = true;
      if (/\b(?:sm|md|lg|xl):|@media/.test(cleaned)) hasMediaQuery = true;
      if (/\btabular-nums\b/.test(cleaned)) hasTabularNums = true;
      if (/\bfocus-visible:/.test(cleaned)) hasFocusVisible = true;
      if (/\bmotion-reduce:/.test(cleaned)) hasReducedMotion = true;

      backdropCount += (cleaned.match(/\bbackdrop-blur(?:-[a-z0-9]+)?\b/g) || []).length;

      for (const m of cleaned.matchAll(/\bbg-clip-text\b/g)) add('REFLEX', 'R06_GRADIENT_TEXT_CLIP', rel, lineOf(cleaned, m.index), '使用了 Tailwind `bg-clip-text` 渐变文字。', '改用高对比实色文字。', m[0], waivers.has('R06'));
      for (const m of cleaned.matchAll(/\b(?:blur-3xl|blur-\[(?:[6-9]\d|[1-9]\d{2,})px\])/g)) add('REFLEX', 'R07_NEON_BLUR_BLOB', rel, lineOf(cleaned, m.index), '检测到 Tailwind `blur-3xl` 模糊光斑。', '删掉模糊光斑。', m[0], waivers.has('R07'));
      for (const m of cleaned.matchAll(/\banimate-bounce\b/g)) add('REFLEX', 'R13_BOUNCY_OR_SLOPPY_MOTION', rel, lineOf(cleaned, m.index), '检测到 Tailwind `animate-bounce` 弹跳动画。', '删除弹跳动画。', m[0], waivers.has('R13'));
      if (/\b(?:transition-(?:transform|opacity|colors|shadow|\[[^\]]+\])|animate-(?:spin|ping|pulse|bounce|\[[^\]]+\]))\b/.test(cleaned)) hasAnimations = true;
      for (const m of cleaned.matchAll(/\b(?:animate-pulse|animate-ping)\b/g)) add('REFLEX', 'R17_INFINITE_ATTENTION_ANIMATION', rel, lineOf(cleaned, m.index), `检测到 Tailwind \`${m[0]}\` 无限循环闪烁/脉冲动画。`, '改为单次克制触发的品牌动效。', m[0], waivers.has('R17'));
      for (const m of cleaned.matchAll(TAILWIND_LAYOUT_TRANSITION_RE)) add('FLOOR', 'F16_LAYOUT_THRASHING_ANIMATION', rel, lineOf(cleaned, m.index), `检测到 Tailwind 布局属性过渡类 \`${m[0]}\`。`, '改用 `transition-transform` 或 `transition-opacity`。', m[0]);
      for (const m of cleaned.matchAll(TAILWIND_EXCESSIVE_DUR_RE)) add('REFLEX', 'R16_EXCESSIVE_ENTRANCE_DURATION', rel, lineOf(cleaned, m.index), `检测到过长的 Tailwind 动画时长类 \`${m[0]}\`（超过 900ms）。`, '将动效时长控制在 900ms 以内。', m[0], waivers.has('R16'));
      for (const m of cleaned.matchAll(/<(?:h[1-6]|p|main|section|article)\b[^>]*(?:class|className|:class)=\s*["'][^"']*(?<![a-z0-9:-])opacity-0\b/gi)) add('FLOOR', 'F15_INITIAL_HIDDEN_COPY', rel, lineOf(cleaned, m.index), '标题/正文初始挂了 Tailwind `opacity-0`，等 JS 救活会在降级时空白。', '移除初始 `opacity-0`。', m[0].slice(0, 100));
      for (const m of cleaned.matchAll(/<div\b[^>]*(?:class|className|:class)=\s*["'][^"']*(?<![a-z0-9:-])opacity-0\b[^>]*>\s*<(?:h[1-6]|p|main|section|article)\b/gi)) add('FLOOR', 'F15_INITIAL_HIDDEN_COPY', rel, lineOf(cleaned, m.index), '包裹标题/正文的外层容器初始挂了 Tailwind `opacity-0`。', '移除外层初始 `opacity-0`。', m[0].slice(0, 100));
      for (const m of cleaned.matchAll(/<(?:h[1-6]|p|main|section|article)\b[^>]*\bstyle\s*=\s*(?:["'][^"']*\bopacity\s*:\s*0(?:\.0+)?(?:\s*[;"']|\s*$)|\{\{\s*[^}]*\bopacity\s*:\s*["']?0(?:\.0+)?["']?(?:\s*[,}]|\s*$))/gi)) add('FLOOR', 'F15_INITIAL_HIDDEN_COPY', rel, lineOf(cleaned, m.index), '标题/正文被内联写死 `opacity: 0`。', '保持初始态可见。', m[0].slice(0, 100));

      if (/[\u4e00-\u9fff]/.test(raw)) {
        for (const m of cleaned.matchAll(/\btracking-tighter\b/g)) add('FLOOR', 'F12_CJK_CRUSHED_TRACKING', rel, lineOf(cleaned, m.index), '中文页面使用了 Tailwind `tracking-tighter`。', '改用 `tracking-normal`。', m[0]);
        for (const m of cleaned.matchAll(/<p\b[^>]*(?:class|className|:class)=\s*["'][^"']*\bleading-(?:none|tight|snug)\b/gi)) add('FLOOR', 'F12_CJK_CRUSHED_TRACKING', rel, lineOf(cleaned, m.index), '中文段落 `<p>` 行高过紧。', '改用 `leading-relaxed` / `leading-loose`。', m[0].slice(0, 90));
      }

      for (const m of cleaned.matchAll(uiTagRe)) {
        if (EMOJI_UI_RE.test(m[2])) {
          add('FLOOR', 'F02_EMOJI_UI_ICON', rel, lineOf(cleaned, m.index), '在 UI 标题/按钮/列表中滥用 Emoji 当图标。', '改用纯文字排版或统一 1.5px 描边内联 SVG。', m[0].slice(0, 90));
        }
      }
      const nestPatterns = [
        /<(?:div|article|section)[^>]*(?:class|className|:class)=\s*["'][^"']*\bcard\b[^"']*["'][^>]*>[\s\S]{0,600}?<(?:div|article|section)[^>]*(?:class|className|:class)=\s*["'][^"']*\bcard\b[^"']*["']/gi,
        /<div[^>]*(?:class|className|:class)=\s*["'][^"']*\brounded-(?:xl|2xl|3xl)\b[^"']*\b(?:border|shadow-(?:md|lg|xl|2xl))\b[^"']*["'][^>]*>[\s\S]{0,500}?<div[^>]*(?:class|className|:class)=\s*["'][^"']*\brounded-(?:xl|2xl|3xl)\b[^"']*\b(?:border|shadow-(?:md|lg|xl|2xl))\b/gi,
      ];
      for (const np of nestPatterns) {
        for (const mn of cleaned.matchAll(np)) add('FLOOR', 'F10_NESTED_CARD_CAGE', rel, lineOf(cleaned, mn.index), '检测到卡片套卡片。', '拆掉内层卡片，用留白或 1px 细线区分。', mn[0].slice(0, 90));
      }
      for (const ms of cleaned.matchAll(/<(?:img|source|video)\b[^>]*?\b(?:src|poster)\s*=\s*["']([^"']+)["']/gi)) {
        if (!localAssetExists(ms[1], fpath, target)) add('FLOOR', 'F14_BROKEN_LOCAL_ASSET_OR_HIDDEN_CONTENT', rel, lineOf(cleaned, ms.index), `引用的本地图片/媒体文件不存在：\`${ms[1]}\`。`, '放入对应相对路径图片资产或改用内联 SVG。', ms[0].slice(0, 100));
      }
      for (const me of cleaned.matchAll(/(?:class|className|:class)=\s*["'][^"']*\b(?:eyebrow|kicker|section-tag|hero-tag|hero-badge|sub-badge|overtitle)\b[^"']*["']/gi)) add('REFLEX', 'R01_EYEBROW_KICKER', rel, lineOf(cleaned, me.index), '检测到标题上方的眉标套路（eyebrow/kicker）。', '直接以 h1/h2 开篇。', me[0], waivers.has('R01'));
      for (const mp of cleaned.matchAll(/<(?:span|div)[^>]*(?:class|className|:class)=\s*["'][^"']*\b(?:badge|chip|pill-tag|status-pill|feature-tag)\b[^"']*["']/gi)) add('REFLEX', 'R02_DECORATIVE_PILL_BADGE', rel, lineOf(cleaned, mp.index), '检测到装饰性不可交互胶囊标签。', '改用纯文字层级展示。', mp[0], waivers.has('R02'));

      const hasThreeCol = /(?:\bgrid-cols-3\b|\bfeatures?-grid\b|repeat\(\s*3\s*,)/i.test(cleaned);
      const iconBoxes = [...cleaned.matchAll(/(?:class|className|:class)=\s*["'][^"']*\b(?:icon-box|feature-icon|card-icon|icon-wrapper|icon-badge)\b[^"']*["']/gi)];
      if (hasThreeCol && iconBoxes.length >= 3) add('REFLEX', 'R03_THREE_COLUMN_ICON_CARD_GRID', rel, lineOf(cleaned, iconBoxes[0].index), '检测到典型 AI 三列均分图标卡片套路。', '改用非对称 5:7 图文分栏、深浅章节切换或 1px 细线名录。', iconBoxes[0][0], waivers.has('R03'));

      const mHkpi = cleaned.match(/(?:class|className|:class)=\s*["'][^"']*\b(?:hero-stats|hero-kpis?|kpi-strip|stats-strip|hero-metrics)\b[^"']*["']/i);
      if (mHkpi) add('REFLEX', 'R04_SPLIT_HERO_KPI_STRIP', rel, lineOf(cleaned, mHkpi.index), '检测到首屏底部拼接 KPI 统计条套路。', '首屏只保留核心大标题、一句价值描述与单一主 CTA。', mHkpi[0], waivers.has('R04'));

      for (const mi of cleaned.matchAll(/<h[12][^>]*>[^<]*<br\s*\/?>\s*<(?:em|i)\b[^>]*>/gi)) add('REFLEX', 'R05_ITALIC_SPLIT_HEADLINE', rel, lineOf(cleaned, mi.index), '主标题使用了 `<br><em>` 折行斜体拼接套路。', '保持主标题完整统一。', mi[0], waivers.has('R05'));
      const numMatches = [...cleaned.matchAll(/>\s*(?:\[\s*)?0[1-4](?:\s*\/\s*0[3-6]\s*\])?\s*</g)];
      if (numMatches.length >= 3) add('REFLEX', 'R08_DECORATIVE_NUMBERING', rel, lineOf(cleaned, numMatches[0].index), '检测到重复的 01/02/03 装饰性编号。', '非严格步骤流程时去掉编号。', '01 / 02 / 03', waivers.has('R08'));
      for (const mf of cleaned.matchAll(/>\s*(?:SCROLL(?:\s+DOWN|\s+TO\s+EXPLORE|\s*↓)?|LIVE(?:\s+NOW)?)\s*</g)) add('REFLEX', 'R09_FAKE_LIVE_OR_SCROLL_CUE', rel, lineOf(cleaned, mf.index), '检测到装饰语 SCROLL DOWN 或伪 LIVE 提示。', '直接删除。', mf[0], waivers.has('R09'));

      const btnWallRe = /(?:<(?:a|button)\b(?![^>]*\brole\s*=\s*["']tab["'])[^>]*(?:class|className|:class)=\s*["'][^"']*\b(?:btn|button|cta)\b[^"']*["'][^>]*>[\s\S]{0,120}?<\/(?:a|button)>\s*){3,}/gi;
      for (const mb of cleaned.matchAll(btnWallRe)) add('REFLEX', 'R12_BUTTON_WALL', rel, lineOf(cleaned, mb.index), '同一区块堆砌了 3 个以上平级按钮。', '每区最多 1 个主 CTA，选项改用分段控件。', mb[0].slice(0, 90), waivers.has('R12'));

      if ((ext === '.html' || ext === '.htm') && /<html/i.test(cleaned)) {
        if (!/<html[^>]*\blang=/i.test(cleaned)) add('FINISH', 'P01_MISSING_LANG_OR_VIEWPORT', rel, 1, 'HTML 缺少 lang 属性。', '添加 `lang="zh-CN"` 或 `lang="en"`。', '<html>', waivers.has('P01'));
        if (!/<meta[^>]*name=["']viewport["']/i.test(cleaned)) add('FINISH', 'P01_MISSING_LANG_OR_VIEWPORT', rel, 1, '缺少 viewport meta。', '添加 `<meta name="viewport" content="width=device-width, initial-scale=1.0">` 。', '<head>', waivers.has('P01'));
        const noNoscript = cleaned.replace(/<noscript[^>]*>[\s\S]*?<\/noscript>/gi, (m) => '\n'.repeat((m.match(/\n/g) || []).length));
        for (const mg of noNoscript.matchAll(/<link\b[^>]*fonts\.googleapis\.com[^>]*>/gi)) {
          if (/rel\s*=\s*["']stylesheet["']/i.test(mg[0]) && !/media\s*=\s*["']print["']/i.test(mg[0])) {
            add('FINISH', 'P07_RENDER_BLOCKING_WEB_FONT', rel, lineOf(noNoscript, mg.index),
              '同步加载 `fonts.googleapis.com` 样式表，在国内网络或离线演示时会阻塞首屏渲染。',
              '添加 `media="print" onload="this.media=\'all\'"` 并配 `<noscript>` 回退。', mg[0].slice(0, 100), waivers.has('P07'));
          }
        }
      }
    }

    if (isCodeWithCopy) {
      for (const [ln, txt] of extractVisibleText(cleaned, ext)) {
        if (/[\u4e00-\u9fff]/.test(txt)) hasCjkText = true;
        const tl = txt.toLowerCase();
        const hit = AI_BUZZWORDS.find((bw) => tl.includes(bw));
        if (hit) add('FLOOR', 'F07_AI_BUZZWORD_COPY', rel, ln, `文案中出现 AI 空洞套话：\`${hit}\`。`, '换成具体材质、动作或事实。', txt.slice(0, 100));
        const mm = txt.match(FAKE_METRIC_RE);
        if (mm) add('FLOOR', 'F08_FAKE_METRIC_SLOP', rel, ln, `检测到疑似编造的模板指标：\`${mm[0]}\`。`, '删除夸大假数据。', txt.slice(0, 100));
        emDashCount += (txt.match(/—+/g) || []).length;
        gluedArrowCount += (txt.match(/[\u4e00-\u9fffA-Za-z0-9]\s*[→↗]/g) || []).length;
      }
    }
  }

  const reportFile = firstHtmlRel || path.basename(files[0]);
  if (hasAnyCss && !hasDesignTokens) add('FLOOR', 'F13_NO_DESIGN_TOKENS', reportFile, 1, '样式表未声明 `:root` / `@theme` 设计令牌。', '将颜色（含 `--accent-ink`）、字族和字号收口到 `:root` 变量。', ':root');
  if (hasAnimations && !hasReducedMotion) add('FLOOR', 'F05_NO_REDUCED_MOTION', reportFile, 1, '存在动效但缺少 `prefers-reduced-motion: reduce` 降级。', '添加 `@media (prefers-reduced-motion: reduce)`。', 'prefers-reduced-motion');
  if (hasInteractive && hasAnyCss && !hasFocusVisible) add('FLOOR', 'F06_NO_FOCUS_VISIBLE', reportFile, 1, '缺少 `:focus-visible` 聚焦样式。', '为可交互元素补充 `:focus-visible` 轮廓。', ':focus-visible');
  if (backdropCount >= 4) add('REFLEX', 'R15_EXCESSIVE_GLASSMORPHISM', reportFile, 1, `全站过度滥用毛玻璃（${backdropCount} 处）。`, '最多仅在顶栏保留 1 处。', `backdrop-filter x ${backdropCount}`, allWaivers.has('R15'));
  if (emDashCount >= 6) add('REFLEX', 'R11_EM_DASH_OVERUSE', reportFile, 1, `正文频繁使用长破折号（${emDashCount} 处）。`, '改为干净的句号、逗号或短句。', `em-dash x ${emDashCount}`, allWaivers.has('R11'));
  if (gluedArrowCount >= 4) add('REFLEX', 'R14_GLUED_ARROW_LINK', reportFile, 1, `文案反复硬粘箭头符号（${gluedArrowCount} 处）。`, '去掉字符箭头。', `arrows x ${gluedArrowCount}`, allWaivers.has('R14'));
  if (hasCjkText && hasAnyCss && !hasCjkFont) add('FINISH', 'P02_MISSING_CJK_FONT_FALLBACK', reportFile, 1, '中文页面字体栈缺少优雅中文字体声明。', '补充 Windows + macOS 双端中文字体栈。', 'font-family', allWaivers.has('P02'));
  if (fontFamiliesSeen.size > 0) {
    const arr = [...fontFamiliesSeen];
    if (arr.every((f) => (/\binter\b(?!\s+tight)/.test(f) || f.includes('roboto') || f.includes('arial')) && !/(?<!sans-)serif|grotesk|jakarta|manrope|archivo|dm sans|plex|sf pro|fraunces|newsreader|cormorant|instrument/.test(f))) {
      add('REFLEX', 'R10_DEFAULT_INTER_ONLY', reportFile, 1, '全站仅使用默认 Inter/Roboto/Arial，缺乏品牌字族辨识度。', '按品牌气质挑选有辨识度的主字族。', arr[0].slice(0, 80), allWaivers.has('R10'));
    }
  }
  if (hasAnyCss && !hasMediaQuery) add('FINISH', 'P06_MISSING_MEDIA_QUERY_RESPONSIVE', reportFile, 1, '未检测到响应式断点。', '添加移动端 `@media` 断点并在 390×844 下实测。', '@media', allWaivers.has('P06'));
  if (literalHexOutsideRoot > 12 && hasDesignTokens) add('FINISH', 'P05_LITERAL_COLOR_LEAK', reportFile, 1, `在设计令牌之外散落了 ${literalHexOutsideRoot} 处硬编码色值。`, '收口为 `var(--...)` 令牌。', `hex=${literalHexOutsideRoot}`, allWaivers.has('P05'));
  if (fontFamiliesSeen.size > 3) add('FINISH', 'P04_TOO_MANY_FONT_FAMILIES', reportFile, 1, `声明了 ${fontFamiliesSeen.size} 组硬编码字族。`, '收口至最多 2 组主字族。', `fonts=${fontFamiliesSeen.size}`, allWaivers.has('P04'));
  if (hasAnyCss && !hasTabularNums) add('FINISH', 'P03_MISSING_TABULAR_NUMS', reportFile, 1, '未声明 `tabular-nums` 等宽数字。', '添加 `font-variant-numeric: tabular-nums;`。', 'tabular-nums', allWaivers.has('P03'));

  let score = 100;
  const counts = { FLOOR: 0, REFLEX: 0, FINISH: 0, WAIVED: 0 };
  for (const it of findings) {
    if (it.waived) { counts.WAIVED++; continue; }
    counts[it.tier]++;
    score -= it.tier === 'FLOOR' ? 12 : it.tier === 'REFLEX' ? 5 : 2;
  }
  score = Math.max(0, score);
  const verdict = counts.FLOOR > 0 ? 'FAIL' : score >= 92 ? 'PASS' : 'NEEDS_POLISH';
  const grade = score >= 95 && counts.FLOOR === 0 ? 'S' : score >= 88 && counts.FLOOR === 0 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : 'D';
  return { target, filesScanned: files.length, rulesChecked: 41, score, grade, verdict, counts, findings };
}

function pickScaffoldMoves(brand) {
  const moves = (brand.motion && brand.motion.signatureMoves) || [];
  const heroMove = moves.find((m) => m.slot === 'hero') || moves[0] || {
    id: 'hero-settle', name: '首屏定格', trigger: '首屏入场', easing: brand.motion.easing, duration: '480ms', elements: '首屏主体',
  };
  const scrollMove = moves.find((m) => m.slot === 'scroll') || moves[1] || {
    id: 'scroll-rise', name: '章节轻浮', trigger: '滚动入视口', easing: brand.motion.easing, duration: '420ms', elements: '正文区块',
  };
  return [heroMove, scrollMove];
}

function buildScaffoldMotionCss(brand, heroMove, scrollMove) {
  const hDur = heroMove.duration;
  const hEase = heroMove.easing;
  const sDur = scrollMove.duration;
  const sEase = scrollMove.easing;
  const hPreset = heroMove.preset || 'focal-push';
  const sPreset = scrollMove.preset || 'crisp-rise';

  const heroTemplates = {
    'ink-veil': `/* Signature Motion #1 (${heroMove.name}) | ${heroMove.trigger} | ${hDur} */
.bc-hero-motion { position: relative; overflow: hidden; }
.bc-hero-motion::before { content: ""; position: absolute; inset: 0; pointer-events: none; background: radial-gradient(68% 72% at 24% 38%, var(--bg-alt), transparent 72%); transform-origin: center; animation: bcInkVeil ${hDur} ${hEase} both; }
.bc-hero-motion .hero-inner, .workspace-head.bc-hero-motion > * { position: relative; z-index: 1; animation: bcHeroSettle ${hDur} ${hEase} both; }
@keyframes bcInkVeil { from { opacity: 0.36; transform: scale(1.045); } to { opacity: 0; transform: scale(1); } }
@keyframes bcHeroSettle { from { opacity: 0.92; transform: translate3d(0, 14px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }`,
    'hairline-shimmer': `/* Signature Motion #1 (${heroMove.name}) | ${heroMove.trigger} | ${hDur} */
.bc-hero-motion { position: relative; overflow: hidden; }
.bc-hero-motion::after { content: ""; position: absolute; inset: 0 0 auto 0; height: 1px; pointer-events: none; background: linear-gradient(90deg, transparent, var(--accent-on-dark), transparent); animation: bcShimmerSweep ${hDur} ${hEase} both; }
.bc-hero-motion .hero-inner, .workspace-head.bc-hero-motion > * { position: relative; z-index: 1; animation: bcHeroSettle ${hDur} ${hEase} both; }
@keyframes bcShimmerSweep { from { opacity: 0.9; transform: translate3d(-100%, 0, 0); } to { opacity: 0; transform: translate3d(110%, 0, 0); } }
@keyframes bcHeroSettle { from { opacity: 0.92; transform: translate3d(0, 12px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }`,
    'grid-draw': `/* Signature Motion #1 (${heroMove.name}) | ${heroMove.trigger} | ${hDur} */
.bc-hero-motion { position: relative; }
.bc-hero-motion::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 1px; background: var(--ink); transform-origin: left center; animation: bcGridDraw ${hDur} ${hEase} both; }
@keyframes bcGridDraw { from { transform: scaleX(0); opacity: 0.6; } to { transform: scaleX(1); opacity: 1; } }`,
    'ocean-drift': `/* Signature Motion #1 (${heroMove.name}) | ${heroMove.trigger} | ${hDur} */
.bc-hero-motion { position: relative; overflow: hidden; }
.bc-hero-motion::before { content: ""; position: absolute; inset: -16% -8% auto -8%; height: 220px; pointer-events: none; background: linear-gradient(108deg, rgba(0, 105, 217, 0.08), rgba(0, 212, 182, 0.07), transparent 68%); animation: bcOceanDrift ${hDur} ${hEase} both; }
.bc-hero-motion .hero-inner, .workspace-head.bc-hero-motion > * { position: relative; z-index: 1; animation: bcHeroSettle ${hDur} ${hEase} both; }
@keyframes bcOceanDrift { from { opacity: 0.55; transform: translate3d(-4%, 0, 0) scale(1.02); } to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); } }
@keyframes bcHeroSettle { from { opacity: 0.92; transform: translate3d(0, 12px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }`,
    'detent-lock': `/* Signature Motion #1 (${heroMove.name}) | ${heroMove.trigger} | ${hDur} */
.bc-hero-motion .hero-inner, .workspace-head.bc-hero-motion { animation: bcDetentLock ${hDur} ${hEase} both; }
@keyframes bcDetentLock { from { opacity: 0.94; transform: translate3d(-10px, 0, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }`,
    'workspace-mount': `/* Signature Motion #1 (${heroMove.name}) | ${heroMove.trigger} | ${hDur} */
.bc-hero-motion { animation: bcWorkspaceMount ${hDur} ${hEase} both; }
@keyframes bcWorkspaceMount { from { opacity: 0.92; transform: translate3d(0, 6px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }`,
    'focal-push': `/* Signature Motion #1 (${heroMove.name}) | ${heroMove.trigger} | ${hDur} */
.bc-hero-motion .hero-inner, .workspace-head.bc-hero-motion { animation: bcFocalPush ${hDur} ${hEase} both; }
@keyframes bcFocalPush { from { opacity: 0.92; transform: scale(1.025) translate3d(0, 10px, 0); } to { opacity: 1; transform: scale(1) translate3d(0, 0, 0); } }`,
  };
  const scrollKeyframes = {
    'hard-cut': '@keyframes bcScrollReveal { from { opacity: 0.92; transform: translate3d(-12px, 0, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }',
    'data-flash': '@keyframes bcScrollReveal { from { opacity: 0.72; transform: translate3d(0, 4px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }',
    'scale-reveal': '@keyframes bcScrollReveal { from { opacity: 0.92; transform: scale(0.975) translate3d(0, 12px, 0); } to { opacity: 1; transform: scale(1) translate3d(0, 0, 0); } }',
    'slow-float': '@keyframes bcScrollReveal { from { opacity: 0.88; transform: translate3d(0, 18px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }',
    'crisp-rise': '@keyframes bcScrollReveal { from { opacity: 0.9; transform: translate3d(0, 14px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }',
  };
  const heroCss = heroTemplates[hPreset] || heroTemplates['focal-push'];
  const scrollKf = scrollKeyframes[sPreset] || scrollKeyframes['crisp-rise'];
  return `${heroCss}\n/* Signature Motion #2 (${scrollMove.name}) | ${scrollMove.trigger} | ${sDur} */\n.bc-scroll-motion { opacity: 1; }\n.bc-scroll-motion.is-inview { animation: bcScrollReveal ${sDur} ${sEase} both; }\n${scrollKf}`;
}

function buildScaffoldHtml(brief, { brandId = null, lang = 'auto', title = null, framework = 'html' } = {}) {
  const matched = matchBrand(brief, { brandId, lang });
  const b = matched.selected;
  const detLang = matched.language;
  const mode = matched.inferredMode;
  const tokensCss = matched.cssTokens.trim();
  const isZh = detLang === 'zh';
  const htmlLang = isZh ? 'zh-CN' : 'en';
  const pageTitle = title || (brief && String(brief).trim() ? String(brief).trim().slice(0, 28) : (isZh ? b.zhName : b.name));
  const isDark = b.theme === 'dark';
  const ctaBg = isDark ? 'var(--accent)' : 'var(--ink)';
  const ctaFg = isDark ? 'var(--accent-ink)' : 'var(--ink-on-dark)';
  const [heroMove, scrollMove] = pickScaffoldMoves(b);
  const motionCss = buildScaffoldMotionCss(b, heroMove, scrollMove);
  const isWs = mode === 'operate' || mode === 'read';

  const styleRules = `${tokensCss}

${motionCss}

.container { width: 100%; max-width: var(--container-max); margin-inline: auto; padding-inline: clamp(20px, 4.5vw, 56px); }
.bar { position: sticky; top: 0; z-index: 30; border-bottom: 1px solid var(--hairline); background: var(--bg); }
.bar-inner { display: flex; align-items: center; justify-content: space-between; height: ${mode === 'operate' ? '58px' : '68px'}; gap: 20px; }
.wordmark { font-family: var(--font-display); font-size: 1.2rem; font-weight: 600; color: var(--ink); text-decoration: none; letter-spacing: 0.01em; }
.nav { display: flex; align-items: center; gap: 28px; font-size: var(--text-sm); }
.nav a { color: var(--ink-muted); text-decoration: none; transition: color var(--dur-craft) var(--ease-craft); }
.nav a:hover { color: var(--ink); }
.hero { padding-block: clamp(72px, 12vh, 144px); }
.hero-inner { max-width: 780px; }
h1 { margin: 0; font-family: var(--font-display); font-size: var(--text-hero); letter-spacing: var(--tracking-hero); line-height: ${isZh ? '1.2' : '1.06'}; text-wrap: balance; }
h2 { margin: 0 0 18px; font-family: var(--font-display); font-size: var(--text-heading); line-height: 1.3; text-wrap: balance; }
.lead { margin: 22px 0 34px; max-width: 34em; color: var(--ink-muted); }
.muted { margin: 0; color: var(--ink-muted); max-width: 38em; }
.cta { display: inline-flex; align-items: center; justify-content: center; padding: 12px 26px; background: ${ctaBg}; color: ${ctaFg}; border: 1px solid ${ctaBg}; border-radius: var(--radius-pill); font-size: var(--text-sm); font-weight: 500; text-decoration: none; cursor: pointer; transition: opacity var(--dur-craft) var(--ease-craft), transform var(--dur-craft) var(--ease-craft); }
.cta:hover { opacity: 0.88; transform: translateY(-1px); }
.chapter { padding-block: var(--section-gap); border-top: 1px solid var(--hairline); }
.chapter-grid { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: clamp(28px, 5vw, 76px); align-items: start; }
.workspace { padding-block: 32px 64px; }
.workspace-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 24px; padding-bottom: 16px; }
.segments { display: inline-grid; grid-auto-flow: column; border: 1px solid var(--hairline); border-radius: var(--radius-sm); background: var(--surface); padding: 2px; }
.seg { appearance: none; border: 0; background: transparent; color: var(--ink-muted); padding: 7px 14px; border-radius: var(--radius-sm); font-family: inherit; font-size: var(--text-sm); cursor: pointer; transition: background-color var(--dur-craft) var(--ease-craft), color var(--dur-craft) var(--ease-craft); }
.seg[aria-selected="true"] { background: ${ctaBg}; color: ${ctaFg}; }
.panel { background: var(--surface); border: 1px solid var(--hairline); border-radius: var(--radius-md); padding: clamp(20px, 3vw, 32px); }
.ledger { width: 100%; border-collapse: collapse; font-size: var(--text-sm); margin-top: 16px; }
.ledger th, .ledger td { text-align: left; padding: 12px 10px; border-bottom: 1px solid var(--hairline); }
.ledger th { color: var(--ink-muted); font-weight: 500; }
.footer { border-top: 1px solid var(--hairline); padding-block: 36px; font-size: var(--text-sm); color: var(--ink-muted); }
.footer-inner { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 16px; }
@media (max-width: 768px) { .chapter-grid { grid-template-columns: minmax(0, 1fr); } .nav { gap: 16px; } }`;

  if (framework === 'react') {
    const bodyJsx = isWs
      ? `<div className="workspace-head bc-hero-motion" data-bc-motion-hero="${heroMove.id}"><h1>${pageTitle}</h1><div className="segments" role="tablist" aria-label="View mode"><button type="button" role="tab" className="seg" aria-selected={tab === 'overview'} onClick={() => setTab('overview')}>${isZh ? '实时视图' : 'Live view'}</button><button type="button" role="tab" className="seg" aria-selected={tab === 'specs'} onClick={() => setTab('specs')}>${isZh ? '结构明细' : 'Ledger'}</button></div></div><section className="panel bc-scroll-motion" id="details" data-bc-motion-scroll="${scrollMove.id}"><p className="muted">{tab === 'overview' ? '${isZh ? '直接展示真实工作台控件与结构化数据，零营销首屏横幅。' : 'Direct workspace controls and tabular data with zero marketing hero.'}' : '${isZh ? '切换分段视图查看对齐的等宽参数与历史记录。' : 'Inspect aligned tabular records and edge states.'}'}</p><p className="tabular-nums">2027 · 01</p></section>`
      : `<section className="hero bc-hero-motion" id="top" data-bc-motion-hero="${heroMove.id}"><div className="container hero-inner"><h1>${pageTitle}</h1><p className="lead">${isZh ? '用一句具体的材质、动作或真实结果替代空洞口号。' : 'State clearly what the product does and why it matters in one concrete sentence.'}</p><a href="#details" className="cta">${isZh ? '深入了解' : 'Explore'}</a></div></section><section className="chapter bc-scroll-motion" id="details" data-bc-motion-scroll="${scrollMove.id}"><div className="container chapter-grid"><div><h2>${isZh ? '核心体验与真实细节' : 'Designed around the actual work'}</h2><p className="muted">${isZh ? '以留白、1px 结构细线与分段交互承接阅读节奏。' : 'Use generous spacing, 1px hairlines, and interactive stages.'}</p></div><div className="panel"><div className="segments" role="tablist" aria-label="Preview"><button type="button" role="tab" className="seg" aria-selected={tab === 'overview'} onClick={() => setTab('overview')}>${isZh ? '工艺' : 'Craft'}</button><button type="button" role="tab" className="seg" aria-selected={tab === 'specs'} onClick={() => setTab('specs')}>${isZh ? '参数' : 'Specs'}</button></div><p className="muted tabular-nums" style={{ marginTop: '18px' }}>{tab === 'overview' ? '${isZh ? '在此放入真实摄影画面或可交互画布。' : 'Place art-directed imagery or an interactive product stage here.'}' : '01 · 2027 Edition'}</p></div></div></section>`;
    const html = `import React, { useEffect, useState } from 'react';\n\nconst STYLES = \`${styleRules}\`;\n\nexport default function BrandCraftPage() {\n  const [tab, setTab] = useState<'overview' | 'specs'>('overview');\n  useEffect(() => {\n    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;\n    const io = new IntersectionObserver((entries) => { entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-inview'); io.unobserve(e.target); } }); }, { threshold: 0.15 });\n    document.querySelectorAll('.bc-scroll-motion').forEach((el) => io.observe(el));\n    return () => io.disconnect();\n  }, []);\n  return (\n    <>\n      <style>{STYLES}</style>\n      <header className="bar"><div className="container bar-inner"><a className="wordmark" href="#top">${pageTitle}</a><nav className="nav" aria-label="Primary"><a href="#main">${isZh ? '概览' : 'Overview'}</a><a href="#details">${isZh ? '明细' : 'Details'}</a></nav></div></header>\n      <main id="main" className="${isWs ? 'container workspace' : ''}">${bodyJsx}</main>\n    </>\n  );\n}\n`;
    return { brand: b.id, brandName: `${b.name} (${b.zhName})`, language: detLang, mode, framework: 'react', signatureMoves: [heroMove, scrollMove], html };
  }

  if (framework === 'vue') {
    const bodyVue = isWs
      ? `<div class="workspace-head bc-hero-motion" data-bc-motion-hero="${heroMove.id}"><h1>${pageTitle}</h1><div class="segments" role="tablist" aria-label="View mode"><button type="button" role="tab" class="seg" :aria-selected="tab === 'overview'" @click="tab = 'overview'">${isZh ? '实时视图' : 'Live view'}</button><button type="button" role="tab" class="seg" :aria-selected="tab === 'specs'" @click="tab = 'specs'">${isZh ? '结构明细' : 'Ledger'}</button></div></div><section class="panel bc-scroll-motion" id="details" data-bc-motion-scroll="${scrollMove.id}"><p class="muted">{{ tab === 'overview' ? '${isZh ? '直接展示真实工作台控件与结构化数据，零营销首屏横幅。' : 'Direct workspace controls and tabular data with zero marketing hero.'}' : '${isZh ? '对齐等宽参数与完整空态处理。' : 'Aligned tabular records and clean empty states.'}' }}</p><p class="tabular-nums">2027 · 01</p></section>`
      : `<section class="hero bc-hero-motion" id="top" data-bc-motion-hero="${heroMove.id}"><div class="container hero-inner"><h1>${pageTitle}</h1><p class="lead">${isZh ? '用一句具体的材质、动作或真实结果替代空洞口号。' : 'State clearly what the product does and why it matters in one concrete sentence.'}</p><a href="#details" class="cta">${isZh ? '深入了解' : 'Explore'}</a></div></section><section class="chapter bc-scroll-motion" id="details" data-bc-motion-scroll="${scrollMove.id}"><div class="container chapter-grid"><div><h2>${isZh ? '核心体验与真实细节' : 'Designed around the actual work'}</h2><p class="muted">${isZh ? '以留白、1px 结构细线与分段交互承接阅读节奏。' : 'Use generous spacing, 1px hairlines, and interactive stages.'}</p></div><div class="panel"><div class="segments" role="tablist" aria-label="Preview"><button type="button" role="tab" class="seg" :aria-selected="tab === 'overview'" @click="tab = 'overview'">${isZh ? '工艺' : 'Craft'}</button><button type="button" role="tab" class="seg" :aria-selected="tab === 'specs'" @click="tab = 'specs'">${isZh ? '参数' : 'Specs'}</button></div><p class="muted tabular-nums" style="margin-top: 18px">{{ tab === 'overview' ? '${isZh ? '在此放入真实摄影画面或可交互画布。' : 'Place art-directed imagery or an interactive product stage here.'}' : '01 · 2027 Edition' }}</p></div></div></section>`;
    const html = `<script setup lang="ts">\nimport { onMounted, ref } from 'vue';\nconst tab = ref<'overview' | 'specs'>('overview');\nonMounted(() => {\n  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;\n  const io = new IntersectionObserver((entries) => { entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-inview'); io.unobserve(e.target); } }); }, { threshold: 0.15 });\n  document.querySelectorAll('.bc-scroll-motion').forEach((el) => io.observe(el));\n});\n</script>\n\n<template>\n  <header class="bar"><div class="container bar-inner"><a class="wordmark" href="#top">${pageTitle}</a><nav class="nav" aria-label="Primary"><a href="#main">${isZh ? '概览' : 'Overview'}</a><a href="#details">${isZh ? '明细' : 'Details'}</a></nav></div></header>\n  <main id="main" class="${isWs ? 'container workspace' : ''}">${bodyVue}</main>\n</template>\n\n<style>\n${styleRules}\n</style>\n`;
    return { brand: b.id, brandName: `${b.name} (${b.zhName})`, language: detLang, mode, framework: 'vue', signatureMoves: [heroMove, scrollMove], html };
  }

  const mainBlock = isWs
    ? `  <header class="bar"><div class="container bar-inner"><a class="wordmark" href="#workspace">${pageTitle}</a><nav class="nav" aria-label="Primary"><a href="#workspace">${isZh ? '概览' : 'Overview'}</a><a href="#details">${isZh ? '明细' : 'Details'}</a></nav></div></header>
  <main id="workspace" class="container workspace"><div class="workspace-head bc-hero-motion" data-bc-motion-hero="${heroMove.id}"><h1>${pageTitle}</h1><div class="segments" role="tablist" aria-label="${isZh ? '视图切换' : 'View switcher'}"><button type="button" role="tab" class="seg" aria-selected="true">${isZh ? '活跃条目' : 'Active'}</button><button type="button" role="tab" class="seg" aria-selected="false">${isZh ? '归档记录' : 'Archived'}</button></div></div><section class="panel bc-scroll-motion" id="details" data-bc-motion-scroll="${scrollMove.id}" aria-label="Workspace"><p class="muted">${isZh ? '在此填入真实工作台控件、结构化数据表或阅读正文，彻底跳过营销首屏横幅。' : 'Place live workspace controls, structured tables, or editorial content here with zero marketing hero.'}</p><table class="ledger tabular-nums"><thead><tr><th>${isZh ? '项目' : 'Item'}</th><th>${isZh ? '状态' : 'State'}</th><th>${isZh ? '更新时间' : 'Updated'}</th></tr></thead><tbody><tr><td>${pageTitle}</td><td>${isZh ? '就绪' : 'Ready'}</td><td>2027-01-02</td></tr></tbody></table></section></main>`
    : `  <header class="bar"><div class="container bar-inner"><a class="wordmark" href="#top">${pageTitle}</a><nav class="nav" aria-label="Primary"><a href="#chapter">${isZh ? '理念' : 'Craft'}</a><a href="#details">${isZh ? '参数' : 'Specs'}</a></nav></div></header>
  <main id="top"><section class="hero bc-hero-motion" data-bc-motion-hero="${heroMove.id}"><div class="container hero-inner"><h1>${pageTitle}</h1><p class="lead">${isZh ? '用一句具体的材质、动作或结果替代空洞口号。' : 'Replace with one concrete sentence stating what the product does and why it matters.'}</p><a href="#chapter" class="cta">${isZh ? '深入了解' : 'Explore'}</a></div></section><section class="chapter bc-scroll-motion" id="chapter" data-bc-motion-scroll="${scrollMove.id}"><div class="container chapter-grid"><div><h2>${isZh ? '核心体验与真实细节' : 'Designed around the actual work'}</h2><p class="muted">${isZh ? '以留白、1px 细线与真实视觉画面承接阅读节奏。' : 'Use generous spacing, 1px hairlines, and bespoke visuals.'}</p></div><div class="panel" id="details"><div class="segments" role="tablist" aria-label="${isZh ? '切换参数视图' : 'Preview mode'}"><button type="button" role="tab" class="seg" aria-selected="true">${isZh ? '材质与工艺' : 'Materials'}</button><button type="button" role="tab" class="seg" aria-selected="false">${isZh ? '精确参数' : 'Dimensions'}</button></div><p class="muted tabular-nums" style="margin-top: 18px">${isZh ? '此处放置真实配图、交互工作台或精确参数表（2027 批次）。' : 'Place art-directed photography, interactive canvas, or tabular specs here (2027).'}</p></div></div></section></main>`;

  const html = `<!DOCTYPE html>
<html lang="${htmlLang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${pageTitle}</title>
${buildFontLinkHtml(b.typography.googleFonts)}
  <style>
${styleRules}
  </style>
</head>
<body>
${mainBlock}
  <footer class="footer"><div class="container footer-inner"><span>${pageTitle}</span><span class="tabular-nums">2027</span></div></footer>
  <script>
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReducedMotion && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15 });
      document.querySelectorAll('.bc-scroll-motion').forEach((el) => io.observe(el));
    }
    document.querySelectorAll('.seg').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.seg').forEach((b) => b.setAttribute('aria-selected', 'false'));
        btn.setAttribute('aria-selected', 'true');
        if (!prefersReducedMotion) {
          const panel = document.getElementById('details');
          if (panel && panel.classList.contains('bc-scroll-motion')) {
            panel.classList.remove('is-inview');
            void panel.offsetWidth;
            panel.classList.add('is-inview');
          }
        }
      });
    });
  </script>
</body>
</html>
`;
  return { brand: b.id, brandName: `${b.name} (${b.zhName})`, language: detLang, mode, framework: 'html', signatureMoves: [heroMove, scrollMove], html };
}

function inspectProjectContext(target, files) {
  const exts = new Set(files.map((f) => path.extname(f).toLowerCase()));
  const baseDir = fs.statSync(target).isDirectory() ? target : path.dirname(target);
  let hasTw = ['tailwind.config.js', 'tailwind.config.ts', 'tailwind.config.mjs', 'tailwind.config.cjs'].some((tw) => fs.existsSync(path.join(baseDir, tw)));
  const headings = [];
  const navItems = [];
  let titleText = '';
  for (const f of files.slice(0, 12)) {
    const txt = fs.readFileSync(f, 'utf8');
    if (txt.includes('@theme') || txt.includes('tailwindcss')) hasTw = true;
    if (!titleText) {
      const mt = txt.match(/<title[^>]*>([^<]+)<\/title>/i);
      if (mt) titleText = mt[1].trim();
    }
    for (const mh of txt.matchAll(/<h[1-3][^>]*>([\s\S]{1,120}?)<\/h[1-3]>/gi)) {
      const plain = mh[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      if (plain && !headings.includes(plain) && headings.length < 10) headings.push(plain);
    }
    for (const mn of txt.matchAll(/<nav\b[^>]*>([\s\S]{1,800}?)<\/nav>/gi)) {
      for (const ma of mn[1].matchAll(/<a\b[^>]*>([^<]{1,40})<\/a>/gi)) {
        const item = ma[1].trim();
        if (item && !navItems.includes(item) && navItems.length < 8) navItems.push(item);
      }
    }
  }
  let stack = 'HTML / CSS / JS';
  if (exts.has('.tsx') || exts.has('.jsx')) stack = 'React (JSX/TSX)';
  else if (exts.has('.vue')) stack = 'Vue 3 SFC';
  else if (exts.has('.svelte')) stack = 'Svelte';
  else if (exts.has('.astro')) stack = 'Astro';
  if (hasTw) stack += ' + Tailwind CSS';
  return { stack, usesTailwind: hasTw, title: titleText, headings, navItems };
}

function redesignPlan(targetPath, { brief = null, brandId = null, lang = 'auto' } = {}) {
  const target = path.resolve(targetPath);
  const audit = auditTarget(targetPath);
  const files = collectFiles(target);
  const ctx = inspectProjectContext(target, files);
  const inferredText = [brief, ctx.title, ctx.headings.slice(0, 3).join(' ')].filter(Boolean).join(' ').trim();
  const effectiveBrief = inferredText || path.basename(targetPath, path.extname(targetPath)).replace(/[-_]+/g, ' ');
  const tokenTarget = ctx.usesTailwind ? 'tailwind-v4' : 'css';
  const targetBrand = matchBrand(effectiveBrief, { brandId, lang, tokenTarget });
  return { target: audit.target, projectContext: ctx, currentScore: audit.score, currentGrade: audit.grade, currentVerdict: audit.verdict, audit, targetBrand };
}

function verifyTarget(targetOrUrl, { outDir = null, mode = 'auto' } = {}) {
  for (const pyCmd of ['python3', 'python']) {
    const args = [PY_ENGINE_PATH, 'verify', targetOrUrl, '--mode', mode, '--format', 'json'];
    if (outDir) args.push('--out-dir', outDir);
    const res = spawnSync(pyCmd, args, { encoding: 'utf8', timeout: 45000 });
    if (!res.error && res.stdout && res.stdout.trim().startsWith('{')) {
      try {
        const parsed = JSON.parse(res.stdout);
        if (!parsed.visualChecklist) parsed.visualChecklist = VISUAL_CHECKLIST;
        return parsed;
      } catch { /* continue */ }
    }
  }
  return { available: false, verdict: 'SKIPPED', reason: '未检测到含 Playwright 的 Python 运行时；41 项静态审计（audit）已正常可用。', issues: [], screenshots: [], visualChecklist: VISUAL_CHECKLIST };
}

function renderMatchMd(res) {
  const b = res.selected;
  const alts = res.alternatives.map((x) => `\`${x.id}\`（${x.zhName}）`).join(' / ');
  const moves = (b.motion && b.motion.signatureMoves) || [];
  const lines = [
    '# BrandCraft 自动品牌匹配结果',
    '',
    `- **需求**：${res.brief}`,
    `- **语言 / 模式**：\`${res.language}\` / \`${res.inferredMode}\``,
  ];
  if (res.matchedMoods && res.matchedMoods.length) {
    lines.push(`- **命中情绪词**：${res.matchedMoods.map((m) => `\`${m}\``).join(', ')}`);
  }
  lines.push(
    `- **锁定品牌体系**：**${b.name}（${b.zhName}）** (\`${b.id}\`)`,
    `- **选择理由**：${res.selectionReason}`,
    `- **灵感来源**：${b.inspiredBy.join(', ')}`,
    `- **备选风格**：${alts}`,
    `- **美学定位**：${b.summary}`,
    '',
    '## 首屏构图法则',
    b.heroPattern,
    '',
    '## 整页节奏编排',
    ...b.layoutCadence.map((c, i) => `  ${i + 1}. ${c}`),
    '',
    '## 文案与动效气质',
    `- **文案口吻**：${b.copyVoice}`,
    `- **基础曲线**：\`${b.motion.easing}\`（\`${b.motion.duration}\`）— ${b.motion.signature}`,
    '- **国内零阻塞字体加载**：',
    '```html',
    buildFontLinkHtml(b.typography.googleFonts),
    '```',
    '',
  );
  if (moves.length) {
    lines.push(
      '## 招牌动效清单（构建必用 >= 2 个：首屏 1 + 滚动区 1，纯 CSS/原生 JS 零外库）',
      '| 动效名称 | 槽位 | 触发方式 | 曲线 | 时长 | 适用元素 |',
      '| --- | --- | --- | --- | --- | --- |',
      ...moves.map((m) => `| ${m.name} | \`${m.slot || 'interaction'}\` | ${m.trigger} | \`${m.easing}\` | \`${m.duration}\` | ${m.elements} |`),
      '',
    );
  }
  lines.push(
    '## 本体系硬红线',
    ...b.forbidden.map((x) => `  - ${x}`),
    '',
    '## 开箱即用设计令牌',
    '```css',
    res.cssTokens.trim(),
    '```',
  );
  return lines.join('\n');
}

function renderAuditMd(res) {
  const c = res.counts;
  const lines = [
    '# BrandCraft 去 AI 味质检报告（Sloplint · 41 项全量基准）',
    '',
    `- **扫描目标**：\`${res.target}\`（共 ${res.filesScanned} 个文件）`,
    `- **综合评分**：**${res.score} / 100**（评级 **${res.grade}** · 结论 **\`${res.verdict}\`**）`,
    `- **问题统计**：红线 FLOOR \`${c.FLOOR}\` · 惯性 REFLEX \`${c.REFLEX}\` · 精修 FINISH \`${c.FINISH}\` · 已豁免 \`${c.WAIVED}\``,
    '',
  ];
  if (!res.findings.length) {
    lines.push('全部 41 项去 AI 味、工艺与动效基准零违规，已达到大师级静态交付底线。');
    return lines.join('\n');
  }
  for (const [tier, title] of [['FLOOR', '红线违规（FLOOR · 必须清零）'], ['REFLEX', 'AI 惯性套路（REFLEX）'], ['FINISH', '大师级质感精修（FINISH）']]) {
    const items = res.findings.filter((f) => f.tier === tier);
    if (!items.length) continue;
    lines.push(`## ${title}`);
    for (const it of items) {
      const locs = (it.locations || [`${it.file}:${it.line}`]).map((x) => `\`${x}\``).join(', ');
      lines.push(`- **\`${it.code}\`**${it.waived ? ' [已豁免]' : ''} ${locs} — ${it.message}\n  - 修复建议：${it.fix}`);
    }
    lines.push('');
  }
  return lines.join('\n');
}

function renderListMd(brands) {
  return [
    '# BrandCraft 12 套大品牌网页设计基因库',
    '',
    '| ID | 体系名称 | 灵感标杆 | 主题 | 模式 | 适用场景 |',
    '| --- | --- | --- | --- | --- | --- |',
    ...brands.map((b) => `| \`${b.id}\` | ${b.zhName} (${b.name}) | ${b.inspiredBy.join(', ')} | ${b.theme} | \`${b.mode}\` | ${b.bestFor.slice(0, 4).join(' / ')} |`),
  ].join('\n');
}

function renderRedesignMd(res) {
  const b = res.targetBrand.selected;
  const c = res.audit.counts;
  const ctx = res.projectContext || {};
  const lines = [
    '# BrandCraft 一键旧项目去 AI 味精修方案（Redesign Plan）',
    '',
    `- **待改造目标**：\`${res.target}\``,
    `- **识别技术栈**：\`${ctx.stack || 'HTML / CSS'}\``,
    `- **当前工艺分**：**${res.currentScore} / 100**（评级 **${res.currentGrade}** · \`${res.currentVerdict}\` · 红线 \`${c.FLOOR}\` / 惯性 \`${c.REFLEX}\` / 精修 \`${c.FINISH}\`）`,
    `- **建议升级至**：**${b.name}（${b.zhName}）** (\`${b.id}\`) · 模式 \`${res.targetBrand.inferredMode}\``,
    '',
    '## 第一步：一次性清除全部 AI 味病灶',
    ...(res.audit.findings.filter((it) => !it.waived).length
      ? res.audit.findings.filter((it) => !it.waived).map((it) => `- **[${it.tier}] \`${it.code}\`** ${(it.locations || [`${it.file}:${it.line}`]).map((x) => `\`${x}\``).join(', ')} — ${it.message} → ${it.fix}`)
      : ['- 当前代码无机械规则违规，可直接按下方品牌体系升级视觉张力与排版细节。']),
    '',
    '## 第二步：替换成目标大品牌构图与设计令牌',
    `- **首屏法则**：${b.heroPattern}`,
    `- **文案口吻**：${b.copyVoice}`,
    '',
    '```css',
    res.targetBrand.cssTokens.trim(),
    '```',
  ];
  return lines.join('\n');
}

function brandcraftDesign(args = {}, pluginConfig = {}) {
  const action = String(args.action || 'match').toLowerCase();
  const lang = args.lang || pluginConfig.defaultLang || 'auto';
  const brandId = args.brand || (action === 'match' ? pluginConfig.defaultBrand || null : null);
  const tokenTarget = args.target || 'css';

  if (action === 'list') {
    const brands = loadBrands();
    return { ok: true, action: 'list', count: brands.length, brands, text: renderListMd(brands) };
  }
  if (action === 'tokens') {
    const targetId = args.brand || pluginConfig.defaultBrand || 'apple-gallery';
    const found = loadBrands().find((b) => b.id === targetId);
    if (!found) throw new Error(`Unknown brand ID: ${targetId}`);
    const css = buildCssTokens(found, lang === 'auto' ? 'zh' : lang, tokenTarget);
    return { ok: true, action: 'tokens', brand: found.id, target: tokenTarget, css, text: `\`\`\`css\n${css.trim()}\n\`\`\`` };
  }
  if (action === 'scaffold') {
    const brief = String(args.brief || '高端品牌官网').trim();
    const res = buildScaffoldHtml(brief, { brandId, lang, title: args.title || null, framework: args.framework || 'html' });
    if (args.out) {
      fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });
      fs.writeFileSync(args.out, res.html, 'utf8');
    }
    return { ok: true, action: 'scaffold', ...res, text: args.out ? `已生成 100 分零红线起手骨架（${res.brandName}, ${res.framework}）至 \`${args.out}\`` : `\`\`\`${res.framework === 'react' ? 'tsx' : res.framework}\n${res.html.trim()}\n\`\`\`` };
  }
  if (action === 'redesign') {
    if (!args.path) throw new Error('Missing required parameter: path (for action=redesign)');
    const res = redesignPlan(args.path, { brief: args.brief || null, brandId, lang });
    return { ok: true, action: 'redesign', ...res, text: renderRedesignMd(res) };
  }
  if (action === 'rules') {
    const topic = String(args.topic || 'all').toLowerCase();
    const parts = [];
    if (topic === 'all' || topic === 'manifesto') parts.push(fs.readFileSync(MANIFESTO_PATH, 'utf8'));
    if (topic === 'all' || topic === 'cjk') parts.push(fs.readFileSync(CJK_GUIDE_PATH, 'utf8'));
    return { ok: true, action: 'rules', topic, text: parts.join('\n\n---\n\n') };
  }
  const brief = String(args.brief || '高端品牌官网').trim();
  const res = matchBrand(brief, { brandId, lang, tokenTarget });
  return { ok: true, action: 'match', ...res, text: renderMatchMd(res) };
}

function brandcraftAudit(args = {}) {
  const targetPath = typeof args === 'string' ? args : args.path;
  if (!targetPath) throw new Error('Missing required parameter: path (file or directory to audit)');
  if (typeof args === 'object' && args.verify) {
    const vRes = verifyTarget(targetPath, { outDir: args.outDir || null, mode: args.mode || 'auto' });
    const clMd = ['## 智能体截图肉眼自检清单（必查 5 项）', ...(vRes.visualChecklist || VISUAL_CHECKLIST).map((x) => `- [ ] ${x}`)].join('\n');
    if (/^https?:\/\//i.test(targetPath)) {
      return { ok: vRes.verdict === 'PASS', verifyResult: vRes, text: `${JSON.stringify(vRes, null, 2)}\n\n${clMd}` };
    }
    const res = auditTarget(targetPath);
    return { ok: res.verdict === 'PASS' && (!vRes.available || vRes.verdict === 'PASS'), ...res, verifyResult: vRes, text: `${renderAuditMd(res)}\n\n---\n\n真机像素验收：\`${vRes.verdict}\`（问题数：${vRes.issues ? vRes.issues.length : 0}）\n\n${clMd}` };
  }
  const res = auditTarget(targetPath);
  return { ok: res.verdict === 'PASS', ...res, text: renderAuditMd(res) };
}

const COMPACT_TOOLS = [
  {
    name: 'brandcraft_design',
    description: 'Zero-slop brand web design studio: auto-match a brief to 12 iconic brand systems with bespoke pure-CSS/JS signature motion choreography (48 moves), emit calibrated CJK+Latin CSS or Tailwind v4/v3 tokens, scaffold 100-score HTML/React/Vue starters with 2 embedded signature motions, or plan existing site redesigns.',
    parameters: {
      type: 'object',
      properties: {
        action: { type: 'string', enum: ['match', 'scaffold', 'redesign', 'tokens', 'list', 'rules'], description: 'match (default), scaffold (100-score HTML/React/Vue starter), redesign (project-aware audit + refactor plan), tokens, list, or rules' },
        brief: { type: 'string', description: 'Natural language description of the website (for match/scaffold/redesign)' },
        brand: { type: 'string', description: 'Optional explicit brand ID (e.g. apple-gallery, linear-obsidian, aesop-editorial, guoxue-atelier)' },
        lang: { type: 'string', enum: ['auto', 'zh', 'en'], description: 'Typography calibration language (default auto)' },
        target: { type: 'string', enum: ['css', 'tailwind-v4', 'tailwind-v3'], description: 'Design token format (default css)' },
        framework: { type: 'string', enum: ['html', 'react', 'vue'], description: 'Starter framework for action=scaffold (default html)' },
        path: { type: 'string', description: 'Target HTML/React/Vue project path (for action=redesign)' },
        title: { type: 'string', description: 'Optional explicit page title (for action=scaffold)' },
        out: { type: 'string', description: 'Optional output file path (for action=scaffold)' },
        topic: { type: 'string', enum: ['all', 'manifesto', 'cjk'], description: 'Which craft guide to return for action=rules' },
      },
    },
    handler: brandcraftDesign,
  },
  {
    name: 'brandcraft_audit',
    description: 'Run the deterministic 41-rule Anti-AI-Slop & motion code auditor (sloplint) and optional live headless browser pixel/geometry verifier on an HTML/CSS/JS/React/Vue/Tailwind file or directory.',
    parameters: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'File, directory path, or live localhost URL to audit' },
        verify: { type: 'boolean', description: 'Also run live headless browser geometry & WCAG contrast check if Playwright is available' },
        outDir: { type: 'string', description: 'Optional directory to save desktop & mobile verification screenshots' },
        mode: { type: 'string', enum: ['auto', 'persuade', 'experience', 'read', 'operate'], description: 'Page mode for browser geometry verification' },
      },
      required: ['path'],
    },
    handler: brandcraftAudit,
  },
];

function toDshToolDef(tool, pluginConfig) {
  return {
    name: tool.name,
    description: tool.description,
    parameters: tool.parameters,
    execute: async (input) => tool.handler(input || {}, pluginConfig),
    render: TEXT_OUTPUT,
  };
}

function apply(ctx, config = {}) {
  const registered = [];
  const disposers = [];
  try {
    const toolsSvc = ctx && ctx.tools;
    const register = toolsSvc && typeof toolsSvc.register === 'function' ? toolsSvc.register.bind(toolsSvc) : null;
    if (!register) return { registered, toolMode: 'compact' };

    for (const tool of COMPACT_TOOLS) {
      try {
        const def = toDshToolDef(tool, config);
        let dispose;
        try {
          dispose = register(def);
        } catch {
          dispose = register(tool.name, (input) => tool.handler(input || {}, config));
        }
        if (typeof dispose === 'function') disposers.push(dispose);
        registered.push(tool.name);
      } catch {
        // Isolate single-tool registration failures
      }
    }

    if (disposers.length > 0) {
      const cleanup = () => {
        for (const fn of disposers) {
          try { fn(); } catch { /* ignore */ }
        }
      };
      if (typeof ctx.effect === 'function') {
        try { ctx.effect(() => cleanup); } catch { if (typeof ctx.on === 'function') ctx.on('dispose', cleanup); }
      } else if (typeof ctx.on === 'function') {
        ctx.on('dispose', cleanup);
      }
    }
  } catch {
    // Defensive: never crash host
  }
  return { registered, toolMode: 'compact' };
}

exports.name = 'brandcraft-web';
exports.inject = ['tools'];
exports.apply = apply;
exports.TEXT_OUTPUT = TEXT_OUTPUT;
exports.TOOLS = COMPACT_TOOLS;
exports.VISUAL_CHECKLIST = VISUAL_CHECKLIST;
exports.buildSelectionReason = buildSelectionReason;
exports.loadBrands = loadBrands;
exports.hasKeyword = hasKeyword;
exports.matchBrand = matchBrand;
exports.buildCssTokens = buildCssTokens;
exports.buildScaffoldHtml = buildScaffoldHtml;
exports.redesignPlan = redesignPlan;
exports.auditTarget = auditTarget;
exports.verifyTarget = verifyTarget;
exports.brandcraftDesign = brandcraftDesign;
exports.brandcraftAudit = brandcraftAudit;
exports.brandcraft_design = brandcraftDesign;
exports.brandcraft_audit = brandcraftAudit;
