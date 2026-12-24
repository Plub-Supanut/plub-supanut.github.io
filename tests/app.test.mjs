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

test('formatRelativeThaiDate formats today, yesterday, days ago, and older dates', () => {
  const now = Date.parse('2026-12-24T12:00:00Z');
  assert.equal(app.formatRelativeThaiDate('', now), '');
  assert.equal(app.formatRelativeThaiDate('not-a-date', now), '');
  assert.equal(app.formatRelativeThaiDate('2026-12-24T08:00:00Z', now), 'วันนี้');
  assert.equal(app.formatRelativeThaiDate('2026-12-23T11:00:00Z', now), 'เมื่อวาน');
  assert.equal(app.formatRelativeThaiDate('2026-12-19T12:00:00Z', now), '5 วันก่อน');
  const older = app.formatRelativeThaiDate('2026-10-01T12:00:00Z', now);
  assert.ok(older.length > 0 && !older.includes('วันก่อน'), `expected short Thai date, got "${older}"`);
});

test('latestIso chooses the newer timestamp between pushed_at and updated_at', () => {
  assert.equal(
    app.latestIso({ pushed_at: '2026-12-20T00:00:00Z', updated_at: '2026-12-18T00:00:00Z' }),
    '2026-12-20T00:00:00Z'
  );
  assert.equal(
    app.latestIso({ pushed_at: '2026-12-10T00:00:00Z', updated_at: '2026-12-22T00:00:00Z' }),
    '2026-12-22T00:00:00Z'
  );
  assert.equal(app.latestIso({}), '');
});

test('pagesUrl derives root user site and project site URLs', () => {
  assert.equal(app.pagesUrl('Plub-Supanut', 'plub-supanut.github.io'), 'https://plub-supanut.github.io/');
  assert.equal(app.pagesUrl('Plub-Supanut', 'elective-guide'), 'https://plub-supanut.github.io/elective-guide/');
});

test('resolveLink handles homepage, cache hit, has_pages false, Pages API 200, Pages API 404 + has_pages true, and non-web', async () => {
  const makeDeps = (initialCache = {}, probeResult = '') => {
    const store = new Map(Object.entries(initialCache));
    let probed = 0;
    return {
      owner: 'Plub-Supanut',
      getCached: (name) => (store.has(name) ? store.get(name) : null),
      setCached: (name, url) => store.set(name, url || ''),
      probePages: async () => {
        probed += 1;
        return probeResult;
      },
      get probed() { return probed; },
      store,
    };
  };

  // 1. homepage present
  const d1 = makeDeps();
  const r1 = await app.resolveLink({ name: 'a', homepage: '  https://example.com/app  ', html_url: 'https://github.com/Plub-Supanut/a', has_pages: true }, d1);
  assert.deepEqual(r1, { href: 'https://example.com/app', live: true });
  assert.equal(d1.probed, 0);

  // 2. sessionStorage cache hit (live and empty)
  const d2 = makeDeps({ cachedLive: 'https://cached.example/', cachedEmpty: '' });
  assert.deepEqual(await app.resolveLink({ name: 'cachedLive', homepage: '', html_url: 'https://github.com/Plub-Supanut/cachedLive' }, d2), { href: 'https://cached.example/', live: true });
  assert.deepEqual(await app.resolveLink({ name: 'cachedEmpty', homepage: '', html_url: 'https://github.com/Plub-Supanut/cachedEmpty' }, d2), { href: 'https://github.com/Plub-Supanut/cachedEmpty', live: false });
  assert.equal(d2.probed, 0);

  // 3. has_pages: false skips probe
  const d3 = makeDeps();
  assert.deepEqual(await app.resolveLink({ name: 'cli', homepage: null, has_pages: false, html_url: 'https://github.com/Plub-Supanut/cli' }, d3), { href: 'https://github.com/Plub-Supanut/cli', live: false });
  assert.equal(d3.probed, 0);
  assert.equal(d3.store.get('cli'), '');

  // 4. Pages API 200 html_url
  const d4 = makeDeps({}, 'https://plub-supanut.github.io/demo/');
  assert.deepEqual(await app.resolveLink({ name: 'demo', homepage: '', has_pages: true, html_url: 'https://github.com/Plub-Supanut/demo' }, d4), { href: 'https://plub-supanut.github.io/demo/', live: true });
  assert.equal(d4.probed, 1);
  assert.equal(d4.store.get('demo'), 'https://plub-supanut.github.io/demo/');

  // 5. Pages API 404 ('') + has_pages: true derives standard URL
  const d5 = makeDeps({}, '');
  assert.deepEqual(await app.resolveLink({ name: 'hidden-pages', homepage: '', has_pages: true, html_url: 'https://github.com/Plub-Supanut/hidden-pages' }, d5), { href: 'https://plub-supanut.github.io/hidden-pages/', live: true });
  assert.equal(d5.probed, 1);
  assert.equal(d5.store.get('hidden-pages'), 'https://plub-supanut.github.io/hidden-pages/');

  // 6. Pages API 404 ('') + unknown has_pages falls back to GitHub
  const d6 = makeDeps({}, '');
  assert.deepEqual(await app.resolveLink({ name: 'no-site', homepage: '', html_url: 'https://github.com/Plub-Supanut/no-site' }, d6), { href: 'https://github.com/Plub-Supanut/no-site', live: false });
  assert.equal(d6.store.get('no-site'), '');

  // 7. Transient probe error (null) does not poison cache
  const d7 = makeDeps({}, null);
  assert.deepEqual(await app.resolveLink({ name: 'flaky', homepage: '', html_url: 'https://github.com/Plub-Supanut/flaky' }, d7), { href: 'https://github.com/Plub-Supanut/flaky', live: false });
  assert.equal(d7.store.has('flaky'), false);
});

test('filterAndSortRepos removes forks and archived repos and sorts by latestIso descending', () => {
  const repos = [
    { name: 'old', fork: false, archived: false, pushed_at: '2026-10-01T00:00:00Z' },
    { name: 'forked', fork: true, archived: false, pushed_at: '2026-12-24T00:00:00Z' },
    { name: 'archived', fork: false, archived: true, pushed_at: '2026-12-24T00:00:00Z' },
    { name: 'newest', fork: false, archived: false, pushed_at: '2026-12-22T00:00:00Z' },
    { name: 'updated-newer', fork: false, archived: false, pushed_at: '2026-12-01T00:00:00Z', updated_at: '2026-12-23T00:00:00Z' },
  ];
  assert.deepEqual(app.filterAndSortRepos(repos).map((r) => r.name), ['updated-newer', 'newest', 'old']);
});

test('selectLatestRepo skips self repo unless it is the only item', () => {
  const selfItem = { repo: { name: 'plub-supanut.github.io' }, link: { href: 'https://plub-supanut.github.io/', live: true } };
  const otherItem = { repo: { name: 'mt5-ai-performance' }, link: { href: 'https://plub-supanut.github.io/mt5-ai-performance/', live: true } };
  assert.equal(app.selectLatestRepo([selfItem, otherItem], 'plub-supanut.github.io'), otherItem);
  assert.equal(app.selectLatestRepo([selfItem], 'plub-supanut.github.io'), selfItem);
  assert.equal(app.selectLatestRepo([], 'plub-supanut.github.io'), null);
});

test('buildCommandEntries deduplicates pinned repos while preserving repoUrl and keeps non-pinned repos', () => {
  const pinned = [
    { key: '1', group: 'finance', title: 'PLUB:Portfolio', description: 'พอร์ต', href: 'https://plub-terminal.cloud.run/', badge: 'PRIVATE', repo: '', repoUrl: '' },
    { key: '3', group: 'finance', title: 'MT5 AI Performance', description: 'เทรด', href: 'https://plub-supanut.github.io/mt5-ai-performance/', badge: '', repo: 'Plub-Supanut/mt5-ai-performance', repoUrl: 'https://github.com/Plub-Supanut/mt5-ai-performance' },
  ];
  const repos = [
    { repo: { name: 'mt5-ai-performance', full_name: 'Plub-Supanut/mt5-ai-performance', description: 'dup', html_url: 'https://github.com/Plub-Supanut/mt5-ai-performance', language: 'HTML' }, link: { href: 'https://plub-supanut.github.io/mt5-ai-performance/', live: true } },
    { repo: { name: 'plub-standard', full_name: 'Plub-Supanut/plub-standard', description: 'มาตรฐานกลาง', html_url: 'https://github.com/Plub-Supanut/plub-standard', language: null }, link: { href: 'https://github.com/Plub-Supanut/plub-standard', live: false } },
    { repo: { name: 'plub-supanut.github.io', full_name: 'Plub-Supanut/plub-supanut.github.io', description: 'หน้าแรก', html_url: 'https://github.com/Plub-Supanut/plub-supanut.github.io', language: 'HTML' }, link: { href: 'https://plub-supanut.github.io/', live: true } },
  ];
  const entries = app.buildCommandEntries(pinned, repos);
  assert.deepEqual(
    entries.map((e) => `${e.section}:${e.title}`),
    ['PINNED:PLUB:Portfolio', 'PINNED:MT5 AI Performance', 'REPOSITORIES:plub-standard', 'REPOSITORIES:plub-supanut.github.io']
  );
  assert.equal(entries[1].repoUrl, 'https://github.com/Plub-Supanut/mt5-ai-performance');
  assert.equal(entries[2].live, false);
  assert.equal(entries[2].repoUrl, 'https://github.com/Plub-Supanut/plub-standard');
});

test('rankSearchEntries ranks prefix matches ahead of substring and metadata matches', () => {
  const entries = [
    { section: 'REPOSITORIES', title: 'alpha-notes', description: 'guide about ecg waveforms', keywords: '', language: 'HTML' },
    { section: 'PINNED', title: 'ECG Field Guide', description: 'ทวนเกณฑ์ ECG 9 บทเรียน', keywords: 'cardiology', language: '' },
    { section: 'REPOSITORIES', title: 'my-ecg-tool', description: 'helper', keywords: '', language: 'JavaScript' },
  ];
  assert.deepEqual(app.rankSearchEntries(entries, '').map((e) => e.title), ['alpha-notes', 'ECG Field Guide', 'my-ecg-tool']);
  assert.deepEqual(app.rankSearchEntries(entries, 'ecg').map((e) => e.title), ['ECG Field Guide', 'my-ecg-tool', 'alpha-notes']);
  assert.deepEqual(app.rankSearchEntries(entries, 'ทวนเกณฑ์').map((e) => e.title), ['ECG Field Guide']);
  assert.deepEqual(app.rankSearchEntries(entries, 'javascript').map((e) => e.title), ['my-ecg-tool']);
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
