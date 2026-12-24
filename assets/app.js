(function (global) {
  'use strict';

  var OWNER = 'Plub-Supanut';
  var SELF_REPO = 'plub-supanut.github.io';
  var PAGES_CACHE_PREFIX = 'plub.pages.v2.';
  var THEME_KEY = 'plub.theme';
  var THEME_ORDER = ['auto', 'light', 'dark'];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      }[c];
    });
  }

  function formatRelativeThaiDate(iso, nowMs) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    var now = typeof nowMs === 'number' ? nowMs : Date.now();
    var days = Math.floor((now - d.getTime()) / 86400000);
    if (days <= 0) return 'วันนี้';
    if (days === 1) return 'เมื่อวาน';
    if (days < 30) return days + ' วันก่อน';
    return d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' });
  }

  function latestIso(repo) {
    if (!repo) return '';
    var p = repo.pushed_at ? Date.parse(repo.pushed_at) : 0;
    var u = repo.updated_at ? Date.parse(repo.updated_at) : 0;
    if (!p && !u) return '';
    return p >= u ? (repo.pushed_at || repo.updated_at || '') : (repo.updated_at || repo.pushed_at || '');
  }

  function pagesUrl(owner, name) {
    var host = String(owner || OWNER).toLowerCase();
    var repoName = String(name || '');
    if (repoName.toLowerCase() === host + '.github.io') {
      return 'https://' + host + '.github.io/';
    }
    return 'https://' + host + '.github.io/' + repoName + '/';
  }

  function resolveLink(repo, deps) {
    var home = String(repo.homepage || '').trim();
    if (home) return Promise.resolve({ href: home, live: true });

    var cached = deps.getCached(repo.name);
    if (cached !== null) {
      return Promise.resolve(cached ? { href: cached, live: true } : { href: repo.html_url, live: false });
    }

    if (repo.has_pages === false) {
      deps.setCached(repo.name, '');
      return Promise.resolve({ href: repo.html_url, live: false });
    }

    return deps.probePages(repo.name).then(function (url) {
      if (url) {
        deps.setCached(repo.name, url);
        return { href: url, live: true };
      }
      if (repo.has_pages === true) {
        var derived = pagesUrl(deps.owner || OWNER, repo.name);
        deps.setCached(repo.name, derived);
        return { href: derived, live: true };
      }
      if (url === '') {
        deps.setCached(repo.name, '');
      }
      return { href: repo.html_url, live: false };
    });
  }

  function filterAndSortRepos(repos) {
    return (repos || [])
      .filter(function (r) { return r && !r.fork && !r.archived; })
      .slice()
      .sort(function (a, b) {
        return (Date.parse(latestIso(b)) || 0) - (Date.parse(latestIso(a)) || 0);
      });
  }

  function selectLatestRepo(items, selfRepoName) {
    if (!items || !items.length) return null;
    var selfLower = String(selfRepoName || SELF_REPO).toLowerCase();
    for (var i = 0; i < items.length; i += 1) {
      var name = String((items[i].repo && items[i].repo.name) || '').toLowerCase();
      if (name && name !== selfLower) return items[i];
    }
    return items[0];
  }

  function buildCommandEntries(pinnedItems, repoItems) {
    var pinnedRepoKeys = new Set();
    var entries = [];

    (pinnedItems || []).forEach(function (item) {
      if (item.repo) {
        pinnedRepoKeys.add(String(item.repo).toLowerCase());
        var slashIdx = String(item.repo).indexOf('/');
        if (slashIdx !== -1) {
          pinnedRepoKeys.add(String(item.repo).slice(slashIdx + 1).toLowerCase());
        }
      }
      entries.push({
        section: 'PINNED',
        key: item.key || '',
        group: item.group || '',
        title: item.title || '',
        description: item.description || '',
        href: item.href || '',
        badge: item.badge || '',
        keywords: item.keywords || '',
        language: '',
        live: true,
        repoUrl: item.repoUrl || '',
      });
    });

    (repoItems || []).forEach(function (item) {
      var r = item.repo || {};
      var fullKey = String(r.full_name || '').toLowerCase();
      var nameKey = String(r.name || '').toLowerCase();
      if ((fullKey && pinnedRepoKeys.has(fullKey)) || (nameKey && pinnedRepoKeys.has(nameKey))) {
        return;
      }
      var link = item.link || { href: r.html_url || '', live: false };
      entries.push({
        section: 'REPOSITORIES',
        key: '',
        group: 'repo',
        title: r.name || '',
        description: r.description || 'ไม่มีคำอธิบาย',
        href: link.href || r.html_url || '',
        badge: link.live ? 'WEB' : 'GITHUB',
        keywords: Array.isArray(r.topics) ? r.topics.join(' ') : '',
        language: r.language || '',
        live: Boolean(link.live),
        repoUrl: r.html_url || '',
      });
    });

    return entries;
  }

  function rankSearchEntries(entries, query) {
    var list = entries || [];
    var term = String(query || '').trim().toLowerCase();
    if (!term) return list.slice();

    return list
      .map(function (entry, index) {
        var title = String(entry.title || '').toLowerCase();
        var desc = String(entry.description || '').toLowerCase();
        var keywords = String(entry.keywords || '').toLowerCase();
        var lang = String(entry.language || '').toLowerCase();
        var group = String(entry.group || '').toLowerCase();

        var score = 0;
        if (title.indexOf(term) === 0) score = 4;
        else if (title.indexOf(term) !== -1) score = 3;
        else if (keywords.indexOf(term) !== -1 || lang.indexOf(term) !== -1) score = 2;
        else if (desc.indexOf(term) !== -1 || group.indexOf(term) !== -1) score = 1;

        return { entry: entry, index: index, score: score };
      })
      .filter(function (item) { return item.score > 0; })
      .sort(function (a, b) {
        if (b.score !== a.score) return b.score - a.score;
        return a.index - b.index;
      })
      .map(function (item) { return item.entry; });
  }

  function nextThemeMode(mode) {
    var idx = THEME_ORDER.indexOf(mode);
    if (idx === -1) return 'light';
    return THEME_ORDER[(idx + 1) % THEME_ORDER.length];
  }

  function resolveEffectiveTheme(mode, prefersDark) {
    if (mode === 'light' || mode === 'dark') return mode;
    return prefersDark ? 'dark' : 'light';
  }

  function shouldIgnoreShortcutEvent(opts) {
    if (!opts) return true;
    if (opts.dialogOpen || opts.ctrlKey || opts.metaKey || opts.altKey) return true;
    if (opts.isContentEditable) return true;
    var tag = String(opts.tagName || '').toUpperCase();
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  }

  var exported = {
    OWNER: OWNER,
    SELF_REPO: SELF_REPO,
    PAGES_CACHE_PREFIX: PAGES_CACHE_PREFIX,
    THEME_KEY: THEME_KEY,
    esc: esc,
    formatRelativeThaiDate: formatRelativeThaiDate,
    latestIso: latestIso,
    pagesUrl: pagesUrl,
    resolveLink: resolveLink,
    filterAndSortRepos: filterAndSortRepos,
    selectLatestRepo: selectLatestRepo,
    buildCommandEntries: buildCommandEntries,
    rankSearchEntries: rankSearchEntries,
    nextThemeMode: nextThemeMode,
    resolveEffectiveTheme: resolveEffectiveTheme,
    shouldIgnoreShortcutEvent: shouldIgnoreShortcutEvent,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }

  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return;
  }

  var THEME_ICONS = {
    auto: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/><path d="M8 2.5a5.5 5.5 0 0 1 0 11z" fill="currentColor" stroke="none"/></svg>',
    light: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1"/></svg>',
    dark: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M13.2 9.8A5.5 5.5 0 0 1 6.2 2.8a5.6 5.6 0 1 0 7 7z"/></svg>',
  };

  var THEME_LABELS = { auto: 'Auto', light: 'Light', dark: 'Dark' };

  function readStorage(storage, key) {
    try { return storage.getItem(key); } catch (e) { return null; }
  }
  function writeStorage(storage, key, val) {
    try { storage.setItem(key, val); } catch (e) {}
  }

  function initTheme() {
    var toggle = document.getElementById('themeToggle');
    var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    var saved = readStorage(window.localStorage, THEME_KEY);
    var mode = THEME_ORDER.indexOf(saved) !== -1 ? saved : 'auto';

    function apply(nextMode) {
      mode = THEME_ORDER.indexOf(nextMode) !== -1 ? nextMode : 'auto';
      var effective = resolveEffectiveTheme(mode, Boolean(mq && mq.matches));
      document.documentElement.dataset.themeMode = mode;
      document.documentElement.dataset.theme = effective;

      var metas = document.querySelectorAll('meta[name="theme-color"]');
      var bg = effective === 'dark' ? '#0B0C0E' : '#FAF9F7';
      metas.forEach(function (meta) { meta.setAttribute('content', bg); });

      if (toggle) {
        var next = nextThemeMode(mode);
        toggle.innerHTML = THEME_ICONS[mode] + '<span class="util-label">' + THEME_LABELS[mode] + '</span>';
        toggle.setAttribute('aria-label', 'ธีมปัจจุบัน: ' + THEME_LABELS[mode] + ' (กดเพื่อเปลี่ยนเป็น ' + THEME_LABELS[next] + ')');
        toggle.setAttribute('title', 'Theme: ' + THEME_LABELS[mode] + ' → ' + THEME_LABELS[next]);
      }
    }

    apply(mode);

    if (toggle) {
      toggle.addEventListener('click', function () {
        var next = nextThemeMode(mode);
        writeStorage(window.localStorage, THEME_KEY, next);
        apply(next);
      });
    }

    if (mq) {
      var onChange = function () {
        if (mode === 'auto') apply('auto');
      };
      if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onChange);
      else if (typeof mq.addListener === 'function') mq.addListener(onChange);
    }
  }

  function readPinnedItems() {
    var nodes = document.querySelectorAll('[data-launcher-item]');
    var items = [];
    nodes.forEach(function (el) {
      var titleEl = el.querySelector('.launcher-title');
      var descEl = el.querySelector('.launcher-desc');
      var badgeEl = el.querySelector('.badge');
      items.push({
        key: el.dataset.key || '',
        group: el.dataset.group || '',
        title: titleEl ? titleEl.textContent.trim() : '',
        description: descEl ? descEl.textContent.trim() : '',
        href: el.href || el.getAttribute('href') || '',
        badge: badgeEl ? badgeEl.textContent.trim() : '',
        keywords: el.dataset.keywords || '',
        repo: el.dataset.repo || '',
        repoUrl: el.dataset.repoUrl || '',
      });
    });
    return items;
  }

  function showShortcutStatus(html) {
    var status = document.getElementById('shortcutStatus');
    if (!status) return;
    status.innerHTML = html;
    status.hidden = false;
    var closeBtn = status.querySelector('[data-dismiss-status]');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        status.hidden = true;
        status.innerHTML = '';
      });
    }
  }

  function openExternal(url, label) {
    if (!url) return false;
    var win = window.open(url, '_blank', 'noopener,noreferrer');
    if (!win) {
      showShortcutStatus(
        '<span>เบราว์เซอร์บล็อกแท็บใหม่ — เปิด </span>' +
        '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(label || url) + ' ↗</a>' +
        '<button type="button" class="status-close" data-dismiss-status aria-label="ปิดการแจ้งเตือน">ปิด</button>'
      );
      return false;
    }
    return true;
  }

  function initApp() {
    initTheme();

    var pinnedItems = readPinnedItems();
    var repoItems = [];
    var repoState = 'loading'; // loading | ready | error

    var latestStrip = document.getElementById('latestStrip');
    var repoCount = document.getElementById('repoCount');
    var repoFilter = document.getElementById('repoFilter');
    var repoList = document.getElementById('repoList');
    var cmdTrigger = document.getElementById('cmdTrigger');
    var cmdKbd = document.getElementById('cmdKbd');
    var railKbd = document.getElementById('railKbd');
    var cmdDialog = document.getElementById('cmdDialog');
    var cmdInput = document.getElementById('cmdInput');
    var cmdResults = document.getElementById('cmdResults');

    if (cmdKbd || railKbd) {
      var isMac = /(Mac|iPhone|iPod|iPad)/i.test(navigator.platform || navigator.userAgent || '');
      var kbdLabel = isMac ? '⌘K' : 'Ctrl K';
      if (cmdKbd) cmdKbd.textContent = kbdLabel;
      if (railKbd) railKbd.textContent = kbdLabel;
    }

    function renderLatest(items) {
      if (!latestStrip) return;
      var latest = selectLatestRepo(items, SELF_REPO);
      var prefix = '<span class="latest-prefix"><span class="latest-square" aria-hidden="true"></span>LATEST</span>';
      if (!latest) {
        latestStrip.innerHTML = prefix + '<span class="latest-empty">ยังไม่มี repo สาธารณะ</span>';
        return;
      }
      var r = latest.repo;
      var link = latest.link;
      var dateStr = formatRelativeThaiDate(latestIso(r));
      var aria = (link.live ? 'เปิดเว็บ ' : 'เปิด GitHub ') + r.name;
      var main = '<a class="latest-main" href="' + esc(link.href) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(aria) + '">' +
        '<span class="latest-name">' + esc(r.name) + '</span>' +
        (dateStr ? '<span class="latest-date">· ' + esc(dateStr) + '</span>' : '') +
        (link.live ? '' : '<span class="latest-gh-inline">GitHub ↗</span>') +
      '</a>';
      var secondary = link.live
        ? '<a class="latest-gh" href="' + esc(r.html_url) + '" target="_blank" rel="noopener noreferrer" aria-label="เปิด ' + esc(r.name) + ' บน GitHub">GitHub ↗</a>'
        : '';
      latestStrip.innerHTML = prefix + '<div class="latest-content">' + main + secondary + '</div>';
    }

    function renderRepos() {
      if (!repoList) return;
      if (repoState === 'error') {
        repoList.innerHTML = '<p class="repo-empty">โหลดรายการจาก GitHub ไม่ได้ — <a href="https://github.com/' + OWNER + '?tab=repositories" target="_blank" rel="noopener noreferrer">เปิดดูบน GitHub ↗</a></p>';
        return;
      }
      if (repoState === 'loading') {
        repoList.innerHTML = '<p class="repo-empty">กำลังโหลดรายการจาก GitHub…</p>';
        return;
      }
      var rawTerm = repoFilter ? repoFilter.value : '';
      var term = String(rawTerm || '').trim().toLowerCase();
      var filtered = repoItems.filter(function (item) {
        if (!term) return true;
        var r = item.repo;
        var hay = (r.name + ' ' + (r.description || '') + ' ' + (r.language || '')).toLowerCase();
        return hay.indexOf(term) !== -1;
      });
      if (!filtered.length) {
        repoList.innerHTML = '<p class="repo-empty">ไม่พบ repo ที่ตรงกับ "' + esc(String(rawTerm).trim()) + '"</p>';
        return;
      }
      repoList.innerHTML = filtered.map(function (item) {
        var r = item.repo;
        var link = item.link;
        var desc = r.description || 'ไม่มีคำอธิบาย';
        var dateStr = formatRelativeThaiDate(latestIso(r));
        var metaParts = [];
        if (r.language) metaParts.push(r.language);
        if (dateStr) metaParts.push(dateStr);
        var meta = metaParts.join(' · ');
        if (link.live) {
          return '<div class="repo-row">' +
            '<a class="repo-main" href="' + esc(link.href) + '" target="_blank" rel="noopener noreferrer" aria-label="เปิดเว็บ ' + esc(r.name) + '">' +
              '<div class="repo-head">' +
                '<span class="repo-name">' + esc(r.name) + '</span>' +
                (meta ? '<span class="repo-meta">' + esc(meta) + '</span>' : '') +
              '</div>' +
              '<p class="repo-desc">' + esc(desc) + '</p>' +
              '<span class="repo-arrow" aria-hidden="true">↗</span>' +
            '</a>' +
            '<a class="repo-gh" href="' + esc(r.html_url) + '" target="_blank" rel="noopener noreferrer" aria-label="เปิด ' + esc(r.name) + ' บน GitHub">GitHub ↗</a>' +
          '</div>';
        }
        return '<div class="repo-row repo-row--git">' +
          '<a class="repo-main" href="' + esc(r.html_url) + '" target="_blank" rel="noopener noreferrer" aria-label="เปิด GitHub ' + esc(r.name) + '">' +
            '<div class="repo-head">' +
              '<span class="repo-name">' + esc(r.name) + '</span>' +
              (meta ? '<span class="repo-meta">' + esc(meta) + '</span>' : '') +
            '</div>' +
            '<p class="repo-desc">' + esc(desc) + '</p>' +
            '<span class="repo-gh repo-gh--inline">GitHub ↗</span>' +
          '</a>' +
        '</div>';
      }).join('');
    }

    var activeIndex = 0;
    var currentResults = [];
    var lastFocused = null;

    function renderPalette() {
      if (!cmdResults || !cmdInput) return;
      var entries = buildCommandEntries(pinnedItems, repoItems);
      currentResults = rankSearchEntries(entries, cmdInput.value);
      if (activeIndex >= currentResults.length) activeIndex = 0;
      if (activeIndex < 0) activeIndex = Math.max(0, currentResults.length - 1);

      if (!currentResults.length) {
        cmdInput.removeAttribute('aria-activedescendant');
        cmdResults.innerHTML = '<div class="cmd-empty">ไม่พบรายการที่ตรงกับคำค้น</div>';
        return;
      }

      var html = '';
      var lastSection = '';
      currentResults.forEach(function (entry, idx) {
        if (entry.section !== lastSection) {
          lastSection = entry.section;
          html += '<div class="cmd-group-label" role="presentation">' + esc(lastSection) + '</div>';
        }
        var isSelected = idx === activeIndex;
        var keyHtml = entry.key
          ? '<span class="cmd-key" aria-hidden="true">' + esc(entry.key) + '</span>'
          : '<span class="cmd-key cmd-key--repo" aria-hidden="true">' + (entry.live ? 'W' : 'G') + '</span>';
        var tagHtml = entry.badge
          ? '<span class="badge">' + esc(entry.badge) + '</span>'
          : '';
        var ghBtn = entry.live && entry.repoUrl
          ? '<span class="cmd-dest" data-open-gh="1" title="Shift+Enter เปิด GitHub">GitHub ↗</span>'
          : '<span class="cmd-arrow" aria-hidden="true">↗</span>';

        html += '<div class="cmd-item" role="option" id="cmd-opt-' + idx + '" data-cmd-idx="' + idx + '" aria-selected="' + (isSelected ? 'true' : 'false') + '">' +
          keyHtml +
          '<div class="cmd-copy">' +
            '<div class="cmd-title-row"><span class="cmd-title">' + esc(entry.title) + '</span>' + tagHtml + '</div>' +
            '<div class="cmd-desc">' + esc(entry.description) + '</div>' +
          '</div>' +
          ghBtn +
        '</div>';
      });

      if (repoState === 'loading') {
        html += '<div class="cmd-note">กำลังโหลด GitHub repositories เพิ่มเติม…</div>';
      } else if (repoState === 'error') {
        html += '<div class="cmd-note">ไม่สามารถดึงรายการ GitHub repositories ได้ในขณะนี้</div>';
      }

      cmdResults.innerHTML = html;
      cmdInput.setAttribute('aria-activedescendant', 'cmd-opt-' + activeIndex);

      var selectedEl = cmdResults.querySelector('#cmd-opt-' + activeIndex);
      if (selectedEl && typeof selectedEl.scrollIntoView === 'function') {
        selectedEl.scrollIntoView({ block: 'nearest' });
      }
    }

    function openPalette() {
      if (!cmdDialog) return;
      if (cmdDialog.open) {
        if (cmdInput) cmdInput.focus();
        return;
      }
      lastFocused = document.activeElement;
      if (cmdInput) cmdInput.value = '';
      activeIndex = 0;
      renderPalette();
      if (typeof cmdDialog.showModal === 'function') cmdDialog.showModal();
      else cmdDialog.setAttribute('open', '');
      if (cmdInput) cmdInput.focus();
    }

    function closePalette() {
      if (!cmdDialog || !cmdDialog.open) return;
      if (typeof cmdDialog.close === 'function') cmdDialog.close();
      else cmdDialog.removeAttribute('open');
    }

    function launchPaletteEntry(idx, openGitHub) {
      var entry = currentResults[idx];
      if (!entry) return;
      var targetUrl = openGitHub && entry.repoUrl ? entry.repoUrl : entry.href;
      var label = openGitHub && entry.repoUrl ? entry.title + ' (GitHub)' : entry.title;
      closePalette();
      openExternal(targetUrl, label);
    }

    if (cmdTrigger) cmdTrigger.addEventListener('click', openPalette);

    if (cmdDialog) {
      cmdDialog.addEventListener('click', function (e) {
        if (e.target === cmdDialog) closePalette();
      });
      cmdDialog.addEventListener('close', function () {
        if (lastFocused && typeof lastFocused.focus === 'function') {
          lastFocused.focus();
        }
        lastFocused = null;
      });
    }

    if (cmdInput) {
      cmdInput.addEventListener('input', function () {
        activeIndex = 0;
        renderPalette();
      });
      cmdInput.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (currentResults.length) {
            activeIndex = (activeIndex + 1) % currentResults.length;
            renderPalette();
          }
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (currentResults.length) {
            activeIndex = (activeIndex - 1 + currentResults.length) % currentResults.length;
            renderPalette();
          }
        } else if (e.key === 'Enter') {
          e.preventDefault();
          launchPaletteEntry(activeIndex, e.shiftKey);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          closePalette();
        }
      });
    }

    if (cmdResults) {
      cmdResults.addEventListener('click', function (e) {
        var opt = e.target.closest('[data-cmd-idx]');
        if (!opt) return;
        var idx = Number(opt.getAttribute('data-cmd-idx'));
        var wantsGh = Boolean(e.target.closest('[data-open-gh]'));
        launchPaletteEntry(idx, wantsGh);
      });
      cmdResults.addEventListener('mousemove', function (e) {
        var opt = e.target.closest('[data-cmd-idx]');
        if (!opt) return;
        var idx = Number(opt.getAttribute('data-cmd-idx'));
        if (idx !== activeIndex) {
          activeIndex = idx;
          var prev = cmdResults.querySelector('[aria-selected="true"]');
          if (prev) prev.setAttribute('aria-selected', 'false');
          opt.setAttribute('aria-selected', 'true');
          if (cmdInput) cmdInput.setAttribute('aria-activedescendant', 'cmd-opt-' + idx);
        }
      });
    }

    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && String(e.key).toLowerCase() === 'k') {
        e.preventDefault();
        if (cmdDialog && cmdDialog.open) closePalette();
        else openPalette();
        return;
      }

      var active = document.activeElement;
      var ignore = shouldIgnoreShortcutEvent({
        dialogOpen: Boolean(cmdDialog && cmdDialog.open),
        ctrlKey: e.ctrlKey,
        metaKey: e.metaKey,
        altKey: e.altKey,
        tagName: active ? active.tagName : '',
        isContentEditable: Boolean(active && active.isContentEditable),
      });
      if (ignore) return;

      if (e.key === '/') {
        e.preventDefault();
        openPalette();
        return;
      }

      if (/^[1-7]$/.test(e.key)) {
        var target = document.querySelector('[data-launcher-item][data-key="' + e.key + '"]');
        if (!target) return;
        e.preventDefault();
        target.classList.add('is-launching');
        window.setTimeout(function () { target.classList.remove('is-launching'); }, 180);
        var titleEl = target.querySelector('.launcher-title');
        openExternal(target.href || target.getAttribute('href'), titleEl ? titleEl.textContent.trim() : '');
      }
    });

    if (repoFilter) {
      repoFilter.addEventListener('input', renderRepos);
    }

    function probePages(name) {
      return fetch('https://api.github.com/repos/' + OWNER + '/' + encodeURIComponent(name) + '/pages', {
        headers: { Accept: 'application/vnd.github+json' },
      }).then(function (res) {
        if (res.status === 404) return '';
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json().then(function (data) { return (data && data.html_url) || ''; });
      }).catch(function () { return null; });
    }

    function bootRepos() {
      var deps = {
        owner: OWNER,
        getCached: function (name) { return readStorage(window.sessionStorage, PAGES_CACHE_PREFIX + name); },
        setCached: function (name, url) { writeStorage(window.sessionStorage, PAGES_CACHE_PREFIX + name, url || ''); },
        probePages: probePages,
      };

      fetch('https://api.github.com/users/' + OWNER + '/repos?per_page=100&sort=pushed', {
        headers: { Accept: 'application/vnd.github+json' },
        cache: 'no-store',
      })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        })
        .then(function (repos) {
          var filtered = filterAndSortRepos(repos);
          return Promise.all(filtered.map(function (r) {
            return resolveLink(r, deps).then(function (link) {
              return { repo: r, link: link };
            });
          }));
        })
        .then(function (items) {
          repoItems = items;
          repoState = 'ready';
          if (repoCount) repoCount.textContent = items.length + ' public · GitHub API';
          renderLatest(items);
          renderRepos();
          if (cmdDialog && cmdDialog.open) renderPalette();
        })
        .catch(function () {
          repoState = 'error';
          if (repoCount) repoCount.textContent = 'GitHub API unavailable';
          if (latestStrip) {
            latestStrip.innerHTML =
              '<span class="latest-prefix"><span class="latest-square" aria-hidden="true"></span>LATEST</span>' +
              '<a class="latest-main" href="https://github.com/' + OWNER + '?tab=repositories" target="_blank" rel="noopener noreferrer">ดูการอัปเดตบน GitHub ↗</a>';
          }
          renderRepos();
          if (cmdDialog && cmdDialog.open) renderPalette();
        });
    }

    bootRepos();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})(typeof window !== 'undefined' ? window : globalThis);
