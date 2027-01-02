#!/usr/bin/env node
/**
 * Comprehensive zero-dependency Node.js test suite for BrandCraft v1.1.0:
 * - CommonJS DSH 0.2/0.3/0.4 plugin entry (index.js)
 * - ESM CLI engine (skills/brandcraft/scripts/brandcraft.mjs)
 * - 12 WCAG-AA verified brand systems, word-boundary matching, 36-rule sloplint,
 *   Tailwind v4/v3 tokens, HTML/React/Vue scaffolds, project-aware redesign, and DSH registration.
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
<style>
html, body { overflow-x: hidden; width: 100vw; font-family: 'Inter', sans-serif; line-height: 1.3; letter-spacing: -0.05em; }
.hero { background: linear-gradient(135deg, #6366f1, #8b5cf6); transition: all 0.3s; }
.hero h1 { background: linear-gradient(90deg, #6366f1, #06b6d4); -webkit-background-clip: text; }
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

// 1. Brands count & --accent-ink presence
const brands = cliEngine.loadBrands();
assert.equal(brands.length, 12);
assert.equal(dshPlugin.loadBrands().length, 12);
for (const b of brands) {
  assert.ok(b.tokens.accentInk, `Missing accentInk in ${b.id}`);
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
assert.equal(cliEngine.VISUAL_CHECKLIST.length, 4);
assert.equal(dshPlugin.VISUAL_CHECKLIST.length, 4);
assert.ok(cliEngine.renderVerifyMd({ available: false, reason: 'skip', visualChecklist: cliEngine.VISUAL_CHECKLIST }).includes('切脸'));

for (const rel of ['package.json', 'plugin.json', '.claude-plugin/plugin.json', 'skills/brandcraft/references/brands.json']) {
  const parsed = JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
  assert.equal(parsed.version, '1.2.0', `${rel} version mismatch`);
}
assert.ok(fs.readFileSync(path.join(ROOT, 'skills/brandcraft/SKILL.md'), 'utf8').includes('version: "1.2.0"'));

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
  assert.equal(s1.rulesChecked, 36);
  assert.equal(s1.score, 0);
  assert.equal(s1.score, s2.score);
  const codes = new Set(s1.findings.map((f) => f.code));
  for (const code of [
    'F01_PURPLE_SLOP_GRADIENT', 'F02_EMOJI_UI_ICON', 'F03_TRANSITION_ALL', 'F04_OVERFLOW_HIDDEN_OR_100VW',
    'F14_BROKEN_LOCAL_ASSET_OR_HIDDEN_CONTENT', 'R03_THREE_COLUMN_ICON_CARD_GRID', 'R04_SPLIT_HERO_KPI_STRIP',
    'R13_BOUNCY_OR_SLOPPY_MOTION', 'P07_RENDER_BLOCKING_WEB_FONT',
  ]) {
    assert.ok(codes.has(code), `Expected ${code} in ${[...codes]}`);
  }

  const c1 = cliEngine.auditTarget(cleanFile);
  const c2 = dshPlugin.auditTarget(cleanFile);
  assert.equal(c1.verdict, 'PASS');
  assert.equal(c1.score, 100);
  assert.equal(c2.score, 100);

  // Scaffolds across HTML, React TSX, and Vue SFC
  for (const [fw, ext] of [['html', '.html'], ['react', '.tsx'], ['vue', '.vue']]) {
    const scf = cliEngine.buildScaffoldHtml('极简 AI 开发者暗黑官网', { framework: fw });
    const p = path.join(tmpDir, `scaffold_${fw}${ext}`);
    fs.writeFileSync(p, scf.html, 'utf8');
    const aud = cliEngine.auditTarget(p);
    assert.equal(aud.verdict, 'PASS', `${fw} failed: ${JSON.stringify(aud.findings)}`);
    assert.equal(aud.score, 100);
  }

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

console.log('ALL NODE & DSH BRANDCRAFT v1.2.0 TESTS PASSED (4/4 test suites: mood matching + reasons, 36 rules, React/Vue/Tailwind, checklist & 3 examples verified).');
