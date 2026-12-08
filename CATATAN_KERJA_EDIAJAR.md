# Catatan Kerja Pengembangan — E-DIAJAR

Dokumen ini merupakan catatan kerja resmi untuk instalasi, aktivasi, konfigurasi, dan pengembangan aplikasi **E-DIAJAR** pada direktori `C:\PROJECT-UTAMA\e-diajar`.

---

## 1. Informasi Proyek

| Atribut | Detail |
| :--- | :--- |
| **Nama Aplikasi** | E-DIAJAR (`index.html`: *EDIAJAR — SMK Kimia Dharma Bhakti*, `base44/config.jsonc`: *APLIKASI SMP ADZ DZAKIRIN*) |
| **Direktori Kerja** | `C:\PROJECT-UTAMA\e-diajar` |
| **Package Name** | `base44-app` (v0.0.0) |
| **Framework Frontend** | React 18.2 + Vite 6.1 + React Router DOM 6 |
| **Styling & UI** | Tailwind CSS 3.4, Radix UI (shadcn/ui), Framer Motion, Lucide React |
| **State & Data** | TanStack React Query 5, React Hook Form + Zod, `@base44/sdk` |
| **Backend Platform** | Base44 (`@base44/sdk`, `@base44/vite-plugin`, entities & functions di folder `base44/`) |

---

## 2. Struktur Direktori Utama

```text
C:\PROJECT-UTAMA\e-diajar\
├── base44\
│   ├── config.jsonc          # Konfigurasi proyek Base44 (install, build, serve)
│   ├── entities\             # 163 skema entitas data (.jsonc)
│   ├── functions\            # 4 fungsi backend (getPrincipalAgenda, kintunNotify, rfidProxy, sendAttendanceNotification)
│   ├── connectors\           # Konfigurasi konektor eksternal
│   └── shared\               # Utilitas bersama backend (fonnte.ts, kintun.ts)
├── src\
│   ├── api\base44Client.js   # Inisialisasi client Base44 SDK
│   ├── components\           # Komponen modular (cbt, cbt2, ppdb, elearning, payments, rfid, rkas, tahfidz, ui, dll.)
│   ├── hooks\                # Custom React hooks
│   ├── lib\                  # Helper, konfigurasi app-params.js, AuthContext.jsx, query-client.js
│   ├── pages\                # 302 file halaman aplikasi
│   ├── utils\                # Fungsi utilitas umum
│   ├── App.jsx               # Root router & layout aplikasi
│   └── main.jsx              # Entry point React
├── index.html                # HTML utama
├── package.json              # Daftar dependensi dan script npm
├── vite.config.js            # Konfigurasi Vite + Base44 Vite Plugin
└── CATATAN_KERJA_EDIAJAR.md  # Catatan kerja ini
```

---

## 3. Lingkungan Pengembangan & Hasil Instalasi

- **Runtime terdeteksi:**
  - Node.js: `v26.13.0`
  - npm: `11.20.0`
- **Catatan PowerShell Windows:**
  - Execution Policy pada PowerShell memblokir eksekusi skrip `npm.ps1`.
  - **Solusi:** Gunakan `npm.cmd` (misalnya `npm.cmd install`, `npm.cmd run dev`) atau jalankan melalui Command Prompt (`cmd`).
- **Hasil Instalasi (`npm.cmd install`):**
  - Total terpasang: **673 paket** (`audited 674 packages`).
  - Terdapat peringatan `npm audit` (38 vulnerabilities: 2 low, 10 moderate, 24 high, 2 critical) — perlu ditinjau bertahap agar tidak merusak kompatibilitas paket.
  - Terdapat peringatan `npm install-scripts` untuk `core-js@3.46.0` dan `esbuild@0.25.10` (terkait kebijakan `allowScripts` di npm 11).

---

## 4. Panduan Aktivasi & Perintah Penting

### A. Menjalankan Server Pengembangan (Frontend Lokal)
```powershell
npm.cmd run dev
```
- Aplikasi aktif pada: **`http://localhost:5173`**
- *Catatan:* `vite.config.js` menggunakan `logLevel: 'error'`, sehingga banner URL default Vite tidak selalu tampil di terminal meskipun server sudah aktif di port `5173`.

### B. Menghubungkan Backend Base44
Saat menjalankan `npm.cmd run dev` tanpa variabel lingkungan Base44, akan muncul pesan:
> `[base44] No Base44 backend configured — VITE_BASE44_APP_BASE_URL is not set, so /api requests have nowhere to go.`

Untuk mengaktifkan koneksi penuh ke API/database, pilih salah satu cara berikut:
1. **Menggunakan Base44 CLI** (direkomendasikan untuk sinkronisasi penuh):
   - `base44 dev` — menjalankan aplikasi + backend lokal sementara.
   - `base44 dev --remote` — menjalankan aplikasi + backend produksi Base44.
2. **Menggunakan file `.env.local`** di root proyek (jangan commit ke Git):
   ```env
   VITE_BASE44_APP_ID=<app_id_base44>
   VITE_BASE44_APP_BASE_URL=<url_backend_base44>
   VITE_BASE44_FUNCTIONS_VERSION=<versi_functions>
   BASE44_LEGACY_SDK_IMPORTS=false
   ```

### C. Perintah Pengembangan Lainnya
| Perintah | Fungsi |
| :--- | :--- |
| `npm.cmd run build` | Build aplikasi untuk produksi ke folder `./dist` |
| `npm.cmd run preview` | Pratinjau hasil build produksi secara lokal |
| `npm.cmd run lint` | Pemeriksaan kualitas kode dengan ESLint |
| `npm.cmd run lint:fix` | Perbaikan otomatis masalah ESLint |
| `npm.cmd run typecheck` | Pemeriksaan tipe dengan `tsc -p ./jsconfig.json` |

---

## 5. Log Kerja Pengembangan

| Tanggal | Aktivitas | Status | Catatan |
| :--- | :--- | :---: | :--- |
| 2026-12-07 | Pemeriksaan struktur proyek, `package.json`, `vite.config.js`, `base44/config.jsonc`, dan `src/lib/app-params.js` | Selesai | Teridentifikasi 302 halaman, 163 entitas, dan 4 fungsi backend Base44. |
| 2026-12-07 | Instalasi dependensi proyek (`npm.cmd install`) | Selesai | 673 paket berhasil diinstal (Node v26.13.0, npm 11.20.0). |
| 2026-12-07 | Aktivasi server pengembangan Vite (`npm.cmd run dev`) | Aktif | Server berjalan di `http://localhost:5173`. Memerlukan konfigurasi backend Base44 untuk request `/api`. |
| 2026-12-07 | Pembuatan dokumen catatan kerja `CATATAN_KERJA_EDIAJAR.md` | Selesai | Disimpan di root direktori proyek sebagai acuan pengembangan. |
| 2026-12-07 | Perbaikan gagal **Import Data Lengkap** (`/BackupData`) dengan plugin backend API lokal `vite-local-api.js` + perbaikan error handling `BackupData.jsx` | Selesai | Data tersimpan persisten di `local-data/*.json` saat mode lokal; endpoint `bulkCreate`/`list`/`deleteMany` terverifikasi normal. |
| 2026-12-07 | Pengelompokan ulang & perapihan menu sidebar per modul (`src/lib/sidebarMenuConfig.js` & `src/Layout.jsx`) + pencarian cepat **Lompat Modul (`Ctrl K`)** | Selesai | Seluruh 262 halaman menu lama tetap utuh (0 terhapus), dikelompokkan dalam 6 grup modul utama yang dapat dilipat. |
| 2026-12-07 | Redesign modern & eye-catching halaman `/Dashboard` (`Dashboard.jsx`, `DashboardStats.jsx`, `AttendanceSummary.jsx`) | Selesai | Hero banner gradien dengan sapaan dinamis & pintasan cepat, kartu statistik Bento dengan bar proporsi gender, serta rekap kehadiran dengan progress bar persentase. |
| 2026-12-07 | Pembuatan halaman produk **e-Humas — Website Sekolah & Buku Tamu Digital** (`src/app/e-humas/page.tsx`) + rute `/e-humas` | Selesai | Dilengkapi Sticky TOC, 4-Step Workflow, Perbandingan Website Studio vs Server, Showcase interaktif 20 Template, Layanan Publik, Paket & Domain, dan FAQ (0 error TypeScript). |
| 2026-12-07 | Pembuatan **School Public Website Engine** (`src/app/demo-sekolah/page.tsx`, `src/data/demoSchoolData.ts`, dan 10 komponen modular di `src/components/school-site/`) + rute `/demo-sekolah` | Selesai | Mendukung 4 mode template (Wibawa, Asri/Madani, Ramah + Aksesibilitas, Meridian + Kurangi animasi), 4 gaya Hero, dan 10 bagian situs modular responsif. |
| 2026-12-07 | Pembuatan **Website Studio** (`src/app/dashboard/e-humas/studio/page.tsx`), **Editorial Workflow Engine**, server HTML sanitizer, serta modul publik `/buku-tamu`, `/aspirasi`, `/mading` | Selesai | Terhubung ke entitas legacy (`GuestBook`, `Pengaduan`, `SchoolProfile`, `Announcement`, `StudentAchievement`, `MarqueeSettings`); lolos `tsc --strict` (`exit 0`) & `npm run build` (`exit 0`). |
| 2026-12-07 | Pembaruan 8 template khas EDIAJAR (`src/data/ediajarTemplates.ts`: Penggalang, Ramu, Rakit, Terap, Penegak, Bantara, Laksana, Pandega) di `/e-humas`, `/demo-sekolah`, dan Website Studio | Selesai | Menerapkan CSS variables dinamis (`--school-primary`, `--school-accent`, `--school-surface`) + aktivasi otomatis bilah aksesibilitas pada template **Penegak**. |
| 2026-12-07 | Perluasan RBAC 6 peran (`superadmin`) + **Superadmin Control Center** (`/superadmin/*`: Overview, Langganan, Pengguna Global + Impersonate, CMS Konten, API Pusat, Pengaturan Global) | Selesai | Dilengkapi `RoleGuard`, `middleware.ts`, `useRoleMenu`, `SuperadminShell` (Sidebar PC, Rail Tablet, Bottom Nav Mobile, `Ctrl+K`), dan floating **Simulasi Peran** 6 role. |
| 2026-12-07 | **Superadmin Website & Landing Promosi CMS 7-Tab** (`/superadmin/website-promosi`) + `landingConfigService.ts` + seluruh halaman publik dinamis (`/`, `/harga`, `/aplikasi-hp`, `/e-humas`, `/artikel`, `/video`, `/tentang`, `/masuk`) | Selesai | Sinkron real-time dari CMS Superadmin ke seluruh halaman publik, Mega Menu 17+ modul, 8 template EDIAJAR, kalkulator biaya & simulasi WA 2 arah. |
| 2026-12-07 | Pembatasan **Password Admin Backdoor** khusus `SUPERADMIN` + pemicu klik logo **9x** di `FakeLogin.jsx` | Selesai | Kartu Password Admin Backdoor tersembunyi untuk Admin biasa/Guru, dan password dimasking di `PasswordSettings.jsx`. |
| 2026-12-07 | **Audit & Review Keamanan Sistem E-DIAJAR** | Selesai | Ditemukan temuan prioritas Kritis (auth client-side, kredensial hardcoded, API tanpa auth), Tinggi (XSS sinks & 38 `npm audit`), Menengah (gate `RoleSimulationSwitcher` khusus `DEV`). |

---

## 6. Rencana Kerja & Checklist Berikutnya (TODO)

- [ ] **Hardening Keamanan Produksi (Prioritas Utama):** Pindahkan autentikasi & RBAC ke server (HttpOnly session/JWT), hapus kredensial hardcoded dari `FakeLogin.jsx`, gunakan hashing `bcrypt`/`argon2`, dan aktifkan `requiresAuth: true`.
- [ ] **Gate Dev Tools:** Batasi `RoleSimulationSwitcher` hanya aktif pada `import.meta.env.DEV` sebelum deploy produksi.
- [ ] **Sanitasi HTML dengan DOMPurify:** Pasang `dompurify` pada seluruh titik `dangerouslySetInnerHTML` (10 file legacy + `EditorialWorkflowPanel.tsx`).
- [ ] **Audit Dependensi (`npm audit`):** Tinjau dan perbarui paket dengan kerentanan *critical* (2) dan *high* (24).
- [ ] **Konfigurasi Backend Base44 / Produksi:** Siapkan `.env.local` / backend server produksi beserta isolasi `tenant_id` dan rate-limit server-side.
- [ ] **Verifikasi Identitas Sekolah & Backup Lengkap:** Tambahkan 10 entitas yang terlewat ke `backupConstants.js` dan samakan metadata nama sekolah.

---

## 7. Ringkasan Audit Keamanan Sistem (2026-12-07)

**Status Saat Ini:** Aman untuk **pengembangan & demo lokal (`localhost`)**, namun **belum siap produksi publik** sebelum hardening pada item Kritis & Tinggi di bawah ini.

| Prioritas | Temuan | Lokasi Utama | Rekomendasi Perbaikan |
| :--- | :--- | :--- | :--- |
| **KRITIS** | Autentikasi & RBAC hanya di client-side (`localStorage`) | `FakeLogin.jsx`, `rolePermissions.ts`, `RoleGuard.tsx` | Validasi sesi & peran di backend (cookie `HttpOnly`/`Secure` atau JWT), jangan percaya `localStorage` untuk otorisasi. |
| **KRITIS** | Kredensial default hardcoded & password plaintext | `FakeLogin.jsx`, `AppSettings` | Hapus password hardcoded dari bundle JS; simpan hash (`bcrypt`/`argon2`) di database server. |
| **KRITIS** | API lokal tanpa autentikasi (`requiresAuth: false`) | `base44Client.js`, `vite-local-api.js` | Aktifkan `requiresAuth: true` di produksi, terapkan validasi RBAC + `tenant_id` + rate-limit di server. |
| **TINGGI** | 10+ titik `dangerouslySetInnerHTML` / `innerHTML` | `CBTQuestions.jsx`, `BukuIndukSiswa.jsx`, `EditorialWorkflowPanel.tsx`, dll. | Gunakan **DOMPurify** untuk sanitasi HTML yang ketat (ganti regex sanitizer). |
| **TINGGI** | 38 kerentanan dependensi (`2 critical, 24 high`) | `package.json` / `package-lock.json` | Jalankan `npm audit` dan perbarui paket berisiko secara bertahap dengan uji regresi build. |
| **MENENGAH** | `RoleSimulationSwitcher` tampil di semua environment | `Layout.jsx`, `SuperadminShell.tsx`, `PromoShell.tsx` | Bungkus dengan `if (import.meta.env.DEV)` agar otomatis hilang pada build produksi. |
| **MENENGAH** | Data PII nyata tersimpan di `local-data/*.json` | `local-data/` | Tetap jaga di `.gitignore`; jangan sertakan folder ini saat deploy/upload repo. |
| **POSITIF** | Tidak ada penggunaan `eval()` atau `new Function()` | Seluruh `src/` | Pertahankan standar bebas eksekusi kode dinamis. |
