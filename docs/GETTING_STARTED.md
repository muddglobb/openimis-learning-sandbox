# Panduan Akses Repositori, Instalasi & Cara Menjalankan

Dokumen ini menjelaskan secara lengkap cara mengakses repositori **OpenIMIS Learning Sandbox**, menyiapkan konfigurasi lingkungan (*environment*), menjalankan **openIMIS 26.04** menggunakan Docker, menjalankan aplikasi **Sandbox Frontend**, serta mengaktifkan fitur opsional **AI Deteksi Anomali Klaim**.

---

## Daftar Isi

1. [Prasyarat Sistem](#1-prasyarat-sistem)
2. [Mengakses & Clone Repositori](#2-mengakses--clone-repositori)
3. [Konfigurasi Environment (.env)](#3-konfigurasi-environment-env)
4. [Menjalankan Backend OpenIMIS (Docker)](#4-menjalankan-backend-openimis-docker)
5. [Menjalankan Aplikasi Sandbox (Frontend)](#5-menjalankan-aplikasi-sandbox-frontend)
6. [Setup Fitur AI Deteksi Anomali Klaim (Opsional)](#6-setup-fitur-ai-deteksi-anomali-klaim-opsional)
7. [Variabel Lingkungan Sandbox](#7-variabel-lingkungan-sandbox)
8. [Operasi Harian & Perawatan Container](#8-operasi-harian--perawatan-container)
9. [Troubleshooting (Pemecahan Masalah)](#9-troubleshooting-pemecahan-masalah)

---

## 1. Prasyarat Sistem

Pastikan perangkat yang digunakan memenuhi kebutuhan berikut:

| Komponen | Versi Minimum | Wajib / Opsional | Fungsi |
|---|---|---|---|
| **Git** | 2.30+ | Wajib | Mengunduh (*clone*) dan memperbarui repositori |
| **Docker Desktop** (atau Docker Engine + Compose v2) | Compose v2.20+ | Wajib | Menjalankan tumpukan backend openIMIS (DB, Django, Celery, Redis, RabbitMQ, OpenSearch) |
| **Node.js & npm** | Node.js 18+ | Wajib | Menjalankan server Express proxy (`frontend/server.js`) dan skrip verifikasi |
| **Python 3** | Python 3.10+ | Opsional (wajib untuk tab AI Anomali) | Menjalankan skrip `frontend/ai/claim_anomaly.py` |
| **Browser Modern** | Chrome / Edge / Firefox terbaru | Wajib | Mengakses antarmuka web sandbox (`http://localhost:3000`) |

### Spesifikasi Perangkat yang Disarankan
- **RAM:** Minimal **8 GB** (disarankan **16 GB** karena container openIMIS mencakup PostgreSQL, Backend, 3 replika Celery Worker, RabbitMQ, Redis, dan OpenSearch).
- **Penyimpanan:** Minimal **10–15 GB** ruang kosong untuk *image* dan *volume* Docker.
- **Port Bebas:** Port `80` (HTTP openIMIS), `443` (HTTPS openIMIS), dan `3000` (Sandbox Frontend). Port dapat disesuaikan lewat variabel lingkungan jika sudah dipakai aplikasi lain.

---

## 2. Mengakses & Clone Repositori

Repositori ini merupakan *fork* dari [openimis/openimis-dist_dkr](https://github.com/openimis/openimis-dist_dkr) dengan penambahan seluruh aplikasi pembelajaran di dalam folder `frontend/` serta dokumentasi di `docs/`.

### Langkah Clone

```bash
git clone https://github.com/muddglobb/openimis-learning-sandbox.git
cd openimis-learning-sandbox
```

### (Opsional) Melacak Upstream OpenIMIS
Jika kamu ingin menarik pembaruan distribusi Docker resmi dari upstream openIMIS di kemudian hari:

```bash
git remote add upstream https://github.com/openimis/openimis-dist_dkr.git
git fetch upstream
```

---

## 3. Konfigurasi Environment (.env)

Sebelum menjalankan Docker, buat dua file konfigurasi lingkungan dari template contoh yang tersedia.

### Di Windows (PowerShell)
```powershell
Copy-Item .env.example .env
Copy-Item .env.openSearch.example .env.openSearch
```

### Di macOS / Linux (Bash)
```bash
cp .env.example .env
cp .env.openSearch.example .env.openSearch
```

### Penyesuaian Penting di File `.env`

Buka file `.env` menggunakan editor teks, lalu periksa parameter kunci berikut:

| Variabel | Nilai Disarankan (Lokal Sandbox) | Keterangan |
|---|---|---|
| `PROJECT_NAME` | `demo` | Nama proyek Docker Compose & jaringan (`demo-net`). |
| `DOMAIN` | `localhost` (atau `demo.openimis.org`) | Hostname akses openIMIS. Untuk lokal gunakan `localhost`. |
| `HOSTS` | `localhost,127.0.0.1` | Daftar *allowed hosts* dipisah koma untuk Django CORS/CSRF. |
| `CSRF_TRUSTED_ORIGINS` | `http://localhost` | Origin tepercaya untuk validasi CSRF. |
| `SECRET_KEY` | *(isi string acak kuat min. 32 karakter)* | Kunci rahasia Django untuk menandatangani token JWT. **Jangan dibiarkan kosong di lingkungan non-lokal.** |
| `HTTP_PORT` | `80` | Port HTTP openIMIS di host. Ubah (mis. `8080`) jika port `80` sedang dipakai layanan lain (seperti IIS/Apache/XAMPP). |
| `DEMO_DATASET` | `true` *(hapus tanda `#`)* | **Sangat disarankan diaktifkan** pada startup pertama agar database otomatis terisi data demo (peserta, keluarga, faskes, produk, polis, klaim, diagnosa, obat, tindakan) serta akun demo `Admin / admin123`. Jika tetap diberi komentar (`#`), database akan kosong. |
| `DB_DEFAULT` | `postgresql` | Database bawaan (`postgresql` port `5432`). Opsi lain: `mssql` (`DB_PORT=1433`, wajib `ACCEPT_EULA=y`). |
| `DB_TAG` / `BE_TAG` / `FE_TAG` | Sesuai tag rilis (mis. `26.04` atau sesuai `.env.example`) | Menentukan versi *image* Docker openIMIS yang ditarik. |

> **Peringatan Keamanan:** File `.env` dan `.env.openSearch` **tidak boleh** di-commit ke Git (sudah terdaftar di `.gitignore`). Jangan pernah menggunakan password default atau akun demo `Admin / admin123` pada server yang dapat diakses publik.

---

## 4. Menjalankan Backend OpenIMIS (Docker)

Pastikan **Docker Desktop** sudah dalam keadaan aktif (*running*).

### Cara 1: Langsung dengan Docker Compose (Windows / macOS / Linux)

Dari root folder `openimis-learning-sandbox`:

```bash
docker compose up -d
```

### Cara 2: Menggunakan Skrip Cepat (Linux / macOS / Git Bash)

```bash
chmod +x deploy_openimis.sh
./deploy_openimis.sh
```

> **Catatan Startup Pertama:** Pada penyalaan pertama kali, Docker akan mengunduh *image* openIMIS, membuat database, menjalankan migrasi (`migrations`), dan mengimpor *demo dataset* (jika `DEMO_DATASET=true`). Proses ini umumnya memakan waktu **3–8 menit** tergantung kecepatan internet dan spesifikasi komputer.

### Layanan Container yang Berjalan

Periksa status seluruh container dengan:

```bash
docker compose ps
```

Daftar layanan yang termasuk dalam `compose.yml`:
1. **`db`** — PostgreSQL (default) atau MSSQL.
2. **`migrations`** — Inisialisasi & migrasi skema database (selesai lalu berhenti dengan status `Exited (0)` — ini normal).
3. **`backend`** — Server Django openIMIS yang menyajikan GraphQL (`/api/graphql`) & HL7 FHIR R4 (`/api/api_fhir_r4/`).
4. **`worker`** — Celery worker (default 3 replika) untuk mengeksekusi mutasi asinkron (`MutationLog`) dan proses adjudikasi.
5. **`frontend`** — Gateway Nginx + UI bawaan openIMIS pada port `HTTP_PORT` (`80`).
6. **`redis`** — Cache server Django.
7. **`rabbitmq`** — Message broker untuk Celery worker.
8. **`opensearch`** & **`opensearch-dashboards`** — Mesin indeks dan dasbor pelaporan (dapat diakses via `http://localhost/opensearch/` bagi user yang memiliki hak akses).

### Memastikan OpenIMIS Sudah Siap

Tunggu sampai endpoint GraphQL merespons:

**Windows PowerShell:**
```powershell
Invoke-RestMethod -Uri "http://localhost/api/graphql" -Method Post -ContentType "application/json" -Body '{"query":"{ __typename }"}'
```

**macOS / Linux / Git Bash:**
```bash
curl -s -X POST http://localhost/api/graphql \
  -H "Content-Type: application/json" \
  -d '{"query":"{ __typename }"}'
```

Jika responsnya adalah `{"data":{"__typename":"Query"}}`, backend openIMIS sudah siap digunakan!

---

## 5. Menjalankan Aplikasi Sandbox (Frontend)

Buka terminal baru, masuk ke folder `frontend/`, pasang dependensi Node.js, lalu jalankan server sandbox:

```bash
cd frontend
npm install
npm start
```

Kamu akan melihat banner di terminal:

```text
======================================================
  OpenIMIS Hospital & Insurance Learning Sandbox
======================================================
  Local    : http://localhost:3000
  GraphQL  : http://localhost/api/graphql
  FHIR R4  : http://localhost/api/api_fhir_r4/
======================================================
```

### Membuka Aplikasi
1. Buka browser dan kunjungi **`http://localhost:3000`**.
2. Sandbox akan melakukan pemeriksaan kesehatan ke `/api/health` (indikator di kanan atas berubah menjadi hijau **OpenIMIS Terhubung**).
3. Sandbox otomatis login menggunakan akun demo bawaan (`Admin / admin123`). Jika kamu ingin memakai akun lain, klik ikon **keluar** di pojok kanan atas untuk membuka modal login.

---

## 6. Setup Fitur AI Deteksi Anomali Klaim (Opsional)

Menu **Deteksi Anomali Klaim** memanfaatkan skrip Python `frontend/ai/claim_anomaly.py` dengan pustaka `numpy`, `pandas`, dan `scikit-learn`. Jika kamu belum memasangnya, semua fitur lain tetap berjalan normal, namun klik tombol **Analisis Klaim** akan menampilkan pesan error Python.

### Instalasi Dependensi Python

Dari dalam folder `frontend/`:

**Windows (PowerShell / CMD):**
```powershell
py -3 -m pip install -r ai/requirements.txt
```

**macOS / Linux:**
```bash
python3 -m pip install -r ai/requirements.txt
```

### Catatan Executable Python
- Di **Windows**, `server.js` secara default memanggil Python Launcher (`py -3`) agar tidak terbentur alias Microsoft Store `python.exe`.
- Di **macOS / Linux**, `server.js` secara default memanggil `python3`.
- Jika kamu menggunakan *virtual environment* (`venv` / Conda) atau lokasi Python khusus, atur variabel `PYTHON_BIN` saat menyalakan server (lihat bagian berikut).

---

## 7. Variabel Lingkungan Sandbox

Server `frontend/server.js` dan skrip uji menerima variabel lingkungan berikut:

| Variabel | Default | Keterangan |
|---|---|---|
| `PORT` | `3000` | Port HTTP untuk aplikasi sandbox. |
| `OPENIMIS_HOST` | `http://localhost` | Base URL backend openIMIS (tanpa trailing slash). Wajib diubah jika `HTTP_PORT` di Docker bukan `80` (mis. `http://localhost:8080`) atau berjalan di mesin lain. |
| `PYTHON_BIN` | `py` (Windows) / `python3` (Unix) | Path executable Python untuk fitur Deteksi Anomali Klaim. |
| `SANDBOX_HOST` | `http://localhost:3000` | Target URL sandbox untuk skrip verifikasi (`smoke-test.js`, `ui-test.js`). |
| `OPENIMIS_USER` | `Admin` | Username yang digunakan oleh skrip verifikasi otomatis. |
| `OPENIMIS_PASS` | `admin123` | Password yang digunakan oleh skrip verifikasi otomatis. |

### Contoh Menjalankan dengan Konfigurasi Kustom

**Windows PowerShell:**
```powershell
$env:OPENIMIS_HOST="http://localhost:8080"
$env:PORT="4000"
$env:PYTHON_BIN="C:\Users\Nama\venv\Scripts\python.exe"
npm start
```

**macOS / Linux:**
```bash
OPENIMIS_HOST=http://localhost:8080 PORT=4000 PYTHON_BIN=./.venv/bin/python npm start
```

---

## 8. Operasi Harian & Perawatan Container

Semua perintah Docker dijalankan dari root repositori (`openimis-learning-sandbox/`):

```bash
# Menghentikan semua container sementara (data database tetap aman)
docker compose stop

# Menyalakan kembali container yang sudah pernah dibuat
docker compose start

# Memantau log backend openIMIS secara real-time
docker compose logs -f backend worker

# Memperbarui image Docker ke versi terbaru sesuai tag di .env
docker compose pull
docker compose up -d

# Menghentikan dan menghapus container (volume database tetap aman)
docker compose down

# RESET TOTAL (menghapus container + volume database — data akan kembali dari awal!)
docker compose down -v
docker compose up -d
```

---

## 9. Troubleshooting (Pemecahan Masalah)

| Gejala / Masalah | Kemungkinan Penyebab | Solusi |
|---|---|---|
| Indikator kanan atas merah: **`OpenIMIS Terputus`** | Container Docker belum menyala, masih dalam tahap migrasi, atau `OPENIMIS_HOST` tidak cocok dengan `HTTP_PORT`. | Cek `docker compose ps` dan `docker compose logs backend`. Verifikasi `http://localhost:3000/api/health`. Jika openIMIS berjalan di port selain `80`, set `OPENIMIS_HOST=http://localhost:<PORT>`. |
| Error `Bind for 0.0.0.0:80 failed: port is already allocated` | Port `80` sedang digunakan aplikasi lain (IIS, Apache, Nginx lokal, XAMPP). | Ubah `HTTP_PORT=8080` di `.env`, jalankan ulang `docker compose up -d`, lalu jalankan sandbox dengan `OPENIMIS_HOST=http://localhost:8080`. |
| **`Gagal login otomatis`** saat membuka sandbox | Database dibuat kosong (`DEMO_DATASET=true` belum diaktifkan saat inisialisasi pertama) atau container `backend` belum selesai boot. | Pastikan `DEMO_DATASET=true` tidak diberi tanda `#` di `.env`. Jika database terlanjur kosong, lakukan reset volume (`docker compose down -v && docker compose up -d`) atau buat akun superuser di container backend. |
| Error **`Python tidak bisa dijalankan`** di tab Deteksi Anomali Klaim | Python 3.10+ belum terpasang, launcher `py` tidak tersedia, atau `numpy`/`pandas`/`scikit-learn` belum terinstal. | Pasang Python 3.10+, jalankan `py -3 -m pip install -r ai/requirements.txt` (Windows) atau `python3 -m pip install -r ai/requirements.txt` (Unix), atau arahkan `PYTHON_BIN` ke executable Python yang tepat. |
| Toast peringatan: **`Klaim dibuat TANPA rincian tindakan/obat`** | Bug bawaan *upstream* openIMIS 26.04 (`datetime_safe.strftime` di Python 3.11) saat menyimpan baris `services`/`items`. | Ini adalah perilaku yang diharapkan pada openIMIS 26.04 (bukan bug sandbox). Sandbox otomatis mencoba ulang tanpa rincian agar simulasi tetap selesai. Detail teknis tersedia di [Dokumentasi Teknis](TECHNICAL_AND_API.md#7-bug-upstream-openimis-2604--penanganannya). |
| Query di Playground menghasilkan **`unauthorized`** | Token JWT kedaluwarsa atau akun yang login tidak memiliki permission untuk field tertentu. | Buka drawer **Inspeksi API** di kanan atas dan klik **Perpanjang sekarang**, atau login dengan akun `Admin`. |
| Error **`CSRF token missing or incorrect`** | Cookie sesi browser tidak sinkron atau `CSRF_TRUSTED_ORIGINS` di `.env` tidak mencakup host yang dipakai. | Refresh halaman agar `getCsrfToken` mengambil token baru, dan pastikan `CSRF_TRUSTED_ORIGINS` di `.env` mencakup `http://localhost`. |
| Beberapa endpoint `ValueSet/*` di FHIR mengembalikan HTTP 500 | Bug *upstream* viewset FHIR pada openIMIS 26.04 (`ValueSet/items-pricelist` dan `ValueSet/services-pricelist`). | Gunakan resource `CodeSystem/*` atau query GraphQL `itemsPricelists` / `servicesPricelists` sebagai pengganti. |

---

Langkah selanjutnya: Pelajari cara menggunakan seluruh 18 menu sandbox secara mendetail di **[Panduan Pengguna (User Manual)](USER_MANUAL.md)**.
