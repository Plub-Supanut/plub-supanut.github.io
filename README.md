<div align="center">
  <img src="assets/logo-mark.svg" width="68" alt="Plub logo" />
  <h1>Plub Supanut</h1>
  <p><strong>Daily Launcher &amp; Project Index</strong> — Swiss Editorial Index สำหรับลิงก์การเงิน การแพทย์ และ GitHub repos</p>
  <p>
    <a href="https://plub-supanut.github.io/"><img src="https://img.shields.io/badge/live-plub--supanut.github.io-D92B2B?style=flat-square" alt="Live site"></a>
    <a href="https://github.com/Plub-Supanut/plub-supanut.github.io/releases/latest"><img src="https://img.shields.io/github/v/release/Plub-Supanut/plub-supanut.github.io?style=flat-square&color=111214" alt="Latest release"></a>
    <a href="https://github.com/Plub-Supanut/plub-supanut.github.io/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Plub-Supanut/plub-supanut.github.io/ci.yml?branch=main&style=flat-square&label=CI" alt="CI status"></a>
    <img src="https://img.shields.io/badge/static-no%20build-5C6066?style=flat-square" alt="Static, no build">
  </p>
  <p>
    <a href="https://plub-supanut.github.io/"><strong>เปิดเว็บ</strong></a>
    &nbsp;·&nbsp;
    <a href="docs/DESIGN.md">Design System</a>
    &nbsp;·&nbsp;
    <a href="CHANGELOG.md">Changelog</a>
    &nbsp;·&nbsp;
    <a href="https://github.com/Plub-Supanut/plub-standard/blob/main/GITHUB_STANDARD.md">Project standard</a>
  </p>
</div>

---

## Overview

หน้าแรกส่วนตัวของ **Plub** ออกแบบใหม่ในสไตล์ **Swiss Editorial Index** (`Asymmetric Swiss Index Ledger`) เพื่อทำ 2 หน้าที่ในหน้าเดียว:

1. **Personal Daily Launcher:** เปิดเครื่องมือที่ใช้ทุกวันได้ไวที่สุดในคลิก/แตะเดียว หรือกดคีย์ลัด (`1–7`, `⌘K`, `/`) โดยเปิดแท็บใหม่เสมอ
2. **Public Project Index:** รวบรวมโปรเจกต์การเงิน/เทรด (`01 / FINANCE`), การแพทย์/MDCU (`02 / MEDICAL`) และรายการ public GitHub repositories แบบสด (`03 / REPOSITORIES`)

เป็น static HTML/CSS/JS ล้วน ไม่มี build step ไม่มี runtime dependency และไม่เก็บข้อมูลผู้ใช้ (ยกเว้นธีมใน `localStorage` และผล cache ลิงก์ใน `sessionStorage`)

## Quick start

```bash
python3 -m http.server 8777
# เปิด http://127.0.0.1:8777
```

## Features

- **Finance-first launcher order** — `01 / FINANCE` (`1–3`) ขึ้นก่อน `02 / MEDICAL` (`4–7`) พร้อมป้าย `PRIVATE` / `SHEET`
- **New-tab startpage behavior** — ลิงก์เครื่องมือและลิงก์ภายนอกทั้งหมดเปิดในแท็บใหม่ (`target="_blank" rel="noopener noreferrer"`)
- **Command Palette (`⌘K` / `Ctrl+K` / `/`)** — ค้นหารวมทั้งเว็บที่ปักหมุดและ GitHub repos (ตัดตัวซ้ำ 4 repo ปักหมุดออก โดยยังกด `⇧Enter` เปิด GitHub ได้)
- **Direct shortcuts (`1`–`7`)** — เปิดเครื่องมือหลักทันทีบนเดสก์ท็อป พร้อมกันพลาดเมื่อพิมพ์ในช่องค้นหาและ fallback banner เมื่อ popup ถูกบล็อก
- **3-state Theme Switcher** — สลับ `Auto` / `Light` / `Dark` จำค่าใน `localStorage` และไม่มี flash ของสี (anti-FOUC)
- **1-line `LATEST` strip** — แสดง repo ล่าสุดจาก GitHub API โดยข้าม `plub-supanut.github.io` เพื่อไม่ให้ลิงก์วนกลับมาหน้าเดิม
- **Strict Link Rules & `link-guard`** — ลิงก์หลักชี้หน้าเว็บผลลัพธ์จริงเสมอ และแยก `GitHub ↗` ชัดเจน
- **WCAG AA & Thai typography** — คู่ฟอนต์ `IBM Plex Sans Thai` + `IBM Plex Mono` ผ่านเกณฑ์คอนทราสต์ทั้ง Light/Dark รองรับ `prefers-reduced-motion` และมือถือ `390px`

## Screenshot

![หน้าแรก Plub Supanut — Swiss Editorial Index](assets/preview.png)

## Controls / Shortcuts

| Shortcut | Action |
|---|---|
| `1` – `7` | เปิดเว็บที่ปักหมุดหมายเลขนั้นในแท็บใหม่ (นอกช่องพิมพ์) |
| `⌘K` / `Ctrl+K` / `/` | เปิด Command Palette ค้นหาเว็บและ repos |
| `↑` / `↓` | เลือกรายการใน Command Palette |
| `Enter` | เปิดลิงก์หลักในแท็บใหม่ |
| `⇧Enter` | เปิดหน้า GitHub repo (สำหรับรายการที่ผูกกับ repo) |
| `Esc` | ปิด Command Palette |

## กติกาลิงก์ (Links)

- **ลิงก์หลักชี้หน้าเว็บผลลัพธ์เสมอ** — ถ้า repo มีเว็บจริง การคลิกแถวคือเปิดเว็บผลลัพธ์
- **GitHub เป็นลิงก์รองที่ติดป้าย** — แสดงป้าย `GitHub ↗` แยกชัดเจน
- **repo ที่ไม่มีเว็บ** — แถวพาไป GitHub พร้อมป้าย `GitHub ↗` (ไม่เขียนว่า "เปิดเว็บ")
- **ลำดับการหาลิงก์** — `repo.homepage` → `sessionStorage` (`plub.pages.v2.*`) → `has_pages === false` → Pages API → derived `https://<owner>.github.io/<repo>/` → `repo.html_url`
- **Link guard CI** — [`.github/workflows/link-guard.yml`](.github/workflows/link-guard.yml) และ [`.github/scripts/link-guard.sh`](.github/scripts/link-guard.sh) ตรวจทุก push, รายวัน และ `workflow_dispatch`

## Project structure

```text
index.html                     หน้าเว็บหลัก (semantic HTML + anti-FOUC theme loader)
404.html                       หน้า not found (แชร์ styles.css และโลโก้ผ่าน root path)
assets/
  styles.css                   ระบบสี/ไทป์/กริด Swiss Editorial Index (Light & Dark)
  app.js                       Theme engine, GitHub API, Command Palette, shortcuts 1–7
  logo-mark.svg                โลโก้ P เอียงสี Swiss Vermilion (#D92B2B)
  favicon.svg                  ไอคอนแท็บเบราว์เซอร์
  logo-mark-transparent.svg    โลโก้พื้นโปร่ง
  preview.png                  ภาพตัวอย่างหน้าเว็บ (1440×900)
  social-preview.png           ภาพ Social preview (1280×640, < 1 MB)
ecg/                           สำเนา ECG Field Guide สำหรับเปิดออนไลน์ (คงเดิมไม่แก้)
docs/
  DESIGN.md                    คู่มือระบบออกแบบ
  releases/                    Release notes (TEMPLATE.md, v2.0.0.md)
scripts/check.mjs              Static validator (Node 22, zero dependencies)
tests/app.test.mjs             Unit tests (node:test) สำหรับ pure logic ใน assets/app.js
.github/workflows/
  ci.yml                       ตรวจ check.mjs และ unit tests ทุก push/PR
  pages.yml                    deploy ขึ้น GitHub Pages
  link-guard.yml               ตรวจ homepage ของ repo ที่เปิด Pages
```

## Development & Verification

ไม่ต้องติดตั้ง npm package ใด ๆ (ใช้ Node 22 และ Python 3):

```bash
node scripts/check.mjs
node --test tests/app.test.mjs
bash -n .github/scripts/link-guard.sh
```

## Release policy

โปรเจกต์นี้ทำตาม [Plub-Supanut Project Standard](https://github.com/Plub-Supanut/plub-standard/blob/main/GITHUB_STANDARD.md) — ทุกการเปลี่ยนแปลงที่ผู้ใช้เห็นมี `CHANGELOG.md`, release notes ใน `docs/releases/`, annotated tag `vX.Y.Z` และ GitHub Release

## Attribution & License

โค้ดและการออกแบบของหน้านี้ **© 2569 Plub-Supanut — All Rights Reserved.** (สงวนสิทธิ์ทั้งหมด ไม่อนุญาตให้นำไปเผยแพร่ซ้ำโดยไม่ได้รับอนุญาต) · เนื้อหาของแต่ละเว็บปลายทางมีลิขสิทธิ์ตาม repository ต้นทาง
