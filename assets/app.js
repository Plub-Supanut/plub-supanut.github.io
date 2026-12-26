(function () {
  'use strict';

  var THEME_KEY = 'plub.theme';
  var THEME_ORDER = ['auto', 'light', 'dark'];
  var SECTION_LABELS = {
    finance: '01 / FINANCE',
    medical: '02 / MEDICAL',
  };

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

  function buildCommandEntries(pinnedItems) {
    return (pinnedItems || []).map(function (item) {
      var group = String(item.group || '');
      return {
        section: SECTION_LABELS[group] || 'PINNED',
        key: item.key || '',
        group: group,
        title: item.title || '',
        description: item.description || '',
        href: item.href || '',
        badge: item.badge || '',
        keywords: item.keywords || '',
        live: true,
        repoUrl: item.repoUrl || '',
      };
    });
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
        var group = String(entry.group || '').toLowerCase();

        var score = 0;
        if (title.indexOf(term) === 0) score = 4;
        else if (title.indexOf(term) !== -1) score = 3;
        else if (keywords.indexOf(term) !== -1 || group.indexOf(term) !== -1) score = 2;
        else if (desc.indexOf(term) !== -1) score = 1;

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

  function isLauncherShortcutKey(key) {
    return /^[1-9]$/.test(String(key || ''));
  }

  var exported = {
    THEME_KEY: THEME_KEY,
    esc: esc,
    buildCommandEntries: buildCommandEntries,
    rankSearchEntries: rankSearchEntries,
    nextThemeMode: nextThemeMode,
    resolveEffectiveTheme: resolveEffectiveTheme,
    shouldIgnoreShortcutEvent: shouldIgnoreShortcutEvent,
    isLauncherShortcutKey: isLauncherShortcutKey,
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
    var allEntries = buildCommandEntries(pinnedItems);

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

    var activeIndex = 0;
    var currentResults = [];
    var lastFocused = null;

    function renderPalette() {
      if (!cmdResults || !cmdInput) return;
      currentResults = rankSearchEntries(allEntries, cmdInput.value);
      if (activeIndex >= currentResults.length) activeIndex = 0;
      if (activeIndex < 0) activeIndex = Math.max(0, currentResults.length - 1);

      if (!currentResults.length) {
        cmdInput.removeAttribute('aria-activedescendant');
        cmdResults.innerHTML = '<div class="cmd-empty">ไม่พบเว็บที่ตรงกับคำค้น</div>';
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
        var keyHtml = '<span class="cmd-key" aria-hidden="true">' + esc(entry.key) + '</span>';
        var tagHtml = entry.badge
          ? '<span class="badge">' + esc(entry.badge) + '</span>'
          : '';
        var ghBtn = entry.repoUrl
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

      if (isLauncherShortcutKey(e.key)) {
        var target = document.querySelector('[data-launcher-item][data-key="' + e.key + '"]');
        if (!target) return;
        e.preventDefault();
        target.classList.add('is-launching');
        window.setTimeout(function () { target.classList.remove('is-launching'); }, 180);
        var titleEl = target.querySelector('.launcher-title');
        openExternal(target.href || target.getAttribute('href'), titleEl ? titleEl.textContent.trim() : '');
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})();
