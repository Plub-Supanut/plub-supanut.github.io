#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CORE_ONLY = process.argv.includes('--core-only');

const CORE_FILES = [
  'index.html',
  '404.html',
  'assets/styles.css',
  'assets/app.js',
  'assets/logo-mark.svg',
  'assets/favicon.svg',
  'assets/logo-mark-transparent.svg',
  'site.webmanifest',
  'ecg/index.html',
  '.nojekyll',
  'robots.txt',
  '.github/scripts/link-guard.sh',
  '.github/workflows/link-guard.yml',
  '.github/workflows/pages.yml',
];

const STANDARD_FILES = [
  '.github/workflows/ci.yml',
  'docs/DESIGN.md',
  'CHANGELOG.md',
  'docs/releases/TEMPLATE.md',
  'docs/releases/v2.0.0.md',
  'docs/releases/v2.0.1.md',
  'docs/releases/v2.1.0.md',
  'docs/releases/v2.2.0.md',
  '.gitignore',
  '.gitattributes',
  '.editorconfig',
  '.github/ISSUE_TEMPLATE/bug_report.yml',
  '.github/ISSUE_TEMPLATE/config.yml',
  '.github/PULL_REQUEST_TEMPLATE.md',
  'assets/preview.png',
  'assets/social-preview.png',
];

const EXPECTED_LAUNCHERS = [
  { key: '1', title: 'PLUB:Portfolio', group: 'finance' },
  { key: '2', title: 'Portfolio SSOT', group: 'finance' },
  { key: '3', title: 'MT5 AI Performance', group: 'finance' },
  { key: '4', title: 'ECG Field Guide', group: 'medical' },
  { key: '5', title: 'Elective Guide', group: 'medical' },
  { key: '6', title: 'ER &amp; Trauma 2569', group: 'medical' },
  { key: '7', title: 'MedUMORE Challenge Mentor', group: 'medical' },
  { key: '8', title: 'MDCU EBM 3000502', group: 'medical' },
  { key: '9', title: 'OB/GYN Exam Prep', group: 'medical' },
  { key: '0', title: 'ICC &amp; Clinical Ethics 2569', group: 'medical' },
];

const REQUIRED_IDS = [
  'cmdDialog',
  'cmdInput',
  'cmdResults',
  'cmdTrigger',
  'themeToggle',
  'shortcutStatus',
];

const FORBIDDEN_INDEX_TOKENS = [
  'latestStrip',
  'repoFilter',
  'repoList',
  'repoCount',
  '03</span> / REPOSITORIES',
  '04</span> / ABOUT',
];

const FORBIDDEN_APPJS_TOKENS = [
  'api.github.com',
  'latestStrip',
  'repoList',
];

const errors = [];
const fail = (msg) => errors.push(msg);
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));
const readText = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function checkFiles(list) {
  for (const rel of list) {
    if (!exists(rel)) {
      fail(`Missing required file: ${rel}`);
    }
  }
}

function checkBrandAssets() {
  const svgs = [
    'assets/logo-mark.svg',
    'assets/favicon.svg',
    'assets/logo-mark-transparent.svg',
  ];
  for (const rel of svgs) {
    if (!exists(rel)) continue;
    const content = readText(rel);
    if (!content.includes('<svg') || !content.includes('</svg>')) {
      fail(`${rel}: invalid SVG structure`);
    }
    if (!/#D92B2B/i.test(content)) {
      fail(`${rel}: expected Swiss Vermilion #D92B2B`);
    }
    if (/#8B1E31/i.test(content)) {
      fail(`${rel}: contains legacy crimson #8B1E31`);
    }
  }

  if (exists('site.webmanifest')) {
    try {
      const manifest = JSON.parse(readText('site.webmanifest'));
      if (String(manifest.theme_color || '').toUpperCase() !== '#D92B2B') {
        fail(`site.webmanifest: theme_color must be #D92B2B (got ${manifest.theme_color})`);
      }
      if (String(manifest.background_color || '').toUpperCase() !== '#FAF9F7') {
        fail(`site.webmanifest: background_color must be #FAF9F7 (got ${manifest.background_color})`);
      }
    } catch (err) {
      fail(`site.webmanifest: invalid JSON (${err.message})`);
    }
  }
}

function checkIndexHtml() {
  if (!exists('index.html')) return;
  const html = readText('index.html');

  const h1Matches = html.match(/<h1\b/gi) || [];
  if (h1Matches.length !== 1) {
    fail(`index.html: expected exactly 1 <h1>, found ${h1Matches.length}`);
  }
  if (!/href=["']assets\/styles\.css["']/.test(html)) {
    fail('index.html: must link assets/styles.css');
  }
  if (!/src=["']assets\/app\.js["']/.test(html)) {
    fail('index.html: must load assets/app.js');
  }
  if (!/plub\.theme/.test(html)) {
    fail('index.html: missing anti-FOUC inline theme script referencing plub.theme');
  }
  if (!/assets\/favicon\.svg\?v=3/.test(html)) {
    fail('index.html: favicon must be cache-busted to assets/favicon.svg?v=3');
  }
  if (/\bclass=["'][^"']*\b(?:backdrop|orb(?:-[abc])?)\b/i.test(html)) {
    fail('index.html: contains legacy .backdrop or .orb class');
  }

  for (const token of FORBIDDEN_INDEX_TOKENS) {
    if (html.includes(token)) {
      fail(`index.html: contains removed token "${token}"`);
    }
  }
  if (!html.includes('03</span> / ABOUT')) {
    fail('index.html: expected footer section renumbered to 03</span> / ABOUT');
  }
  if (!html.includes('07 tools · MDCU')) {
    fail('index.html: expected 02 / MEDICAL rail meta to say "07 tools · MDCU"');
  }
  if (!html.includes('กด 1–9, 0')) {
    fail('index.html: expected shortcut hint to say "กด 1–9, 0"');
  }

  for (const id of REQUIRED_IDS) {
    const idRe = new RegExp(`\\bid=["']${id}["']`);
    if (!idRe.test(html)) {
      fail(`index.html: missing required element #${id}`);
    }
  }

  const anchorRe = /<a\b([^>]*\bdata-launcher-item\b[^>]*)>([\s\S]*?)<\/a>/gi;
  const launchers = [];
  let match;
  while ((match = anchorRe.exec(html)) !== null) {
    const attrs = match[1];
    const body = match[2];
    const keyMatch = attrs.match(/\bdata-key=["']([^"']+)["']/);
    const groupMatch = attrs.match(/\bdata-group=["']([^"']+)["']/);
    const targetMatch = attrs.match(/\btarget=["']([^"']+)["']/);
    const relMatch = attrs.match(/\brel=["']([^"']+)["']/);
    launchers.push({
      key: keyMatch ? keyMatch[1] : null,
      group: groupMatch ? groupMatch[1] : null,
      target: targetMatch ? targetMatch[1] : null,
      rel: relMatch ? relMatch[1] : null,
      body,
    });
  }

  if (launchers.length !== EXPECTED_LAUNCHERS.length) {
    fail(`index.html: expected ${EXPECTED_LAUNCHERS.length} [data-launcher-item] anchors, found ${launchers.length}`);
  } else {
    EXPECTED_LAUNCHERS.forEach((exp, idx) => {
      const actual = launchers[idx];
      if (actual.key !== exp.key) {
        fail(`index.html: launcher #${idx + 1} expected data-key="${exp.key}", got "${actual.key}"`);
      }
      if (actual.group !== exp.group) {
        fail(`index.html: launcher key=${exp.key} expected data-group="${exp.group}", got "${actual.group}"`);
      }
      if (!actual.body.includes(exp.title)) {
        fail(`index.html: launcher key=${exp.key} missing expected title "${exp.title}"`);
      }
      if (actual.target !== '_blank') {
        fail(`index.html: launcher key=${exp.key} must have target="_blank"`);
      }
      const relTokens = (actual.rel || '').split(/\s+/);
      if (!relTokens.includes('noopener') || !relTokens.includes('noreferrer')) {
        fail(`index.html: launcher key=${exp.key} must have rel="noopener noreferrer"`);
      }
    });
  }
}

function checkAppJs() {
  if (!exists('assets/app.js')) return;
  const js = readText('assets/app.js');
  for (const token of FORBIDDEN_APPJS_TOKENS) {
    if (js.includes(token)) {
      fail(`assets/app.js: contains removed GitHub API token "${token}"`);
    }
  }
  if (!js.includes('/^[0-9]$/')) {
    fail('assets/app.js: shortcut matcher must be /^[0-9]$/ (keys 1–9 and 0)');
  }
}

function check404Html() {
  if (!exists('404.html')) return;
  const html = readText('404.html');
  if (!/href=["']\/assets\/styles\.css["']/.test(html)) {
    fail('404.html: must load /assets/styles.css');
  }
  if (!/src=["']\/assets\/logo-mark\.svg["']/.test(html)) {
    fail('404.html: must reference /assets/logo-mark.svg');
  }
  if (!/\/assets\/favicon\.svg\?v=3/.test(html)) {
    fail('404.html: favicon must be cache-busted to /assets/favicon.svg?v=3');
  }
  if (!/plub\.theme/.test(html)) {
    fail('404.html: missing anti-FOUC inline theme script referencing plub.theme');
  }
  if (!/<a\b[^>]*href=["']\/["']/.test(html)) {
    fail('404.html: missing return link to /');
  }
}

function checkSyntax() {
  if (exists('assets/app.js')) {
    try {
      execFileSync(process.execPath, ['--check', path.join(ROOT, 'assets/app.js')], { stdio: 'pipe' });
    } catch (err) {
      fail(`node --check assets/app.js failed: ${err.stderr?.toString() || err.message}`);
    }
  }
  if (exists('.github/scripts/link-guard.sh')) {
    try {
      execFileSync('bash', ['-n', path.join(ROOT, '.github/scripts/link-guard.sh')], { stdio: 'pipe' });
    } catch (err) {
      fail(`bash -n .github/scripts/link-guard.sh failed: ${err.stderr?.toString() || err.message}`);
    }
  }
}

function checkSocialPreview() {
  const rel = 'assets/social-preview.png';
  if (!exists(rel)) return;
  const buf = fs.readFileSync(path.join(ROOT, rel));
  if (buf.length >= 1048576) {
    fail(`${rel}: size ${buf.length} bytes must be < 1048576 bytes`);
  }
  const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (buf.length < 24 || !buf.subarray(0, 8).equals(pngSig)) {
    fail(`${rel}: not a valid PNG file`);
    return;
  }
  const ihdrType = buf.subarray(12, 16).toString('ascii');
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (ihdrType !== 'IHDR' || width !== 1280 || height !== 640) {
    fail(`${rel}: expected 1280x640 PNG IHDR, got ${width}x${height} (${ihdrType})`);
  }
}

checkFiles(CORE_FILES);
if (!CORE_ONLY) {
  checkFiles(STANDARD_FILES);
  checkSocialPreview();
}
checkBrandAssets();
checkIndexHtml();
checkAppJs();
check404Html();
checkSyntax();

if (errors.length > 0) {
  console.error(`check.mjs (${CORE_ONLY ? 'core-only' : 'full'}) FAILED with ${errors.length} error(s):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(`check.mjs (${CORE_ONLY ? 'core-only' : 'full'}) PASSED: all checks green.`);
