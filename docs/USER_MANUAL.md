# Panduan Pengguna (User Manual) — OpenIMIS Learning Sandbox

Panduan ini menjelaskan cara menggunakan **seluruh fitur** yang tersedia di antarmuka web **OpenIMIS Hospital & Insurance Learning Sandbox** (`http://localhost:3000`). Setiap menu dijelaskan mulai dari fungsi bisnisnya, langkah-langkah penggunaan, hingga operasi API openIMIS yang berjalan di balik layar.

> Sebelum memulai, pastikan backend openIMIS dan server sandbox sudah berjalan. Jika belum, ikuti **[Panduan Instalasi & Cara Run](GETTING_STARTED.md)**.

---

## Daftar Isi

1. [Mengenal Antarmuka & Kontrol Global (Header)](#1-mengenal-antarmuka--kontrol-global-header)
2. [Kelompok 1: Simulasi Bisnis](#2-kelompok-1-simulasi-bisnis)
   - [2.1 Alur Rumah Sakit (E2E) — 5 Tahap](#21-alur-rumah-sakit-e2e--5-tahap)
   - [2.2 Mobile JKN — 8 Tahap](#22-mobile-jkn--8-tahap)
   - [2.3 P-Care (FKTP) — 9 Tahap](#23-p-care-fktp--9-tahap)
   - [2.4 Peta Konsep](#24-peta-konsep)
3. [Kelompok 2: Layanan RS (Master Data CRUD)](#3-kelompok-2-layanan-rs-master-data-crud)
   - [3.1 Pasien & Peserta (Insurees)](#31-pasien--peserta-insurees)
   - [3.2 Keluarga (Kartu Keluarga)](#32-keluarga-kartu-keluarga)
   - [3.3 Katalog Medis](#33-katalog-medis)
   - [3.4 Pricelist Medis](#34-pricelist-medis)
   - [3.5 Faskes & Wilayah](#35-faskes--wilayah)
4. [Kelompok 3: Asuransi & Audit](#4-kelompok-3-asuransi--audit)
   - [4.1 Klaim & Adjudikasi](#41-klaim--adjudikasi)
   - [4.2 Produk & Polis](#42-produk--polis)
   - [4.3 Iuran & Premi](#43-iuran--premi)
   - [4.4 Deteksi Anomali Klaim (AI Hybrid)](#44-deteksi-anomali-klaim-ai-hybrid)
   - [4.5 Tiket & Aduan (Grievance)](#45-tiket--aduan-grievance)
5. [Kelompok 4: Integrasi & API](#5-kelompok-4-integrasi--api)
   - [5.1 GraphQL Playground](#51-graphql-playground)
   - [5.2 Katalog API](#52-katalog-api)
   - [5.3 HL7 FHIR R4 Explorer](#53-hl7-fhir-r4-explorer)
   - [5.4 Dokumentasi In-App](#54-dokumentasi-in-app)
6. [Tips & Skenario Latihan yang Disarankan](#6-tips--skenario-latihan-yang-disarankan)

---

## 1. Mengenal Antarmuka & Kontrol Global (Header)

Saat membuka `http://localhost:3000`, layar terbagi menjadi tiga area utama: **Header** (atas), **Sidebar Navigasi** (kiri, berisi 18 menu dalam 4 kelompok), dan **Area Konten** (kanan).

### Fitur pada Header (Atas)

| Elemen Header | Fungsi & Cara Menggunakan |
|---|---|
| **Badge Kesehatan Koneksi** (`OpenIMIS Terhubung` / `OpenIMIS Terputus`) | Memeriksa koneksi ke openIMIS lewat `GET /api/health` secara otomatis setiap **30 detik**. Pastikan indikator berwarna **hijau** sebelum menjalankan simulasi atau CRUD. |
| **Tombol `Cara Kerja GraphQL`** | Membuka jendela edukasi interaktif berisi **8 tab materi**: *Konsep*, *Anatomi Query*, *Relay Connection*, *Mutation*, *Autentikasi*, *Error Handling*, *Filter & Urutan*, dan *GraphQL vs FHIR*. Tersedia tombol **Buka Playground →** untuk langsung praktik. |
| **Tombol `Inspeksi API`** | Membuka panel laci (*drawer*) di sisi kanan layar yang menampilkan: <br>1. **Active JWT** beserta tombol **Salin** dan hitung mundur masa berlaku token.<br>2. Tombol **Perpanjang sekarang** untuk memperbarui token secara manual (meski sandbox juga memperpanjang otomatis saat sisa masa berlaku < 120 detik).<br>3. **Riwayat Panggilan API** real-time: setiap panggilan GraphQL/FHIR tercatat dengan status (`SUCCESS`/`ERROR`), *Request Payload*, dan *Response JSON*. |
| **Profil Akun & Tombol Keluar (`Log Out`)** | Menampilkan nama akun aktif (default auto-login: `Admin`). Klik ikon keluar untuk menghapus token dari browser dan membuka **Modal Login OpenIMIS** guna masuk dengan akun lain. |

### Tombol `Lihat GraphQL` di Setiap Aksi
Hampir setiap tahap simulasi dan modal form memiliki tombol atau tautan **Lihat GraphQL**. Saat diklik, muncul pop-up yang memperlihatkan:
- Endpoint & header autentikasi (`POST /api/graphql`, token otomatis di-mask).
- Dokumen **GraphQL Operation** yang baru saja dieksekusi.
- Blok **Variables (JSON)** yang dikirim.
- Tombol **Salin**, **Salin cURL** (siap tempel di terminal), dan **Buka di Playground →** untuk memodifikasi dan menjalankan ulang query tersebut.

### Pintasan & Interaksi Umum
- Tekan tombol **`Escape`** atau klik area gelap di luar modal untuk menutup jendela modal.
- Notifikasi hasil aksi (berhasil, peringatan, error) tampil di pojok kanan bawah (*Toast*).

---

## 2. Kelompok 1: Simulasi Bisnis

Kelompok ini dirancang untuk mempelajari alur proses bisnis jaminan kesehatan secara berurutan dari sudut pandang **Rumah Sakit (FKRTL)**, **Peserta (Mobile JKN)**, dan **Faskes Primer (P-Care / FKTP)**.

---

### 2.1 Alur Rumah Sakit (E2E) — 5 Tahap

Menu bawaan saat sandbox dibuka. Memperagakan siklus lengkap pelayanan pasien hingga adjudikasi klaim sungguhan ke openIMIS.

```mermaid
flowchart LR
    S1["1. Admisi & Cek Polis<br/>(policyEligibilityByInsuree)"]
    S2["2. Poli & Diagnosa<br/>(ICD-10)"]
    S3["3. Tindakan, Obat & Billing<br/>(medicalServices & medicalItems)"]
    S4["4. Kirim Klaim<br/>(createClaim -> Status 2)"]
    S5A["5a. Verifikasi<br/>(submitClaims -> Status 4/1)"]
    S5B["5b. Adjudikasi<br/>(processClaims -> Status 8/16)"]
    S1 --> S2 --> S3 --> S4 --> S5A --> S5B
```

#### Langkah Penggunaan:
1. **Tahap 1 — Pendaftaran Pasien & Pengecekan Polis (*Front Office*)**
   - Pilih **Fasilitas Kesehatan** dan **Pasien / Peserta** dari dropdown (dimuat langsung dari openIMIS).
   - Klik **Cek Eligibilitas Polis**.
   - Sandbox menampilkan status **POLIS AKTIF - ELIGIBLE** (beserta produk, masa berlaku, sisa saldo, jaminan tindakan/obat) atau **BELUM ADA POLIS AKTIF** (setara status NONAKTIF / pasien umum).
   - Klik **Lanjut ke Poli →**.
2. **Tahap 2 — Konsultasi Dokter & Diagnosa ICD-10 (*Poli Rawat Jalan*)**
   - Pilih **Diagnosa Primer (ICD-10)** dan isi **Keluhan / Anamnesa**.
   - Klik **Simpan & Lanjut ke Tindakan →**.
3. **Tahap 3 — Tindakan Medis, Resep Obat & Billing (*Farmasi & Kasir*)**
   - Centang minimal satu **Tindakan Medis** atau **Obat-obatan** dari katalog harga openIMIS.
   - Klik **Hitung Tagihan & Siapkan Klaim →**.
   - Sistem menampilkan rincian tagihan ala struk kasir beserta total biaya.
4. **Tahap 4 — Pengajuan Klaim Elektronik (`createClaim`)**
   - Periksa ringkasan kode klaim (`CLM-...`), faskes, pasien, diagnosa, tanggal rawat, dan total tagihan.
   - Klik **Kirim Klaim ke OpenIMIS**.
   - Sandbox mengirim mutation `createClaim` dan melakukan *polling* singkat (karena mutasi openIMIS bersifat asinkron via `MutationLog`) hingga klaim berstatus **2: Entered** muncul di database.
   - > **Catatan Khusus OpenIMIS 26.04:** Jika kamu menyertakan rincian tindakan/obat, openIMIS 26.04 memiliki *bug upstream* Python 3.11 (`datetime_safe.strftime`) yang gagal menyimpan baris rincian. Sandbox otomatis mendeteksi error ini, mencoba ulang membuat klaim tanpa baris rincian agar simulasi tetap dapat dilanjutkan ke Tahap 5, dan menampilkan toast peringatan.
5. **Tahap 5 — Verifikasi, Adjudikasi & Pencairan (*Penjamin*)**
   - Klik **1. Verifikasi (`submitClaims`)** — openIMIS memvalidasi klaim terhadap aturan polis dan mengubah status menjadi **4: Checked** (atau **1: Rejected** jika tidak memenuhi syarat).
   - Jika berstatus `4 Checked`, tombol **2. Proses & Adjudikasi (`processClaims`)** akan aktif. Klik tombol tersebut untuk menjalankan adjudikasi hingga status **8: Processed** / **16: Valuated**, lalu lihat nilai *Ditagih*, *Disetujui*, dan *Valuasi*.
   - Kamu bisa klik **Lihat di menu Klaim** untuk memeriksa hasilnya di tabel klaim, atau **Ulangi Simulasi** untuk mengulang dari awal.

---

### 2.2 Mobile JKN — 8 Tahap

> **Disclaimer:** Modul ini **tidak terhubung** ke API BPJS Kesehatan. Mobile JKN diperankan sebagai aktor edukatif agar terlihat jelas mana fitur yang punya padanan di openIMIS dan mana yang berada di luar cakupan openIMIS.

Di bagian atas halaman tersedia panel lipat **Peta Konsep: Mobile JKN → openIMIS** yang merangkum pemetaan konsep serta daftar fitur yang memiliki padanan vs tidak ada di openIMIS.

#### Langkah Penggunaan (8 Tahap Berurutan):
1. **Tahap 1 — Login Peserta (`insurees`)**: Pilih nomor kartu peserta (`CHFID`) dari dropdown, lalu klik **Masuk**. Menampilkan profil peserta (nama, tanggal lahir, usia, gender, telepon). Klik **Lanjut: Cek Status Kepesertaan →**.
2. **Tahap 2 — Cek Status Kepesertaan (`policyEligibilityByInsuree`)**: Menampilkan badge **STATUS: AKTIF** atau **STATUS: NONAKTIF**, sisa kunjungan, sisa konsultasi, dan status jaminan tindakan/obat.
3. **Tahap 3 — Kelas & Hak Manfaat (`policiesByInsuree`)**: Menampilkan daftar polis peserta beserta masa berlaku, plafon (*ceiling*), dan sisa saldo. *(Di openIMIS, Kelas I/II/III BPJS dipetakan ke entitas `Product`.)*
4. **Tahap 4 — Tagihan Iuran (`premiumsByPolicies` / `premiums`)**: Menampilkan total iuran dibayar, jumlah transaksi, dan tabel kwitansi pembayaran (`Premium`). *(Virtual Account tidak ada di openIMIS.)*
5. **Tahap 5 — Pilih / Ganti FKTP (`healthFacilities` & `updateInsuree`)**: Memuat daftar FKTP (`HealthFacility` level `C`). Pilih FKTP baru lalu klik **Simpan Pilihan FKTP** untuk benar-benar memperbarui data peserta di openIMIS, kemudian klik **Lanjut: Antrean →**.
6. **Tahap 6 — Ambil Antrean Online *(Simulasi Lokal)***: Menampilkan tiket antrean simulasi (mis. `A-014`, Poli Umum, estimasi tunggu) disertai penjelasan bahwa entitas antrean tidak ada di openIMIS.
7. **Tahap 7 — Riwayat Pelayanan (`claims`)**: Menampilkan riwayat klaim/kunjungan milik peserta berdasarkan `insuree_ChfId` lengkap dengan kode klaim, faskes, diagnosa, status, dan nilai tagihan.
8. **Tahap 8 — Ajukan Pengaduan (`createTicket`)**: Pilih *Kategori*, *Prioritas*, isi *Judul* dan *Deskripsi*, lalu klik **Kirim Pengaduan (`createTicket`)**. Tiket pengaduan nyata dibuat di modul *grievance* openIMIS dengan kanal `Mobile JKN` dan status `RECEIVED`. Klik **Lihat di menu Tiket** untuk menindaklanjutinya.

Gunakan tombol **Reset Simulasi** di bagian bawah kapan saja untuk mengulang dari Tahap 1.

---

### 2.3 P-Care (FKTP) — 9 Tahap

> **Disclaimer:** Modul ini **tidak terhubung** ke API P-Care/VClaim BPJS Kesehatan. Nomor SEP dan nomor rujukan dicatat sebagai string pada klaim openIMIS.

Di bagian atas terdapat panel lipat **Tabel Pemetaan Field BPJS / P-Care → openIMIS** (memetakan No. Kartu → `chfId`, NIK → `passport`/`jsonExt`, PISA → `relationshipId`, FKTP → `HealthFacility` level `C`, FKRTL → level `H`, SEP → `guaranteeId` + `referralCode`, dll.).

#### Langkah Penggunaan (9 Tahap Berurutan):
1. **Tahap 1 — Login Faskes (`healthFacilities`)**: Pilih Puskesmas/Klinik (level `C`) yang bertugas, lalu klik **Masuk sebagai Faskes Ini**.
2. **Tahap 2 — Cari Peserta (`insurees`)**: Pilih nomor kartu peserta (`chfId`) lalu klik **Cari Peserta**.
3. **Tahap 3 — Validasi Eligibilitas (`policyEligibilityByInsuree`)**: Menggantikan pengecekan SEP; menampilkan status **ELIGIBLE** atau **TIDAK ELIGIBLE** beserta detail produk dan sisa kunjungan.
4. **Tahap 4 — Daftarkan Kunjungan (`createClaim`)**: Isi kode kunjungan (default `PC-...`), tanggal, dan pilih **Diagnosa Awal (ICD-10)**. Klik **Daftarkan Kunjungan** untuk membuat `Claim` berstatus `2 Entered` (`visitType = "O"`, `careType = "O"`).
5. **Tahap 5 — Input Tindakan (`updateClaim`)**: Centang tindakan medis dari katalog (`ClaimService`) lalu klik **Simpan Tindakan (`updateClaim`)**.
6. **Tahap 6 — Input Resep Obat (`updateClaim`)**: Centang obat dari formularium (`ClaimItem`) lalu klik **Simpan Resep (`updateClaim`)**.
   - *(Catatan: pada openIMIS 26.04, penyimpanan rincian `services`/`items` via `updateClaim` dapat terkena bug upstream `datetime_safe`; lihat [Dokumentasi Teknis](TECHNICAL_AND_API.md#7-bug-upstream-openimis-2604--penanganannya).)*
7. **Tahap 7 — Rujukan ke FKRTL — Opsional (`updateClaim`)**: Pilih RS tujuan (`HealthFacility` level `H`) dan isi **Nomor Rujukan** (`RJ-...`), atau biarkan *Tidak perlu rujukan* jika kunjungan selesai di FKTP. Klik **Simpan Rujukan**.
8. **Tahap 8 — Kirim & Proses Klaim (`submitClaims` & `processClaims`)**: Klik **1. Kirim (`submitClaims`)** lalu **2. Proses (`processClaims`)** untuk melihat perubahan status dan nominal disetujui.
9. **Tahap 9 — Ringkasan & Pemetaan**: Menampilkan tabel rekap lengkap perbandingan langkah P-Care FKTP dengan entitas/operasi openIMIS.

---

### 2.4 Peta Konsep

Menampilkan gambaran visual relasi tabel inti openIMIS (`tblLocations` → `tblFamilies` & `tblHealthFacilities` → `tblInsuree` + `tblProduct` → `tblPolicies` → `tblClaim` → `tblClaimServices` & `tblClaimItems`) serta ringkasan 4 pilar:
1. Alur Keuangan & Polis
2. Alur Pelayanan & Klaim
3. Alur Status Klaim (`1`, `2`, `4`, `8`, `16`)
4. Perbandingan Dua API (GraphQL vs HL7 FHIR R4)

---

## 3. Kelompok 2: Layanan RS (Master Data CRUD)

Seluruh menu di kelompok ini terhubung langsung ke database openIMIS untuk membaca, mencari, menambah, mengubah, dan menghapus data master.

---

### 3.1 Pasien & Peserta (`Insurees`)

Mengelola data peserta jaminan kesehatan (`tblInsuree`).

- **Filter Server-Side**: Masukkan **CHFID**, **Nama belakang**, atau pilih **Gender** (`Laki-laki`/`Perempuan`), lalu klik **Terapkan**. Klik tombol ikon **Refresh** untuk mereset filter.
- **Cari Cepat (*Client-Side*)**: Ketik di kotak *Cari cepat...* untuk menyaring baris yang sudah dimuat berdasarkan CHFID, nama, atau telepon.
- **Tambah Pasien Baru**: Klik **Pasien Baru**, lengkapi form (CHFID, nama depan/belakang, gender, tanggal lahir, telepon, keluarga, faskes), lalu simpan (`createInsuree`).
- **Aksi per Baris**:
  - **Detail** — Menampilkan biodata lengkap, daftar polis terkait, dan riwayat klaim peserta.
  - **Eligibilitas** — Mengecek status aktif polis dan hak manfaat peserta secara instan.
  - **Edit** — Memperbarui data peserta (`updateInsuree`).
  - **Hapus** — Menghapus peserta setelah dialog konfirmasi (`deleteInsurees`).

---

### 3.2 Keluarga (Kartu Keluarga)

Mengelola entitas keluarga (`tblFamilies`) yang menaungi satu atau lebih peserta. Setiap keluarga wajib memiliki seorang **Kepala Keluarga**.

- **Pencarian**: Ketik alamat, CHFID kepala keluarga, atau nama belakang pada kotak pencarian.
- **Keluarga Baru**: Klik **Keluarga Baru** untuk mendaftarkan keluarga beserta lokasi wilayah, alamat, status *poverty*, dan nomor konfirmasi/KK (`createFamily`).
- **Aksi per Baris**:
  - **Anggota** — Membuka modal daftar seluruh anggota keluarga (`familyMembers`) beserta tombol untuk menetapkan anggota sebagai **Kepala Keluarga** (`setFamilyHead`).
  - **Edit** — Mengubah informasi keluarga (`updateFamily`).
  - **Hapus** — Menghapus data keluarga (`deleteFamilies`).

---

### 3.3 Katalog Medis

Terdiri dari **3 sub-tab** dengan kotak pencarian *real-time* (debounce 350 ms) berdasarkan kode atau nama:

1. **Diagnosa** *(Read-only)*: Menampilkan daftar kode dan nama diagnosa standar **ICD-10** (`diagnoses` / `diagnosesStr`).
2. **Obat** *(CRUD Penuh)*: Menampilkan daftar obat/alkes (`medicalItems`) lengkap dengan kode, nama, tipe, *care type*, dan harga katalog. Tombol **Tambah** di pojok kanan atas muncul untuk membuat obat baru (`createItem`), dan setiap baris memiliki tombol **Edit** (`updateItem`) & **Hapus** (`deleteItem`).
3. **Tindakan** *(CRUD Penuh)*: Menampilkan daftar tindakan medis (`medicalServices`) beserta harga katalog, lengkap dengan tombol **Tambah** (`createService`), **Edit** (`updateService`), dan **Hapus** (`deleteService`).

---

### 3.4 Pricelist Medis

Mengelola daftar harga acuan (*overrule price*) yang dipakai sistem saat menghitung penggantian klaim pada tahap adjudikasi.

- **Sub-tab `Obat` & `Tindakan`**: Beralih antara `itemsPricelists` dan `servicesPricelists`. Setiap kartu pricelist menampilkan nama, tanggal berlaku, wilayah (atau *Global*), jumlah entri, dan daftar harga (`priceOverrule`).
- **Pricelist Baru**: Klik **Pricelist Baru** untuk membuat pricelist obat (`createItemsPricelist`) atau tindakan (`createServicesPricelist`) baru.

---

### 3.5 Faskes & Wilayah

Halaman ini memiliki dua panel terpisah:

#### Panel 1: Fasilitas Kesehatan (`HealthFacility`)
- Menampilkan kode, nama, **Level** (`H` = Rumah Sakit/FKRTL, `C` = Puskesmas/FKTP, `D` = Klinik/Apotik), wilayah, **Status** (`AC` Aktif, `IN` Tidak Aktif, `DE` Delisted, `ID` Idle), dan **Care Type** (`I` Rawat Inap, `O` Rawat Jalan, `B` Inap + Jalan).
- Klik **Faskes Baru** untuk menambah faskes (`createHealthFacility`), atau gunakan aksi **Detail**, **Edit** (`updateHealthFacility`), dan **Hapus** (`deleteHealthFacility`) pada masing-masing baris.

#### Panel 2: Wilayah Administratif (`Location`)
- Menampilkan hierarki wilayah geografis (*Region → District → Ward → Village*) beserta kode, nama, tipe, dan wilayah induknya.
- Klik **Wilayah Baru** untuk menambahkan lokasi baru (`createLocation`) atau **Hapus** (`deleteLocation`) pada baris terkait.

---

## 4. Kelompok 3: Asuransi & Audit

---

### 4.1 Klaim & Adjudikasi

Pusat pengelolaan seluruh klaim pelayanan dari berbagai faskes.

#### Kode Status Klaim di OpenIMIS

| Kode | Status | Arti | Aksi yang Tersedia di Tabel |
|---|---|---|---|
| `1` | **Rejected** | Ditolak saat verifikasi/adjudikasi | `Detail` |
| `2` | **Entered** | Baru dimasukkan oleh faskes | `Detail`, **`Verifikasi`** (`submitClaims`) |
| `4` | **Checked** | Lolos verifikasi administratif | `Detail`, **`Proses`** (`processClaims`) |
| `8` | **Processed** | Sudah diadjudikasi oleh sistem | `Detail` |
| `16` | **Valuated** | Nilai penggantian final telah ditetapkan | `Detail` |

#### Cara Menggunakan:
- **Filter Server**: Saring berdasarkan **Status**, **CHFID**, dan **Tanggal mulai**, lalu klik **Filter**.
- **Cari Cepat**: Saring hasil di tabel berdasarkan kode klaim, nama pasien, CHFID, atau nama faskes.
- **Klaim Baru**: Klik **Klaim Baru** untuk membuat klaim manual melalui form (`createClaim`).
- **Detail Klaim**: Klik **Detail** untuk melihat informasi lengkap klaim, rincian tindakan/obat, riwayat perubahan status (`claimHistory`), serta opsi hapus klaim (`deleteClaims`).
- **Verifikasi & Proses Langsung**: Klik **Verifikasi** pada klaim berstatus `2 Entered` untuk mengubahnya ke `4 Checked` (atau `1 Rejected`), lalu klik **Proses** pada klaim berstatus `4 Checked` untuk menjalankan adjudikasi.

---

### 4.2 Produk & Polis

Terdiri dari dua panel yang saling berkaitan:

1. **Produk Jaminan (`Product`)**:
   - Menampilkan kode produk, nama, periode asuransi (bulan), maksimal anggota, *lump sum*, maksimal cicilan, dan *ceiling type*.
   - Klik **Produk Baru** (`createProduct`), **Detail** (melihat premi dewasa/anak, *deductible*, daftar tindakan & obat yang dicover), atau **Edit** (`updateProduct`).
2. **Polis (`Policy`)**:
   - Menampilkan UUID polis, produk, kepala keluarga, tanggal mulai, tanggal kadaluwarsa, dan status (`1 Idle`, `2 Active`, `4 Suspended`, `8 Expired`, `16 Ready`).
   - Klik **Terbitkan Polis** (`createPolicy`) untuk menerbitkan polis baru bagi sebuah keluarga.
   - Aksi per baris: **Detail**, **Perpanjang** (`renewPolicy`), dan **Suspend** (`suspendPolicies`).

---

### 4.3 Iuran & Premi

Mengelola pencatatan pembayaran iuran peserta (`Premium`) yang mengaktifkan polis.

- **Kartu Ringkasan**: Menampilkan *Total Ditampilkan*, *Jumlah Transaksi*, dan *Rata-rata* nominal pembayaran secara otomatis.
- **Cari Kwitansi**: Ketik nomor kwitansi, nama produk, atau nama kepala keluarga pada kotak pencarian.
- **Catat Premi**: Klik **Catat Premi** (`createPremium`), pilih polis, masukkan nominal, tanggal bayar, metode pembayaran (`C` Tunai, `B` Bank/Transfer, `M` Mobile, `O` Online Gateway), dan nomor kwitansi.
- **Edit / Hapus**: Klik **Edit** (`updatePremium`) atau **Hapus** (`deletePremium`) pada baris transaksi.

---

### 4.4 Deteksi Anomali Klaim (AI Hybrid)

Fitur analitik *anti-fraud* yang memadukan **aturan bisnis deterministik** dengan algoritma *unsupervised machine learning* (**IsolationForest**) lewat Python (`frontend/ai/claim_anomaly.py`).

#### Cara Menggunakan:
1. Pastikan dependensi Python sudah terpasang (lihat [Setup AI Deteksi Anomali](GETTING_STARTED.md#6-setup-fitur-ai-deteksi-anomali-klaim-opsional)).
2. Buka menu **Deteksi Anomali Klaim** di sidebar.
3. Klik tombol **Analisis Klaim**.
4. Sandbox mengambil klaim terbaru dari openIMIS secara bertahap (paginasi 100 klaim/halaman, hingga maksimal **1.000 klaim** dari UI; endpoint backend menerima hingga **5.000 klaim**), mengirimkannya ke `POST /api/anomaly/claims`, lalu menampilkan ringkasan dan tabel klaim yang ditandai perlu diperiksa ulang (diurutkan berdasarkan skor anomali tertinggi).

#### 6 Sinyal / Kode Alasan Anomali

| Kode Alasan | Label di UI | Aturan / Kriteria Default |
|---|---|---|
| `TAGIHAN_DI_ATAS_HARGA_KATALOG` | Tagihan > harga katalog | Total diklaim > **1,2×** jumlah `(qtyProvided × harga katalog)` item & tindakan *(aktif bila klaim memiliki rincian baris)*. |
| `DIKOREKSI_PENJAMIN_BANYAK` | Dikoreksi penjamin | Pada klaim berstatus `8` atau `16`, rasio `approved / claimed` < **0,8** (dipotong penjamin > 20%). |
| `BIAYA_OUTLIER_DIAGNOSA` | Biaya outlier (ICD) | *Robust z-score* (median/MAD) dari `log1p(claimed)` terhadap grup diagnosa ICD yang sama > **5,0**. |
| `LAMA_RAWAT_EKSTREM` | Lama rawat ekstrem | *Robust z-score* lama rawat (`dateTo - dateFrom`) terhadap grup diagnosa ICD yang sama > **5,0**. |
| `KLAIM_GANDA` | Klaim ganda | Peserta (`chfId`) dan kode diagnosa (`icd`) sama dengan selisih tanggal mulai (`dateFrom`) ≤ **7 hari**. |
| `POLA_ANEH_MODEL` | Pola aneh (model) | Ditandai sebagai outlier (`-1`) oleh **IsolationForest** (300 pohon, `contamination = 0.05`, `RobustScaler`). **Aktif otomatis bila jumlah klaim ≥ 30** (`MIN_MODEL = 30`). |

> **Catatan:** Jika jumlah klaim pada satu kode ICD < 8 (`MIN_GROUP = 8`), statistik pembanding *robust z-score* menggunakan seluruh kumpulan klaim. Jika total klaim < 30, pesan peringatan muncul dan hanya 5 aturan bisnis yang dijalankan. Ambang aturan dapat disesuaikan pada konstanta `RULES` di [`frontend/ai/claim_anomaly.py`](../frontend/ai/claim_anomaly.py).

---

### 4.5 Tiket & Aduan (`Grievance`)

Mengelola keluhan pelayanan peserta dan sengketa klaim (termasuk tiket yang dikirim dari simulasi Mobile JKN).

- **Status Tiket**: `RECEIVED`, `OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`.
- **Cari Tiket**: Saring cepat berdasarkan kode, judul, kategori, atau status.
- **Tiket Baru**: Klik **Tiket Baru** (`createTicket`) untuk membuat laporan pengaduan baru.
- **Buka Detail Tiket**: Klik **Buka** pada baris tiket untuk melihat deskripsi lengkap, riwayat komentar (`comments`), menambahkan **Komentar baru** (`createComment`), **Menyelesaikan tiket** (`resolveGrievanceByComment`), atau **Membuka ulang tiket** (`reopenTicket`).

---

## 5. Kelompok 4: Integrasi & API

---

### 5.1 GraphQL Playground

Editor interaktif untuk menulis, memformat, menyimpan, dan menguji operasi GraphQL secara langsung ke `/api/graphql`.

#### Fitur & Cara Menggunakan:
1. **Template per Modul**: Pilih tab modul di bagian atas (*Core*, *Insuree*, *Policy*, *Claim*, dll.), lalu klik salah satu operasi bertanda `QRY` atau `MUT` untuk memuat contoh query beserta *variables*-nya ke editor.
2. **Editor Query & Variables (JSON)**:
   - Tulis query/mutation di panel **Query / Mutation** dan argumen variabel JSON di panel **Variables (JSON)**.
   - Tekan **`Ctrl + Enter`** (atau **`Cmd + Enter`** di macOS) atau klik **Jalankan (Ctrl+Enter)** untuk mengeksekusi.
   - Tekan **`Tab`** di editor untuk menyisipkan indentasi 2 spasi.
3. **Toolbar Aksi Cepat**:
   - **Panduan** — Membuka modal edukasi *Cara Kerja GraphQL*.
   - **Format** — Merapikan indentasi dokumen GraphQL secara otomatis.
   - **Simpan** — Menyimpan query & variables ke `localStorage` browser (maksimal 30 query) di panel **Query Tersimpan**.
   - **cURL** — Menyalin perintah `curl` lengkap ke clipboard untuk dijalankan di terminal.
   - **Bersihkan** — Mengosongkan editor dan panel respons.
4. **Schema Browser (Introspection)**:
   - Klik **Muat** pada panel *Schema Browser* untuk mengambil skema langsung dari openIMIS (`/api/schema`, di-cache 10 menit).
   - Cari tipe GraphQL lewat kotak *Cari tipe...*, buka daftar field, lalu **klik nama field** untuk langsung menyisipkannya ke posisi kursor di editor!
5. **Panel Response**: Menampilkan status eksekusi (`200 OK · XX ms` atau `ERROR`) beserta respons JSON terformat.

---

### 5.2 Katalog API

Daftar referensi lengkap seluruh permukaan API **openIMIS 26.04** yang didukung sandbox:
- **Statistik Ringkas**: Menampilkan jumlah **25 modul**, **80 Query**, **80 Mutation** (**160 operasi GraphQL** total: **110 dipakai UI** dan **50 khusus katalog**), serta **34 resource HL7 FHIR R4**.
- **Filter**: Saring operasi GraphQL berdasarkan **Modul**, **Tipe** (*Query* / *Mutation*), atau kata kunci nama/signature.
- **Aksi pada Setiap Operasi**:
  - **Coba** — Langsung berpindah ke *GraphQL Playground* dengan query dan variables contoh yang sudah terisi.
  - **Contoh** — Membuka pop-up pratinjau query, variables, catatan modul, dan opsi salin cURL.
- **Tabel Resource HL7 FHIR R4**: Di bagian bawah halaman, klik **Buka** pada resource mana pun untuk langsung memuatnya di *HL7 FHIR R4 Explorer*.

---

### 5.3 HL7 FHIR R4 Explorer

Antarmuka REST explorer untuk mempelajari interoperabilitas standar internasional **HL7 FHIR R4** pada openIMIS (`/api/api_fhir_r4/`).

#### 5 Kelompok Resource yang Tersedia:
1. **Klinis & Kepesertaan**: `Patient`, `Group`, `CoverageEligibilityRequest`, `Coverage`, `Contract`
2. **Klaim**: `Claim`, `ClaimResponse`, `Practitioner`, `PractitionerRole`, `Communication`, `CommunicationRequest`
3. **Master Data**: `Organization`, `Location`, `InsurancePlan`, `Medication`, `ActivityDefinition`
4. **Keuangan**: `Invoice`, `PaymentNotice`
5. **CodeSystem & ValueSet**: 13 endpoint `CodeSystem/*` (diagnosis, medical-item, medical-service, legal-form, level, education, profession, dll.) dan 2 endpoint `ValueSet/*`.

#### Cara Menggunakan:
- Klik kategori lalu klik nama **Resource** untuk melakukan `GET /api/api_fhir_r4/<Resource>/`.
- **GET by ID**: Masukkan UUID/ID resource di kotak *Resource ID...* lalu klik **GET by ID**.
- **Search**: Masukkan parameter pencarian FHIR (misalnya `identifier=070707070` atau `name=Budi`) lalu klik **Search**.
- **Jumlah Baris (`_count`)**: Atur angka di input jumlah (default `10`, rentang `1–100`) untuk membatasi jumlah entri pada `Bundle`.
- **Salin JSON** & **cURL**: Menyalin respons JSON mentah atau perintah `curl` ke clipboard.
- Klik **GraphQL vs FHIR** untuk melihat tabel perbandingan dan padanan resource kedua API.

---

### 5.4 Dokumentasi In-App

Ringkasan cepat arsitektur, panduan penggunaan fitur inti, 6 kode alasan anomali klaim, parameter aturan, dan troubleshooting langsung di dalam aplikasi tanpa harus keluar dari browser.

---

## 6. Tips & Skenario Latihan yang Disarankan

Agar pembelajaran lebih terarah, cobalah urutan latihan berikut:

1. **Latihan 1 — Memahami Siklus Klaim End-to-End**
   - Jalankan **Alur Rumah Sakit (E2E)** dari Tahap 1 sampai Tahap 5.
   - Di setiap tahap, klik **Lihat GraphQL** dan amati perbedaan antara `query` (Tahap 1) dan `mutation` (Tahap 4 & 5), serta bagaimana `Relay ID` dikonversi menjadi angka integer.
2. **Latihan 2 — Membandingkan Perspektif Peserta vs Faskes**
   - Jalankan **Mobile JKN** (catat CHFID peserta, ubah FKTP di Tahap 5, buat pengaduan di Tahap 8).
   - Buka **Tiket & Aduan** untuk menanggapi dan menyelesaikan pengaduan tersebut.
   - Lanjutkan ke **P-Care (FKTP)** menggunakan peserta yang sama untuk melihat perspektif petugas Puskesmas/Klinik.
3. **Latihan 3 — Membuat Data Master & Polis dari Awal**
   - Buat **Keluarga Baru**, tambahkan **Pasien Baru**, terbitkan **Polis** di *Produk & Polis*, lalu catat pembayaran di **Iuran & Premi**.
   - Kembali ke **Pasien & Peserta** → klik **Eligibilitas** untuk membuktikan polis peserta kini aktif.
4. **Latihan 4 — Audit Anomali & Eksplorasi API**
   - Jalankan **Deteksi Anomali Klaim** dan pelajari alasan setiap klaim yang ditandai.
   - Buka **Inspeksi API** di header, salin salah satu query dari riwayat, lalu modifikasi di **GraphQL Playground** menggunakan bantuan **Schema Browser**.
   - Bandingkan hasil query `insurees` di Playground dengan resource `Patient` di **HL7 FHIR R4 Explorer**.

---

Ingin memahami arsitektur teknis, spesifikasi endpoint proxy, cara menjalankan pengujian otomatis, dan daftar bug upstream openIMIS 26.04? Lanjutkan ke **[Dokumentasi Teknis, API & Pengujian](TECHNICAL_AND_API.md)**.
