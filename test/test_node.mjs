#!/usr/bin/env node
/**
 * Zero-dependency Node.js test suite for BrandCraft:
 * - CommonJS DSH 0.3/0.4 plugin entry (index.js)
 * - ESM CLI engine (skills/brandcraft/scripts/brandcraft.mjs)
 * - 12 brand archetypes, CJK calibration, 32-rule sloplint, and DSH Cordis registration
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import * as cliEngine from '../skills/brandcraft/scripts/brandcraft.mjs';

const require = createRequire(import.meta.url);
const dshPlugin = require('../index.js');

const SLOPPY_HTML = `<!DOCTYPE html>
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
</html>`;

const CLEAN_HTML = `<!DOCTYPE html>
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
</html>`;

// 1. Brands count
assert.equal(cliEngine.loadBrands().length, 12);
assert.equal(dshPlugin.loadBrands().length, 12);

// 2. Auto-matching parity
const matchCases = [
  ['帮我做一个精品咖啡馆官网', 'aesop-editorial', 'zh'],
  ['做一个像 Linear 一样的 AI 开发者工具暗黑官网', 'linear-obsidian', 'zh'],
  ['新中式茶品牌与非遗瓷器美学官网', 'guoxue-atelier', 'zh'],
  ['做一个数据统计后台管理系统看板', 'console-precision', 'zh'],
  ['minimalist swiss design studio portfolio and resume', 'swiss-editorial', 'en'],
  ['flagship wireless headphone hardware launch page', 'apple-gallery', 'en'],
];
for (const [brief, expId, expLang] of matchCases) {
  const r1 = cliEngine.matchBrand(brief);
  const r2 = dshPlugin.matchBrand(brief);
  assert.equal(r1.selected.id, expId);
  assert.equal(r2.selected.id, expId);
  assert.equal(r1.language, expLang);
}

// 3. Audit parity on sloppy vs clean HTML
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
  assert.ok(s1.score <= 20);
  assert.equal(s1.score, s2.score);

  const c1 = cliEngine.auditTarget(cleanFile);
  const c2 = dshPlugin.auditTarget(cleanFile);
  assert.equal(c1.verdict, 'PASS');
  assert.equal(c1.score, 100);
  assert.equal(c2.score, 100);
  assert.equal(c1.grade, 'S');

  // 3b. Scaffold generates 100/100 Grade S HTML for both CLI & DSH
  const scf1 = cliEngine.buildScaffoldHtml('极简 AI 开发者暗黑官网');
  const scfFile = path.join(tmpDir, 'scaffold.html');
  fs.writeFileSync(scfFile, scf1.html, 'utf8');
  const scfAud = cliEngine.auditTarget(scfFile);
  assert.equal(scfAud.verdict, 'PASS');
  assert.equal(scfAud.score, 100);

  // 3c. Redesign combines sloppy audit + target brand match
  const red1 = dshPlugin.redesignPlan(slopFile, { brief: '精品咖啡馆官网' });
  assert.equal(red1.currentVerdict, 'FAIL');
  assert.equal(red1.targetBrand.selected.id, 'aesop-editorial');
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
const out = await registeredDefs[0].execute({ action: 'match', brief: '新中式茶品牌' });
assert.equal(out.selected.id, 'guoxue-atelier');
assert.ok(registeredDefs[0].render(out).includes('Guoxue Atelier'));
assert.equal(typeof effectCleanup, 'function');
effectCleanup();
assert.equal(disposedCount, 2);

console.log('ALL NODE & DSH BRANDCRAFT TESTS PASSED (4/4 groups).');
