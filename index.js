'use strict';

/**
 * BrandCraft — Universal Anti-AI-Slop Web Design Plugin
 * DeepSeek Harness (DSH 0.2 / 0.3 / 0.4) Cordis Plugin Entry + CommonJS Library API
 * Zero third-party dependencies.
 */

const fs = require('node:fs');
const path = require('node:path');

const SKILLS_DIR = path.join(__dirname, 'skills', 'brandcraft');
const BRANDS_PATH = path.join(SKILLS_DIR, 'references', 'brands.json');
const MANIFESTO_PATH = path.join(SKILLS_DIR, 'references', 'anti-slop-manifesto.md');
const CJK_GUIDE_PATH = path.join(SKILLS_DIR, 'references', 'cjk-typography.md');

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

const TEXT_OUTPUT = (result) => {
  if (typeof result === 'string') return result;
  if (result && typeof result.text === 'string') return result.text;
  return JSON.stringify(result, null, 2);
};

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

function inferMode(brief) {
  const b = String(brief || '').toLowerCase();
  if (['后台', '管理系统', '看板', '仪表盘', '控制台', '计算器', '规划器', 'dashboard', 'admin', 'console', 'workbench', 'calculator', 'planner', 'utility'].some((k) => b.includes(k))) return 'operate';
  if (['简历', '博客', '文档', '杂志', '期刊', '新闻', '论文', 'resume', 'cv', 'blog', 'docs', 'documentation', 'magazine', 'news', 'article'].some((k) => b.includes(k))) return 'read';
  if (['电影', '影视', '摄影', '游戏', '画廊', '展览', '国风', '新中式', '茶', '香氛', '博物馆', 'cinema', 'film', 'photography', 'gallery', 'exhibition', 'museum', 'heritage'].some((k) => b.includes(k))) return 'experience';
  return 'persuade';
}

function buildCssTokens(brand, lang = 'zh') {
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

function matchBrand(brief, { brandId = null, lang = 'auto' } = {}) {
  const brands = loadBrands();
  const detectedLang = detectLanguage(brief, lang);
  const inferredMode = inferMode(brief);

  if (brandId) {
    const found = brands.find((b) => b.id === brandId);
    if (!found) throw new Error(`Unknown brand id: ${brandId}. Available: ${brands.map((x) => x.id).join(', ')}`);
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
      if (briefLower.includes(ref.toLowerCase())) { score += 30; hits.push(`inspired:${ref}`); }
    }
    for (const kw of b.keywords || []) {
      const kl = kw.toLowerCase();
      if (briefLower.includes(kl)) {
        score += kl.length >= 3 || /[\u4e00-\u9fff]/.test(kl) ? 8 : 5;
        hits.push(kw);
      }
    }
    for (const bf of b.bestFor || []) {
      if (briefLower.includes(bf.toLowerCase())) { score += 6; if (!hits.includes(bf)) hits.push(bf); }
    }
    if (b.mode === inferredMode) score += 3.5;
    return { score, brand: b, hits };
  });

  scored.sort((a, b) => b.score - a.score);
  let selected = scored[0].brand;
  let alternatives = scored.slice(1, 3).map((x) => x.brand);

  if (scored[0].score <= 3.5) {
    const defaults = { operate: 'console-precision', read: 'swiss-editorial', experience: 'aesop-editorial', persuade: 'apple-gallery' };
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
  for (let i = 0; i < end; i++) if (text.charCodeAt(i) === 10) count++;
  return count;
}

function stripComments(text, ext) {
  const keepLines = (m) => '\n'.repeat((m.match(/\n/g) || []).length);
  let cleaned = text;
  if (['.html', '.htm', '.vue', '.svelte', '.astro'].includes(ext)) cleaned = cleaned.replace(/<!--[\s\S]*?-->/g, keepLines);
  cleaned = cleaned.replace(/\/\*[\s\S]*?\*\//g, keepLines);
  if (['.js', '.jsx', '.ts', '.tsx'].includes(ext)) cleaned = cleaned.replace(/(^|\s)\/\/[^\n]*/gm, '$1');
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

function extractVisibleText(html) {
  const keepLines = (m) => '\n'.repeat((m.match(/\n/g) || []).length);
  let body = html.replace(/<(script|style|noscript)[^>]*>[\s\S]*?<\/\1>/gi, keepLines);
  body = body.replace(/<!--[\s\S]*?-->/g, keepLines);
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
    segs.push([lineOf(text, m.index + m[0].indexOf(m[1])), m[1]]);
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

function auditTarget(targetPath) {
  const target = path.resolve(targetPath);
  if (!fs.existsSync(target)) throw new Error(`Path not found: ${target}`);
  const isDir = fs.statSync(target).isDirectory();
  const files = collectFiles(target);
  if (!files.length) throw new Error(`No supported web files found under: ${target}`);

  const findings = [];
  const add = (tier, code, fileRel, line, message, fix, snippet = '', waived = false) => {
    findings.push({ tier, code, file: fileRel, line, message, fix, snippet: String(snippet).trim().slice(0, 120), waived });
  };

  let hasAnyCss = false, hasDesignTokens = false, hasReducedMotion = false, hasFocusVisible = false;
  let hasAnimations = false, hasInteractive = false, hasMediaQuery = false, hasTabularNums = false;
  let hasCjkText = false, hasCjkFont = false;
  const allWaivers = new Set();
  let backdropCount = 0, literalHexOutsideRoot = 0, gluedArrowCount = 0, emDashCount = 0;
  const fontFamiliesSeen = new Set();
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
        '改用品牌主中性色画布 + 单一克制主题强调色，移除紫蓝渐变。', m ? m[0] : '');
    }
    const mTrAll = cleaned.match(/(?:transition\s*:\s*all\b|\btransition-all\b)/i);
    if (mTrAll) add('FLOOR', 'F03_TRANSITION_ALL', rel, lineOf(cleaned, mTrAll.index), '使用了 `transition: all` / `transition-all`。', '显式列出过渡属性（如 `transform`、`opacity`、`border-color`）。', mTrAll[0]);
    const mOvf = cleaned.match(/(?:^|[,\s}])(?:html|body)(?=[\s,{])[^}{]*\{[^}]*overflow-x\s*:\s*hidden/im);
    if (mOvf) add('FLOOR', 'F04_OVERFLOW_HIDDEN_OR_100VW', rel, lineOf(cleaned, mOvf.index), '在 `html`/`body` 使用了 `overflow-x: hidden`，会破坏 sticky。', '改用 `overflow-x: clip`。', mOvf[0].slice(0, 90));
    const mVw = cleaned.match(/(?:width|min-width)\s*:\s*100vw\b|\bw-screen\b/);
    if (mVw) add('FLOOR', 'F04_OVERFLOW_HIDDEN_OR_100VW', rel, lineOf(cleaned, mVw.index), '使用了 `100vw` / `w-screen`，Windows 滚动条下会横向溢出。', '改用 `width: 100%` 配合 `overflow-x: clip`。', mVw[0]);
    const mLeft = cleaned.match(/(?:border-left\s*:\s*[3-6]px\s+solid\b|\bborder-l-[48]\b)/i);
    if (mLeft) add('FLOOR', 'F09_BORDER_LEFT_ACCENT_CARD', rel, lineOf(cleaned, mLeft.index), '检测到圆角卡片左侧粗彩条边框。', '改用整体 1px 发丝线边框或留白分区。', mLeft[0]);
    const mPh = cleaned.match(PLACEHOLDER_IMG_RE);
    if (mPh) add('FLOOR', 'F11_BROKEN_PLACEHOLDER_IMAGE', rel, lineOf(cleaned, mPh.index), '检测到占位图、空 src、疑似编造的外链图或本机绝对路径。', '改用相对路径真图、生图资产或精致内联 SVG。', mPh[0]);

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
      if (mClip) add('REFLEX', 'R06_GRADIENT_TEXT_CLIP', rel, baseLine + lineOf(css, mClip.index) - 1, '使用了 `background-clip: text` 渐变文字。', '改用纯粹高对比实色大标题。', mClip[0], waivers.has('R06'));
      const mBlob = css.match(/filter\s*:\s*blur\(\s*(?:[6-9]\d|[1-9]\d{2,})px\s*\)/i);
      if (mBlob) add('REFLEX', 'R07_NEON_BLUR_BLOB', rel, baseLine + lineOf(css, mBlob.index) - 1, '检测到超大模糊光斑（`blur(60px+)`）。', '移除模糊光斑，改用干净材质与结构线。', mBlob[0], waivers.has('R07'));

      if (/[\u4e00-\u9fff]/.test(raw)) {
        const mTr = css.match(/letter-spacing\s*:\s*-(?:0\.0[4-9]|0\.[1-9]|[3-9]px)/i);
        if (mTr) add('FLOOR', 'F12_CJK_CRUSHED_TRACKING', rel, baseLine + lineOf(css, mTr.index) - 1, '中文页面使用了过紧的负字距，导致汉字挤压。', '中文无衬线标题 `-0.015em ~ 0em`，宋体 `+0.02em ~ +0.08em`。', mTr[0]);
        const mLh = css.match(/(?:^|[,\s}])(?:html|body|p)(?=[\s,{])[^}{]*\{[^}]*line-height\s*:\s*(1\.[0-4]\d?|0\.\d+)/im);
        if (mLh) add('FLOOR', 'F12_CJK_CRUSHED_TRACKING', rel, baseLine + lineOf(css, mLh.index) - 1, `中文页面正文行高过紧（\`${mLh[1]}\`）。`, '中文正文行高建议 `1.75 ~ 1.92`。', mLh[0].slice(0, 80));
      }
    }

    if (isHtmlLike) {
      if (/<(?:button|a|input|select|textarea)\b/i.test(cleaned)) hasInteractive = true;
      if (/\b(?:sm|md|lg|xl):|@media/.test(cleaned)) hasMediaQuery = true;
      if (/\btabular-nums\b/.test(cleaned)) hasTabularNums = true;

      const mBgClip = cleaned.match(/\bbg-clip-text\b/);
      if (mBgClip) add('REFLEX', 'R06_GRADIENT_TEXT_CLIP', rel, lineOf(cleaned, mBgClip.index), '使用了 Tailwind `bg-clip-text` 渐变文字。', '改用高对比实色文字。', mBgClip[0], waivers.has('R06'));
      const mBlur3 = cleaned.match(/\bblur-3xl\b/);
      if (mBlur3) add('REFLEX', 'R07_NEON_BLUR_BLOB', rel, lineOf(cleaned, mBlur3.index), '检测到 Tailwind `blur-3xl` 模糊光斑。', '删掉模糊光斑。', mBlur3[0], waivers.has('R07'));

      for (const m of cleaned.matchAll(/<(h[1-6]|button|a|li|span)[^>]*>([^<]{0,120})<\/\1>/gi)) {
        if (EMOJI_UI_RE.test(m[2])) {
          add('FLOOR', 'F02_EMOJI_UI_ICON', rel, lineOf(cleaned, m.index), '在 UI 标题/按钮/列表中滥用 Emoji 当图标。', '改用纯文字排版或统一 1.5px 描边内联 SVG。', m[0].slice(0, 90));
          break;
        }
      }
      const mNest = cleaned.match(/<div[^>]*class=["'][^"']*\bcard\b[^"']*["'][^>]*>[\s\S]{0,600}?<div[^>]*class=["'][^"']*\bcard\b[^"']*["']/i);
      if (mNest) add('FLOOR', 'F10_NESTED_CARD_CAGE', rel, lineOf(cleaned, mNest.index), '检测到卡片套卡片。', '拆掉内层卡片，用留白或 1px 细线区分。', mNest[0].slice(0, 90));
      const mEye = cleaned.match(/class=["'][^"']*\b(?:eyebrow|kicker|section-tag|hero-tag|hero-badge)\b[^"']*["']/i);
      if (mEye) add('REFLEX', 'R01_EYEBROW_KICKER', rel, lineOf(cleaned, mEye.index), '检测到标题上方的眉标套路（eyebrow/kicker）。', '直接以 h1/h2 开篇。', mEye[0], waivers.has('R01'));
      const mPill = cleaned.match(/<(?:span|div)[^>]*class=["'][^"']*\b(?:badge|chip|pill-tag|status-pill|feature-tag)\b[^"']*["']/i);
      if (mPill) add('REFLEX', 'R02_DECORATIVE_PILL_BADGE', rel, lineOf(cleaned, mPill.index), '检测到装饰性不可交互胶囊标签。', '改用纯文字层级展示。', mPill[0], waivers.has('R02'));
      const mIt = cleaned.match(/<h[12][^>]*>[^<]*<br\s*\/?>\s*<(?:em|i)\b[^>]*>/i);
      if (mIt) add('REFLEX', 'R05_ITALIC_SPLIT_HEADLINE', rel, lineOf(cleaned, mIt.index), '主标题使用了 `<br><em>` 折行斜体拼接套路。', '保持主标题完整统一。', mIt[0], waivers.has('R05'));
      const numMatches = cleaned.match(/>\s*(?:\[\s*)?0[1-4](?:\s*\/\s*0[3-6]\s*\])?\s*</g) || [];
      if (numMatches.length >= 3) add('REFLEX', 'R08_DECORATIVE_NUMBERING', rel, 1, '检测到重复的 01/02/03 装饰性编号。', '非严格步骤流程时去掉编号。', '01 / 02 / 03', waivers.has('R08'));
      const mFake = cleaned.match(/>\s*(?:SCROLL(?:\s+DOWN|\s*↓)?|LIVE(?:\s+NOW)?)\s*</);
      if (mFake) add('REFLEX', 'R09_FAKE_LIVE_OR_SCROLL_CUE', rel, lineOf(cleaned, mFake.index), '检测到装饰语 SCROLL DOWN 或伪 LIVE 提示。', '直接删除。', mFake[0], waivers.has('R09'));
      const mBtns = cleaned.match(/(?:<(?:a|button)[^>]*class=["'][^"']*\bbtn\b[^"']*["'][^>]*>[\s\S]{0,120}?<\/(?:a|button)>\s*){3,}/i);
      if (mBtns) add('REFLEX', 'R12_BUTTON_WALL', rel, lineOf(cleaned, mBtns.index), '同一区块堆砌了 3 个以上平级按钮。', '每区最多 1 个主 CTA，选项改用分段控件。', mBtns[0].slice(0, 90), waivers.has('R12'));

      if ((ext === '.html' || ext === '.htm') && /<html/i.test(cleaned)) {
        if (!/<html[^>]*\blang=/i.test(cleaned)) add('FINISH', 'P01_MISSING_LANG_OR_VIEWPORT', rel, 1, 'HTML 缺少 lang 属性。', '添加 `lang="zh-CN"` 或 `lang="en"`。', '<html>', waivers.has('P01'));
        if (!/<meta[^>]*name=["']viewport["']/i.test(cleaned)) add('FINISH', 'P01_MISSING_LANG_OR_VIEWPORT', rel, 1, '缺少 viewport meta。', '添加 `<meta name="viewport" content="width=device-width, initial-scale=1.0">` 。', '<head>', waivers.has('P01'));
      }

      let buzzFlagged = false, metricFlagged = false;
      for (const [ln, txt] of extractVisibleText(cleaned)) {
        if (/[\u4e00-\u9fff]/.test(txt)) hasCjkText = true;
        const tl = txt.toLowerCase();
        if (!buzzFlagged) {
          const hit = AI_BUZZWORDS.find((bw) => tl.includes(bw));
          if (hit) { add('FLOOR', 'F07_AI_BUZZWORD_COPY', rel, ln, `文案中出现 AI 空洞套话：\`${hit}\`。`, '换成具体材质、动作或事实。', txt.slice(0, 100)); buzzFlagged = true; }
        }
        if (!metricFlagged) {
          const mm = txt.match(FAKE_METRIC_RE);
          if (mm) { add('FLOOR', 'F08_FAKE_METRIC_SLOP', rel, ln, `检测到疑似编造的模板指标：\`${mm[0]}\`。`, '删除夸大假数据。', txt.slice(0, 100)); metricFlagged = true; }
        }
        emDashCount += (txt.match(/—/g) || []).length;
        gluedArrowCount += (txt.match(/[\u4e00-\u9fffA-Za-z0-9]\s*[→↗]/g) || []).length;
      }
    }
  }

  const reportFile = firstHtmlRel || path.basename(files[0]);
  if (hasAnyCss && !hasDesignTokens) add('FLOOR', 'F13_NO_DESIGN_TOKENS', reportFile, 1, '样式表未在 `:root` 中声明设计令牌。', '将颜色、字族和字号收口到 `:root` 变量。', ':root');
  if (hasAnimations && !hasReducedMotion) add('FLOOR', 'F05_NO_REDUCED_MOTION', reportFile, 1, '存在动效但缺少 `prefers-reduced-motion: reduce` 降级。', '添加 `@media (prefers-reduced-motion: reduce)`。', 'prefers-reduced-motion');
  if (hasInteractive && hasAnyCss && !hasFocusVisible) add('FLOOR', 'F06_NO_FOCUS_VISIBLE', reportFile, 1, '缺少 `:focus-visible` 聚焦样式。', '为可交互元素补充 `:focus-visible` 轮廓。', ':focus-visible');
  if (backdropCount >= 4) add('REFLEX', 'R15_EXCESSIVE_GLASSMORPHISM', reportFile, 1, `全站过度滥用毛玻璃（${backdropCount} 处）。`, '最多仅在顶栏保留 1 处。', `backdrop-filter x ${backdropCount}`, allWaivers.has('R15'));
  if (emDashCount >= 6) add('REFLEX', 'R11_EM_DASH_OVERUSE', reportFile, 1, `正文频繁使用长破折号（${emDashCount} 处）。`, '改为干净的句号、逗号或短句。', `em-dash x ${emDashCount}`, allWaivers.has('R11'));
  if (gluedArrowCount >= 4) add('REFLEX', 'R14_GLUED_ARROW_LINK', reportFile, 1, `文案反复硬粘箭头符号（${gluedArrowCount} 处）。`, '去掉字符箭头。', `arrows x ${gluedArrowCount}`, allWaivers.has('R14'));
  if (hasCjkText && hasAnyCss && !hasCjkFont) add('FINISH', 'P02_MISSING_CJK_FONT_FALLBACK', reportFile, 1, '中文页面字体栈缺少优雅中文字体声明。', '补充 `PingFang SC, Noto Sans SC` 或 `Noto Serif SC`。', 'font-family', allWaivers.has('P02'));
  if (fontFamiliesSeen.size > 0) {
    const arr = [...fontFamiliesSeen];
    if (arr.every((f) => (f.includes('inter') || f.includes('roboto')) && !/serif|grotesk|jakarta|manrope|archivo|dm sans|plex|sf pro/.test(f))) {
      add('REFLEX', 'R10_DEFAULT_INTER_ONLY', reportFile, 1, '全站仅使用默认 Inter/Roboto，缺乏品牌字族辨识度。', '按品牌气质挑选有辨识度的主字族。', arr[0].slice(0, 80), allWaivers.has('R10'));
    }
  }
  if (hasAnyCss && !hasMediaQuery) add('FINISH', 'P06_MISSING_MEDIA_QUERY_RESPONSIVE', reportFile, 1, '未检测到响应式断点。', '添加移动端 `@media` 断点并在 390×844 下实测。', '@media', allWaivers.has('P06'));
  if (literalHexOutsideRoot > 12 && hasDesignTokens) add('FINISH', 'P05_LITERAL_COLOR_LEAK', reportFile, 1, `在 :root 之外散落了 ${literalHexOutsideRoot} 处硬编码色值。`, '收口为 `var(--...)` 令牌。', `hex=${literalHexOutsideRoot}`, allWaivers.has('P05'));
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
  return { target, filesScanned: files.length, score, grade, verdict, counts, findings };
}

function renderMatchMd(res) {
  const b = res.selected;
  const alts = res.alternatives.map((x) => `\`${x.id}\`（${x.zhName}）`).join(' / ');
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
    ...b.layoutCadence.map((c, i) => `  ${i + 1}. ${c}`),
    '',
    '## 文案与动效气质',
    `- **文案口吻**：${b.copyVoice}`,
    `- **动效曲线**：\`${b.motion.easing}\`（\`${b.motion.duration}\`）— ${b.motion.signature}`,
    `- **字体外链**：\`${b.typography.googleFonts}\``,
    '',
    '## 本体系硬红线',
    ...b.forbidden.map((x) => `  - ${x}`),
    '',
    '## 开箱即用 CSS 设计令牌',
    '```css',
    res.cssTokens.trim(),
    '```',
  ].join('\n');
}

function renderAuditMd(res) {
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
    return lines.join('\n');
  }
  for (const [tier, title] of [['FLOOR', '红线违规（FLOOR · 必须修复）'], ['REFLEX', 'AI 惯性套路（REFLEX）'], ['FINISH', '大师级质感精修（FINISH）']]) {
    const items = res.findings.filter((f) => f.tier === tier);
    if (!items.length) continue;
    lines.push(`## ${title}`);
    for (const it of items) {
      lines.push(`- **\`${it.code}\`**${it.waived ? ' [已豁免]' : ''} \`${it.file}:${it.line}\` — ${it.message}\n  - 修复建议：${it.fix}`);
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

function buildScaffoldHtml(brief, { brandId = null, lang = 'auto', title = null } = {}) {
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
    ? `  <header class="bar"><div class="container bar-inner"><a class="wordmark" href="#top">${pageTitle}</a><nav class="nav" aria-label="Primary"><a href="#workspace">${detLang === 'zh' ? '概览' : 'Overview'}</a><a href="#details">${detLang === 'zh' ? '明细' : 'Details'}</a></nav></div></header>
  <main id="workspace" class="container workspace"><div class="workspace-head"><h1>${pageTitle}</h1><button type="button" class="cta">${detLang === 'zh' ? '新建条目' : 'New item'}</button></div><section class="panel" id="details" aria-label="Workspace"><p class="muted">${detLang === 'zh' ? '在此填入真实工作台控件或阅读内容，不加营销首屏横幅。' : 'Place live workspace controls or editorial content here with zero marketing hero.'}</p><p class="tabular-nums">01 · 2027</p></section></main>`
    : `  <header class="bar"><div class="container bar-inner"><a class="wordmark" href="#top">${pageTitle}</a><nav class="nav" aria-label="Primary"><a href="#chapter">${detLang === 'zh' ? '理念' : 'Craft'}</a><a href="#details">${detLang === 'zh' ? '参数' : 'Specs'}</a></nav></div></header>
  <main id="top"><section class="hero"><div class="container hero-inner"><h1>${pageTitle}</h1><p class="lead">${detLang === 'zh' ? '用一句具体的材质、动作或结果替代空洞口号。' : 'Replace with one concrete sentence stating what the product does and why it matters.'}</p><a href="#chapter" class="cta">${detLang === 'zh' ? '深入了解' : 'Explore'}</a></div></section><section class="chapter" id="chapter"><div class="container chapter-grid"><div><h2>${detLang === 'zh' ? '核心体验与真实细节' : 'Designed around the actual work'}</h2><p class="muted">${detLang === 'zh' ? '以留白、1px 细线与真实视觉画面承接阅读节奏。' : 'Use generous spacing, 1px hairlines, and bespoke visuals.'}</p></div><div class="panel" id="details"><p class="tabular-nums">${detLang === 'zh' ? '此处放置真实配图、交互工作台或精确参数表。' : 'Place art-directed photography, interactive canvas, or tabular specs here.'}</p></div></div></section></main>`;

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
@media (max-width: 768px) { .chapter-grid { grid-template-columns: minmax(0, 1fr); } .nav { gap: 16px; } }
  </style>
</head>
<body>
${mainBlock}
</body>
</html>
`;
  return { brand: b.id, brandName: `${b.name} (${b.zhName})`, language: detLang, mode, html };
}

function redesignPlan(targetPath, { brief = null, brandId = null, lang = 'auto' } = {}) {
  const audit = auditTarget(targetPath);
  const effectiveBrief = brief || path.basename(targetPath, path.extname(targetPath)).replace(/[-_]+/g, ' ');
  const targetBrand = matchBrand(effectiveBrief, { brandId, lang });
  return { target: audit.target, currentScore: audit.score, currentGrade: audit.grade, currentVerdict: audit.verdict, audit, targetBrand };
}

function renderRedesignMd(res) {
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
    ...(res.audit.findings.length
      ? res.audit.findings.filter((it) => !it.waived).map((it) => `- **[${it.tier}] \`${it.code}\`** \`${it.file}:${it.line}\` — ${it.message} → ${it.fix}`)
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

  if (action === 'list') {
    const brands = loadBrands();
    return { ok: true, action: 'list', count: brands.length, brands, text: renderListMd(brands) };
  }
  if (action === 'tokens') {
    const targetId = args.brand || pluginConfig.defaultBrand || 'apple-gallery';
    const found = loadBrands().find((b) => b.id === targetId);
    if (!found) throw new Error(`Unknown brand ID: ${targetId}`);
    const css = buildCssTokens(found, lang === 'auto' ? 'zh' : lang);
    return { ok: true, action: 'tokens', brand: found.id, css, text: `\`\`\`css\n${css.trim()}\n\`\`\`` };
  }
  if (action === 'scaffold') {
    const brief = String(args.brief || '高端品牌官网').trim();
    const res = buildScaffoldHtml(brief, { brandId, lang, title: args.title || null });
    if (args.out) {
      fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });
      fs.writeFileSync(args.out, res.html, 'utf8');
    }
    return { ok: true, action: 'scaffold', ...res, text: args.out ? `已生成 100 分零红线起手骨架（${res.brandName}）至 \`${args.out}\`` : `\`\`\`html\n${res.html.trim()}\n\`\`\`` };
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
  const res = matchBrand(brief, { brandId, lang });
  return { ok: true, action: 'match', ...res, text: renderMatchMd(res) };
}

function brandcraftAudit(args = {}) {
  const targetPath = typeof args === 'string' ? args : args.path;
  if (!targetPath) throw new Error('Missing required parameter: path (file or directory to audit)');
  const res = auditTarget(targetPath);
  return { ok: res.verdict === 'PASS', ...res, text: renderAuditMd(res) };
}

const COMPACT_TOOLS = [
  {
    name: 'brandcraft_design',
    description: 'Zero-slop brand web design studio: auto-match a brief to 12 iconic brand systems (Apple/Linear/Stripe/Aesop/Teenage/DJI/Swiss/Guoxue/Vercel/A24/Atelier/Console), emit calibrated CJK+Latin CSS tokens, list all systems, or load craft rules.',
    parameters: {
      type: 'object',
      properties: {
        action: { type: 'string', enum: ['match', 'scaffold', 'redesign', 'tokens', 'list', 'rules'], description: 'match (default), scaffold (100-score starter HTML), redesign (audit + brand refactor plan), tokens, list, or rules' },
        brief: { type: 'string', description: 'Natural language description of the website (for match/scaffold/redesign)' },
        brand: { type: 'string', description: 'Optional explicit brand ID (e.g. apple-gallery, linear-obsidian, aesop-editorial, guoxue-atelier)' },
        lang: { type: 'string', enum: ['auto', 'zh', 'en'], description: 'Typography calibration language (default auto)' },
        path: { type: 'string', description: 'Target HTML/project path (for action=redesign)' },
        title: { type: 'string', description: 'Optional explicit page title (for action=scaffold)' },
        out: { type: 'string', description: 'Optional output HTML file path (for action=scaffold)' },
        topic: { type: 'string', enum: ['all', 'manifesto', 'cjk'], description: 'Which craft guide to return for action=rules' },
      },
    },
    handler: brandcraftDesign,
  },
  {
    name: 'brandcraft_audit',
    description: 'Run the deterministic 32-rule Anti-AI-Slop code auditor (sloplint) on an HTML/CSS/JS/React/Vue file or directory. Returns Craft Score (0-100), Floor/Reflex/Finish findings, line numbers, and exact fixes.',
    parameters: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'File or directory path to audit' },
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
exports.loadBrands = loadBrands;
exports.matchBrand = matchBrand;
exports.buildCssTokens = buildCssTokens;
exports.buildScaffoldHtml = buildScaffoldHtml;
exports.redesignPlan = redesignPlan;
exports.auditTarget = auditTarget;
exports.brandcraftDesign = brandcraftDesign;
exports.brandcraftAudit = brandcraftAudit;
exports.brandcraft_design = brandcraftDesign;
exports.brandcraft_audit = brandcraftAudit;
