#!/usr/bin/env node
/**
 * Comprehensive zero-dependency Node.js test suite for BrandCraft v1.3.0:
 * - CommonJS DSH 0.2/0.3/0.4 plugin entry (index.js)
 * - ESM CLI engine (skills/brandcraft/scripts/brandcraft.mjs)
 * - 12 WCAG-AA verified brand systems, 48 signature motions, word-boundary & mood matching,
 *   41-rule sloplint (with motion laws), Tailwind v4/v3 tokens, HTML/React/Vue motion scaffolds,
 *   project-aware redesign, 5-item checklist, and DSH registration.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import * as cliEngine from '../skills/brandcraft/scripts/brandcraft.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);
const dshPlugin = require('../index.js');

const SLOPPY_HTML = `<!DOCTYPE html>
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
</html>`;

const CLEAN_HTML = `<!DOCTYPE html>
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
</html>`;

// 1. Brands count, --accent-ink & 3-5 signature motions per brand
const brands = cliEngine.loadBrands();
assert.equal(brands.length, 12);
assert.equal(dshPlugin.loadBrands().length, 12);
for (const b of brands) {
  assert.ok(b.tokens.accentInk, `Missing accentInk in ${b.id}`);
  const moves = b.motion.signatureMoves || [];
  assert.ok(moves.length >= 3 && moves.length <= 5, `Expected 3-5 signatureMoves in ${b.id}`);
  assert.ok(moves.some((m) => m.slot === 'hero'), `Missing hero move in ${b.id}`);
  assert.ok(moves.some((m) => m.slot === 'scroll'), `Missing scroll move in ${b.id}`);
  for (const mv of moves) {
    assert.ok(mv.name && mv.trigger && mv.easing && mv.duration && mv.elements);
  }
}

// 2. Word-boundary auto-matching parity (including substring trap regression tests)
const matchCases = [
  ['帮我做一个精品咖啡馆官网', 'aesop-editorial', 'zh', 'persuade'],
  ['artisanal sourdough bakery with daily fresh bread', 'aesop-editorial', 'en', 'persuade'],
  ['dental clinic and healthcare booking website', 'aesop-editorial', 'en', 'persuade'],
  ['luxury watch retail boutique store', 'atelier-commerce', 'en', 'persuade'],
  ['bespoke menswear apparel lookbook', 'atelier-commerce', 'en', 'persuade'],
  ['architecture photography portrait exhibition', 'swiss-editorial', 'en', 'experience'],
  ['cinematic indie film and darkroom photography album', 'a24-cinema', 'en', 'experience'],
  ['人工智能高校课题组实验室学术主页与论文展示', 'swiss-editorial', 'zh', 'read'],
  ['律师事务所与商业法律咨询官网', 'stripe-kinetic', 'zh', 'persuade'],
  ['做一个像 Linear 一样的 AI 开发者工具暗黑官网', 'linear-obsidian', 'zh', 'persuade'],
  ['新中式茶品牌与非遗瓷器美学官网', 'guoxue-atelier', 'zh', 'experience'],
  ['做一个数据统计后台管理系统看板', 'console-precision', 'zh', 'operate'],
  ['minimalist swiss design studio portfolio and resume', 'swiss-editorial', 'en', 'read'],
  ['flagship wireless headphones product launch page', 'apple-gallery', 'en', 'persuade'],
  ['open source CLI library documentation website', 'vercel-monochrome', 'en', 'read'],
  ['银龙娘个人主页，紫罗兰与月光，浪漫梦幻', 'a24-cinema', 'zh', 'experience'],
  ['温柔治愈的手作甜品小店，可爱松弛', 'aesop-editorial', 'zh', 'persuade'],
  ['清冷高级感的性冷淡风独立首饰品牌', 'atelier-commerce', 'zh', 'persuade'],
  ['dreamy moonlight violet romantic fantasy character homepage', 'a24-cinema', 'en', 'experience'],
  ['一家独立茶品牌官网，温柔治愈，东方美学', 'guoxue-atelier', 'zh', 'experience'],
  ['AI开发者工具落地页，冷淡高级感', 'linear-obsidian', 'zh', 'persuade'],
];
for (const [brief, expId, expLang, expMode] of matchCases) {
  const r1 = cliEngine.matchBrand(brief);
  const r2 = dshPlugin.matchBrand(brief);
  assert.equal(r1.selected.id, expId, `CLI failed on: ${brief} -> ${r1.selected.id}`);
  assert.equal(r2.selected.id, expId, `DSH failed on: ${brief} -> ${r2.selected.id}`);
  assert.equal(r1.language, expLang);
  assert.equal(r1.inferredMode, expMode);
  assert.ok(r1.selectionReason && r1.selectionReason.length >= 12);
  assert.equal(r1.selectionReason, r2.selectionReason);
}

const dragonRes = cliEngine.matchBrand('银龙娘个人主页，紫罗兰与月光，浪漫梦幻');
assert.notEqual(dragonRes.selected.id, 'swiss-editorial');
assert.ok(dragonRes.matchedMoods.includes('浪漫') && dragonRes.matchedMoods.includes('梦幻'));
assert.ok(cliEngine.renderMatchMd(dragonRes).includes('- **选择理由**：'));

const teaRes = cliEngine.matchBrand('一家独立茶品牌官网，温柔治愈，东方美学');
assert.equal(teaRes.selected.id, 'guoxue-atelier');
assert.ok(cliEngine.renderMatchMd(teaRes).includes('## 招牌动效清单'));
assert.ok(cliEngine.renderMatchMd(teaRes).includes('水墨晕染渐显'));

const devRes = cliEngine.matchBrand('AI开发者工具落地页，冷淡高级感');
assert.equal(devRes.selected.id, 'linear-obsidian');
assert.ok(cliEngine.renderMatchMd(devRes).includes('发丝线微光扫过'));

assert.equal(cliEngine.VISUAL_CHECKLIST.length, 5);
assert.equal(dshPlugin.VISUAL_CHECKLIST.length, 5);
const vMd = cliEngine.renderVerifyMd({ available: false, reason: 'skip', visualChecklist: cliEngine.VISUAL_CHECKLIST });
assert.ok(vMd.includes('切脸') && vMd.includes('减少动效'));

for (const rel of ['package.json', 'plugin.json', '.claude-plugin/plugin.json', 'skills/brandcraft/references/brands.json']) {
  const parsed = JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
  assert.equal(parsed.version, '1.3.0', `${rel} version mismatch`);
}
assert.ok(fs.readFileSync(path.join(ROOT, 'skills/brandcraft/SKILL.md'), 'utf8').includes('version: "1.3.0"'));

// 3. Audit parity across 36 rules, React TSX, Vue SFC, and 12 scaffolds
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'brandcraft-test-'));
try {
  const slopFile = path.join(tmpDir, 'slop.html');
  const cleanFile = path.join(tmpDir, 'clean.html');
  fs.writeFileSync(slopFile, SLOPPY_HTML, 'utf8');
  fs.writeFileSync(cleanFile, CLEAN_HTML, 'utf8');

  const s1 = cliEngine.auditTarget(slopFile);
  const s2 = dshPlugin.auditTarget(slopFile);
  assert.equal(s1.verdict, 'FAIL');
  assert.equal(s2.verdict, 'FAIL');
  assert.equal(s1.rulesChecked, 41);
  assert.equal(s2.rulesChecked, 41);
  assert.equal(s1.score, 0);
  assert.equal(s1.score, s2.score);
  const codes = new Set(s1.findings.map((f) => f.code));
  const codesDsh = new Set(s2.findings.map((f) => f.code));
  for (const code of [
    'F01_PURPLE_SLOP_GRADIENT', 'F02_EMOJI_UI_ICON', 'F03_TRANSITION_ALL', 'F04_OVERFLOW_HIDDEN_OR_100VW',
    'F14_BROKEN_LOCAL_ASSET_OR_HIDDEN_CONTENT', 'F15_INITIAL_HIDDEN_COPY', 'F16_LAYOUT_THRASHING_ANIMATION',
    'F17_EXTERNAL_MOTION_LIBRARY', 'R03_THREE_COLUMN_ICON_CARD_GRID', 'R04_SPLIT_HERO_KPI_STRIP',
    'R13_BOUNCY_OR_SLOPPY_MOTION', 'R16_EXCESSIVE_ENTRANCE_DURATION', 'R17_INFINITE_ATTENTION_ANIMATION',
    'P07_RENDER_BLOCKING_WEB_FONT',
  ]) {
    assert.ok(codes.has(code), `CLI missed ${code} in ${[...codes]}`);
    assert.ok(codesDsh.has(code), `DSH missed ${code} in ${[...codesDsh]}`);
  }

  const c1 = cliEngine.auditTarget(cleanFile);
  const c2 = dshPlugin.auditTarget(cleanFile);
  assert.equal(c1.verdict, 'PASS');
  assert.equal(c1.score, 100);
  assert.equal(c2.score, 100);

  // Shorthand decimal (.5s) + Tailwind duration-[900ms] must NOT false-positive, while arbitrary durations + adversarial traps MUST fire identically in CLI & DSH
  const edgeOkFile = path.join(tmpDir, 'edge_ok.html');
  fs.writeFileSync(edgeOkFile, CLEAN_HTML.replace('a { color: var(--accent);', '@keyframes s { from { opacity: 0.9; transform: translateY(8px); } to { opacity: 1; transform: none; } }\n.x { animation: s .5s cubic-bezier(0.22, 1, 0.36, 1) both; }\n.y { animation-name: s; animation-duration: .35s; }\na { color: var(--accent);').replace('<h1>', '<h1 class="duration-[900ms]">'));
  assert.equal(cliEngine.auditTarget(edgeOkFile).score, 100);
  assert.equal(dshPlugin.auditTarget(edgeOkFile).score, 100);

  const advTsx = path.join(tmpDir, 'adv_motion.tsx');
  fs.writeFileSync(advTsx, `import Lenis from '@studio-freight/lenis';\nexport default function M() { return <section className="duration-[1500ms] duration-[1.2s] transition-[width] animate-pulse"><h1 style={{ opacity: 0 }}>Bad</h1><div className="opacity-0"><p>Hidden</p></div></section>; }\n`);
  const advCli = new Set(cliEngine.auditTarget(advTsx).findings.map((f) => f.code));
  const advDsh = new Set(dshPlugin.auditTarget(advTsx).findings.map((f) => f.code));
  for (const code of ['F05_NO_REDUCED_MOTION', 'F15_INITIAL_HIDDEN_COPY', 'F16_LAYOUT_THRASHING_ANIMATION', 'F17_EXTERNAL_MOTION_LIBRARY', 'R16_EXCESSIVE_ENTRANCE_DURATION', 'R17_INFINITE_ATTENTION_ANIMATION']) {
    assert.ok(advCli.has(code), `CLI adversarial missed ${code}: ${[...advCli]}`);
    assert.ok(advDsh.has(code), `DSH adversarial missed ${code}: ${[...advDsh]}`);
  }
  const singleH1 = path.join(tmpDir, 'single_h1.html');
  fs.writeFileSync(singleH1, CLEAN_HTML.replace('<h1>', '<h1 style="opacity: 0">'));
  assert.deepEqual(cliEngine.auditTarget(singleH1).findings.map((f) => f.code), ['F15_INITIAL_HIDDEN_COPY']);
  assert.deepEqual(dshPlugin.auditTarget(singleH1).findings.map((f) => f.code), ['F15_INITIAL_HIDDEN_COPY']);

  // Scaffolds across HTML, React TSX, and Vue SFC + Tea acceptance scaffold
  for (const [fw, ext] of [['html', '.html'], ['react', '.tsx'], ['vue', '.vue']]) {
    const scf = cliEngine.buildScaffoldHtml('极简 AI 开发者暗黑官网', { framework: fw });
    assert.equal(scf.signatureMoves.length, 2);
    assert.ok(scf.html.includes('data-bc-motion-hero=') && scf.html.includes('data-bc-motion-scroll='));
    const p = path.join(tmpDir, `scaffold_${fw}${ext}`);
    fs.writeFileSync(p, scf.html, 'utf8');
    const aud = cliEngine.auditTarget(p);
    assert.equal(aud.verdict, 'PASS', `${fw} failed: ${JSON.stringify(aud.findings)}`);
    assert.equal(aud.score, 100);
  }
  const teaScf = dshPlugin.buildScaffoldHtml('一家独立茶品牌官网，温柔治愈，东方美学', { framework: 'html' });
  assert.equal(teaScf.brand, 'guoxue-atelier');
  assert.ok(teaScf.html.includes('data-bc-motion-hero="ink-wash-reveal"') && teaScf.html.includes('data-bc-motion-scroll="rice-paper-float"'));
  const teaPath = path.join(tmpDir, 'tea_starter.html');
  fs.writeFileSync(teaPath, teaScf.html, 'utf8');
  assert.equal(cliEngine.auditTarget(teaPath).score, 100);

  // React + Tailwind v4 project redesign test
  const reactDir = path.join(tmpDir, 'react-app');
  fs.mkdirSync(path.join(reactDir, 'src', 'app'), { recursive: true });
  fs.writeFileSync(path.join(reactDir, 'src', 'app', 'globals.css'), cliEngine.buildCssTokens(brands[1], 'zh', 'tailwind-v4') + '\n@media (max-width: 768px) { .x { padding: 8px; } }\n');
  fs.writeFileSync(path.join(reactDir, 'src', 'app', 'page.tsx'), `export default function Page() { return <main className="md:p-8"><h1>实时算力账单</h1><p className="tabular-nums">2027</p><button type="button" className="focus-visible:outline-2" onClick={() => {}}>刷新</button></main>; }`);
  assert.equal(cliEngine.auditTarget(path.join(reactDir, 'src', 'app', 'page.tsx')).score, 100);
  const red = dshPlugin.redesignPlan(reactDir, { brief: '升级为 Stripe 金融工程风' });
  assert.ok(red.projectContext.stack.includes('React'));
  assert.ok(red.targetBrand.cssTokens.includes('@theme inline'));

  // All 3 real showcase examples must score 100/100 PASS
  const exAud = cliEngine.auditTarget(path.join(ROOT, 'examples'));
  assert.equal(exAud.verdict, 'PASS');
  assert.equal(exAud.score, 100);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

// 4. DSH 0.3/0.4 Cordis plugin registration & cleanup
assert.equal(dshPlugin.name, 'brandcraft-web');
assert.deepEqual(dshPlugin.inject, ['tools']);
const registeredDefs = [];
let disposedCount = 0;
let effectCleanup = null;
const mockCtx = {
  tools: {
    register(def) {
      registeredDefs.push(def);
      return () => { disposedCount++; };
    },
  },
  effect(fn) {
    effectCleanup = fn();
  },
};
const applied = dshPlugin.apply(mockCtx, { defaultLang: 'zh' });
assert.deepEqual(applied.registered, ['brandcraft_design', 'brandcraft_audit']);
assert.equal(registeredDefs.length, 2);
const out = await registeredDefs[0].execute({ action: 'tokens', brand: 'linear-obsidian', target: 'tailwind-v4' });
assert.ok(out.css.includes('@theme inline'));
assert.equal(typeof effectCleanup, 'function');
effectCleanup();
assert.equal(disposedCount, 2);

console.log('ALL NODE & DSH BRANDCRAFT v1.3.0 TESTS PASSED (4/4 test suites: 48 signature motions, mood+domain routing, 41 rules, React/Vue/Tailwind, 5-item checklist & 3 examples verified).');
