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

test('isLauncherShortcutKey accepts 0-9 and rejects out-of-range keys', () => {
  for (let i = 0; i <= 9; i += 1) {
    assert.equal(app.isLauncherShortcutKey(String(i)), true, `expected ${i} to be valid`);
  }
  for (const invalid of ['10', '11', 'a', '/', '', null, undefined]) {
    assert.equal(app.isLauncherShortcutKey(invalid), false, `expected ${String(invalid)} to be invalid`);
  }
});

test('buildCommandEntries maps pinned items to 01 / FINANCE and 02 / MEDICAL sections and preserves metadata', () => {
  const pinned = [
    { key: '1', group: 'finance', title: 'PLUB:Portfolio', description: 'พอร์ตส่วนตัว', href: 'https://plub-terminal.cloud.run/', badge: 'PRIVATE', keywords: 'portfolio', repo: '', repoUrl: '' },
    { key: '3', group: 'finance', title: 'MT5 AI Performance', description: 'เทรด', href: 'https://plub-supanut.github.io/mt5-ai-performance/', badge: '', keywords: 'mt5', repo: 'Plub-Supanut/mt5-ai-performance', repoUrl: 'https://github.com/Plub-Supanut/mt5-ai-performance' },
    { key: '4', group: 'medical', title: 'ECG Field Guide', description: 'คลื่นไฟฟ้าหัวใจ', href: 'https://plub-supanut.github.io/ecg/', badge: '', keywords: 'ecg', repo: '', repoUrl: '' },
    { key: '8', group: 'medical', title: 'MDCU EBM 3000502', description: 'แพลตฟอร์มติวสอบ EBM 3000502 ปี 5', href: 'https://ebm-3000502-master-dkeewpkxua-de.a.run.app/', badge: '', keywords: 'ebm 3000502', repo: '', repoUrl: '' },
    { key: '9', group: 'medical', title: 'OB/GYN Exam Prep', description: 'คลังฝึกทำข้อสอบ OB/GYN สำหรับนิสิตแพทย์ปี 4', href: 'https://obgyn-prep.cloud.run/', badge: '', keywords: 'obgyn mcq meq', repo: '', repoUrl: '' },
    { key: '0', group: 'medical', title: 'ICC & Clinical Ethics 2569', description: 'คู่มือ ICC & Clinical Ethics 2569', href: 'https://plub-supanut.github.io/mdcu-icc-2569/', badge: '', keywords: 'icc clinical ethics', repo: 'Plub-Supanut/mdcu-icc-2569', repoUrl: 'https://github.com/Plub-Supanut/mdcu-icc-2569' },
    { key: 'x', group: 'other', title: 'Extra Tool', description: 'อื่น ๆ', href: 'https://example.com/', badge: '', keywords: '', repo: '', repoUrl: '' },
  ];
  const entries = app.buildCommandEntries(pinned);
  assert.deepEqual(
    entries.map((e) => `${e.section}:${e.title}`),
    [
      '01 / FINANCE:PLUB:Portfolio',
      '01 / FINANCE:MT5 AI Performance',
      '02 / MEDICAL:ECG Field Guide',
      '02 / MEDICAL:MDCU EBM 3000502',
      '02 / MEDICAL:OB/GYN Exam Prep',
      '02 / MEDICAL:ICC & Clinical Ethics 2569',
      'PINNED:Extra Tool',
    ]
  );
  assert.equal(entries[0].key, '1');
  assert.equal(entries[0].badge, 'PRIVATE');
  assert.equal(entries[1].repoUrl, 'https://github.com/Plub-Supanut/mt5-ai-performance');
  assert.equal(entries[3].key, '8');
  assert.equal(entries[4].href, 'https://obgyn-prep.cloud.run/');
  assert.equal(entries[5].key, '0');
  assert.equal(entries[5].section, '02 / MEDICAL');
  assert.equal(entries[5].repoUrl, 'https://github.com/Plub-Supanut/mdcu-icc-2569');
});

test('rankSearchEntries ranks prefix matches ahead of substring, keyword/group, and description matches', () => {
  const entries = [
    { section: '02 / MEDICAL', group: 'medical', title: 'Elective Guide', description: 'ข้อมูล elective 117 สถานที่', keywords: 'mdcu hospital' },
    { section: '01 / FINANCE', group: 'finance', title: 'PLUB:Portfolio', description: 'แดชบอร์ดพอร์ตการลงทุนส่วนตัว', keywords: 'portfolio ecg-note' },
    { section: '02 / MEDICAL', group: 'medical', title: 'ECG Field Guide', description: 'ทวนเกณฑ์ ECG 9 บทเรียน', keywords: 'cardiology' },
    { section: '02 / MEDICAL', group: 'medical', title: 'My ECG Helper', description: 'guide', keywords: '' },
    { section: '02 / MEDICAL', group: 'medical', title: 'MDCU EBM 3000502', description: 'ข้อสอบจำลอง 14 บล็อคตาม blueprint', keywords: 'ebm 3000502 ac72' },
    { section: '02 / MEDICAL', group: 'medical', title: 'OB/GYN Exam Prep', description: 'คลังฝึกทำข้อสอบ OB/GYN MCQ MEQ', keywords: 'obgyn gynecology' },
  ];
  assert.deepEqual(app.rankSearchEntries(entries, 'ecg').map((e) => e.title), ['ECG Field Guide', 'My ECG Helper', 'PLUB:Portfolio']);
  assert.deepEqual(app.rankSearchEntries(entries, 'พอร์ต').map((e) => e.title), ['PLUB:Portfolio']);
  assert.deepEqual(app.rankSearchEntries(entries, 'ebm').map((e) => e.title), ['MDCU EBM 3000502']);
  assert.deepEqual(app.rankSearchEntries(entries, 'obgyn').map((e) => e.title), ['OB/GYN Exam Prep']);
  assert.deepEqual(app.rankSearchEntries(entries, 'ข้อสอบ').map((e) => e.title), ['MDCU EBM 3000502', 'OB/GYN Exam Prep']);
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
