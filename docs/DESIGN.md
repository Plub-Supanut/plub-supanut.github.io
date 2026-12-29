# DESIGN.md — `plub-supanut.github.io` (Swiss Editorial Index)

คู่มือระบบออกแบบของหน้าแรก `plub-supanut.github.io` (`v2.2.0`) — static site ไม่มี build step ค่าโทเคนทั้งหมดตรงกับ `assets/styles.css`

---

## 1. ตัวตนและบทบาท

- **Personal Daily Launcher (Zero-network instant static):** เปิดเครื่องมือประจำวันทั้ง 10 ตัวได้ทันทีในคลิก/แตะเดียว หรือคีย์ลัด (`1–9, 0`, `⌘K`, `/`) โดยไม่เรียก GitHub API ฝั่ง client และเปิดแท็บใหม่เสมอ
- **ภาษาภาพ:** **Asymmetric Swiss Index Ledger** (Approach A) — พื้นขาวนวล/ดำหมึกแท้ เส้นคั่นบาง `1px` (hairline) ไม่มี blur orb ไม่มีเงาฟุ้ง ไม่มี serif และใช้สีเน้น **Swiss Vermilion** เพียงสีเดียว

## 2. โทเคนสี (WCAG AA Verified)

| Token | Light (`[data-theme="light"]`) | Dark (`[data-theme="dark"]`) | การใช้งาน |
|---|---|---|---|
| `--bg` | `#FAF9F7` | `#0B0C0E` | พื้นหน้าหลัก |
| `--bg-subtle` | `#F2F0EC` | `#14161A` | พื้น hover แถว / badge / keycap |
| `--bg-elevated` | `#FFFFFF` | `#181B20` | กล่อง Command Palette (`<dialog>`) |
| `--ink` | `#111214` | `#F2F1EE` | หัวข้อหลัก / ชื่อแอป / brand mark |
| `--ink-2` | `#3A3D42` | `#C2C5CC` | คำอธิบายภาษาไทย |
| `--muted` | `#5C6066` | `#9398A2` | metadata รอง / คำแนะนำใน Command Palette |
| `--faint` | `#5F636B` | `#848994` | keycap / rail count / label ย่อย (AA ≥ 4.5:1) |
| `--line` | `rgba(17, 18, 20, 0.12)` | `rgba(242, 241, 238, 0.12)` | เส้นคั่นตกแต่ง `1px` |
| `--line-strong` | `rgba(17, 18, 20, 0.28)` | `rgba(242, 241, 238, 0.28)` | เส้นแบ่งหมวดหลัก |
| `--line-control` | `rgba(17, 18, 20, 0.46)` | `rgba(242, 241, 238, 0.38)` | ขอบปุ่ม/keycap/badge (WCAG 1.4.11 ≥ 3:1) |
| `--accent` | `#D92B2B` | `#FF5A4E` | Swiss Vermilion (โลโก้, แถบ hover ซ้าย `2px`, focus ring) |
| `--accent-text` | `#C42020` | `#FF5A4E` | ข้อความสีแดงบนพื้นอ่อน/tint (AA ≥ 4.8:1) |
| `--accent-soft` | `rgba(217, 43, 43, 0.08)` | `rgba(255, 90, 78, 0.14)` | พื้นไฮไลต์รายการที่เลือกใน Command Palette |

**Anti-FOUC:** สคริปต์ inline ใน `<head>` ของ `index.html` และ `404.html` อ่าน `localStorage['plub.theme']` (`auto|light|dark`) แล้วตั้ง `data-theme` และ `data-theme-mode` ก่อน paint แรก พร้อม `@media (prefers-color-scheme: dark)` fallback เมื่อ JS ปิด

## 3. ไทป์และการจัดวาง

- **ฟอนต์:** `IBM Plex Sans Thai` (`400;500;600`) + `IBM Plex Mono` (`400;500`) — zero serif
- **จังหวะภาษาไทย:** หัวข้อ `line-height: 1.24` (`text-wrap: balance`), คำอธิบาย `1.65` (`text-wrap: pretty`), ลิงก์ตัดบรรทัด `≥ 1.5` เพื่อกันสระ/วรรณยุกต์ซ้อน
- **กริด:** Container `min(1080px, calc(100% - 36px))` · Desktop `≥ 840px` ใช้ `220px` sticky left rail + `1fr` hairline ledger (`column-gap: 40px`) · Mobile `< 840px` ยุบเป็น 1 คอลัมน์ · Topbar `56px` (จอ `< 520px` ย่อปุ่มค้นหา/ธีมเป็น `44×44px` ไม่ล้นจอ `390px`)

## 4. โลโก้และไฟล์แบรนด์

- คงรูปทรง `P` เอียง `-7°` เดิม (`M22 52V14` + `M22 18h10a10 10 0 0 1 0 20H22`)
- `assets/logo-mark.svg`, `assets/favicon.svg`: กล่องมุมโค้ง `rx="14"` สี `#D92B2B` เส้น `#FAF9F7`
- `assets/logo-mark-transparent.svg`: ก้าน `currentColor`, ห่วง `#D92B2B`
- `site.webmanifest`: `background_color: "#FAF9F7"`, `theme_color: "#D92B2B"`

## 5. สัญญาการใช้งาน (Interactive & Link Rules)

- **ลำดับหมวด:** `01 / FINANCE` (`1–3`) → `02 / MEDICAL` (`4–9, 0`) → `03 / ABOUT`
- **Zero-network launcher:** ไม่มีแถบ `LATEST` หรือส่วนดึง GitHub API ฝั่ง client เพื่อความเรียบและเปิดติดทันที
- **แท็บใหม่เสมอ:** ลิงก์เครื่องมือและลิงก์ภายนอกใช้ `target="_blank" rel="noopener noreferrer"`
- **คีย์ลัด:** `1–9, 0` เปิดเครื่องมือหลักทันทีเมื่อโฟกัสอยู่นอกช่องพิมพ์และไม่มี modifier/dialog · `⌘K` / `Ctrl K` / `/` เปิด Command Palette แยกกลุ่ม `01 / FINANCE` และ `02 / MEDICAL` (`Enter` เปิดเว็บ, `⇧Enter` เปิด GitHub บนรายการที่มี `data-repo-url`, `Esc` ปิดทันทีแม้มีคำค้น) · หาก popup ถูกบล็อกแสดงลิงก์สำรองใน `#shortcutStatus` (`aria-live="polite"`)

## 6. Motion & Accessibility

- Transition เฉพาะสีและแถบซ้าย/ลูกศรเล็กน้อย (`140–150ms cubic-bezier(0.2, 0, 0, 1)`) และปิดทั้งหมดเมื่อ `prefers-reduced-motion: reduce`
- Single `<h1>`, skip link, `:focus-visible` `2px solid var(--accent)`, เป้าสัมผัส `≥ 44px` บนมือถือ, zero horizontal overflow ที่ `390px`
