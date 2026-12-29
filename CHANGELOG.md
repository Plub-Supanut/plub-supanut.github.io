# Changelog

All notable changes to `plub-supanut.github.io` are documented in this file.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.2.0] — 2026-12-29

### Added
- Added the 10th pinned launcher under `02 / MEDICAL`: **`[0]` ICC & Clinical Ethics 2569** — `https://plub-supanut.github.io/mdcu-icc-2569/` (repo `Plub-Supanut/mdcu-icc-2569`; คู่มือ ICC & Clinical Ethics 2569 — ตารางเรียน 3 สัปดาห์, กติกา workshop, การประเมิน, ลิงก์เอกสาร).
- Expanded direct keyboard shortcuts to `1–9, 0` — `isLauncherShortcutKey()` in `assets/app.js` now matches `/^[0-9]$/`.

### Changed
- Updated `02 / MEDICAL` rail count to `07 tools · MDCU` and the `01 / FINANCE` shortcut hint to `กด 1–9, 0`.
- Refreshed `assets/preview.png`, `assets/social-preview.png` (`INDEX / V2.2`, `Shortcuts 4–9, 0 · 7 web tools`), `README.md`, `docs/DESIGN.md`, `scripts/check.mjs`, and `tests/app.test.mjs`.

## [2.1.0] — 2026-12-26

### Added
- Added 2 new Google Cloud Run medical launchers under `02 / MEDICAL`:
  - **`[8]` MDCU EBM 3000502** (`https://ebm-3000502-master-dkeewpkxua-de.a.run.app/`)
  - **`[9]` OB/GYN Exam Prep** (`https://obgyn-prep.cloud.run/`)
- Added `isLauncherShortcutKey()` helper in `assets/app.js` and expanded direct keyboard shortcuts from `1–7` to `1–9`.

### Changed
- Updated `02 / MEDICAL` rail count to `06 tools · MDCU` and shortcut hint to `กด 1–9`.
- Refreshed `assets/preview.png`, `assets/social-preview.png` (`INDEX / V2.1`), `docs/DESIGN.md`, `README.md`, `scripts/check.mjs`, and `tests/app.test.mjs`.

## [2.0.1] — 2026-12-26

### Removed
- Removed the non-realtime `LATEST` strip from the masthead and removed the entire `03 / REPOSITORIES` section so the homepage loads instantly with zero client-side `api.github.com` calls or rate-limit staleness.
- Removed dead GitHub API helpers (`resolveLink`, `selectLatestRepo`, `filterAndSortRepos`, `pagesUrl`, `latestIso`, `formatRelativeThaiDate`) and unused CSS selectors from `assets/app.js` and `assets/styles.css`.

### Changed
- Renumbered the footer section from `04 / ABOUT` to `03 / ABOUT`.
- Updated the Command Palette (`⌘K` / `Ctrl K` / `/`) to group the 7 pinned tools cleanly under `01 / FINANCE` and `02 / MEDICAL`, while preserving `Shift+Enter` → GitHub on the 4 GitHub-backed tools.
- Tightened masthead spacing and refreshed `assets/preview.png` and `assets/social-preview.png` (`1280×640`).
- Updated metadata copy across `index.html`, `404.html`, `docs/DESIGN.md`, `README.md`, `scripts/check.mjs`, and `tests/app.test.mjs`.

## [2.0.0] — 2026-12-24

### Changed
- Redesigned the entire homepage from scratch as **Swiss Editorial Index** (`Approach A: Asymmetric Swiss Index Ledger`) with `220px` sticky section rail and hairline-ruled rows.
- Replaced legacy serif/cream/crimson-box/orbs styling with **Monochrome Architectural** surfaces (`#FAF9F7` Light / `#0B0C0E` Dark) + **Swiss Vermilion** (`#D92B2B` / `#FF5A4E`) accent and `IBM Plex Sans Thai` + `IBM Plex Mono`.
- Reordered pinned launchers to prioritize **`01 / FINANCE`** (`1–3`: PLUB:Portfolio, Portfolio SSOT, MT5 AI Performance) before **`02 / MEDICAL`** (`4–7`: ECG Field Guide, Elective Guide, ER & Trauma 2569, MedUMORE Challenge Mentor).
- Updated all pinned launcher links to open in a new tab (`target="_blank" rel="noopener noreferrer"`).
- Split monolithic `index.html` into modular zero-build files: `index.html`, `assets/styles.css`, and `assets/app.js` (shared by `404.html`).
- Updated brand SVGs (`assets/logo-mark.svg`, `assets/favicon.svg`, `assets/logo-mark-transparent.svg`) and `site.webmanifest` to Swiss Vermilion.
- Condensed the old 3-item hero panel into a 1-line `LATEST` strip (skipping `plub-supanut.github.io` unless sole repo).

### Added
- Unified **Command Palette** (`⌘K` / `Ctrl+K` / `/`) searching pinned launchers and live GitHub repos (deduplicating the 4 pinned repos while preserving `Shift+Enter` → GitHub).
- Direct desktop keyboard shortcuts **`1`–`7`** with input/modifier guards and accessible popup-blocker fallback (`#shortcutStatus`).
- Manual 3-state theme switcher (**Auto / Light / Dark**) persisted in `localStorage` with synchronous anti-FOUC `<head>` loader.
- Repository standards per `plub-standard`: `docs/DESIGN.md`, `CHANGELOG.md`, `docs/releases/TEMPLATE.md`, `docs/releases/v2.0.0.md`, `.gitignore`, `.gitattributes`, `.editorconfig`, issue/PR templates, `scripts/check.mjs`, `tests/app.test.mjs`, `.github/workflows/ci.yml`, and `assets/social-preview.png` (`1280×640`).

### Removed
- Removed legacy floating blur orbs, cursor glow canvas script, crimson gradient panel, rounded card grid, and serif typography.

## [1.0.0] — 2026-12-23

### Added
- Initial static homepage hub with 7 quick-launch cards, live GitHub repo list, `link-guard.yml` workflow, `ecg/` mirror, personal tilted-P mark, and dark-mode support.
