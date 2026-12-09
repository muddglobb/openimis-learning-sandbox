# Ketentuan Penggunaan, Lisensi, Keamanan & Panduan Kontribusi

Dokumen ini memuat ketentuan hukum, lisensi, batasan tanggung jawab, disclaimer integrasi, pedoman keamanan, serta aturan kontribusi bagi siapa pun yang mengakses, menjalankan, memodifikasi, atau mendistribusikan ulang repositori **OpenIMIS Learning Sandbox**.

---

## Daftar Isi

1. [Lisensi & Atribusi](#1-lisensi--atribusi)
2. [Disclaimer Edukasi & Batasan Integrasi](#2-disclaimer-edukasi--batasan-integrasi)
3. [Ketentuan Data & Privasi](#3-ketentuan-data--privasi)
4. [Ketentuan Keamanan (Security Guidelines)](#4-ketentuan-keamanan-security-guidelines)
5. [Penafian Jaminan & Batasan Tanggung Jawab](#5-penafian-jaminan--batasan-tanggung-jawab)
6. [Panduan Kontribusi & Alur Git](#6-panduan-kontribusi--alur-git)

---

## 1. Lisensi & Atribusi

### Status Karya Turunan (*Derivative Work*)
Repositori ini adalah **fork dan karya turunan** dari proyek open-source **[openIMIS](https://openimis.org)** — khususnya repositori distribusi Docker [openimis/openimis-dist_dkr](https://github.com/openimis/openimis-dist_dkr) © openIMIS contributors.

- Seluruh konfigurasi Docker *upstream* dipertahankan apa adanya.
- Seluruh aplikasi sandbox pembelajaran (folder `frontend/`) dan dokumentasi (`docs/`) dibangun di atas distribusi tersebut dan mengikuti lisensi yang sama: **GNU Affero General Public License v3.0 (AGPL v3.0)**.
- Teks lisensi lengkap dapat dibaca pada file [`LICENSE.md`](../LICENSE.md) dan [`GNU AFFERO GENERAL PUBLIC LICENSE.md`](../GNU%20AFFERO%20GENERAL%20PUBLIC%20LICENSE.md) di root repositori.

### Kewajiban Utama Pengguna di Bawah GNU AGPL v3.0
Jika kamu menggunakan, memodifikasi, atau menyebarluaskan repositori ini, perhatikan ketentuan inti AGPL v3.0 berikut:

1. **Kebebasan Menggunakan & Memodifikasi** — Kamu bebas menjalankan, mempelajari, memodifikasi, dan membagikan kode sumber untuk tujuan belajar, riset, maupun komersial selama mematuhi ketentuan lisensi.
2. **Copyleft Jaringan (*Network Copyleft*)** — Jika kamu memodifikasi perangkat lunak ini dan menjalankannya sebagai layanan jaringan/web yang dapat diakses pengguna lain, kamu **wajib menyediakan kode sumber versi modifikasimu** di bawah lisensi AGPL v3.0 kepada seluruh pengguna layanan tersebut.
3. **Pertahankan Pemberitahuan Hak Cipta & Lisensi** — Jangan menghapus atribusi openIMIS, file `LICENSE.md`, atau pernyataan perubahan pada versi modifikasi.

> **Catatan Metadata Paket:** File `frontend/package.json` mencantumkan field `"license": "ISC"` secara bawaan, namun sesuai pernyataan atribusi resmi di root `README.md` dan `frontend/README.md`, keseluruhan repositori ini tunduk pada **GNU AGPL v3.0** sebagai karya turunan openIMIS.

---

## 2. Disclaimer Edukasi & Batasan Integrasi

Harap pahami dengan jelas batasan fungsional sandbox ini sebelum digunakan dalam riset, demo, atau pelatihan:

1. **TIDAK Terhubung ke BPJS Kesehatan**
   - Modul **Mobile JKN** dan **P-Care (FKTP)** murni merupakan **simulasi edukatif**.
   - Tidak ada panggilan ke API BPJS Kesehatan (Mobile JKN, P-Care, VClaim, Antrean Online, atau Aplicares).
   - Nomor antrean (mis. `A-014`), nomor SEP, dan nomor rujukan (`RJ-...`) bukan diterbitkan oleh VClaim melainkan simulasi lokal atau disimpan sebagai string biasa pada field `Claim` openIMIS.
2. **TIDAK Terhubung ke SatuSehat (Kemenkes RI)**
   - Endpoint **HL7 FHIR R4** yang dijelajahi pada sandbox adalah implementasi FHIR milik instance **openIMIS** lokal, bukan server SatuSehat Kementerian Kesehatan.
3. **Model Deteksi Anomali Klaim Bersifat Edukatif**
   - Ambang aturan (`RULES`) dan model *IsolationForest* pada `frontend/ai/claim_anomaly.py` belum dikalibrasi/divalidasi terhadap data klaim rumah sakit nyata untuk keperluan audit klinis atau keputusan pembayaran resmi.
   - Hasil deteksi anomali hanya digunakan sebagai alat bantu pembelajaran konsep *anti-fraud* dan audit klaim.

---

## 3. Ketentuan Data & Privasi

Karena sandbox ini dirancang untuk lingkungan lokal dan pembelajaran:

- **DILARANG memasukkan data pasien nyata (PII / PHI)** seperti NIK asli, nomor kartu BPJS asli, nama pasien sungguhan, alamat asli, atau rekam medis asli ke dalam instance sandbox.
- Gunakan selalu data sintetis, data dummy, atau *demo dataset* bawaan openIMIS (`DEMO_DATASET=true`).
- Jika melakukan tangkapan layar (*screenshot*) atau ekspor JSON/cURL untuk laporan atau presentasi, pastikan tidak ada informasi sensitif atau token autentikasi aktif yang ikut terpublikasi.

---

## 4. Ketentuan Keamanan (Security Guidelines)

Sandbox ini dikonfigurasi agar mudah dijalankan secara lokal di `localhost`. Jika kamu ingin memasangnya di server jaringan internal/staging, **wajib** menerapkan langkah pengamanan berikut:

1. **Ganti Seluruh Kredensial Bawaan**
   - Akun demo `Admin / admin123` hanya boleh dipakai di lingkungan lokal terisolasi.
   - Ubah `DB_PASSWORD`, `REDIS_PASSWORD`, dan isi `SECRET_KEY` dengan string acak kriptografis yang kuat di `.env`.
   - Jika OpenSearch diaktifkan di luar lokal, atur `OPENSEARCH_SECURITY_DISABLED=false`, `OPENSEARCH_DISABLE_DEMO_CONFIG=false`, dan tetapkan `OPENSEARCH_PASSWORD` yang kuat di `.env.openSearch`.
2. **Jangan Pernah Commit Secret ke Repositori**
   - File `.env` dan `.env.openSearch` tidak boleh masuk ke Git. Gunakan selalu `.env.example` sebagai referensi.
3. **Catatan Penyimpanan Token di Browser (`localStorage`)**
   - Demi kenyamanan pembelajaran lokal (agar sesi tidak putus saat tab dibiarkan terbuka), `frontend/public/js/api.js` menyimpan token JWT dan kredensial demo di `localStorage` browser untuk auto-relogin.
   - **Konsekuensi:** Jangan gunakan frontend sandbox ini apa adanya untuk sistem produksi atau ekspos port `3000` langsung ke internet publik tanpa *hardening* (HTTPS/TLS, manajemen sesi berbasis HttpOnly Cookie, dan pembatasan CORS/firewall).
4. **Batasi Akses Jaringan**
   - Jangan membuka port database (`5432`/`1433`), Redis (`6379`), atau RabbitMQ ke publik. Di distribusi ini, layanan internal terisolasi dalam jaringan Docker `openimis-net`.

---

## 5. Penafian Jaminan & Batasan Tanggung Jawab

Sesuai [`LICENSE.md`](../LICENSE.md):

- Perangkat lunak ini disediakan **"apa adanya" (*AS IS*)** tanpa jaminan dalam bentuk apa pun, baik tersurat maupun tersirat, termasuk namun tidak terbatas pada jaminan kelayakan jual (*merchantability*) atau kesesuaian untuk tujuan tertentu.
- Seluruh risiko terkait kualitas, kinerja, dan keakuratan data berada pada pengguna.
- Pemegang hak cipta dan kontributor tidak bertanggung jawab atas kerugian langsung, tidak langsung, insidental, maupun konsekuensial yang timbul dari penggunaan atau ketidakmampuan menggunakan perangkat lunak ini.
- Untuk komponen *upstream* openIMIS, ketentuan sengketa merujuk pada hukum publik Swiss dengan yurisdiksi di Berne sebagaimana tercantum dalam `LICENSE.md`.

---

## 6. Panduan Kontribusi & Alur Git

Kontribusi berupa perbaikan bug, penambahan skenario simulasi, peningkatan dokumentasi, maupun pembaruan skema openIMIS sangat terbuka.

### Alur Branching & Kontribusi

```mermaid
gitGraph
    commit id: "main (upstream + sandbox)"
    branch feat/nama-fitur
    checkout feat/nama-fitur
    commit id: "1. Update docs / spesifikasi"
    commit id: "2. Implementasi perubahan"
    commit id: "3. Lolos npm run verify:all"
    checkout main
    merge feat/nama-fitur id: "Pull Request & Review"
```

### Langkah Berkontribusi

1. **Fork & Clone** repositori ini ke akun GitHub-mu.
2. **Buat branch baru** dari branch utama dengan nama deskriptif:
   - `feat/<nama-fitur>` untuk fitur baru
   - `fix/<nama-bug>` untuk perbaikan bug
   - `docs/<topik>` untuk pembaruan dokumentasi
3. **Ikuti Standar Kode & Keamanan:**
   - Tidak ada kredensial, token, atau API key yang di-*hardcode* (kecuali fallback demo lokal yang sudah didokumentasikan secara eksplisit).
   - Setiap input HTML harus di-escape menggunakan `SandboxUtil.esc()` untuk mencegah XSS.
   - Setiap query/mutation GraphQL baru wajib didaftarkan di `frontend/public/js/api-catalog-data.js` dan diuji kontraknya.
   - Jangan memodifikasi file distribusi *upstream* di root tanpa alasan kuat agar `git merge upstream/develop` tetap bersih.
4. **Jalankan Verifikasi Wajib Sebelum Pull Request:**
   Dari folder `frontend/`:
   ```bash
   # Validasi sintaks GraphQL + kontrak skema (offline)
   npm run verify:offline

   # Validasi lengkap termasuk tangkapan query UI (membutuhkan Chrome)
   npm run verify:all

   # Jika Docker openIMIS sedang berjalan, jalankan smoke test live
   npm run verify
   ```
5. **Ajukan Pull Request (PR)** dengan deskripsi jelas: latar belakang perubahan, daftar file terdampak, dan hasil perintah verifikasi di atas.

---

Kembali ke **[Indeks Dokumentasi](README.md)** atau lanjut ke **[Panduan Pengguna (User Manual)](USER_MANUAL.md)**.
