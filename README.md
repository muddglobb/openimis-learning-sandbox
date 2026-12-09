<div align="center">

<img src="https://openimis.org/themes/custom/ffw/logo.svg" width="180px" alt="openIMIS logo" />

# OpenIMIS Learning Sandbox

**Dikembangkan di bawah Mata Kuliah Capstone Project — Program Studi Ilmu Komputer, Universitas Gadjah Mada (UGM)**

<!-- TODO: Ganti URL placeholder di bawah ini dengan tautan live site Anda -->
<p>
  <a href="https://your-live-site-url.example.com" target="_blank" rel="noopener noreferrer">
    <img src="https://img.shields.io/badge/Visit_Live_Site_%E2%86%97-0284C7?style=for-the-badge" alt="Visit Live Site" height="40" />
  </a>
</p>

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](LICENSE.md)
[![openIMIS](https://img.shields.io/badge/openIMIS-26.04-0EA5E9.svg)](https://openimis.org)
[![API: GraphQL](https://img.shields.io/badge/API-GraphQL-E10098.svg?logo=graphql&logoColor=white)](docs/TECHNICAL_AND_API.md)
[![Standard: HL7 FHIR R4](https://img.shields.io/badge/Standard-HL7%20FHIR%20R4-EF4444.svg)](docs/TECHNICAL_AND_API.md)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933.svg?logo=node.js&logoColor=white)](frontend/package.json)
[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB.svg?logo=python&logoColor=white)](frontend/ai/requirements.txt)
[![DPG Badge](https://img.shields.io/badge/Verified-DPG-3333AB?logo=data:image/svg%2bxml;base64,PHN2ZyB3aWR0aD0iMzEiIGhlaWdodD0iMzMiIHZpZXdCb3g9IjAgMCAzMSAzMyIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTE0LjIwMDggMjEuMzY3OEwxMC4xNzM2IDE4LjAxMjRMMTEuNTIxOSAxNi40MDAzTDEzLjk5MjggMTguNDU5TDE5LjYyNjkgMTIuMjExMUwyMS4xOTA5IDEzLjYxNkwxNC4yMDA4IDIxLjM2NzhaTTI0LjYyNDEgOS4zNTEyN0wyNC44MDcxIDMuMDcyOTdMMTguODgxIDUuMTg2NjJMMTUuMzMxNCAtMi4zMzA4MmUtMDVMMTEuNzgyMSA1LjE4NjYyTDUuODU2MDEgMy4wNzI5N0w2LjAzOTA2IDkuMzUxMjdMMCAxMS4xMTc3TDMuODQ1MjEgMTYuMDg5NUwwIDIxLjA2MTJMNi4wMzkwNiAyMi44Mjc3TDUuODU2MDEgMjkuMTA2TDExLjc4MjEgMjYuOTkyM0wxNS4zMzE0IDMyLjE3OUwxOC44ODEgMjYuOTkyM0wyNC44MDcxIDI5LjEwNkwyNC42MjQxIDIyLjgyNzdMMzAuNjYzMSAyMS4wNjEyTDI2LjgxNzYgMTYuMDg5NUwzMC42NjMxIDExLjExNzdMMjQuNjI0MSA5LjM1MTI3WiIgZmlsbD0id2hpdGUiLz4KPC9zdmc+Cg==)](https://digitalpublicgoods.net/r/openimis)

</div>

---

## Deskripsi Proyek

**OpenIMIS Learning Sandbox** (*OpenIMIS Hospital & Insurance Learning Sandbox*) adalah lingkungan pembelajaran interaktif berbasis web yang dibangun di atas **openIMIS 26.04** untuk membantu mahasiswa, pengembang sistem informasi kesehatan, analis jaminan kesehatan, dan praktisi rumah sakit memahami secara langsung cara kerja ekosistem asuransi kesehatan digital dari hulu ke hilir.

Proyek ini dikembangkan sebagai bagian dari mata kuliah **Capstone Project — Ilmu Komputer Universitas Gadjah Mada (UGM)**, dengan menggabungkan distribusi Docker resmi **openIMIS** bersama antarmuka simulasi interaktif, modul manajemen data operasional, deteksi anomali klaim berbasis AI, serta perangkat eksplorasi API modern (**GraphQL** dan **HL7 FHIR R4**).

### Mengapa Sandbox Ini Dibuat?

- **100% Real API (No Mock Data):** Seluruh pencarian peserta, cek eligibilitas, pengelolaan polis, pengajuan klaim, hingga proses adjudikasi memanggil endpoint **GraphQL** dan **HL7 FHIR R4** asli milik instance openIMIS yang sedang berjalan — bukan data tiruan.
- **Konteks Jaminan Kesehatan Indonesia:** Menyediakan simulasi alur bisnis yang memetakan konsep layanan kesehatan di Indonesia — **Alur Rumah Sakit (FKRTL)**, **Mobile JKN**, dan **P-Care (FKTP)** — langsung ke entitas serta operasi asli openIMIS.
- **Transparansi Teknis untuk Pembelajaran:** Setiap aksi di antarmuka dilengkapi tombol **"Lihat GraphQL"**, drawer **Inspeksi API** (token JWT + log request/response real-time), materi edukasi **Cara Kerja GraphQL**, dan **GraphQL Playground** dengan *live schema introspection*.
- **Eksperimen Anti-Fraud & Audit Klaim:** Dilengkapi modul **Deteksi Anomali Klaim (AI Hybrid)** yang memadukan aturan bisnis medis/finansial dengan algoritma *machine learning* (*IsolationForest*) untuk menandai klaim yang memerlukan audit manual.

---

## Daftar Isi

1. [Deskripsi Proyek](#deskripsi-proyek)
2. [Fitur Utama (4 Environment & 19 Tampilan)](#fitur-utama-4-environment--19-tampilan)
3. [Arsitektur Sistem & Tech Stack](#arsitektur-sistem--tech-stack)
4. [Struktur Repositori](#struktur-repositori)
5. [Prasyarat & Instalasi (Quick Start)](#prasyarat--instalasi-quick-start)
6. [Pengujian & Verifikasi Otomatis](#pengujian--verifikasi-otomatis)
7. [Peta Dokumentasi Lengkap](#peta-dokumentasi-lengkap)
8. [Disclaimer, Batasan & Keamanan](#disclaimer-batasan--keamanan)
9. [Atribusi Upstream & Lisensi](#atribusi-upstream--lisensi)

---

## Fitur Utama (4 Environment & 19 Tampilan)

Antarmuka sandbox dirancang dengan **4 Environment Switcher** utama yang mencakup **19 tampilan** (1 *Learning Hub* + 18 modul fungsional) serta alat bantu pembelajaran global di bagian header:

### 1. Learning Hub (1 Tampilan)
- **Beranda Belajar (`Learning Hub`)** — Pusat navigasi jalur pembelajaran, status koneksi ke layanan GraphQL & FHIR openIMIS secara *real-time*, informasi sesi akun aktif, serta akses cepat ke tiap skenario simulasi.

### 2. Simulasi Kesehatan (4 Modul)
| Modul | Alur & Cakupan | Operasi openIMIS Utama |
|---|---|---|
| **Alur Rumah Sakit (E2E)** | 5 tahap layanan FKRTL: admisi → diagnosa ICD-10 → billing → pengajuan klaim → adjudikasi | `insurees`, `policyEligibilityByInsuree`, `diagnoses`, `medicalServices`, `medicalItems`, `createClaim`, `submitClaims`, `processClaims` |
| **Mobile JKN** | 8 tahap layanan mandiri peserta: login kartu/NIK → status kepesertaan → manfaat → iuran → ganti FKTP → antrean → riwayat pelayanan → aduan | `insurees`, `policyEligibilityByInsuree`, `policiesByInsuree`, `premiums`, `healthFacilities`, `updateInsuree`, `claims`, `createTicket` |
| **P-Care (FKTP)** | 9 tahap layanan Puskesmas/Klinik: login faskes → cari peserta → eligibilitas → kunjungan → tindakan → resep → rujukan FKRTL → kirim klaim → ringkasan | `healthFacilities`, `insurees`, `policyEligibilityByInsuree`, `createClaim`, `updateClaim`, `submitClaims`, `processClaims` |
| **Peta Konsep** | Ringkasan visual 4 pilar jaminan kesehatan dan keterkaitan tabel/entitas inti openIMIS | Referensi arsitektur & pemetaan konsep |

### 3. Operasional Asuransi (10 Modul)

**Layanan RS & Master Data (CRUD):**
- **Pasien & Peserta (`Insuree`)** — Pencarian, filter, detail lengkap (polis + riwayat klaim), cek eligibilitas, tambah, ubah, dan hapus peserta.
- **Keluarga / KK (`Family`)** — Manajemen Kartu Keluarga, daftar anggota keluarga, penetapan kepala keluarga (`setFamilyHead`), dan CRUD keluarga.
- **Katalog Medis** — Referensi Diagnosa ICD-10, CRUD Obat/Alkes (`MedicalItem`), dan CRUD Tindakan Medis (`MedicalService`).
- **Pricelist** — Pengelolaan daftar harga obat dan tindakan (`priceOverrule`) sebagai acuan adjudikasi klaim.
- **Faskes & Wilayah** — CRUD Fasilitas Kesehatan (level `H`/`C`/`D`) serta hierarki Wilayah Administratif (*Region → District → Ward → Village*).

**Asuransi, Keuangan & Audit:**
- **Klaim & Adjudikasi** — Pantau seluruh status klaim (`1 Rejected`, `2 Entered`, `4 Checked`, `8 Processed`, `16 Valuated`), buat klaim, verifikasi, proses adjudikasi, dan lihat riwayat klaim.
- **Produk & Polis** — CRUD Produk Jaminan serta penerbitan (`createPolicy`), perpanjangan (`renewPolicy`), dan penangguhan (`suspendPolicies`) Polis.
- **Iuran & Premi** — Ringkasan finansial dan CRUD catatan pembayaran premi peserta (`Premium`).
- **Deteksi Anomali Klaim (AI Hybrid)** — Analisis klaim otomatis melalui `POST /api/anomaly/claims` yang menjalankan skrip Python (`frontend/ai/claim_anomaly.py`) menggunakan **5 aturan bisnis** (tagihan di atas katalog, koreksi penjamin, outlier biaya per ICD, lama rawat ekstrem, klaim ganda) ditambah deteksi pola anomali berbasis **IsolationForest** (`scikit-learn`).
- **Tiket & Aduan (`Grievance`)** — Buat tiket pengaduan, tambah komentar, selesaikan, dan buka ulang tiket.

### 4. Studio Developer (4 Modul + Alat Global Header)
- **GraphQL Playground v2** — Editor query & JSON variables, *Template per Modul*, *Schema Browser* (*live introspection* `__schema`), simpan query di `localStorage`, ekspor `cURL`, dan shortcut `Ctrl+Enter`.
- **Katalog API** — Referensi terstruktur berisi **160 operasi GraphQL** (80 query + 80 mutation across 24 modul openIMIS 26.04) dan **34 resource HL7 FHIR R4**, lengkap dengan tombol *"Coba"* langsung ke Playground.
- **HL7 FHIR R4 Explorer** — Penjelajah endpoint REST FHIR R4 (Patient, Group, Coverage, Claim, ClaimResponse, Organization, Medication, ActivityDefinition, CodeSystem/ValueSet, dll.) dengan fitur `GET by ID`, search query, `_count`, salin JSON, dan salin `cURL`.
- **Dokumentasi In-App & Alat Global Header:**
  - **Health Badge** — Indikator status konektivitas GraphQL & FHIR beserta latensi.
  - **Pop-up "Cara Kerja GraphQL"** — 8 tab materi edukatif (Konsep, Anatomi Query, Relay Connection, Mutation, Autentikasi, Error Handling, Filter & Urutan, GraphQL vs FHIR).
  - **Tombol "Lihat GraphQL"** — Menampilkan dokumen GraphQL, variables, dan respons aktual dari setiap aksi yang baru dijalankan.
  - **Drawer "Inspeksi API"** — Menampilkan token JWT aktif dan riwayat *request/response* API secara *real-time*.

---

## Arsitektur Sistem & Tech Stack

### Diagram Arsitektur

![Arsitektur Sistem OpenIMIS Learning Sandbox](docs/assets/architecture.svg)

### Tech Stack

| Lapisan | Teknologi | Peran |
|---|---|---|
| **Frontend (SPA)** | HTML5, Tailwind CSS (CDN), Lucide Icons, Modular Vanilla JS | Antarmuka 4 environment & 19 tampilan, klien GraphQL/FHIR (`api.js`), router & komponen UI |
| **API Proxy & BFF** | Node.js 18+, Express 4, CORS | Menyajikan aset statis, proxy aman ke `/api/graphql` & `/api/api_fhir_r4` (meneruskan JWT, Cookie sesi & `X-CSRFToken`), endpoint `/api/health` & `/api/anomaly/claims` |
| **AI Anomaly Engine** | Python 3.10+, `scikit-learn`, `pandas`, `numpy` | Analisis anomali klaim *hybrid* (5 aturan bisnis + *IsolationForest* per batch) |
| **Core Insurance Backend** | openIMIS 26.04 (Docker Compose) | Django + Graphene GraphQL, HL7 FHIR R4, PostgreSQL (atau MSSQL), Celery Workers, RabbitMQ, Redis, Nginx, OpenSearch |
| **Quality Assurance** | Node.js scripts, `graphql`, Headless Chrome | Validasi sintaks GraphQL, kontrak skema 26.04, UI test, E2E lifecycle test, dan live smoke test |

> Untuk diagram **Use Case (SVG)**, **ERD**, **Sequence Diagram (Mermaid)**, serta spesifikasi teknis lengkap endpoint proxy, lihat **[docs/TECHNICAL_AND_API.md](docs/TECHNICAL_AND_API.md)**.

---

## Struktur Repositori

```text
openimis-learning-sandbox/
├── compose*.yml                       # Konfigurasi Docker Compose upstream openIMIS 26.04
├── .env.example                       # Template variabel lingkungan openIMIS
├── .env.openSearch.example            # Template variabel lingkungan OpenSearch
├── deploy_openimis.sh                 # Skrip bantu deployment openIMIS (Linux/macOS)
├── docs/                              # Pusat dokumentasi proyek
│   ├── README.md                      # Ringkasan & peta dokumentasi
│   ├── GETTING_STARTED.md             # Panduan instalasi lengkap & troubleshooting
│   ├── USER_MANUAL.md                 # Panduan pengguna untuk seluruh menu & skenario
│   ├── TECHNICAL_AND_API.md           # Arsitektur, ERD, Sequence, API Proxy & bug upstream
│   ├── TERMS_AND_GUIDELINES.md        # Lisensi AGPL v3, disclaimer, privasi & kontribusi
│   └── assets/                        # Diagram SVG interaktif (architecture.svg, use-case.svg)
└── frontend/                          # Aplikasi OpenIMIS Learning Sandbox
    ├── server.js                      # Express static server + proxy GraphQL/FHIR + AI bridge
    ├── package.json                   # Dependensi Node.js & skrip verifikasi (npm run verify:*)
    ├── README.md                      # Referensi teknis ringkas modul frontend
    ├── ai/
    │   ├── claim_anomaly.py           # Engine Deteksi Anomali Klaim (5 rules + IsolationForest)
    │   └── requirements.txt           # Dependensi Python (numpy, pandas, scikit-learn)
    ├── public/
    │   ├── index.html                 # Shell aplikasi SPA (4 environment, 19 tampilan)
    │   ├── css/styles.css             # Styling kustom workspace
    │   └── js/
    │       ├── api.js                 # Klien API GraphQL & FHIR + manajemen JWT & CSRF
    │       ├── api-catalog-data.js    # Metadata 160 operasi GraphQL + 34 resource FHIR R4
    │       ├── app.js                 # Router, modal, toast, UiKit & inspector drawer
    │       ├── workspace-ui.js        # Controller 4 environment, breadcrumb & stepper
    │       ├── graphql-help.js        # Pop-up edukasi GraphQL & pratinjau operasi terakhir
    │       ├── util.js                # Helper Relay Global ID, formatter, XSS escape
    │       └── modules/               # 16 modul fungsional (simulation, mobile-jkn, pcare,
    │                                  # patients, families, claims, policies, medical, pricelist,
    │                                  # facilities, finance, anomaly, tickets, fhir,
    │                                  # api-explorer, api-catalog)
    └── scripts/                       # Rangkaian uji otomatis (smoke, UI, E2E, GraphQL, schema)
```

---

## Prasyarat & Instalasi (Quick Start)

### Prasyarat Sistem

| Komponen | Versi Minimum | Keterangan |
|---|---|---|
| **Git** | 2.30+ | Clone & manajemen repositori |
| **Docker Desktop** / Docker Engine | Compose v2.20+ | Menjalankan stack backend openIMIS |
| **Node.js & npm** | Node.js 18+ | Menjalankan Express proxy & skrip uji |
| **Python 3** | Python 3.10+ | Opsional — wajib jika menggunakan tab **Deteksi Anomali Klaim** |
| **RAM & Disk** | Min. 8 GB RAM (disarankan 16 GB), 10–15 GB disk | Untuk container DB, Django, Celery, RabbitMQ, Redis, OpenSearch |

### Langkah Menjalankan Secara Lokal

#### 1. Clone Repositori
```bash
git clone https://github.com/muddglobb/openimis-learning-sandbox.git
cd openimis-learning-sandbox
```

#### 2. Siapkan File Environment (`.env`)

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env
Copy-Item .env.openSearch.example .env.openSearch
```

**macOS / Linux (Bash):**
```bash
cp .env.example .env
cp .env.openSearch.example .env.openSearch
```

> **Tip Penting:** Buka file `.env` dan aktifkan **`DEMO_DATASET=true`** (hapus tanda `#`) pada penyalaan pertama agar database otomatis terisi data demo (peserta, keluarga, faskes, produk, polis, klaim, katalog medis) serta akun demo `Admin / admin123`. Pastikan juga mengisi `SECRET_KEY` dengan string acak yang kuat.

#### 3. Jalankan Backend openIMIS via Docker Compose
```bash
docker compose up -d
```
*(Penyalaan pertama umumnya memakan waktu 3–8 menit untuk unduh image, migrasi DB, dan impor dataset demo.)*

Pastikan endpoint GraphQL sudah siap:
```bash
curl -s -X POST http://localhost/api/graphql \
  -H "Content-Type: application/json" \
  -d '{"query":"{ __typename }"}'
```

#### 4. Pasang Dependensi & Jalankan Sandbox Frontend
```bash
cd frontend
npm install
npm start
```

Buka browser dan akses **`http://localhost:3000`**. Pada lingkungan lokal, sandbox akan melakukan autentikasi awal ke instance openIMIS menggunakan akun demo `Admin / admin123`.

#### 5. (Opsional) Aktifkan Fitur AI Deteksi Anomali Klaim

Dari dalam folder `frontend/`:
```powershell
# Windows
py -3 -m pip install -r ai/requirements.txt
```
```bash
# macOS / Linux
python3 -m pip install -r ai/requirements.txt
```

### Variabel Lingkungan Sandbox (`frontend/server.js`)

| Variabel | Default | Keterangan |
|---|---|---|
| `PORT` | `3000` | Port server Express sandbox |
| `OPENIMIS_HOST` | `http://localhost` | Base URL instance openIMIS backend |
| `OPENIMIS_USER` | `Admin` | Username untuk skrip *smoke test* / *E2E* |
| `OPENIMIS_PASS` | `admin123` | Password untuk skrip *smoke test* / *E2E* |
| `PYTHON_BIN` | `py` (Win) / `python3` (Unix) | Path executable Python untuk modul AI Anomali |

> Panduan instalasi lengkap, perawatan container, dan *troubleshooting* tersedia di **[docs/GETTING_STARTED.md](docs/GETTING_STARTED.md)**.

---

## Pengujian & Verifikasi Otomatis

Dari dalam folder `frontend/`, sandbox menyediakan rangkaian verifikasi berlapis dari offline hingga live integration test:

```bash
# 1. Validasi sintaks seluruh dokumen GraphQL (offline)
npm run verify:graphql

# 2. Validasi kontrak field terhadap snapshot skema openIMIS 26.04 (offline)
npm run verify:schema

# 3. Uji render tampilan UI di headless Chrome
npm run verify:ui

# 4. Rekam & validasi request nyata via mock openIMIS
npm run verify:capture

# 5. Uji siklus klaim penuh: create -> submit -> process -> delete (butuh openIMIS hidup)
npm run verify:e2e

# 6. Smoke test seluruh operasi GraphQL & FHIR ke openIMIS hidup (butuh Docker aktif)
npm run verify

# Menjalankan rangkaian offline + capture sekaligus
npm run verify:all
```

Utilitas skema & dokumentasi tambahan:
```bash
npm run schema:fetch                    # Unduh snapshot skema GraphQL terbaru dari openIMIS hidup
npm run schema:inspect -- ItemGQLType   # Inspeksi daftar field suatu tipe GraphQL
npm run shots                           # Ambil tangkapan layar seluruh tampilan
```

---

## Peta Dokumentasi Lengkap

| Dokumen | Target Pembaca | Ringkasan Isi |
|---|---|---|
| **[docs/README.md](docs/README.md)** | Semua pengguna | Ringkasan fitur dan navigasi pusat dokumentasi |
| **[docs/GETTING_STARTED.md](docs/GETTING_STARTED.md)** | Mahasiswa, pengguna baru, developer | Instalasi langkah demi langkah, konfigurasi `.env`, Docker, Node.js, Python AI, dan *troubleshooting* |
| **[docs/USER_MANUAL.md](docs/USER_MANUAL.md)** | Pengguna sandbox, praktisi RS, QA | Panduan lengkap setiap menu, simulasi E2E, Mobile JKN, P-Care, AI Anomali, dan Playground |
| **[docs/TECHNICAL_AND_API.md](docs/TECHNICAL_AND_API.md)** | Developer, arsitek sistem, SQA | Diagram Arsitektur & Use Case (SVG), ERD & Sequence (Mermaid), proxy `server.js`, JWT + CSRF, serta 6 *upstream quirks* openIMIS 26.04 |
| **[docs/TERMS_AND_GUIDELINES.md](docs/TERMS_AND_GUIDELINES.md)** | Kontributor & pengelola deployment | Ketentuan lisensi AGPL v3.0, disclaimer BPJS & SatuSehat, privasi data, panduan keamanan, dan alur Git |
| **[frontend/README.md](frontend/README.md)** | Developer frontend | Referensi ringkas modul frontend, pemetaan Mobile JKN/P-Care, dan catatan teknis API |

---

## Disclaimer, Batasan & Keamanan

1. **Simulasi Edukatif — Tidak Terhubung ke BPJS Kesehatan maupun SatuSehat:**
   - Modul **Mobile JKN** dan **P-Care (FKTP)** sepenuhnya merupakan simulasi pembelajaran yang memetakan konsep BPJS ke entitas openIMIS. Tidak ada panggilan ke API BPJS (Mobile JKN, P-Care, VClaim, Antrean Online).
   - Endpoint **HL7 FHIR R4** terhubung ke instance **openIMIS** lokal, bukan platform SatuSehat Kemenkes RI.
   - Model **Deteksi Anomali Klaim** (`frontend/ai/claim_anomaly.py`) bersifat edukatif dan belum dikalibrasi untuk keputusan audit klinis atau pembayaran produksi.
2. **Privasi Data (Dilarang Memasukkan Data Pasien Asli):**
   - **Dilarang keras** memasukkan PII/PHI sungguhan (NIK asli, nomor kartu BPJS asli, nama pasien nyata, atau rekam medis asli). Gunakan selalu *demo dataset* atau data sintetis.
3. **Keamanan Lingkungan Non-Lokal:**
   - File `.env` dan `.env.openSearch` tidak boleh di-commit ke Git.
   - Akun demo `Admin / admin123` serta penyimpanan sesi lokal ditujukan hanya untuk pembelajaran lokal. Sebelum ekspos ke jaringan publik/staging, wajib mengganti seluruh kredensial, mengaktifkan HTTPS/TLS, dan melakukan *hardening* autentikasi (lihat **[docs/TERMS_AND_GUIDELINES.md](docs/TERMS_AND_GUIDELINES.md)**).
4. **Known Upstream Quirks (openIMIS 26.04):**
   - Terdapat 6 perilaku/bug bawaan upstream openIMIS 26.04 (seperti `datetime_safe.strftime` saat menyimpan detail layanan/obat pada klaim, `policyValues`, dan `ValueSet/*` HTTP 500) yang telah ditangani secara adaptif oleh sandbox. Detail lengkap didokumentasikan pada **[docs/TECHNICAL_AND_API.md](docs/TECHNICAL_AND_API.md)**.

---

## Atribusi Upstream & Lisensi

Repositori ini merupakan **fork dan karya turunan (*derivative work*)** dari distribusi Docker resmi **[openimis/openimis-dist_dkr](https://github.com/openimis/openimis-dist_dkr)** © openIMIS contributors.

- Seluruh konfigurasi Docker *upstream* tetap dipertahankan tanpa perubahan yang merusak kompatibilitas.
- Seluruh aplikasi pembelajaran sandbox berada di folder [`frontend/`](frontend/README.md) dan dokumentasi lengkap berada di folder [`docs/`](docs/README.md).
- Untuk menyinkronkan pembaruan dari *upstream*:

```bash
git remote add upstream https://github.com/openimis/openimis-dist_dkr.git
git fetch upstream && git merge upstream/develop
```

- Panduan instalasi resmi *upstream* openIMIS: [openIMIS Docker Installation Wiki](https://openimis.atlassian.net/wiki/spaces/OP/pages/963182705/MO1.1+Install+the+modular+openIMIS+using+Docker)

### Lisensi

Proyek ini dilisensikan di bawah **GNU Affero General Public License v3.0 (AGPL v3.0)** mengikuti lisensi *upstream* openIMIS. Lihat [`LICENSE.md`](LICENSE.md) dan [`GNU AFFERO GENERAL PUBLIC LICENSE.md`](GNU%20AFFERO%20GENERAL%20PUBLIC%20LICENSE.md) untuk teks lisensi lengkap.
