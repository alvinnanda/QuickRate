# Dokumen Desain: QuickRate Shipping Calculator

## Overview

QuickRate adalah single-page application (SPA) kalkulator ongkir instan yang dibangun dengan React + Tailwind CSS. Aplikasi ini memungkinkan seller membandingkan estimasi tarif pengiriman antar kota dari berbagai kurir menggunakan mock data lokal tanpa backend.

Arsitektur aplikasi mengikuti pola component-based React standar dengan state management menggunakan React hooks (useState, useEffect, useContext). Data wilayah dimuat dari npm package `idn-area-data` (regencies + districts), data kurir dari file JSON statis. Riwayat pencarian disimpan di localStorage browser.

Keputusan desain utama:
- **Tanpa backend**: Semua kalkulasi dilakukan di client-side menggunakan mock data
- **Tanpa routing library**: Hanya satu halaman (landing page), tidak perlu React Router
- **Tailwind CSS only**: Tidak ada CSS custom tambahan yang signifikan
- **localStorage**: Untuk persistensi riwayat pencarian (max 10 entri)
- **Glassmorphism theme**: Efek kaca transparan dengan backdrop-blur, primary hitam, secondary abu-abu, background putih clean

## Visual Theme: Glassmorphism

### Palet Warna

| Token | Warna | Penggunaan |
|-------|-------|------------|
| Primary | `#000000` (hitam) | Heading, teks utama, tombol CTA, link aktif |
| Secondary | `#6B7280` (gray-500) | Teks sekunder, placeholder, border, ikon non-aktif |
| Secondary Light | `#9CA3AF` (gray-400) | Divider, hint text |
| Secondary Dark | `#374151` (gray-700) | Subheading, label form |
| Background | `#FFFFFF` (putih) | Background halaman utama |
| Surface Glass | `rgba(255, 255, 255, 0.7)` | Background kartu/container glassmorphism |
| Border Glass | `rgba(255, 255, 255, 0.3)` | Border kartu glassmorphism |
| Rekomendasi Accent | `#000000` border + `rgba(0, 0, 0, 0.05)` bg | Kartu kurir rekomendasi |

### Glassmorphism CSS Pattern

Semua komponen kartu (FormCekOngkir container, KartuLayanan, section cards) menggunakan pattern berikut via Tailwind:

```
bg-white/70 backdrop-blur-lg border border-white/30 shadow-lg rounded-2xl
```

Untuk kartu rekomendasi:
```
bg-white/80 backdrop-blur-lg border-2 border-black shadow-xl rounded-2xl ring-1 ring-black/5
```

### Tailwind Config Extend

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: '#000000',
        secondary: {
          DEFAULT: '#6B7280',
          light: '#9CA3AF',
          dark: '#374151',
        },
      },
      backdropBlur: {
        glass: '10px',
      },
    },
  },
};
```

### Komponen dengan Glassmorphism

| Komponen | Efek Glass | Catatan |
|----------|-----------|---------|
| FormCekOngkir container | ✅ | bg-white/70 backdrop-blur-lg border border-white/30 shadow-lg |
| KartuLayanan (normal) | ✅ | bg-white/70 backdrop-blur-lg border border-white/30 shadow-md |
| KartuLayanan (rekomendasi) | ✅ | bg-white/80 border-2 border-black shadow-xl + badge hitam |
| KenapaSection cards | ✅ | bg-white/60 backdrop-blur-md border border-white/20 |
| AutocompleteInput dropdown | ✅ | bg-white/90 backdrop-blur-sm border border-gray-200 |
| RiwayatPencarian items | ✅ | bg-white/50 hover:bg-white/70 transition |
| Header | ❌ | Background solid atau transparan tanpa blur |
| Footer | ❌ | Background solid gelap atau transparan |

## Architecture

```mermaid
graph TD
    A[App] --> B[Header]
    A --> C[CekOngkirSection]
    A --> D[KenapaSection]
    A --> E[KurirTersediaSection]
    A --> F[Footer]

    C --> G[FormCekOngkir]
    C --> H[RiwayatPencarian]
    C --> I[HasilOngkir]

    G --> J[AutocompleteInput - Asal]
    G --> K[AutocompleteInput - Tujuan]
    G --> L[InputBerat]
    G --> M[InputDimensi]

    I --> N[KartuLayanan 1..n]

    subgraph Modules
        O[kalkulatorVolumetrik]
        P[kalkulatorTarif]
        Q[penyimpanRiwayat]
        R[searchWilayah]
    end

    G --> O
    G --> P
    H --> Q
    J --> R
    K --> R
```

### Alur Data

```mermaid
sequenceDiagram
    participant S as Seller
    participant F as FormCekOngkir
    participant KV as KalkulatorVolumetrik
    participant KT as KalkulatorTarif
    participant H as HasilOngkir
    participant PR as PenyimpanRiwayat

    S->>F: Isi asal, tujuan, berat, dimensi
    F->>KV: Hitung berat volumetrik (PxLxT/6000)
    KV-->>F: Berat volumetrik (kg)
    F->>KT: Kirim berat efektif + rute
    KT-->>H: Daftar tarif per kurir/layanan
    H->>H: Urutkan tarif, tandai rekomendasi
    F->>PR: Simpan riwayat pencarian
```

### Struktur Folder

```
src/
├── App.jsx
├── main.jsx
├── components/
│   ├── Header.jsx
│   ├── Footer.jsx
│   ├── CekOngkirSection.jsx
│   ├── KenapaSection.jsx
│   ├── KurirTersediaSection.jsx
│   ├── FormCekOngkir.jsx
│   ├── AutocompleteInput.jsx
│   ├── HasilOngkir.jsx
│   ├── KartuLayanan.jsx
│   └── RiwayatPencarian.jsx
├── utils/
│   ├── kalkulatorVolumetrik.js
│   ├── kalkulatorTarif.js
│   ├── penyimpanRiwayat.js
│   ├── searchWilayah.js
│   └── loadAreaData.js
├── data/
│   └── kurir.json
└── __tests__/
    ├── kalkulatorVolumetrik.test.js
    ├── kalkulatorTarif.test.js
    ├── penyimpanRiwayat.test.js
    └── searchWilayah.test.js
```

Dependensi npm: `idn-area-data` — menyediakan data provinsi, kota/kabupaten, dan kecamatan Indonesia.

## Components and Interfaces

### 1. AutocompleteInput

Komponen input dengan fitur autocomplete untuk pencarian kota/kabupaten dan kecamatan.

```typescript
interface AutocompleteInputProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (area: AreaItem) => void;
  debounceMs?: number; // default: 300
}
```

Behavior:
- Menampilkan dropdown saran wilayah setelah user berhenti mengetik (debounce 300ms)
- Mencari secara bersamaan di data regencies (kota/kabupaten) DAN districts (kecamatan) dari `idn-area-data`
- Hasil dikelompokkan berdasarkan tipe: "Kota/Kabupaten" dan "Kecamatan"
- Setiap item menampilkan nama wilayah + info induk (provinsi untuk regency, kota untuk district)
- Filter case-insensitive substring match
- Menutup dropdown saat wilayah dipilih atau klik di luar komponen

### 2. FormCekOngkir

Komponen form utama yang mengelola state input dan validasi.

```typescript
interface FormState {
  asal: AreaItem | null;
  tujuan: AreaItem | null;
  berat: number;        // dalam gram
  panjang: number;      // dalam cm
  lebar: number;        // dalam cm
  tinggi: number;       // dalam cm
}
```

Validasi:
- Berat > 0 gram (wajib)
- Dimensi P, L, T > 0 cm (opsional, tapi jika diisi harus valid)
- Asal dan tujuan wajib dipilih dari autocomplete
- Tombol "Cek Ongkir" disabled jika field wajib belum terisi valid

### 3. HasilOngkir

Menampilkan daftar `KartuLayanan` yang diurutkan berdasarkan tarif terendah.

```typescript
interface HasilOngkirProps {
  results: ShippingRate[];
  isLoading: boolean;
}
```

### 4. KartuLayanan

Kartu individual untuk satu layanan kurir.

```typescript
interface KartuLayananProps {
  rate: ShippingRate;
  isRecommended: boolean;
}
```

Tampilan:
- Logo kurir, nama kurir, rating (bintang)
- Jenis layanan (lite, reguler, same day, cargo)
- Estimasi waktu tiba
- Tarif ongkir (dengan coret harga asli jika ada diskon)
- Badge "Rekomendasi" dengan border hitam tegas dan bg-white/80 untuk `isRecommended`
- Glassmorphism: bg-white/70 backdrop-blur-lg border border-white/30 shadow-md rounded-2xl
- Kartu rekomendasi: bg-white/80 border-2 border-black shadow-xl

### 5. RiwayatPencarian

Menampilkan daftar riwayat pencarian dari localStorage.

```typescript
interface RiwayatPencarianProps {
  onSelect: (entry: SearchHistory) => void;
}
```

## Data Models

### AreaItem (Data Wilayah — Unified)

```typescript
// Tipe wilayah yang didukung
type AreaType = 'regency' | 'district';

// Struktur unified untuk pencarian
interface AreaItem {
  code: string;           // kode wilayah dari idn-area-data
  name: string;           // nama kota/kabupaten atau kecamatan
  type: AreaType;         // 'regency' atau 'district'
  parentName: string;     // nama provinsi (untuk regency) atau nama kota (untuk district)
  displayLabel: string;   // format tampilan: "Nama, ParentName"
}
```

Sumber: npm package `idn-area-data` — menggunakan `getRegencies()` dan `getDistricts()` untuk memuat data.

Data regency dari idn-area-data memiliki format:
```typescript
{ code: string; name: string; provinceCode: string }
```

Data district dari idn-area-data memiliki format:
```typescript
{ code: string; name: string; regencyCode: string }
```

Kedua dataset di-merge menjadi `AreaItem[]` saat aplikasi dimuat, dengan resolusi parentName dari data provinsi/regency terkait.

### Courier & Service (Data Kurir)

```typescript
interface CourierService {
  serviceType: string;      // "lite" | "reguler" | "same_day" | "cargo"
  basePricePerKg: number;   // tarif dasar per kg (Rupiah)
  estimatedDays: string;    // contoh: "2-3 hari"
  discountPercent: number;  // 0-100, 0 jika tidak ada diskon
}

interface Courier {
  id: string;
  name: string;             // "JNE", "J&T", "SiCepat"
  logo: string;             // path ke gambar logo
  rating: number;           // 1.0 - 5.0
  services: CourierService[];
}
```

Disimpan di `data/kurir.json`.

### ShippingRate (Hasil Kalkulasi)

```typescript
interface ShippingRate {
  courierId: string;
  courierName: string;
  courierLogo: string;
  courierRating: number;
  serviceType: string;
  estimatedDays: string;
  actualWeight: number;       // kg
  volumetricWeight: number;   // kg (0 jika dimensi tidak diisi)
  effectiveWeight: number;    // max(actualWeight, volumetricWeight)
  basePrice: number;          // tarif sebelum diskon
  discountPercent: number;
  finalPrice: number;         // tarif setelah diskon
  usesVolumetric: boolean;    // true jika volumetrik > aktual
}
```

### SearchHistory (Riwayat Pencarian)

```typescript
interface SearchHistory {
  id: string;               // unique ID (timestamp-based)
  asal: AreaItem;
  tujuan: AreaItem;
  berat: number;            // gram
  panjang: number;          // cm
  lebar: number;            // cm
  tinggi: number;           // cm
  timestamp: number;        // Unix timestamp ms
}
```

Disimpan di localStorage dengan key `quickrate_history`, format JSON array, max 10 entri.

### Fungsi Utilitas

#### kalkulatorVolumetrik

```javascript
/**
 * Menghitung berat volumetrik dari dimensi paket.
 * @param {number} panjang - cm
 * @param {number} lebar - cm
 * @param {number} tinggi - cm
 * @returns {number} berat volumetrik dalam kg
 */
function hitungBeratVolumetrik(panjang, lebar, tinggi) {
  return (panjang * lebar * tinggi) / 6000;
}
```

#### kalkulatorTarif

```javascript
/**
 * Menghitung tarif pengiriman untuk semua kurir dan layanan.
 * @param {number} beratGram - berat aktual dalam gram
 * @param {number} panjang - cm (opsional, 0 jika tidak diisi)
 * @param {number} lebar - cm (opsional)
 * @param {number} tinggi - cm (opsional)
 * @param {Courier[]} couriers - daftar kurir
 * @returns {ShippingRate[]} daftar tarif diurutkan dari terendah
 */
function hitungTarif(beratGram, panjang, lebar, tinggi, couriers) {
  const beratAktualKg = beratGram / 1000;
  const beratVolumetrik = (panjang && lebar && tinggi)
    ? hitungBeratVolumetrik(panjang, lebar, tinggi)
    : 0;
  const beratEfektif = Math.max(beratAktualKg, beratVolumetrik);
  // Hitung tarif per layanan, urutkan, return
}
```

#### penyimpanRiwayat

```javascript
const STORAGE_KEY = 'quickrate_history';
const MAX_ENTRIES = 10;

function simpanRiwayat(entry: SearchHistory): void;
function ambilRiwayat(): SearchHistory[];
function hapusRiwayat(id: string): void;
```

#### searchWilayah

```javascript
/**
 * Mencari wilayah (kota/kabupaten + kecamatan) berdasarkan query string.
 * Pencarian dilakukan secara unified pada gabungan data regencies dan districts.
 * @param {string} query - teks pencarian
 * @param {AreaItem[]} areas - gabungan data regencies + districts
 * @param {number} maxResults - default 10
 * @returns {{ regencies: AreaItem[], districts: AreaItem[] }} hasil dikelompokkan per tipe
 */
function searchWilayah(query, areas, maxResults = 10) {}
```

#### loadAreaData

```javascript
/**
 * Memuat dan menggabungkan data regencies + districts dari idn-area-data.
 * Meresolusi parentName dari data provinsi/regency terkait.
 * @returns {Promise<AreaItem[]>} unified area data
 */
async function loadAreaData() {
  const { getProvinces, getRegencies, getDistricts } = await import('idn-area-data');
  // Load provinces, regencies, districts
  // Map regencies → AreaItem dengan parentName = province name
  // Map districts → AreaItem dengan parentName = regency name
  // Return merged array
}
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Autocomplete filter correctness

*For any* query string dan *for any* daftar AreaItem (gabungan regencies + districts), semua wilayah yang dikembalikan oleh `searchWilayah` harus mengandung query sebagai substring (case-insensitive) pada field `name` atau `parentName`, dan total jumlah hasil (regencies + districts) tidak boleh melebihi `maxResults`.

**Validates: Requirements 2.2, 2.3**

### Property 2: Input validation rejects non-positive values

*For any* nilai numerik ≤ 0 yang dimasukkan pada field berat atau field dimensi (P, L, T), fungsi validasi harus menolak input tersebut dan mengembalikan pesan error yang sesuai.

**Validates: Requirements 2.4, 2.5**

### Property 3: Submit button disabled when required fields missing

*For any* kombinasi state form di mana minimal satu field wajib (asal, tujuan, berat) kosong atau tidak valid, tombol "Cek Ongkir" harus dalam keadaan disabled.

**Validates: Requirements 2.6**

### Property 4: Volumetric weight formula

*For any* dimensi valid (P, L, T > 0), `hitungBeratVolumetrik(P, L, T)` harus menghasilkan nilai yang sama dengan `(P * L * T) / 6000`.

**Validates: Requirements 3.1**

### Property 5: Effective weight uses maximum

*For any* berat aktual (gram) dan dimensi valid, berat efektif yang digunakan untuk kalkulasi tarif harus sama dengan `max(beratAktualKg, beratVolumetrik)`.

**Validates: Requirements 3.2**

### Property 6: Rate calculation covers all courier-service combinations

*For any* daftar kurir dengan layanan, hasil kalkulasi tarif harus mengandung tepat satu `ShippingRate` untuk setiap kombinasi kurir-layanan yang ada di data.

**Validates: Requirements 3.3**

### Property 7: Volumetric flag consistency

*For any* `ShippingRate` dalam hasil kalkulasi, field `usesVolumetric` harus bernilai `true` jika dan hanya jika `volumetricWeight > actualWeight`.

**Validates: Requirements 3.4**

### Property 8: Rate calculation round-trip

*For any* input berat (gram) dan dimensi valid, menghitung tarif lalu mengekstrak `actualWeight`, `volumetricWeight`, dan `effectiveWeight` dari hasil harus menghasilkan nilai yang konsisten dengan input awal: `actualWeight` = berat/1000, `volumetricWeight` = (P×L×T)/6000, `effectiveWeight` = max dari keduanya.

**Validates: Requirements 3.5**

### Property 9: Results sorted by price ascending

*For any* daftar `ShippingRate` yang dikembalikan oleh `hitungTarif`, urutan `finalPrice` harus non-decreasing (tarif[i].finalPrice ≤ tarif[i+1].finalPrice).

**Validates: Requirements 4.1**

### Property 10: Service card contains all required information

*For any* `ShippingRate`, kartu layanan yang di-render harus mengandung semua informasi wajib: nama kurir, logo, rating, jenis layanan, estimasi waktu, dan tarif ongkir.

**Validates: Requirements 4.2, 5.3**

### Property 11: Recommendation selection logic

*For any* daftar `ShippingRate` yang tidak kosong, `Kurir_Rekomendasi` yang dipilih harus memiliki skor terbaik berdasarkan kombinasi tarif terendah dan rating tertinggi. Tidak boleh ada rate lain yang memiliki skor lebih baik.

**Validates: Requirements 4.4**

### Property 12: History max entries invariant

*For any* urutan operasi simpan riwayat, jumlah entri di localStorage tidak boleh melebihi 10. Ketika entri ke-11 ditambahkan, entri dengan timestamp paling lama harus dihapus.

**Validates: Requirements 6.2, 6.3**

### Property 13: History round-trip

*For any* `SearchHistory` yang valid, menyimpan ke localStorage lalu membaca kembali harus menghasilkan data yang identik dengan data asli (semua field: asal, tujuan, berat, dimensi, timestamp).

**Validates: Requirements 6.6**

### Property 14: History selection populates form

*For any* entri riwayat pencarian yang dipilih, semua field form (asal, tujuan, berat, panjang, lebar, tinggi) harus terisi dengan nilai yang sama persis dengan data riwayat tersebut.

**Validates: Requirements 6.5**

## Error Handling

### Validasi Input

| Kondisi | Pesan Error | Behavior |
|---------|-------------|----------|
| Berat ≤ 0 | "Berat harus lebih dari 0 gram" | Field berat diberi border merah, pesan di bawah field |
| Dimensi ≤ 0 | "Dimensi harus lebih dari 0 cm" | Field dimensi diberi border merah |
| Asal/Tujuan kosong | Tidak ada pesan, tombol disabled | Tombol "Cek Ongkir" tetap disabled |
| Query autocomplete kosong | Dropdown tidak muncul | Tidak ada saran ditampilkan |
| Tidak ada hasil kurir | "Tidak ada layanan kurir tersedia untuk rute ini" | Pesan ditampilkan di area hasil |

### localStorage Error

- Jika localStorage tidak tersedia (private browsing, storage penuh): riwayat pencarian tidak disimpan, fitur tetap berjalan tanpa riwayat
- Jika data localStorage corrupt (JSON parse error): reset ke array kosong, log warning ke console

### Data Loading Error

- Jika file JSON gagal dimuat: tampilkan pesan error "Gagal memuat data. Silakan refresh halaman."
- Fallback: aplikasi tetap render layout tanpa data

## Testing Strategy

### Unit Tests

Unit test menggunakan Vitest + React Testing Library untuk:

- **Rendering komponen**: Verifikasi setiap section Landing Page ter-render dengan konten yang benar (Requirements 1.1-1.5)
- **Form behavior**: Verifikasi field input, autocomplete selection, dan button state (Requirements 2.1, 2.3, 2.7)
- **Edge cases**: Rute tanpa layanan kurir menampilkan pesan kosong (Requirements 4.5), localStorage tidak tersedia
- **Data structure**: Mock data memenuhi minimum requirements (Requirements 5.1, 5.2)
- **Riwayat UI**: Riwayat ditampilkan saat load, seleksi mengisi form (Requirements 6.4)

### Property-Based Tests

Property-based test menggunakan **fast-check** library dengan minimum 100 iterasi per test.

Setiap property test harus di-tag dengan komentar referensi:

```javascript
// Feature: quickrate-shipping-calculator, Property 1: Autocomplete filter correctness
test.prop([fc.string(), fc.array(fc.record({...}))], (query, cities) => {
  const results = searchWilayah(query, cities);
  // assert all results contain query substring
});
```

Daftar property test yang harus diimplementasi:

| Property | Test File | Fokus |
|----------|-----------|-------|
| Property 1 | searchWilayah.test.js | Filter autocomplete |
| Property 2 | validation.test.js | Validasi input non-positif |
| Property 3 | validation.test.js | Button disabled state |
| Property 4 | kalkulatorVolumetrik.test.js | Rumus volumetrik |
| Property 5 | kalkulatorTarif.test.js | Berat efektif = max |
| Property 6 | kalkulatorTarif.test.js | Semua kombinasi kurir-layanan |
| Property 7 | kalkulatorTarif.test.js | Flag usesVolumetric |
| Property 8 | kalkulatorTarif.test.js | Round-trip berat/dimensi |
| Property 9 | kalkulatorTarif.test.js | Urutan harga ascending |
| Property 10 | KartuLayanan.test.js | Kelengkapan info kartu |
| Property 11 | kalkulatorTarif.test.js | Logika rekomendasi |
| Property 12 | penyimpanRiwayat.test.js | Max 10 entri invariant |
| Property 13 | penyimpanRiwayat.test.js | Round-trip localStorage |
| Property 14 | penyimpanRiwayat.test.js | Seleksi riwayat → form |

### Konfigurasi Test

```javascript
// vitest.config.js
export default {
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test-setup.js'],
  },
};
```

Setiap property-based test HARUS:
1. Menggunakan satu `test` per correctness property
2. Menjalankan minimum 100 iterasi (`{ numRuns: 100 }`)
3. Menyertakan tag komentar: `// Feature: quickrate-shipping-calculator, Property {N}: {title}`
