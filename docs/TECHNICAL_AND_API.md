# Dokumentasi Teknis, Arsitektur, API & Pengujian

Dokumen ini ditujukan bagi developer, arsitek sistem, dan SQA yang ingin memahami arsitektur internal **OpenIMIS Learning Sandbox**, spesifikasi endpoint proxy Express, mekanisme autentikasi & CSRF, struktur direktori, rangkaian pengujian otomatis, serta daftar *bug upstream* openIMIS 26.04 yang telah diantisipasi oleh sandbox.

---

## Daftar Isi

1. [Diagram Arsitektur & Use Case](#1-diagram-arsitektur--use-case)
2. [Model Data Inti (ERD) & Alur Interaksi (Sequence)](#2-model-data-inti-erd--alur-interaksi-sequence)
3. [Struktur Direktori Repositori](#3-struktur-direktori-repositori)
4. [Spesifikasi Endpoint Sandbox Proxy (`server.js`)](#4-spesifikasi-endpoint-sandbox-proxy-serverjs)
5. [Autentikasi JWT, CSRF & Relay Global ID](#5-autentikasi-jwt-csrf--relay-global-id)
6. [Pengujian & Verifikasi Otomatis](#6-pengujian--verifikasi-otomatis)
7. [Bug Upstream OpenIMIS 26.04 & Penanganannya](#7-bug-upstream-openimis-2604--penanganannya)

---

## 1. Diagram Arsitektur & Use Case

### Arsitektur Sistem (SVG Interaktif)

![Arsitektur Sistem OpenIMIS Learning Sandbox](assets/architecture.svg)

### Diagram Use Case (SVG Interaktif)

![Use Case Diagram OpenIMIS Learning Sandbox](assets/use-case.svg)

---

## 2. Model Data Inti (ERD) & Alur Interaksi (Sequence)

### Relasi Entitas Inti OpenIMIS (ERD)

```mermaid
erDiagram
    LOCATION ||--o{ LOCATION : "parent_of"
    LOCATION ||--o{ FAMILY : "contains"
    LOCATION ||--o{ HEALTH_FACILITY : "hosts"
    FAMILY ||--|{ INSUREE : "has_members"
    HEALTH_FACILITY ||--o{ INSUREE : "fktp_for"
    PRODUCT ||--o{ POLICY : "defines"
    FAMILY ||--o{ POLICY : "holds"
    POLICY ||--o{ PREMIUM : "paid_by"
    INSUREE ||--o{ CLAIM : "subject_of"
    HEALTH_FACILITY ||--o{ CLAIM : "submitted_by"
    DIAGNOSIS ||--o{ CLAIM : "primary_icd"
    CLAIM ||--o{ CLAIM_SERVICE : "includes"
    CLAIM ||--o{ CLAIM_ITEM : "includes"
    MEDICAL_SERVICE ||--o{ CLAIM_SERVICE : "referenced_in"
    MEDICAL_ITEM ||--o{ CLAIM_ITEM : "referenced_in"
    TICKET ||--o{ COMMENT : "has_thread"

    INSUREE {
        int id PK
        uuid uuid
        string chfId
        string lastName
        string otherNames
        date dob
        boolean head
    }
    POLICY {
        int id PK
        uuid uuid
        int status
        date startDate
        date expiryDate
    }
    CLAIM {
        int id PK
        uuid uuid
        string code
        int status
        decimal claimed
        decimal approved
        decimal valuated
    }
```

### Alur Autentikasi, Request GraphQL & Deteksi Anomali (Sequence Diagram)

```mermaid
sequenceDiagram
    actor User as Pengguna (Browser SPA)
    participant Api as OpenIMISApi (api.js)
    participant Proxy as Express Proxy (server.js)
    participant Py as Python AI (claim_anomaly.py)
    participant IMIS as OpenIMIS 26.04 Backend

    Note over User,IMIS: 1. Inisialisasi & Autentikasi (JWT + CSRF)
    User->>Api: Buka http://localhost:3000
    Api->>Proxy: POST /api/graphql (mutation tokenAuth)
    Proxy->>IMIS: POST /api/graphql
    IMIS-->>Proxy: JWT Token + Set-Cookie
    Proxy-->>Api: JWT Token + Set-Cookie
    Api->>Proxy: POST /api/graphql (mutation getCsrfToken)
    Proxy->>IMIS: POST /api/graphql (Cookie diteruskan)
    IMIS-->>Proxy: csrfToken + Set-Cookie
    Proxy-->>Api: csrfToken

    Note over User,IMIS: 2. Operasi Query / Mutation
    User->>Api: Klik Aksi (mis. createClaim / getInsurees)
    Api->>Proxy: POST /api/graphql (Bearer JWT + X-CSRFToken + Cookie)
    Proxy->>IMIS: POST /api/graphql (timeout 45s)
    IMIS-->>Proxy: JSON Data / GraphQL Errors
    Proxy-->>Api: JSON Response
    Api-->>User: Render UI + Rekam lastOperation & History

    Note over User,Py: 3. Deteksi Anomali Klaim (Hybrid AI)
    User->>Api: Klik "Analisis Klaim"
    Api->>Proxy: Paginasi query claims (maks 10 x 100 klaim)
    Proxy->>IMIS: POST /api/graphql
    IMIS-->>Api: Daftar klaim JSON
    Api->>Proxy: POST /api/anomaly/claims { claims }
    Proxy->>Py: spawn Python (stdin JSON, timeout 60s)
    Py-->>Proxy: stdout JSON { summary, results }
    Proxy-->>User: Tabel klaim terindikasi anomali
```

---

## 3. Struktur Direktori Repositori

```text
openimis-learning-sandbox/
├── compose.yml                     # Entrypoint Docker Compose (menggabungkan DB, base, OpenSearch, Redis)
├── compose.base.yml                # Layanan frontend (Nginx), migrations, backend, worker (3x), rabbitmq
├── compose.postgresql.yml          # Layanan database PostgreSQL (default)
├── compose.mssql.yml               # Layanan database MSSQL (alternatif)
├── compose.openSearch.yml          # Layanan OpenSearch & OpenSearch Dashboards
├── compose.cache.yml               # Layanan Redis Cache
├── compose.certbot.yml             # Opsional SSL LetsEncrypt
├── .env.example                    # Template environment utama Docker openIMIS
├── .env.openSearch.example         # Template environment OpenSearch
├── deploy_openimis.sh              # Skrip inisialisasi cepat Docker (Unix/Bash)
├── conf/                           # Konfigurasi Nginx, Redis, REST API openIMIS
├── cypress/                        # Integration tests E2E bawaan distribusi openIMIS
├── docs/                           # Dokumentasi lengkap (folder ini)
│   ├── README.md                   # Indeks & peta navigasi dokumentasi
│   ├── GETTING_STARTED.md          # Panduan clone, setup .env, run Docker/Node/Python, troubleshooting
│   ├── USER_MANUAL.md              # Panduan penggunaan lengkap seluruh 18 menu
│   ├── TECHNICAL_AND_API.md        # Arsitektur, diagram, API proxy, testing, bug upstream
│   ├── TERMS_AND_GUIDELINES.md     # Lisensi AGPL v3, disclaimer, keamanan, kontribusi
│   └── assets/
│       ├── architecture.svg        # Diagram arsitektur interaktif
│       └── use-case.svg            # Diagram use case interaktif
└── frontend/                       # Aplikasi Learning Sandbox (penambahan utama fork ini)
    ├── package.json                # Dependensi Express/CORS & 15 skrip npm
    ├── server.js                   # Express static server + proxy GraphQL/FHIR/Schema + runner AI Python
    ├── README.md                   # Ringkasan teknis frontend
    ├── ai/
    │   ├── claim_anomaly.py        # Engine deteksi anomali hybrid (5 aturan + IsolationForest)
    │   └── requirements.txt        # numpy>=1.24, pandas>=2.0, scikit-learn>=1.3
    ├── public/
    │   ├── index.html              # SPA 18 view + Header + Inspector Drawer + Modal + Toast
    │   ├── css/styles.css          # Styling kustom pelengkap Tailwind CDN
    │   └── js/
    │       ├── util.js             # Relay ID converter, formatter Rupiah/tanggal, XSS escape, badge status
    │       ├── api.js              # Klien API terpusat (143 fungsi, JWT auto-refresh, CSRF, history)
    │       ├── api-catalog-data.js # Metadata 160 operasi GraphQL + 34 resource FHIR (25 modul)
    │       ├── graphql-help.js     # Pop-up edukasi 8 tab + pratinjau "Lihat GraphQL" + ekspor cURL
    │       ├── app.js              # Router 18 tab, Toast, Modal, UiKit, Health polling, Auth bootstrap
    │       └── modules/            # 16 modul UI terpisah (simulation, mobile-jkn, pcare, patients,
    │                               # families, claims, policies, medical, pricelist, facilities,
    │                               # finance, tickets, anomaly, fhir, api-explorer, api-catalog)
    └── scripts/                    # 11 skrip verifikasi, kontrak skema, & utilitas
        ├── smoke-test.js           # Uji seluruh query & FHIR ke openIMIS hidup
        ├── ui-test.js              # Uji render tab UI via headless Chrome
        ├── validate-graphql.js     # Validasi sintaks seluruh dokumen GraphQL (offline)
        ├── schema-contract.js      # Validasi kontrak field terhadap snapshot skema 26.04 (offline)
        ├── capture-queries.js      # Rekam & verifikasi query nyata lewat mock openIMIS
        ├── e2e-lifecycle.js        # Uji siklus klaim nyata: create -> submit -> process -> delete
        ├── test-session.js         # Uji pemulihan otomatis saat JWT di localStorage kedaluwarsa
        ├── fetch-schema.js         # Unduh introspection skema live ke schema-snapshot.json
        ├── inspect-schema.js       # Inspeksi field suatu tipe dari schema-snapshot.json
        ├── screenshots.js          # Ambil screenshot otomatis semua tampilan
        └── _shared.js              # Helper bersama skrip verifikasi
```

---

## 4. Spesifikasi Endpoint Sandbox Proxy (`server.js`)

Server Express di [`frontend/server.js`](../frontend/server.js) bertindak sebagai penyaji berkas statis SPA sekaligus *reverse proxy* ke openIMIS agar browser terbebas dari masalah CORS dan tetap menjaga header `Authorization`, `Cookie`, serta `X-CSRFToken`. Batas ukuran body JSON adalah **25 MB**.

| Method & Path | Target Upstream / Proses | Timeout | Status & Respons |
|---|---|---|---|
| `GET /api/health` | `POST ${OPENIMIS_HOST}/api/graphql` (`{ __typename }`) & `GET ${OPENIMIS_HOST}/api/api_fhir_r4/Patient/?_count=1` | 10s (GQL), 8s (FHIR) | `200 OK` jika openIMIS terhubung (`status: "ok"`), `503` jika terputus (`status: "degraded"`). Mengembalikan `{ status, sandbox, openimis, openimisHost, graphql, fhir, latencyMs, timestamp }`. |
| `POST /api/graphql` | `POST ${OPENIMIS_HOST}/api/graphql` | 45s | Meneruskan `{ query, variables, operationName }`, `Authorization`, `Cookie`, `X-CSRFToken`, serta `Set-Cookie` dari backend. Mengembalikan `400` jika `query` kosong, `504` jika timeout, `502` jika upstream gagal/non-JSON. |
| `ALL /api/fhir/*` | `${OPENIMIS_HOST}/api/api_fhir_r4/<path>?<qs>` | 30s | Mendukung `GET`, `POST`, `PUT`, `PATCH`, `DELETE`. Otomatis mengirim `Accept: application/fhir+json, application/json` dan `Content-Type: application/fhir+json` saat ada body. Error jaringan mengembalikan FHIR `OperationOutcome` (`502`). |
| `GET /api/schema` | `POST ${OPENIMIS_HOST}/api/graphql` (Introspection) | 30s | Mengembalikan objek `__schema` dan menyimpannya di cache memori selama **10 menit** (`SCHEMA_TTL_MS`). Tambahkan `?refresh=1` untuk memaksa pembaruan cache. |
| `POST /api/anomaly/claims` | `spawn` proses Python `ai/claim_anomaly.py` | 60s | Menerima `{ "claims": [...] }` (maksimal **5.000 klaim**; >5.000 mengembalikan `413`). Mengembalikan `{ "summary": { total, flagged, modelRan, byReason, rules }, "results": [...] }`. |
| `GET *` | `frontend/public/index.html` | — | SPA fallback untuk rute browser. |

---

## 5. Autentikasi JWT, CSRF & Relay Global ID

### 5.1 Manajemen JWT & Auto-Refresh
1. Login menggunakan mutation GraphQL `tokenAuth(username, password)` yang mengembalikan JWT.
2. Token dikirim pada setiap permintaan berikutnya melalui header `Authorization: Bearer <token>`.
3. `frontend/public/js/app.js` menjalankan pemeriksaan latar belakang setiap **60 detik**: apabila sisa masa berlaku token (`tokenSecondsLeft()`) kurang dari **120 detik**, sandbox secara proaktif melakukan re-autentikasi agar sesi tidak putus di tengah simulasi.
4. Jika server tetap mengembalikan error autentikasi (*expired/unauthorized*), klien juga memiliki jalur pemulihan reaktif atau memunculkan modal login.

### 5.2 Sinkronisasi CSRF Token
Setelah autentikasi, `OpenIMISApi` memanggil mutation `getCsrfToken { csrfToken }` satu kali dan menyimpan tokennya untuk dikirim pada header `X-CSRFToken`. Di sisi server, `server.js` meneruskan header `Cookie` dari browser dan header `Set-Cookie` dari openIMIS secara dua arah agar sesi CSRF Django tetap konsisten.

### 5.3 Relay Connection & Konversi Relay Global ID
- Daftar data di openIMIS mengikuti standar **Relay Connection**: `{ totalCount, pageInfo { hasNextPage, endCursor }, edges { cursor, node { ... } } }`. Batas maksimum `first` per permintaan di openIMIS umumnya **100 baris**.
- **Perhatian Penting:** Query mengembalikan field `id` berupa string **Relay Global ID Base64** (contoh: `"SW5zdXJlZUdRTFR5cGU6MTIz"` → decode `"InsureeGQLType:123"`), sedangkan mutation openIMIS meminta **integer** (`123`).
- Sandbox menangani konversi ini secara otomatis melalui `SandboxUtil.relayToId(relayId)` di [`frontend/public/js/util.js`](../frontend/public/js/util.js).

---

## 6. Pengujian & Verifikasi Otomatis

### 6.1 Rangkaian Skrip Verifikasi Sandbox (dari folder `frontend/`)

| Perintah npm | Butuh Docker Hidup? | Butuh Chrome? | Deskripsi |
|---|---|---|---|
| `npm run verify:graphql` | Tidak | Tidak | Memvalidasi sintaks seluruh dokumen GraphQL di `api.js` dan `api-catalog-data.js`. |
| `npm run verify:schema` | Tidak | Tidak | Memvalidasi field query/mutation terhadap kontrak snapshot skema openIMIS 26.04. |
| `npm run verify:offline` | Tidak | Tidak | Menjalankan `verify:graphql` + `verify:schema` sekaligus. |
| `npm run verify:ui` | Disarankan | Ya | Membuka seluruh tab antarmuka di headless Chrome dan memastikan tidak ada runtime error. |
| `npm run verify:capture` | Tidak (pakai mock) | Ya | Menjalankan UI terhadap mock openIMIS untuk merekam dan memvalidasi query nyata yang dikirim UI. |
| `npm run verify:all` | Tidak | Ya | Menjalankan `verify:graphql` + `verify:schema` + `verify:capture`. |
| `npm run verify` | **Ya** | Tidak | **Smoke test live** terhadap openIMIS yang berjalan (menguji seluruh query read-only + FHIR tanpa memutasi data demo). Mendukung flag `-- --fhir`, `-- --filter claim`, `-- --host http://localhost:3000`, `-- --verbose`. |
| `npm run verify:fhir` | **Ya** | Tidak | Menjalankan smoke test khusus endpoint HL7 FHIR R4. |
| `npm run verify:e2e` | **Ya** | Tidak | Uji siklus klaim penuh langsung ke openIMIS: `createClaim` → `submitClaims` → `processClaims` → `deleteClaims` (cleanup). |
| `npm run verify:session` | **Ya** | Ya | Memverifikasi pemulihan otomatis saat JWT kedaluwarsa tersimpan di `localStorage`. |

### 6.2 Utilitas Skema & Dokumentasi Visual (dari folder `frontend/`)

```bash
# Unduh snapshot skema GraphQL terbaru dari openIMIS hidup
npm run schema:fetch

# Inspeksi daftar field milik tipe GraphQL tertentu pada snapshot
npm run schema:inspect -- ClaimGQLType

# Ambil tangkapan layar otomatis seluruh halaman sandbox
npm run shots
```

### 6.3 Pengujian Integrasi Cypress (dari root repositori)

Distribusi openIMIS juga menyertakan suite **Cypress** di folder `cypress/`:

```bash
# Dari root repositori
npm install
npx cypress run       # Headless
npm run cy:open       # Mode interaktif
```

---

## 7. Bug Upstream OpenIMIS 26.04 & Penanganannya

Selama pengujian terhadap instance **openIMIS 26.04** (`openimis-be-claim 1.11.0`, Django 4.2.30, Python 3.11), ditemukan 6 perilaku/bug *upstream* berikut. **Ini bukan bug sandbox** — sandbox telah menerapkan penanganan defensif untuk masing-masing temuan:

| # | Temuan Upstream OpenIMIS 26.04 | Dampak | Penanganan oleh Sandbox |
|---|---|---|---|
| **1** | **Klaim gagal disimpan jika membawa baris `services` / `items`** (`super(type, obj): obj must be an instance or subtype of type` di `django.utils.datetime_safe.strftime` pada Python 3.11) | `createClaim` dan `updateClaim` dengan rincian tindakan/obat gagal; tanpa rincian berhasil. | `api.js` menandai error ini (`upstreamBug: 'claim-lines-datetime-safe'`) dan memberi pesan yang jelas. Simulasi RS otomatis mencoba ulang tanpa baris rincian dan memunculkan toast peringatan. |
| **2** | **`policyValues` mengembalikan `policy: null`** (`Cannot return null for non-nullable field PolicyGQLType.uuid`) | Query `policyValues` selalu gagal pada berbagai kombinasi keluarga/produk/tanggal. | Ditangkap di `api.js` dan mengembalikan `{ policy: null, knownIssue: ... }` alih-alih *crash*; smoke test menandai `SKIP`. |
| **3** | **FHIR `ValueSet/*` mengembalikan HTTP 500** (`'function' object has no attribute 'model'`) | `ValueSet/items-pricelist` dan `ValueSet/services-pricelist` error (sedangkan `CodeSystem/*` normal). | Ditandai `SKIP` pada smoke test; gunakan query GraphQL pricelist sebagai alternatif. |
| **4** | **`payer(uuid:)` & `funding(uuid:)` mewajibkan argumen `uuid`** walau skema mendeklarasikannya opsional | Pemanggilan tanpa `uuid` melempar `missing 1 required positional argument: 'uuid'`. | Sandbox selalu memasok UUID yang diambil dari relasi `premiums.payer`. |
| **5** | **`submitClaims` & `processClaims` tidak mengembalikan statistik status** | Payload hanya berisi `internalId` & `clientMutationId`, tanpa counter `checked`/`processed`/`rejected`. | Setelah mutasi, sandbox membaca ulang (`refetchClaim`) klaim terkait untuk menampilkan status & nilai final yang akurat. |
| **6** | **Perbedaan nama field skema aktual vs dokumentasi lama** | Contoh: `RelationGQLType.relation` (bukan `relationship`), `FamilyTypeGQLType.type`, `ConfirmationTypeGQLType.confirmationtype`, `PricelistDetail.priceOverrule` (bukan `price`), `ceiling`/`deductible` ada di `Product` bukan `Policy`, `TicketGQLType.id` (UUID). | Seluruh query di `api.js` telah disesuaikan dan dijaga oleh `npm run verify:schema` serta `npm run verify`. |

---

Baca juga **[Ketentuan Penggunaan, Lisensi & Panduan Kontribusi](TERMS_AND_GUIDELINES.md)** atau kembali ke **[Indeks Dokumentasi](README.md)**.
