# Dokumentasi OpenIMIS Hospital & Insurance Learning Sandbox

Selamat datang di pusat dokumentasi **OpenIMIS Hospital & Insurance Learning Sandbox** — lingkungan pembelajaran interaktif untuk memahami ekosistem asuransi kesehatan berbasis **openIMIS 26.04**, alur rumah sakit (FKRTL), simulasi **Mobile JKN**, simulasi **P-Care (FKTP)**, **Deteksi Anomali Klaim (AI Hybrid)**, **GraphQL**, dan **HL7 FHIR R4**.

Seluruh fitur dalam sandbox ini terhubung langsung ke instance **openIMIS** milikmu sendiri tanpa data tiruan (*no mock data*), sehingga setiap pencarian, pendaftaran, pengajuan klaim, hingga adjudikasi benar-benar memanggil API GraphQL dan FHIR R4 yang asli.

---

## Peta Dokumentasi

Pilih dokumen sesuai kebutuhanmu:

| Dokumen | Untuk Siapa? | Ringkasan Isi |
|---|---|---|
| **[1. Panduan Instalasi & Cara Run](GETTING_STARTED.md)** | Pengguna baru, mahasiswa, developer yang ingin clone & menjalankan repo | Prasyarat, cara clone repo, konfigurasi `.env` & `.env.openSearch`, menjalankan Docker openIMIS, menjalankan frontend Node.js, setup Python AI Anomali, dan *troubleshooting*. |
| **[2. Panduan Pengguna / User Manual](USER_MANUAL.md)** | Seluruh pengguna sandbox (peserta belajar, praktisi RS, analis, QA) | Panduan langkah demi langkah untuk **seluruh 18 menu** di sidebar, fitur header (Health Badge, Cara Kerja GraphQL, Inspeksi API, Login/Ganti Akun), tombol *Lihat GraphQL*, dan contoh skenario penggunaan. |
| **[3. Dokumentasi Teknis, API & Pengujian](TECHNICAL_AND_API.md)** | Developer, arsitek sistem, QA/SQA | Diagram Arsitektur & Use Case (SVG), ERD & Sequence Diagram (Mermaid), spesifikasi endpoint proxy `server.js`, mekanisme JWT + CSRF, daftar skrip verifikasi (`npm run verify:*`), dan daftar 6 *bug upstream* openIMIS 26.04. |
| **[4. Ketentuan, Lisensi & Panduan Kontribusi](TERMS_AND_GUIDELINES.md)** | Kontributor, pengguna publik, pengelola deployment | Ketentuan lisensi **GNU AGPL v3.0**, atribusi *upstream*, disclaimer BPJS & SatuSehat, aturan privasi data & keamanan, serta alur kontribusi Git. |

---

## Gambaran Cepat Fitur Sandbox

Sandbox menyediakan **18 tampilan utama** yang dikelompokkan dalam **4 kategori sidebar**, ditambah alat bantu pembelajaran global di bagian header:

### 1. Simulasi Bisnis (4 Menu)
- **Alur Rumah Sakit (E2E)** — 5 tahap layanan FKRTL dari cek eligibilitas hingga adjudikasi klaim nyata (`createClaim` → `submitClaims` → `processClaims`).
- **Mobile JKN** — 8 tahap layanan mandiri peserta yang memetakan konsep BPJS ke entitas openIMIS.
- **P-Care (FKTP)** — 9 tahap layanan faskes tingkat pertama (Puskesmas/Klinik) hingga rujukan FKRTL dan pengiriman klaim.
- **Peta Konsep** — Ringkasan 4 pilar jaminan kesehatan dan alur tabel inti openIMIS.

### 2. Layanan RS / Master Data CRUD (5 Menu)
- **Pasien & Peserta** — Pencarian, filter, detail (polis + klaim), cek eligibilitas, tambah, ubah, dan hapus peserta (`Insuree`).
- **Keluarga (KK)** — Manajemen Kartu Keluarga, daftar anggota, penetapan kepala keluarga (`setFamilyHead`), dan CRUD keluarga.
- **Katalog Medis** — Referensi Diagnosa ICD-10, CRUD Obat/Alkes, dan CRUD Tindakan Medis.
- **Pricelist** — Pengelolaan daftar harga obat & tindakan (`priceOverrule`) yang dipakai saat adjudikasi.
- **Faskes & Wilayah** — CRUD Fasilitas Kesehatan (level H/C/D) dan hierarki Wilayah Administratif (*Region → District → Ward → Village*).

### 3. Asuransi & Audit (5 Menu)
- **Klaim & Adjudikasi** — Pantau seluruh status klaim (`1 Rejected`, `2 Entered`, `4 Checked`, `8 Processed`, `16 Valuated`), buat klaim, verifikasi, dan proses adjudikasi.
- **Produk & Polis** — CRUD Produk Jaminan serta penerbitan, perpanjangan (*renew*), dan penangguhan (*suspend*) Polis.
- **Iuran & Premi** — Ringkasan finansial dan CRUD catatan pembayaran premi peserta.
- **Deteksi Anomali Klaim** — Analisis *hybrid* (5 aturan bisnis + algoritma *IsolationForest* Python) untuk menandai klaim yang memerlukan audit manual.
- **Tiket & Aduan** — Modul *grievance* lengkap: buat tiket, tambah komentar, selesaikan, dan buka ulang pengaduan.

### 4. Integrasi & API (4 Menu + Alat Global)
- **GraphQL Playground** — Editor query & variables JSON, *Template per Modul*, *Schema Browser* (*live introspection*), simpan query, dan ekspor `cURL`.
- **Katalog API** — Referensi **160 operasi GraphQL** (80 query + 80 mutation across 24 modul) dan **34 resource HL7 FHIR R4**.
- **HL7 FHIR R4 Explorer** — Penjelajah endpoint REST FHIR R4 (GET by ID, Search, `_count`, salin JSON & cURL).
- **Dokumentasi In-App**, Pop-up **Cara Kerja GraphQL** (8 tab materi), Drawer **Inspeksi API** (JWT + log request/response real-time), dan tombol **Lihat GraphQL**.

---

## Ringkasan Jalur Cepat (Quick Start)

Jika perangkatmu sudah memiliki **Docker Desktop**, **Node.js 18+**, dan **Python 3.10+**:

```bash
# 1. Clone repositori
git clone https://github.com/muddglobb/openimis-learning-sandbox.git
cd openimis-learning-sandbox

# 2. Siapkan file environment (aktifkan DEMO_DATASET=true di .env untuk data demo)
cp .env.example .env
cp .env.openSearch.example .env.openSearch

# 3. Jalankan backend openIMIS via Docker Compose
docker compose up -d

# 4. Pasang dependensi & jalankan sandbox frontend
cd frontend
npm install
npm start
```

Buka browser dan akses **`http://localhost:3000`**.

> Untuk langkah detail termasuk perintah **Windows PowerShell**, pengaturan `.env`, instalasi dependensi Python AI Anomali, serta solusi kendala umum, lanjutkan ke **[Panduan Instalasi & Cara Run](GETTING_STARTED.md)**.

---

## Diagram Arsitektur & Use Case

- ![Arsitektur Sistem](assets/architecture.svg)
- ![Use Case Diagram](assets/use-case.svg)

> Lihat penjelasan mendalam setiap komponen dan alur interaksi pada **[Dokumentasi Teknis, API & Pengujian](TECHNICAL_AND_API.md)**.
