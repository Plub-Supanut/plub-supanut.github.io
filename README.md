<div align="center">
  <img src="assets/logo-mark.svg" width="68" alt="Plub logo" />
  <h1>Plub Supanut</h1>
  <p><strong>Daily Launcher</strong> — Swiss Editorial Index สำหรับเครื่องมือการเงินและการแพทย์ที่เปิดบ่อย</p>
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

หน้าแรกส่วนตัวของ **Plub** ออกแบบในสไตล์ **Swiss Editorial Index** (`Asymmetric Swiss Index Ledger`) เพื่อเป็น **Personal Daily Launcher** ที่เปิดติดทันทีแบบ zero-network ไม่มีแถบ `LATEST` หรือการดึง GitHub API ฝั่ง client — รวมเฉพาะเครื่องมือที่ใช้จริง 10 เว็บ แบ่งเป็น **`01 / FINANCE`** (`1–3`) และ **`02 / MEDICAL`** (`4–9, 0`)

เป็น static HTML/CSS/JS ล้วน ไม่มี build step ไม่มี runtime dependency และไม่เก็บข้อมูลผู้ใช้ (ยกเว้นธีมใน `localStorage`)

## Quick start

```bash
python3 -m http.server 8777
# เปิด http://127.0.0.1:8777
```

## Features

- **Finance-first launcher order** — `01 / FINANCE` (`1–3`) ขึ้นก่อน `02 / MEDICAL` (`4–9, 0`) พร้อมป้าย `PRIVATE` / `SHEET`
- **Zero-network & instant load** — ตัดส่วน `LATEST` และ `03 / REPOSITORIES` ออกเพื่อไม่ให้หน้าเว็บค้างข้อมูลไม่อัปเดตเรียลไทม์หรือติด rate limit
- **New-tab startpage behavior** — ลิงก์เครื่องมือและลิงก์ภายนอกทั้งหมดเปิดในแท็บใหม่ (`target="_blank" rel="noopener noreferrer"`)
- **Command Palette (`⌘K` / `Ctrl K` / `/`)** — ค้นหาเว็บที่ปักหมุดทั้งภาษาไทยและอังกฤษ แยกกลุ่ม `01 / FINANCE` และ `02 / MEDICAL` พร้อมกด `⇧Enter` เปิด GitHub บนรายการที่มี repo ผูกไว้
- **Direct shortcuts (`1`–`9`, `0`)** — เปิดเครื่องมือหลักทันทีบนเดสก์ท็อป พร้อมกันพลาดเมื่อพิมพ์ในช่องค้นหาและ fallback banner เมื่อ popup ถูกบล็อก
- **3-state Theme Switcher** — สลับ `Auto` / `Light` / `Dark` จำค่าใน `localStorage` และไม่มี flash ของสี (anti-FOUC)
- **WCAG AA & Thai typography** — คู่ฟอนต์ `IBM Plex Sans Thai` + `IBM Plex Mono` ผ่านเกณฑ์คอนทราสต์ทั้ง Light/Dark รองรับ `prefers-reduced-motion` และมือถือ `390px`

## Screenshot

![หน้าแรก Plub Supanut — Swiss Editorial Index](assets/preview.png)

## Controls / Shortcuts

| Shortcut | Action |
|---|---|
| `1` – `9` | เปิดเว็บที่ปักหมุดหมายเลข 1–9 ในแท็บใหม่ (นอกช่องพิมพ์) |
| `0` | เปิดรายการที่ 10 — ICC & Clinical Ethics 2569 |
| `⌘K` / `Ctrl K` / `/` | เปิด Command Palette ค้นหาเว็บที่ปักหมุด |
| `↑` / `↓` | เลือกรายการใน Command Palette |
| `Enter` | เปิดลิงก์หลักในแท็บใหม่ |
| `⇧Enter` | เปิดหน้า GitHub repo (สำหรับรายการที่ผูกกับ repo) |
| `Esc` | ปิด Command Palette ทันที |

## Link Guard CI

แม้หน้าแรกจะไม่เรียก GitHub API ฝั่ง client แล้ว แต่ workflow [`.github/workflows/link-guard.yml`](.github/workflows/link-guard.yml) และ [`.github/scripts/link-guard.sh`](.github/scripts/link-guard.sh) ยังคงทำงานบน CI เพื่อตรวจให้ repo สาธารณะที่เปิด GitHub Pages ทุกตัวของ `Plub-Supanut` ชี้ `homepage` ไปที่หน้าเว็บผลลัพธ์จริงและตอบ `HTTP 200`

## Project structure

```text
index.html                     หน้าเว็บหลัก (semantic HTML + anti-FOUC theme loader)
404.html                       หน้า not found (แชร์ styles.css และโลโก้ผ่าน root path)
assets/
  styles.css                   ระบบสี/ไทป์/กริด Swiss Editorial Index (Light & Dark)
  app.js                       Theme engine, Command Palette (grouped), shortcuts 1–9, 0
  logo-mark.svg                โลโก้ P เอียงสี Swiss Vermilion (#D92B2B)
  favicon.svg                  ไอคอนแท็บเบราว์เซอร์
  logo-mark-transparent.svg    โลโก้พื้นโปร่ง
  preview.png                  ภาพตัวอย่างหน้าเว็บ (1440×1321, 10 รายการ)
  social-preview.png           ภาพ Social preview (1280×640, < 1 MB)
ecg/                           สำเนา ECG Field Guide สำหรับเปิดออนไลน์ (คงเดิมไม่แก้)
docs/
  DESIGN.md                    คู่มือระบบออกแบบ
  releases/                    Release notes (TEMPLATE.md, v2.0.0.md, v2.0.1.md, v2.1.0.md, v2.2.0.md)
scripts/check.mjs              Static validator (Node 22, zero dependencies)
tests/app.test.mjs             Unit tests (node:test) สำหรับ pure logic ใน assets/app.js
.github/workflows/
  ci.yml                       ตรวจ check.mjs และ unit tests ทุก push/PR
  pages.yml                    deploy ขึ้น GitHub Pages
  link-guard.yml               ตรวจ homepage ของ repo ที่เปิด Pages
```

## Development & Verification

ไม่ต้องติดตั้ง npm package ใด ๆ (ใช้ Node 22):

```bash
node scripts/check.mjs
node --test tests/app.test.mjs
bash -n .github/scripts/link-guard.sh
```

## Release policy

โปรเจกต์นี้ทำตาม [Plub-Supanut Project Standard](https://github.com/Plub-Supanut/plub-standard/blob/main/GITHUB_STANDARD.md) — ทุกการเปลี่ยนแปลงที่ผู้ใช้เห็นมี `CHANGELOG.md`, release notes ใน `docs/releases/`, annotated tag `vX.Y.Z` และ GitHub Release

## Attribution & License

โค้ดและการออกแบบของหน้านี้ **© 2569 Plub-Supanut — All Rights Reserved.** (สงวนสิทธิ์ทั้งหมด ไม่อนุญาตให้นำไปเผยแพร่ซ้ำโดยไม่ได้รับอนุญาต) — ดู [LICENSE](LICENSE) · เนื้อหาของแต่ละเว็บปลายทางมีลิขสิทธิ์ตาม repository ต้นทาง
