import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
const app = require('../assets/app.js');

test('esc escapes HTML special characters and handles nullish input', () => {
  assert.equal(app.esc(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  assert.equal(app.esc(null), '');
  assert.equal(app.esc(undefined), '');
  assert.equal(app.esc(42), '42');
});

test('legacy GitHub API helpers are removed', () => {
  assert.equal(app.resolveLink, undefined);
  assert.equal(app.selectLatestRepo, undefined);
  assert.equal(app.filterAndSortRepos, undefined);
  assert.equal(app.pagesUrl, undefined);
});

test('buildCommandEntries maps pinned items to 01 / FINANCE and 02 / MEDICAL sections and preserves metadata', () => {
  const pinned = [
    { key: '1', group: 'finance', title: 'PLUB:Portfolio', description: 'พอร์ตส่วนตัว', href: 'https://plub-terminal.cloud.run/', badge: 'PRIVATE', keywords: 'portfolio', repo: '', repoUrl: '' },
    { key: '3', group: 'finance', title: 'MT5 AI Performance', description: 'เทรด', href: 'https://plub-supanut.github.io/mt5-ai-performance/', badge: '', keywords: 'mt5', repo: 'Plub-Supanut/mt5-ai-performance', repoUrl: 'https://github.com/Plub-Supanut/mt5-ai-performance' },
    { key: '4', group: 'medical', title: 'ECG Field Guide', description: 'คลื่นไฟฟ้าหัวใจ', href: 'https://plub-supanut.github.io/ecg/', badge: '', keywords: 'ecg', repo: '', repoUrl: '' },
    { key: '8', group: 'other', title: 'Extra Tool', description: 'อื่น ๆ', href: 'https://example.com/', badge: '', keywords: '', repo: '', repoUrl: '' },
  ];
  const entries = app.buildCommandEntries(pinned);
  assert.deepEqual(
    entries.map((e) => `${e.section}:${e.title}`),
    [
      '01 / FINANCE:PLUB:Portfolio',
      '01 / FINANCE:MT5 AI Performance',
      '02 / MEDICAL:ECG Field Guide',
      'PINNED:Extra Tool',
    ]
  );
  assert.equal(entries[0].key, '1');
  assert.equal(entries[0].badge, 'PRIVATE');
  assert.equal(entries[0].description, 'พอร์ตส่วนตัว');
  assert.equal(entries[0].href, 'https://plub-terminal.cloud.run/');
  assert.equal(entries[0].keywords, 'portfolio');
  assert.equal(entries[1].repoUrl, 'https://github.com/Plub-Supanut/mt5-ai-performance');
});

test('rankSearchEntries ranks prefix matches ahead of substring, keyword/group, and description matches', () => {
  const entries = [
    { section: '02 / MEDICAL', group: 'medical', title: 'Elective Guide', description: 'ข้อมูล elective 117 สถานที่', keywords: 'mdcu hospital' },
    { section: '01 / FINANCE', group: 'finance', title: 'PLUB:Portfolio', description: 'แดชบอร์ดพอร์ตการลงทุนส่วนตัว', keywords: 'portfolio ecg-note' },
    { section: '02 / MEDICAL', group: 'medical', title: 'ECG Field Guide', description: 'ทวนเกณฑ์ ECG 9 บทเรียน', keywords: 'cardiology' },
    { section: '02 / MEDICAL', group: 'medical', title: 'My ECG Helper', description: 'guide', keywords: '' },
  ];
  assert.deepEqual(app.rankSearchEntries(entries, '').map((e) => e.title), ['Elective Guide', 'PLUB:Portfolio', 'ECG Field Guide', 'My ECG Helper']);
  assert.deepEqual(app.rankSearchEntries(entries, 'ecg').map((e) => e.title), ['ECG Field Guide', 'My ECG Helper', 'PLUB:Portfolio']);
  assert.deepEqual(app.rankSearchEntries(entries, 'พอร์ต').map((e) => e.title), ['PLUB:Portfolio']);
  assert.deepEqual(app.rankSearchEntries(entries, 'cardiology').map((e) => e.title), ['ECG Field Guide']);
  assert.deepEqual(app.rankSearchEntries(entries, 'finance').map((e) => e.title), ['PLUB:Portfolio']);
  assert.deepEqual(app.rankSearchEntries(entries, 'zzz-none'), []);
});

test('theme helpers cycle auto -> light -> dark -> auto and resolve effective theme', () => {
  assert.equal(app.nextThemeMode('auto'), 'light');
  assert.equal(app.nextThemeMode('light'), 'dark');
  assert.equal(app.nextThemeMode('dark'), 'auto');
  assert.equal(app.nextThemeMode('invalid'), 'light');

  assert.equal(app.resolveEffectiveTheme('auto', true), 'dark');
  assert.equal(app.resolveEffectiveTheme('auto', false), 'light');
  assert.equal(app.resolveEffectiveTheme('light', true), 'light');
  assert.equal(app.resolveEffectiveTheme('dark', false), 'dark');
});

test('shouldIgnoreShortcutEvent guards modifiers, open dialog, and editable elements', () => {
  assert.equal(app.shouldIgnoreShortcutEvent({ dialogOpen: false, ctrlKey: false, metaKey: false, altKey: false, tagName: 'BODY', isContentEditable: false }), false);
  assert.equal(app.shouldIgnoreShortcutEvent({ dialogOpen: true, ctrlKey: false, metaKey: false, altKey: false, tagName: 'BODY', isContentEditable: false }), true);
  assert.equal(app.shouldIgnoreShortcutEvent({ dialogOpen: false, ctrlKey: true, metaKey: false, altKey: false, tagName: 'BODY', isContentEditable: false }), true);
  assert.equal(app.shouldIgnoreShortcutEvent({ dialogOpen: false, ctrlKey: false, metaKey: true, altKey: false, tagName: 'BODY', isContentEditable: false }), true);
  assert.equal(app.shouldIgnoreShortcutEvent({ dialogOpen: false, ctrlKey: false, metaKey: false, altKey: true, tagName: 'BODY', isContentEditable: false }), true);
  assert.equal(app.shouldIgnoreShortcutEvent({ dialogOpen: false, ctrlKey: false, metaKey: false, altKey: false, tagName: 'INPUT', isContentEditable: false }), true);
  assert.equal(app.shouldIgnoreShortcutEvent({ dialogOpen: false, ctrlKey: false, metaKey: false, altKey: false, tagName: 'textarea', isContentEditable: false }), true);
  assert.equal(app.shouldIgnoreShortcutEvent({ dialogOpen: false, ctrlKey: false, metaKey: false, altKey: false, tagName: 'SELECT', isContentEditable: false }), true);
  assert.equal(app.shouldIgnoreShortcutEvent({ dialogOpen: false, ctrlKey: false, metaKey: false, altKey: false, tagName: 'DIV', isContentEditable: true }), true);
});
