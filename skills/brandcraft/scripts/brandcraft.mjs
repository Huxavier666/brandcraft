#!/usr/bin/env node
/**
 * BrandCraft Core Engine (Zero-Dependency Node.js 18+ ESM)
 * Mirrors brandcraft.py 1:1 so DSH, npm CLI, Claude Code, Cursor, Codex, and CI
 * all share the exact same 12 brand archetypes and 32-rule Anti-AI-Slop auditor.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BRANDS_PATH = path.resolve(__dirname, '..', 'references', 'brands.json');

const SUPPORTED_EXTS = new Set([
  '.html', '.htm', '.css', '.scss', '.js', '.jsx', '.ts', '.tsx', '.vue', '.svelte', '.astro',
]);
const SKIP_DIRS = new Set([
  'node_modules', '.git', 'dist', 'build', '.next', '.nuxt', '.venv', '__pycache__', '.cache',
]);

const EMOJI_UI_RE = /[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u;

const AI_BUZZWORDS = [
  '一站式解决方案', '全面赋能', '重塑未来', '开启智能新时代', '颠覆性体验',
  '无缝衔接', '智慧赋能', '重新定义您的', '开启全新纪元', '引领行业变革',
  '全方位助力', '打造极致的', '赋能未来', '智能驱动未来',
  'unleash the power', 'elevate your', 'seamless workflow', 'reimagined for',
  'game-changer', 'revolutionize your', 'supercharge your', 'next-generation ai',
  'unlock the power', 'lorem ipsum', 'feature one', 'feature two', 'feature three',
  'transform the way you', 'cutting-edge solution',
];

const FAKE_METRIC_RE = /(?:\b10x\s+faster\b|\b99\.99?%\s*uptime\b|\b100,?000\+\s*(?:users|teams|customers)\b|\b10,?000\+\s*(?:companies|teams)\b|10\s*倍效率提升|99\.99?%\s*(?:可用性|满意度|好评率)|100万\+\s*用户|10万\+\s*企业信赖)/i;
const PURPLE_HEX_RE = /#(?:6366f1|4f46e5|8b5cf6|7c3aed|a855f7|9333ea|6d28d9|5b21b6)/i;
const PURPLE_TW_RE = /\b(?:from|via|to)-(?:indigo|purple|violet|fuchsia)-(?:400|500|600|700)\b/;
const GRADIENT_RE = /(?:linear-gradient|radial-gradient|conic-gradient|bg-gradient-to-)/i;
const PLACEHOLDER_IMG_RE = /(?:via\.placeholder\.com|placehold\.co|picsum\.photos|source\.unsplash\.com|images\.unsplash\.com\/photo-1[0-9]{12}|src=["']\s*["']|src=["'][A-Za-z]:\\)/i;

const CJK_FONT_HINTS = [
  'noto sans sc', 'noto serif sc', 'source han', 'pingfang sc',
  'hiragino sans gb', 'songti sc', 'stsong', 'lxgw', 'misans',
  'microsoft yahei', 'alibaba puhuiti', 'harmonyos sans', 'oppo sans',
];

export function loadBrands() {
  const data = JSON.parse(fs.readFileSync(BRANDS_PATH, 'utf8'));
  return data.brands;
}

export function detectLanguage(text, explicit = 'auto') {
  if (explicit === 'zh' || explicit === 'en') return explicit;
  const matches = String(text || '').match(/[\u4e00-\u9fff]/g);
  return matches && matches.length >= 2 ? 'zh' : 'en';
}

export function inferMode(brief) {
  const b = String(brief || '').toLowerCase();
  const operateKeys = ['后台', '管理系统', '看板', '仪表盘', '控制台', '计算器', '规划器', 'dashboard', 'admin', 'console', 'workbench', 'calculator', 'planner', 'utility'];
  if (operateKeys.some((k) => b.includes(k))) return 'operate';
  const readKeys = ['简历', '博客', '文档', '杂志', '期刊', '新闻', '论文', 'resume', 'cv', 'blog', 'docs', 'documentation', 'magazine', 'news', 'article'];
  if (readKeys.some((k) => b.includes(k))) return 'read';
  const expKeys = ['电影', '影视', '摄影', '游戏', '画廊', '展览', '国风', '新中式', '茶', '香氛', '博物馆', 'cinema', 'film', 'photography', 'gallery', 'exhibition', 'museum', 'heritage'];
  if (expKeys.some((k) => b.includes(k))) return 'experience';
  return 'persuade';
}

export function buildCssTokens(brand, lang = 'zh') {
  const t = brand.tokens;
  const ty = brand.typography;
  const isZh = lang === 'zh';
  const heroTracking = isZh ? ty.heroTrackingCjk : ty.heroTrackingLatin;
  const bodyLh = isZh ? ty.bodyLineHeightCjk : ty.bodyLineHeightLatin;
  const monoLine = ty.monoFont ? `  --font-mono: ${ty.monoFont};\n` : '';

  return `/* BrandCraft System: ${brand.name} (${brand.zhName}) | lang=${lang} */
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
}

*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; padding: 0; overflow-x: clip; background: var(--bg); color: var(--ink); font-family: var(--font-body); font-size: var(--text-body); line-height: var(--leading-body); -webkit-font-smoothing: antialiased; }
img, picture, svg, video { display: block; max-width: 100%; }
.tabular-nums { font-variant-numeric: tabular-nums; }
:where(a, button, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
}
`;
}

export function matchBrand(brief, { brandId = null, lang = 'auto' } = {}) {
  const brands = loadBrands();
  const detectedLang = detectLanguage(brief, lang);
  const inferredMode = inferMode(brief);

  if (brandId) {
    const found = brands.find((b) => b.id === brandId);
    if (!found) {
      throw new Error(`Unknown brand id: ${brandId}. Available: ${brands.map((x) => x.id).join(', ')}`);
    }
    return {
      brief,
      language: detectedLang,
      inferredMode,
      matchedKeywords: [`direct:${brandId}`],
      selected: found,
      alternatives: brands.filter((x) => x.id !== brandId).slice(0, 2),
      cssTokens: buildCssTokens(found, detectedLang),
    };
  }

  const briefLower = String(brief || '').toLowerCase();
  const scored = brands.map((b) => {
    let score = 0;
    const hits = [];

    if (briefLower.includes(b.id) || briefLower.includes(b.name.toLowerCase()) || String(brief).includes(b.zhName)) {
      score += 40;
      hits.push(`direct:${b.id}`);
    }
    for (const ref of b.inspiredBy || []) {
      if (briefLower.includes(ref.toLowerCase())) {
        score += 30;
        hits.push(`inspired:${ref}`);
      }
    }
    for (const kw of b.keywords || []) {
      const kl = kw.toLowerCase();
      if (briefLower.includes(kl)) {
        score += kl.length >= 3 || /[\u4e00-\u9fff]/.test(kl) ? 8 : 5;
        hits.push(kw);
      }
    }
    for (const bf of b.bestFor || []) {
      if (briefLower.includes(bf.toLowerCase())) {
        score += 6;
        if (!hits.includes(bf)) hits.push(bf);
      }
    }
    if (b.mode === inferredMode) score += 3.5;

    return { score, brand: b, hits };
  });

  scored.sort((a, b) => b.score - a.score);
  let selected = scored[0].brand;
  let alternatives = scored.slice(1, 3).map((x) => x.brand);

  if (scored[0].score <= 3.5) {
    const defaults = {
      operate: 'console-precision',
      read: 'swiss-editorial',
      experience: 'aesop-editorial',
      persuade: 'apple-gallery',
    };
    selected = brands.find((b) => b.id === defaults[inferredMode]) || brands[0];
    alternatives = brands.filter((b) => b.id !== selected.id).slice(0, 2);
  }

  return {
    brief,
    language: detectedLang,
    inferredMode,
    matchedKeywords: scored[0].hits.slice(0, 8),
    selected,
    alternatives,
    cssTokens: buildCssTokens(selected, detectedLang),
  };
}

function lineOf(text, offset) {
  let count = 1;
  const end = Math.max(0, offset);
  for (let i = 0; i < end; i++) {
    if (text.charCodeAt(i) === 10) count++;
  }
  return count;
}

function stripComments(text, ext) {
  const preserveLines = (m) => '\n'.repeat((m.match(/\n/g) || []).length);
  let cleaned = text;
  if (['.html', '.htm', '.vue', '.svelte', '.astro'].includes(ext)) {
    cleaned = cleaned.replace(/<!--[\s\S]*?-->/g, preserveLines);
  }
  cleaned = cleaned.replace(/\/\*[\s\S]*?\*\//g, preserveLines);
  if (['.js', '.jsx', '.ts', '.tsx'].includes(ext)) {
    cleaned = cleaned.replace(/(^|\s)\/\/[^\n]*/gm, '$1');
  }
  return cleaned;
}

function extractWaivers(text) {
  const set = new Set();
  const re = /brandcraft-waive\s*:\s*([A-Z0-9_,\s-]+)/gi;
  let m;
  while ((m = re.exec(text)) !== null) {
    for (const tok of m[1].trim().split(/[\s,]+/)) {
      if (/^[RP]\d{2}/i.test(tok)) set.add(tok.toUpperCase().slice(0, 3));
    }
  }
  return set;
}

function extractVisibleText(html) {
  const preserveLines = (m) => '\n'.repeat((m.match(/\n/g) || []).length);
  let body = html.replace(/<(script|style|noscript)[^>]*>[\s\S]*?<\/\1>/gi, preserveLines);
  body = body.replace(/<!--[\s\S]*?-->/g, preserveLines);
  const chunks = [];
  const lines = body.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const plain = lines[i].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (plain) chunks.push([i + 1, plain]);
  }
  return chunks;
}

function extractCssSegments(text, ext) {
  if (ext === '.css' || ext === '.scss') return [[1, text]];
  const segs = [];
  const re = /<style[^>]*>([\s\S]*?)<\/style>/gi;
  let m;
  while ((m = re.exec(text)) !== null) {
    const bodyStart = m.index + m[0].indexOf(m[1]);
    segs.push([lineOf(text, bodyStart), m[1]]);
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
        if (!SKIP_DIRS.has(entry.name) && !entry.name.startsWith('.')) {
          walk(path.join(dir, entry.name));
        }
      } else if (SUPPORTED_EXTS.has(path.extname(entry.name).toLowerCase())) {
        out.push(path.join(dir, entry.name));
      }
    }
  };
  walk(target);
  return out;
}

export function auditTarget(targetPath) {
  const target = path.resolve(targetPath);
  if (!fs.existsSync(target)) throw new Error(`Path not found: ${target}`);
  const isDir = fs.statSync(target).isDirectory();
  const files = collectFiles(target);
  if (!files.length) throw new Error(`No supported web files found under: ${target}`);

  const findings = [];
  const add = (tier, code, fileRel, line, message, fix, snippet = '', waived = false) => {
    findings.push({ tier, code, file: fileRel, line, message, fix, snippet: String(snippet).trim().slice(0, 120), waived });
  };

  let hasAnyCss = false;
  let hasDesignTokens = false;
  let hasReducedMotion = false;
  let hasFocusVisible = false;
  let hasAnimations = false;
  let hasInteractive = false;
  let hasMediaQuery = false;
  let hasTabularNums = false;
  let hasCjkText = false;
  let hasCjkFont = false;
  const allWaivers = new Set();
  let backdropCount = 0;
  let literalHexOutsideRoot = 0;
  const fontFamiliesSeen = new Set();
  let gluedArrowCount = 0;
  let emDashCount = 0;
  let firstHtmlRel = '';

  for (const fpath of files) {
    const rel = isDir ? path.relative(target, fpath) : path.basename(fpath);
    const ext = path.extname(fpath).toLowerCase();
    const raw = fs.readFileSync(fpath, 'utf8');
    const waivers = extractWaivers(raw);
    for (const w of waivers) allWaivers.add(w);
    const cleaned = stripComments(raw, ext);
    const isHtmlLike = ['.html', '.htm', '.jsx', '.tsx', '.vue', '.svelte', '.astro'].includes(ext);
    if ((ext === '.html' || ext === '.htm') && !firstHtmlRel) firstHtmlRel = rel;

    if ((PURPLE_HEX_RE.test(cleaned) && GRADIENT_RE.test(cleaned)) || PURPLE_TW_RE.test(cleaned)) {
      const m = cleaned.match(PURPLE_TW_RE) || cleaned.match(PURPLE_HEX_RE);
      add('FLOOR', 'F01_PURPLE_SLOP_GRADIENT', rel, m ? lineOf(cleaned, m.index) : 1,
        '检测到典型 AI 紫蓝/靛紫渐变配色（Default Indigo/Purple Slop）。',
        '改用品牌主中性色画布 + 单一克制主题强调色，移除紫蓝渐变。',
        m ? m[0] : '');
    }

    const mTrAll = cleaned.match(/(?:transition\s*:\s*all\b|\btransition-all\b)/i);
    if (mTrAll) {
      add('FLOOR', 'F03_TRANSITION_ALL', rel, lineOf(cleaned, mTrAll.index),
        '使用了 `transition: all` / `transition-all`，易引发重排抖动与性能问题。',
        '显式列出需要过渡的属性，如 `transition: transform 200ms var(--ease-craft), opacity 200ms var(--ease-craft)`。',
        mTrAll[0]);
    }

    const mOvf = cleaned.match(/(?:^|[,\s}])(?:html|body)(?=[\s,{])[^}{]*\{[^}]*overflow-x\s*:\s*hidden/im);
    if (mOvf) {
      add('FLOOR', 'F04_OVERFLOW_HIDDEN_OR_100VW', rel, lineOf(cleaned, mOvf.index),
        '在 `html`/`body` 上使用了 `overflow-x: hidden`，会破坏 `position: sticky`。',
        '改用 `overflow-x: clip`。',
        mOvf[0].slice(0, 90));
    }

    const mVw = cleaned.match(/(?:width|min-width)\s*:\s*100vw\b|\bw-screen\b/);
    if (mVw) {
      add('FLOOR', 'F04_OVERFLOW_HIDDEN_OR_100VW', rel, lineOf(cleaned, mVw.index),
        '使用了 `100vw` / `w-screen`，在 Windows 有滚动条时会产生横向溢出。',
        '改用 `width: 100%` 并配合 `overflow-x: clip`。',
        mVw[0]);
    }

    const mLeft = cleaned.match(/(?:border-left\s*:\s*[3-6]px\s+solid\b|\bborder-l-[48]\b)/i);
    if (mLeft) {
      add('FLOOR', 'F09_BORDER_LEFT_ACCENT_CARD', rel, lineOf(cleaned, mLeft.index),
        '检测到 AI 仪表盘常见套路：圆角卡片左侧粗彩条边框。',
        '改用整体 1px 极细发丝线边框、浅底色分区或清晰标题层级。',
        mLeft[0]);
    }

    const mPh = cleaned.match(PLACEHOLDER_IMG_RE);
    if (mPh) {
      add('FLOOR', 'F11_BROKEN_PLACEHOLDER_IMAGE', rel, lineOf(cleaned, mPh.index),
        '检测到占位图网址、空图片 src、疑似瞎编的外链图或本机绝对路径。',
        '改用项目内相对路径真实图片、生图工具产出的配图，或精致手写 SVG/Canvas。',
        mPh[0]);
    }

    for (const [baseLine, css] of extractCssSegments(cleaned, ext)) {
      hasAnyCss = true;
      if (/:root\s*\{[^}]*--[a-z0-9-]+\s*:/i.test(css) || css.includes('@theme')) hasDesignTokens = true;
      if (/prefers-reduced-motion/i.test(css)) hasReducedMotion = true;
      if (/:focus-visible/i.test(css)) hasFocusVisible = true;
      if (/(?:@keyframes|animation\s*:|transition\s*:)/i.test(css)) hasAnimations = true;
      if (/@media\s*\([^)]*(?:max-width|min-width)/i.test(css)) hasMediaQuery = true;
      if (/tabular-nums/i.test(css)) hasTabularNums = true;

      for (const fm of css.matchAll(/(?:font-family|--font[a-z0-9-]*)\s*:\s*([^;}{]+)/gi)) {
        const val = fm[1].trim().toLowerCase();
        if (fm[0].toLowerCase().startsWith('font-family') && !val.includes('var(')) fontFamiliesSeen.add(val);
        if (CJK_FONT_HINTS.some((h) => val.includes(h))) hasCjkFont = true;
      }

      backdropCount += (css.match(/backdrop-filter\s*:\s*blur/gi) || []).length;
      const cssNoRoot = css.replace(/:root\s*\{[\s\S]*?\}/gi, '');
      literalHexOutsideRoot += (cssNoRoot.match(/#[0-9a-fA-F]{3,8}\b/g) || []).length;

      const mClip = css.match(/(?:-webkit-)?background-clip\s*:\s*text/i);
      if (mClip) {
        add('REFLEX', 'R06_GRADIENT_TEXT_CLIP', rel, baseLine + lineOf(css, mClip.index) - 1,
          '使用了 `background-clip: text` 渐变发光字，极易显得廉价且有 AI 味。',
          '改用纯粹高对比实色大标题，靠字号、字重与留白撑起气场。',
          mClip[0], waivers.has('R06'));
      }

      const mBlob = css.match(/filter\s*:\s*blur\(\s*(?:[6-9]\d|[1-9]\d{2,})px\s*\)/i);
      if (mBlob) {
        add('REFLEX', 'R07_NEON_BLUR_BLOB', rel, baseLine + lineOf(css, mBlob.index) - 1,
          '检测到超大高斯模糊背景光斑（`blur(60px+)`），属于典型 AI 装饰套路。',
          '移除漂浮模糊光团，改用干净材质底色、1px 结构线或真实摄影画面。',
          mBlob[0], waivers.has('R07'));
      }

      if (/[\u4e00-\u9fff]/.test(raw)) {
        const mTr = css.match(/letter-spacing\s*:\s*-(?:0\.0[4-9]|0\.[1-9]|[3-9]px)/i);
        if (mTr) {
          add('FLOOR', 'F12_CJK_CRUSHED_TRACKING', rel, baseLine + lineOf(css, mTr.index) - 1,
            '中文页面使用了过紧的英文负字距（`<= -0.04em` 或 `<= -3px`），会导致汉字挤压粘连。',
            '中文无衬线标题建议 `-0.015em ~ 0em`，宋体标题建议 `+0.02em ~ +0.08em`，正文 `0em`。',
            mTr[0]);
        }
        const mLh = css.match(/(?:^|[,\s}])(?:html|body|p)(?=[\s,{])[^}{]*\{[^}]*line-height\s*:\s*(1\.[0-4]\d?|0\.\d+)/im);
        if (mLh) {
          add('FLOOR', 'F12_CJK_CRUSHED_TRACKING', rel, baseLine + lineOf(css, mLh.index) - 1,
            `中文页面正文行高过紧（\`line-height: ${mLh[1]}\`），阅读非常憋闷。`,
            '中文正文行高建议保持在 `1.75 ~ 1.92` 之间。',
            mLh[0].slice(0, 80));
        }
      }
    }

    if (isHtmlLike) {
      if (/<(?:button|a|input|select|textarea)\b/i.test(cleaned)) hasInteractive = true;
      if (/\b(?:sm|md|lg|xl):|@media/.test(cleaned)) hasMediaQuery = true;
      if (/\btabular-nums\b/.test(cleaned)) hasTabularNums = true;

      const mBgClip = cleaned.match(/\bbg-clip-text\b/);
      if (mBgClip) {
        add('REFLEX', 'R06_GRADIENT_TEXT_CLIP', rel, lineOf(cleaned, mBgClip.index),
          '使用了 Tailwind `bg-clip-text` 渐变文字。',
          '改用干净高对比纯色文字。',
          mBgClip[0], waivers.has('R06'));
      }
      const mBlur3 = cleaned.match(/\bblur-3xl\b/);
      if (mBlur3) {
        add('REFLEX', 'R07_NEON_BLUR_BLOB', rel, lineOf(cleaned, mBlur3.index),
          '检测到 Tailwind `blur-3xl` 装饰性霓虹模糊光斑。',
          '删掉模糊光斑，靠版面比例、留白与真实图像建立层次。',
          mBlur3[0], waivers.has('R07'));
      }

      for (const m of cleaned.matchAll(/<(h[1-6]|button|a|li|span)[^>]*>([^<]{0,120})<\/\1>/gi)) {
        if (EMOJI_UI_RE.test(m[2])) {
          add('FLOOR', 'F02_EMOJI_UI_ICON', rel, lineOf(cleaned, m.index),
            '在标题/按钮/导航/列表中滥用 Emoji 当作 UI 图标，AI 味极重。',
            '移除 Emoji，改用纯文字排版或统一 1.5px 描边的精致内联 SVG。',
            m[0].slice(0, 90));
          break;
        }
      }

      const mNest = cleaned.match(/<div[^>]*class=["'][^"']*\bcard\b[^"']*["'][^>]*>[\s\S]{0,600}?<div[^>]*class=["'][^"']*\bcard\b[^"']*["']/i);
      if (mNest) {
        add('FLOOR', 'F10_NESTED_CARD_CAGE', rel, lineOf(cleaned, mNest.index),
          '检测到卡片套卡片（Nested Card Cage）。',
          '拆掉内层卡片，改用留白、1px 细分割线或微弱底色区分层次。',
          mNest[0].slice(0, 90));
      }

      const mEye = cleaned.match(/class=["'][^"']*\b(?:eyebrow|kicker|section-tag|hero-tag|hero-badge)\b[^"']*["']/i);
      if (mEye) {
        add('REFLEX', 'R01_EYEBROW_KICKER', rel, lineOf(cleaned, mEye.index),
          '检测到标题上方的 `.eyebrow` / `.kicker` / `.hero-badge` 眉标套路。',
          '直接以 `<h1>`/`<h2>` 开篇，靠字号、字重与留白建立层级，不挂小眉标。',
          mEye[0], waivers.has('R01'));
      }

      const mPill = cleaned.match(/<(?:span|div)[^>]*class=["'][^"']*\b(?:badge|chip|pill-tag|status-pill|feature-tag)\b[^"']*["']/i);
      if (mPill) {
        add('REFLEX', 'R02_DECORATIVE_PILL_BADGE', rel, lineOf(cleaned, mPill.index),
          '检测到装饰性不可交互胶囊标签（badge/chip/pill）。',
          '改用克制的纯文字层级展示分类或属性，仅在真实可交互控件或数据表状态列使用边框胶囊。',
          mPill[0], waivers.has('R02'));
      }

      const mIt = cleaned.match(/<h[12][^>]*>[^<]*<br\s*\/?>\s*<(?:em|i)\b[^>]*>/i);
      if (mIt) {
        add('REFLEX', 'R05_ITALIC_SPLIT_HEADLINE', rel, lineOf(cleaned, mIt.index),
          '主标题使用了 `<br><em>` 折行斜体拼接套路。',
          '保持主标题字体气质统一完整，不要刻意把半句劈成斜体强调。',
          mIt[0], waivers.has('R05'));
      }

      const numMatches = cleaned.match(/>\s*(?:\[\s*)?0[1-4](?:\s*\/\s*0[3-6]\s*\])?\s*</g) || [];
      if (numMatches.length >= 3) {
        const mNum = cleaned.match(/>\s*(?:\[\s*)?01(?:\s*\/\s*0[3-6]\s*\])?\s*</);
        add('REFLEX', 'R08_DECORATIVE_NUMBERING', rel, mNum ? lineOf(cleaned, mNum.index) : 1,
          '检测到重复的 `01 / 02 / 03` 装饰性编号前缀。',
          '除非是严格先后步骤流程，否则去掉无意义的 01/02 装饰编号。',
          '01 / 02 / 03', waivers.has('R08'));
      }

      const mFake = cleaned.match(/>\s*(?:SCROLL(?:\s+DOWN|\s*↓)?|LIVE(?:\s+NOW)?)\s*</);
      if (mFake) {
        add('REFLEX', 'R09_FAKE_LIVE_OR_SCROLL_CUE', rel, lineOf(cleaned, mFake.index),
          '检测到 AI 惯用装饰语 `SCROLL DOWN` 或伪 `LIVE` 提示。',
          '直接删除，让首屏构图自然引导视线向下阅读。',
          mFake[0], waivers.has('R09'));
      }

      const mBtns = cleaned.match(/(?:<(?:a|button)[^>]*class=["'][^"']*\bbtn\b[^"']*["'][^>]*>[\s\S]{0,120}?<\/(?:a|button)>\s*){3,}/i);
      if (mBtns) {
        add('REFLEX', 'R12_BUTTON_WALL', rel, lineOf(cleaned, mBtns.index),
          '同一区块连续堆砌了 3 个以上平级按钮（按钮墙）。',
          '每个内容区块最多保留 1 个主 CTA 按钮，模式/筛选切换改用分段控件或标签页。',
          mBtns[0].slice(0, 90), waivers.has('R12'));
      }

      if ((ext === '.html' || ext === '.htm') && /<html/i.test(cleaned)) {
        if (!/<html[^>]*\blang=/i.test(cleaned)) {
          add('FINISH', 'P01_MISSING_LANG_OR_VIEWPORT', rel, 1,
            'HTML 根节点缺少 `lang` 属性（如 `lang="zh-CN"`）。',
            '在 `<html>` 上显式声明 `lang="zh-CN"` 或 `lang="en"`。',
            '<html>', waivers.has('P01'));
        }
        if (!/<meta[^>]*name=["']viewport["']/i.test(cleaned)) {
          add('FINISH', 'P01_MISSING_LANG_OR_VIEWPORT', rel, 1,
            '缺少移动端视口声明 `<meta name="viewport">` 。',
            '在 `<head>` 添加 `<meta name="viewport" content="width=device-width, initial-scale=1.0">` 。',
            '<head>', waivers.has('P01'));
        }
      }

      let buzzFlagged = false;
      let metricFlagged = false;
      for (const [ln, txt] of extractVisibleText(cleaned)) {
        if (/[\u4e00-\u9fff]/.test(txt)) hasCjkText = true;
        const tl = txt.toLowerCase();
        if (!buzzFlagged) {
          const hit = AI_BUZZWORDS.find((bw) => tl.includes(bw));
          if (hit) {
            add('FLOOR', 'F07_AI_BUZZWORD_COPY', rel, ln,
              `文案中出现典型 AI 空洞套话：\`${hit}\`。`,
              '替换为具体的材质、动作、事实或用户可直接感知的结果。',
              txt.slice(0, 100));
            buzzFlagged = true;
          }
        }
        if (!metricFlagged) {
          const mm = txt.match(FAKE_METRIC_RE);
          if (mm) {
            add('FLOOR', 'F08_FAKE_METRIC_SLOP', rel, ln,
              `检测到疑似编造的 AI 模板指标：\`${mm[0]}\`。`,
              '删除未经证实的夸大数字，改用真实参数或真实产品特性描述。',
              txt.slice(0, 100));
            metricFlagged = true;
          }
        }
        emDashCount += (txt.match(/—/g) || []).length;
        gluedArrowCount += (txt.match(/[\u4e00-\u9fffA-Za-z0-9]\s*[→↗]/g) || []).length;
      }
    }
  }

  const reportFile = firstHtmlRel || path.basename(files[0]);

  if (hasAnyCss && !hasDesignTokens) {
    add('FLOOR', 'F13_NO_DESIGN_TOKENS', reportFile, 1,
      '样式表未在 `:root`（或 `@theme`）中声明设计令牌（CSS 变量）。',
      '将背景、表面、墨色、强调色、字体、字号和圆角统一收口到 `:root` 变量中。',
      ':root { --bg: ...; --ink: ...; }');
  }
  if (hasAnimations && !hasReducedMotion) {
    add('FLOOR', 'F05_NO_REDUCED_MOTION', reportFile, 1,
      '页面存在动效或过渡，但缺少 `@media (prefers-reduced-motion: reduce)` 无障碍降级。',
      '添加 `@media (prefers-reduced-motion: reduce)` 规则关闭或缩短动效。',
      '@media (prefers-reduced-motion: reduce)');
  }
  if (hasInteractive && hasAnyCss && !hasFocusVisible) {
    add('FLOOR', 'F06_NO_FOCUS_VISIBLE', reportFile, 1,
      '存在可交互控件，但缺少清晰的 `:focus-visible` 键盘聚焦样式。',
      '添加 `:where(a, button, input, select, textarea):focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }`。',
      ':focus-visible');
  }
  if (backdropCount >= 4) {
    add('REFLEX', 'R15_EXCESSIVE_GLASSMORPHISM', reportFile, 1,
      `全站过度滥用毛玻璃模糊（检测到 ${backdropCount} 处 \`backdrop-filter: blur\`）。`,
      '克制使用毛玻璃（最多仅保留滚动导航栏 1 处），其余区块改用清晰实色表面与 1px 细线。',
      `backdrop-filter x ${backdropCount}`, allWaivers.has('R15'));
  }
  if (emDashCount >= 6) {
    add('REFLEX', 'R11_EM_DASH_OVERUSE', reportFile, 1,
      `正文频繁使用长破折号（共 ${emDashCount} 处 \`—\`），带有明显大模型写作腔。`,
      '改用干净的句号、逗号或直接拆成简洁短句。',
      `em-dash x ${emDashCount}`, allWaivers.has('R11'));
  }
  if (gluedArrowCount >= 4) {
    add('REFLEX', 'R14_GLUED_ARROW_LINK', reportFile, 1,
      `链接/按钮文案反复拼接箭头符号（共 ${gluedArrowCount} 处 \`→\`/\`↗\`）。`,
      '去掉文案中硬粘的字符箭头，仅在必要时用极细 SVG 图标或在 hover 时微动。',
      `arrows x ${gluedArrowCount}`, allWaivers.has('R14'));
  }
  if (hasCjkText && hasAnyCss && !hasCjkFont) {
    add('FINISH', 'P02_MISSING_CJK_FONT_FALLBACK', reportFile, 1,
      '检测到中文页面内容，但字体栈中未显式指定优雅的中文字体（如 Noto Sans SC / Noto Serif SC / PingFang SC）。',
      '在 `--font-display` 与 `--font-body` 中补充 `PingFang SC, Noto Sans SC` 或 `Noto Serif SC, Songti SC`。',
      'font-family', allWaivers.has('P02'));
  }
  if (fontFamiliesSeen.size > 0) {
    const arr = [...fontFamiliesSeen];
    const onlyGeneric = arr.every((f) => (f.includes('inter') || f.includes('roboto')) && !/serif|grotesk|jakarta|manrope|archivo|dm sans|plex|sf pro/.test(f));
    if (onlyGeneric) {
      add('REFLEX', 'R10_DEFAULT_INTER_ONLY', reportFile, 1,
        '全站仅使用了默认 `Inter` / `Roboto`，缺乏品牌专属字体辨识度。',
        '按品牌气质挑选有性格的主字体（如 SF Pro / Plus Jakarta Sans / Cormorant Garamond / Archivo / Noto Serif SC）。',
        arr[0].slice(0, 80), allWaivers.has('R10'));
    }
  }
  if (hasAnyCss && !hasMediaQuery) {
    add('FINISH', 'P06_MISSING_MEDIA_QUERY_RESPONSIVE', reportFile, 1,
      '未检测到响应式断点（`@media` 或响应式工具类），移动端极易崩版。',
      '补充至少一组移动端断点（如 `@media (max-width: 768px)`）并在 390×844 下实测。',
      '@media (max-width: 768px)', allWaivers.has('P06'));
  }
  if (literalHexOutsideRoot > 12 && hasDesignTokens) {
    add('FINISH', 'P05_LITERAL_COLOR_LEAK', reportFile, 1,
      `在 \`:root\` 之外仍散落了 ${literalHexOutsideRoot} 处硬编码色值。`,
      '将散落的硬编码色值收口为 `var(--...)` 令牌，保证主题一致性。',
      `literal hex count = ${literalHexOutsideRoot}`, allWaivers.has('P05'));
  }
  if (fontFamiliesSeen.size > 3) {
    add('FINISH', 'P04_TOO_MANY_FONT_FAMILIES', reportFile, 1,
      `检测到 ${fontFamiliesSeen.size} 组不同的硬编码 \`font-family\` 声明，字族过多易显杂乱。`,
      '全站收口至最多 2 组主字族（仅代码/数据场景额外允许 1 组等宽字族），统一通过 `var(--font-*)` 调用。',
      `font declarations = ${fontFamiliesSeen.size}`, allWaivers.has('P04'));
  }
  if (hasAnyCss && !hasTabularNums) {
    add('FINISH', 'P03_MISSING_TABULAR_NUMS', reportFile, 1,
      '未检测到 `font-variant-numeric: tabular-nums`，价格/日期/统计数字可能左右错位。',
      '为数字列或 `.tabular-nums` 添加 `font-variant-numeric: tabular-nums;`。',
      'tabular-nums', allWaivers.has('P03'));
  }

  let score = 100;
  const counts = { FLOOR: 0, REFLEX: 0, FINISH: 0, WAIVED: 0 };
  for (const it of findings) {
    if (it.waived) {
      counts.WAIVED++;
      continue;
    }
    counts[it.tier]++;
    if (it.tier === 'FLOOR') score -= 12;
    else if (it.tier === 'REFLEX') score -= 5;
    else score -= 2;
  }
  score = Math.max(0, score);

  const verdict = counts.FLOOR > 0 ? 'FAIL' : score >= 92 ? 'PASS' : 'NEEDS_POLISH';
  const grade = score >= 95 && counts.FLOOR === 0 ? 'S' : score >= 88 && counts.FLOOR === 0 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : 'D';

  return { target, filesScanned: files.length, score, grade, verdict, counts, findings };
}

export function renderMatchMd(res) {
  const b = res.selected;
  const alts = res.alternatives.map((x) => `\`${x.id}\`（${x.zhName}）`).join(' / ');
  const cadence = b.layoutCadence.map((c, i) => `  ${i + 1}. ${c}`).join('\n');
  const forb = b.forbidden.map((x) => `  - ${x}`).join('\n');
  return [
    '# BrandCraft 自动品牌匹配结果',
    '',
    `- **需求**：${res.brief}`,
    `- **语言 / 模式**：\`${res.language}\` / \`${res.inferredMode}\``,
    `- **锁定品牌体系**：**${b.name}（${b.zhName}）** (\`${b.id}\`)`,
    `- **灵感来源**：${b.inspiredBy.join(', ')}`,
    `- **备选风格**：${alts}`,
    `- **美学定位**：${b.summary}`,
    '',
    '## 首屏构图法则',
    b.heroPattern,
    '',
    '## 整页节奏编排',
    cadence,
    '',
    '## 文案与动效气质',
    `- **文案口吻**：${b.copyVoice}`,
    `- **动效曲线**：\`${b.motion.easing}\`（\`${b.motion.duration}\`）— ${b.motion.signature}`,
    `- **字体外链**：\`${b.typography.googleFonts}\``,
    '',
    '## 本体系硬红线',
    forb,
    '',
    '## 开箱即用 CSS 设计令牌',
    '```css',
    res.cssTokens.trim(),
    '```',
    '',
  ].join('\n');
}

export function renderAuditMd(res) {
  const c = res.counts;
  const lines = [
    '# BrandCraft 去 AI 味质检报告（Sloplint）',
    '',
    `- **扫描目标**：\`${res.target}\`（共 ${res.filesScanned} 个文件）`,
    `- **综合评分**：**${res.score} / 100**（评级 **${res.grade}** · 结论 **\`${res.verdict}\`**）`,
    `- **问题统计**：红线 FLOOR \`${c.FLOOR}\` · 惯性 REFLEX \`${c.REFLEX}\` · 精修 FINISH \`${c.FINISH}\` · 已豁免 \`${c.WAIVED}\``,
    '',
  ];
  if (!res.findings.length) {
    lines.push('全部 32 项去 AI 味与工艺基准零违规，已达到大师级交付底线。');
    return `${lines.join('\n')}\n`;
  }
  const sections = [
    ['FLOOR', '红线违规（FLOOR · 必须修复）'],
    ['REFLEX', 'AI 惯性套路（REFLEX · 强烈建议消除）'],
    ['FINISH', '大师级质感精修（FINISH）'],
  ];
  for (const [tier, title] of sections) {
    const items = res.findings.filter((f) => f.tier === tier);
    if (!items.length) continue;
    lines.push(`## ${title}`);
    for (const it of items) {
      const tag = it.waived ? ' [已豁免]' : '';
      lines.push(`- **\`${it.code}\`**${tag} \`${it.file}:${it.line}\` — ${it.message}`);
      lines.push(`  - 修复建议：${it.fix}`);
    }
    lines.push('');
  }
  return lines.join('\n');
}

export function renderListMd(brands) {
  const lines = [
    '# BrandCraft 12 套大品牌网页设计基因库',
    '',
    '| ID | 体系名称 | 灵感标杆 | 主题 | 模式 | 适用场景 |',
    '| --- | --- | --- | --- | --- | --- |',
  ];
  for (const b of brands) {
    lines.push(`| \`${b.id}\` | ${b.zhName} (${b.name}) | ${b.inspiredBy.join(', ')} | ${b.theme} | \`${b.mode}\` | ${b.bestFor.slice(0, 4).join(' / ')} |`);
  }
  return `${lines.join('\n')}\n`;
}

export function buildScaffoldHtml(brief, { brandId = null, lang = 'auto', title = null } = {}) {
  const matched = matchBrand(brief, { brandId, lang });
  const b = matched.selected;
  const detLang = matched.language;
  const mode = matched.inferredMode;
  const tokensCss = matched.cssTokens.trim();
  const htmlLang = detLang === 'zh' ? 'zh-CN' : 'en';
  const pageTitle = title || (brief ? String(brief).slice(0, 28) : b.zhName);
  const isWorkspace = mode === 'operate' || mode === 'read';
  const isDark = b.theme === 'dark';
  const ctaBg = isDark ? 'var(--accent)' : 'var(--ink)';
  const ctaFg = 'var(--ink-on-dark)';

  const mainBlock = isWorkspace
    ? `  <header class="bar">
    <div class="container bar-inner">
      <a class="wordmark" href="#top">${pageTitle}</a>
      <nav class="nav" aria-label="Primary">
        <a href="#workspace">${detLang === 'zh' ? '概览' : 'Overview'}</a>
        <a href="#details">${detLang === 'zh' ? '明细' : 'Details'}</a>
      </nav>
    </div>
  </header>
  <main id="workspace" class="container workspace">
    <div class="workspace-head">
      <h1>${pageTitle}</h1>
      <button type="button" class="cta">${detLang === 'zh' ? '新建条目' : 'New item'}</button>
    </div>
    <section class="panel" id="details" aria-label="Workspace">
      <p class="muted">${detLang === 'zh' ? '在此填入真实工作台控件、结构化数据表或阅读内容，不加营销首屏横幅。' : 'Place live workspace controls, structured tables, or editorial content here with zero marketing hero.'}</p>
      <p class="tabular-nums">01 · 2027</p>
    </section>
  </main>`
    : `  <header class="bar">
    <div class="container bar-inner">
      <a class="wordmark" href="#top">${pageTitle}</a>
      <nav class="nav" aria-label="Primary">
        <a href="#chapter">${detLang === 'zh' ? '理念' : 'Craft'}</a>
        <a href="#details">${detLang === 'zh' ? '参数' : 'Specs'}</a>
      </nav>
    </div>
  </header>
  <main id="top">
    <section class="hero">
      <div class="container hero-inner">
        <h1>${pageTitle}</h1>
        <p class="lead">${detLang === 'zh' ? '用一句具体的材质、动作或结果替代空洞口号。' : 'Replace this line with one concrete sentence stating what the product does and why it matters.'}</p>
        <a href="#chapter" class="cta">${detLang === 'zh' ? '深入了解' : 'Explore'}</a>
      </div>
    </section>
    <section class="chapter" id="chapter">
      <div class="container chapter-grid">
        <div>
          <h2>${detLang === 'zh' ? '核心体验与真实细节' : 'Designed around the actual work'}</h2>
          <p class="muted">${detLang === 'zh' ? '以留白、1px 细线与真实视觉画面承接阅读节奏，拒绝三列套娃卡片。' : 'Use generous spacing, 1px structural hairlines, and bespoke visuals instead of generic 3-column card rows.'}</p>
        </div>
        <div class="panel" id="details">
          <p class="tabular-nums">${detLang === 'zh' ? '此处放置真实配图、交互工作台或精确参数表。' : 'Place art-directed photography, interactive product canvas, or a crisp tabular specification ledger here.'}</p>
        </div>
      </div>
    </section>
  </main>`;

  const html = `<!DOCTYPE html>
<html lang="${htmlLang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${pageTitle}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="${b.typography.googleFonts}" rel="stylesheet">
  <style>
${tokensCss}

.container { width: 100%; max-width: var(--container-max); margin-inline: auto; padding-inline: clamp(20px, 4.5vw, 56px); }
.bar { border-bottom: 1px solid var(--hairline); background: var(--bg); }
.bar-inner { display: flex; align-items: center; justify-content: space-between; height: 68px; }
.wordmark { font-family: var(--font-display); font-size: 1.25rem; font-weight: 600; color: var(--ink); text-decoration: none; }
.nav { display: flex; gap: 28px; font-size: var(--text-sm); }
.nav a { color: var(--ink-muted); text-decoration: none; transition: color var(--dur-craft) var(--ease-craft); }
.nav a:hover { color: var(--ink); }
.hero { padding-block: clamp(72px, 12vh, 140px); }
.hero-inner { max-width: 780px; }
h1 { margin: 0; font-family: var(--font-display); font-size: var(--text-hero); letter-spacing: var(--tracking-hero); line-height: ${detLang === 'zh' ? '1.2' : '1.06'}; text-wrap: balance; }
h2 { margin: 0 0 18px; font-family: var(--font-display); font-size: var(--text-heading); line-height: 1.3; text-wrap: balance; }
.lead { margin: 20px 0 32px; max-width: 34em; color: var(--ink-muted); }
.muted { color: var(--ink-muted); max-width: 38em; }
.cta { display: inline-flex; align-items: center; padding: 12px 26px; background: ${ctaBg}; color: ${ctaFg}; border: 1px solid ${ctaBg}; border-radius: var(--radius-pill); font-size: var(--text-sm); text-decoration: none; cursor: pointer; transition: opacity var(--dur-craft) var(--ease-craft); }
.cta:hover { opacity: 0.88; }
.chapter { padding-block: var(--section-gap); border-top: 1px solid var(--hairline); }
.chapter-grid { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: clamp(28px, 5vw, 72px); align-items: start; }
.workspace { padding-block: 36px; }
.workspace-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 24px; }
.panel { background: var(--surface); border: 1px solid var(--hairline); border-radius: var(--radius-md); padding: 28px; }
@media (max-width: 768px) {
  .chapter-grid { grid-template-columns: minmax(0, 1fr); }
  .nav { gap: 16px; }
}
  </style>
</head>
<body>
${mainBlock}
</body>
</html>
`;
  return { brand: b.id, brandName: `${b.name} (${b.zhName})`, language: detLang, mode, html };
}

export function redesignPlan(targetPath, { brief = null, brandId = null, lang = 'auto' } = {}) {
  const audit = auditTarget(targetPath);
  const effectiveBrief = brief || path.basename(targetPath, path.extname(targetPath)).replace(/[-_]+/g, ' ');
  const targetBrand = matchBrand(effectiveBrief, { brandId, lang });
  return {
    target: audit.target,
    currentScore: audit.score,
    currentGrade: audit.grade,
    currentVerdict: audit.verdict,
    audit,
    targetBrand,
  };
}

export function renderRedesignMd(res) {
  const b = res.targetBrand.selected;
  const c = res.audit.counts;
  const lines = [
    '# BrandCraft 一键旧页去 AI 味改造方案（Redesign Plan）',
    '',
    `- **待改造目标**：\`${res.target}\``,
    `- **当前工艺分**：**${res.currentScore} / 100**（评级 **${res.currentGrade}** · \`${res.currentVerdict}\` · 红线 \`${c.FLOOR}\` / 惯性 \`${c.REFLEX}\` / 精修 \`${c.FINISH}\`）`,
    `- **建议升级至**：**${b.name}（${b.zhName}）** (\`${b.id}\`) · 模式 \`${res.targetBrand.inferredMode}\``,
    '',
    '## 第一步：必须优先清除的 AI 味病灶',
  ];
  if (!res.audit.findings.length) {
    lines.push('- 当前代码无机械规则违规，可直接按下方品牌体系升级视觉张力与排版细节。');
  } else {
    for (const it of res.audit.findings) {
      if (!it.waived) lines.push(`- **[${it.tier}] \`${it.code}\`** \`${it.file}:${it.line}\` — ${it.message} → ${it.fix}`);
    }
  }
  lines.push(
    '',
    '## 第二步：替换成目标大品牌构图与设计令牌',
    `- **首屏法则**：${b.heroPattern}`,
    `- **文案口吻**：${b.copyVoice}`,
    '',
    '```css',
    res.targetBrand.cssTokens.trim(),
    '```',
    '',
    '## 第三步：验收标准',
    '- 保留原有全部真实业务内容与交互逻辑，改完后执行 `audit <target> --strict` 达到 **95+ 分（S 级 PASS）** 并双视口审图。',
  );
  return `${lines.join('\n')}\n`;
}

// CLI entry
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const args = process.argv.slice(2);
  const cmd = args[0];
  const getFlag = (name, def = null) => {
    const i = args.indexOf(name);
    return i >= 0 && i + 1 < args.length ? args[i + 1] : def;
  };
  const hasFlag = (name) => args.includes(name);

  try {
    if (cmd === 'list') {
      const brands = loadBrands();
      const fmt = getFlag('--format', 'md');
      process.stdout.write(fmt === 'json' ? JSON.stringify(brands, null, 2) + '\n' : renderListMd(brands));
    } else if (cmd === 'match') {
      const positional = [];
      for (let i = 1; i < args.length; i++) {
        if (['--brand', '--lang', '--format'].includes(args[i])) { i++; continue; }
        if (!args[i].startsWith('--')) positional.push(args[i]);
      }
      const brief = positional.join(' ') || '品牌官网';
      const res = matchBrand(brief, { brandId: getFlag('--brand'), lang: getFlag('--lang', 'auto') });
      const fmt = getFlag('--format', 'md');
      process.stdout.write(fmt === 'json' ? JSON.stringify(res, null, 2) + '\n' : renderMatchMd(res));
    } else if (cmd === 'tokens') {
      const brandId = args[1];
      const brand = loadBrands().find((b) => b.id === brandId);
      if (!brand) throw new Error(`Unknown brand ID: ${brandId}`);
      process.stdout.write(buildCssTokens(brand, getFlag('--lang', 'zh')));
    } else if (cmd === 'audit') {
      const target = args[1];
      if (!target) throw new Error('Usage: brandcraft audit <file-or-dir> [--format md|json] [--strict]');
      const res = auditTarget(target);
      const fmt = getFlag('--format', 'md');
      process.stdout.write(fmt === 'json' ? JSON.stringify(res, null, 2) + '\n' : renderAuditMd(res));
      if (hasFlag('--strict') && res.verdict !== 'PASS') process.exit(2);
    } else if (cmd === 'scaffold') {
      const positional = [];
      for (let i = 1; i < args.length; i++) {
        if (['--brand', '--lang', '--title', '--out'].includes(args[i])) { i++; continue; }
        if (!args[i].startsWith('--')) positional.push(args[i]);
      }
      const res = buildScaffoldHtml(positional.join(' ') || '品牌官网', {
        brandId: getFlag('--brand'),
        lang: getFlag('--lang', 'auto'),
        title: getFlag('--title'),
      });
      const outPath = getFlag('--out');
      if (outPath) {
        fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
        fs.writeFileSync(outPath, res.html, 'utf8');
        process.stdout.write(`Wrote BrandCraft starter (${res.brandName}, mode=${res.mode}) -> ${outPath}\n`);
      } else {
        process.stdout.write(res.html);
      }
    } else if (cmd === 'redesign') {
      const target = args[1];
      if (!target) throw new Error('Usage: brandcraft redesign <file-or-dir> [--brief "..."] [--brand <id>] [--format md|json]');
      const res = redesignPlan(target, {
        brief: getFlag('--brief'),
        brandId: getFlag('--brand'),
        lang: getFlag('--lang', 'auto'),
      });
      const fmt = getFlag('--format', 'md');
      process.stdout.write(fmt === 'json' ? JSON.stringify(res, null, 2) + '\n' : renderRedesignMd(res));
    } else {
      process.stderr.write('Usage: brandcraft <list|match|tokens|audit|scaffold|redesign> [args]\n');
      process.exit(1);
    }
  } catch (err) {
    process.stderr.write(`BrandCraft error: ${err.message}\n`);
    process.exit(1);
  }
}
