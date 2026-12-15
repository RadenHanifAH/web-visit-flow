# Visit Flow — Prototype Manajemen Kunjungan Lapangan

Prototype aplikasi web untuk membantu tim lapangan mencatat dan memantau rencana serta hasil kunjungan ke entitas segmen `B2G` dan `B2B`, dilengkapi autentikasi login, pencatatan nama sales, filter multi-kriteria, dan pengujian API.

## Cara Menjalankan

### 1. Backend (Node.js + Express + TypeScript)

Buka terminal dan arahkan ke folder `backend`:

```bash
cd backend
npm install
npm run dev
```

Server API berjalan di `http://localhost:4000`.

### 2. Frontend (React + TypeScript + Vite + Tailwind CSS)

Di terminal terpisah, arahkan ke folder root proyek frontend (`web-visit-flow`):

```bash
npm install
npm run dev
```

Aplikasi web berjalan di `http://localhost:5173`. Pastikan variabel environment `VITE_API_URL` mengarah ke `http://localhost:4000` jika tidak menggunakan konfigurasi default.

### 3. Menjalankan Pengujian API & Aturan Bisnis

Di dalam folder `backend`, jalankan perintah berikut:

```bash
npm test
```

## Akun Demo

Seluruh endpoint data (`/api/activities` dan `/api/entities`) dilindungi autentikasi token sesi (`POST /api/auth/login`), sehingga tidak dapat diakses atau dimanipulasi langsung melalui URL tanpa login terlebih dahulu:

- **Akun Sales 1:** username `sales.andi` | password `Password123!`
- **Akun Sales 2:** username `sales.sari` | password `Password123!`

## Keputusan Teknis & Alasan Pemilihan Tech Stack

- **Frontend — React, TypeScript, Vite, dan Tailwind CSS:** Memberikan keamanan tipe data (_type-safety_), waktu kompilasi dan HMR yang cepat saat pengembangan, serta styling utilitas yang konsisten untuk tampilan tabel, ringkasan, filter, dan modal. Menggunakan `import type` agar kompatibel penuh dengan opsi `verbatimModuleSyntax` pada konfigurasi Vite + TypeScript.
- **Backend — Node.js, Express, dan TypeScript (`tsx`):** Memungkinkan penggunaan bahasa TypeScript secara konsisten di sisi frontend maupun backend, penyusunan endpoint RESTful yang jelas (`GET /api/activities`, `POST /api/activities`, `PATCH /api/activities/:id`, `GET /api/entities`), serta pengujian integrasi ringan menggunakan modul bawaan `node:test`.
- **Autentikasi & Keamanan Endpoint:** Menerapkan login sesi berbasis token Bearer di memori server melalui middleware `requireAuth` agar setiap permintaan data dan pembaruan status kunjungan tervalidasi.
- **Pencarian Entitas & Fallback:** Endpoint `GET /api/entities` memfilter master data berdasarkan parameter `segment` dan `search`, mencegah opsi duplikat dengan pembedaan jenis entitas (`type`: `Instansi`, `Perusahaan`, `Klinik Mitra`), serta menyediakan mekanisme fallback ke riwayat kunjungan (`activities`) apabila master data tidak memiliki hasil yang relevan.
- **Pencatatan Nama Sales:** Menambahkan field `salesName` saat pembuatan rencana kunjungan (`POST /api/activities`) dan menampilkannya pada daftar kunjungan serta fitur pencarian.

## Batasan yang Diketahui

- **Penyimpanan In-Memory:** Data entitas, aktivitas kunjungan, dan sesi token disimpan di memori proses Node.js (`in-memory`). Apabila server backend di-restart, data baru atau perubahan status akan kembali ke data seed awal.
- **Belum Menggunakan Database Eksternal:** Belum terhubung ke database relasional atau dokumen eksternal (seperti PostgreSQL, MySQL, atau MongoDB) maupun migrasi skema.
- **Tidak Ada Deployment Publik:** Aplikasi dirancang dan dijalankan secara lokal (`localhost`) sesuai ketentuan pengumpulan prototype.
- **Autentikasi Sederhana:** Token sesi disimpan di memori server dan `localStorage` sisi klien untuk kebutuhan prototype lokal, bukan JWT dengan mekanisme refresh token maupun hashing password berbasis bcrypt/Argon2.

## Penggunaan AI

- **Persentase penggunaan AI:** **50% bantuan AI** (referensi struktur kode awal, boilerplate endpoint, serta draf pengujian) dan **50% pengerjaan mandiri pengembang** (perancangan arsitektur, penyesuaian aturan bisnis, penyusunan data seed, penataan UI/UX, debugging, serta verifikasi akhir).
- **Fungsi / bagian yang menggunakan AI:**
  - `backend/src/routes/activities.routes.ts` — referensi awal logika filter multi-kriteria dan struktur endpoint `POST` / `PATCH`.
  - `backend/src/routes/entities.routes.ts` — referensi awal deduplikasi entitas dan fallback ke riwayat kunjungan.
  - `backend/src/middleware/auth.ts` & `backend/src/routes/auth.routes.ts` — draf awal middleware autentikasi token sesi.
  - `backend/src/tests/api.test.ts` — kerangka awal pengujian integrasi API dengan `node:test`.
  - `src/services/api.ts` & komponen tabel/modal (`ActivityList.tsx`, `FilterBar.tsx`, `CreateActivit.tsx`) — kerangka awal komunikasi API dan layout komponen.
