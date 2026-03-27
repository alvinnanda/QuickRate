# Dokumen Persyaratan (Requirements)

## Pendahuluan

QuickRate adalah kalkulator ongkir instan berbasis React + Tailwind CSS yang memungkinkan seller membandingkan estimasi tarif pengiriman antar kota dari berbagai kurir. Aplikasi ini menggunakan mock data (berbasis idn-area-data) tanpa backend dan tanpa login. Riwayat pencarian disimpan di localStorage agar seller tidak perlu mengetik ulang rute yang sering digunakan. Fokus utama UX: semakin cepat seller mengetahui total biaya + ongkir, semakin cepat closing transaksi.

## Glosarium

- **QuickRate_App**: Aplikasi web kalkulator ongkir instan berbasis React + Tailwind CSS
- **Form_Cek_Ongkir**: Komponen formulir untuk memasukkan data pengiriman (asal, tujuan, berat, dimensi)
- **Hasil_Ongkir**: Komponen yang menampilkan daftar estimasi tarif dari berbagai kurir dan layanan
- **Kartu_Layanan**: Komponen kartu individual yang menampilkan detail tarif satu layanan kurir
- **Kalkulator_Tarif**: Modul yang menghitung estimasi tarif berdasarkan berat aktual, berat volumetrik, asal, dan tujuan
- **Kalkulator_Volumetrik**: Modul yang menghitung berat volumetrik dari dimensi paket (PxLxT) menggunakan pembagi standar (6000)
- **Penyimpan_Riwayat**: Modul yang mengelola penyimpanan dan pengambilan riwayat pencarian di localStorage
- **Data_Wilayah**: Data kota/kabupaten dan kecamatan Indonesia yang bersumber dari npm package `idn-area-data` (regencies.csv dan districts.csv)
- **Data_Kurir**: Mock data kurir beserta layanan, tarif dasar, dan rating
- **Landing_Page**: Halaman utama yang terdiri dari section Header, Cek Ongkir, Kenapa Harus Cek Ongkir, Kurir yang Tersedia, dan Footer
- **Berat_Aktual**: Berat fisik paket dalam gram yang diinput pengguna
- **Berat_Volumetrik**: Berat yang dihitung dari dimensi paket menggunakan rumus (P x L x T) / 6000
- **Tarif_Dasar**: Harga dasar pengiriman per kilogram untuk setiap kombinasi kurir dan jenis layanan
- **Diskon_Ongkir**: Potongan harga dari tarif normal yang ditampilkan pada Kartu_Layanan
- **Kurir_Rekomendasi**: Layanan kurir dengan nilai terbaik (harga termurah atau rating tertinggi) yang diberi penanda visual berbeda

## Persyaratan

### Persyaratan 1: Struktur Landing Page

**User Story:** Sebagai seller, saya ingin melihat halaman utama yang informatif dan terstruktur, sehingga saya dapat langsung memahami fungsi QuickRate dan mulai mengecek ongkir.

#### Kriteria Penerimaan

1. THE QuickRate_App SHALL menampilkan Landing_Page dengan lima section berurutan: Header, Cek Ongkir, Kenapa Harus Cek Ongkir, Kurir yang Tersedia, dan Footer
2. THE Landing_Page SHALL menampilkan section Header yang berisi nama aplikasi "QuickRate" dan tagline singkat tentang fungsi kalkulator ongkir
3. THE Landing_Page SHALL menampilkan section "Kenapa Harus Cek Ongkir di Sini" yang berisi minimal tiga keunggulan layanan
4. THE Landing_Page SHALL menampilkan section "Kurir yang Tersedia" yang berisi daftar kurir beserta gambar logo masing-masing kurir
5. THE Landing_Page SHALL menampilkan section Footer yang berisi informasi hak cipta dan tautan navigasi

### Persyaratan 2: Form Cek Ongkir

**User Story:** Sebagai seller, saya ingin mengisi data pengiriman dengan cepat dan mudah, sehingga saya dapat segera mendapatkan estimasi ongkir.

#### Kriteria Penerimaan

1. THE Form_Cek_Ongkir SHALL menampilkan empat field input: Asal Pengiriman, Tujuan Pengiriman, Berat (gram), dan Dimensi (PxLxT dalam cm)
2. WHEN seller mengetik pada field Asal Pengiriman atau Tujuan Pengiriman, THE Form_Cek_Ongkir SHALL mencari secara bersamaan di data kota/kabupaten DAN kecamatan dari Data_Wilayah yang sesuai dengan teks yang diketik (case-insensitive substring match)
3. THE Form_Cek_Ongkir SHALL menampilkan hasil pencarian dalam dropdown yang dikelompokkan berdasarkan tipe wilayah (Kota/Kabupaten dan Kecamatan), menampilkan nama wilayah beserta nama provinsi atau kota induknya
4. WHEN seller memilih wilayah dari daftar saran, THE Form_Cek_Ongkir SHALL mengisi field dengan nama wilayah yang dipilih beserta informasi induknya dan menutup daftar saran
4. IF seller memasukkan nilai berat kurang dari atau sama dengan 0, THEN THE Form_Cek_Ongkir SHALL menampilkan pesan validasi "Berat harus lebih dari 0 gram"
5. IF seller memasukkan nilai dimensi (P, L, atau T) kurang dari atau sama dengan 0, THEN THE Form_Cek_Ongkir SHALL menampilkan pesan validasi "Dimensi harus lebih dari 0 cm"
6. IF seller tidak mengisi salah satu field yang wajib (asal, tujuan, berat), THEN THE Form_Cek_Ongkir SHALL menonaktifkan tombol "Cek Ongkir"
7. WHEN seller menekan tombol "Cek Ongkir" dengan semua field wajib terisi valid, THE Kalkulator_Tarif SHALL menghitung estimasi tarif dan menampilkan Hasil_Ongkir

### Persyaratan 3: Kalkulasi Tarif dan Berat Volumetrik

**User Story:** Sebagai seller, saya ingin mendapatkan estimasi tarif yang akurat berdasarkan berat aktual atau volumetrik, sehingga saya dapat memberikan harga ongkir yang tepat kepada pembeli.

#### Kriteria Penerimaan

1. WHEN dimensi paket diisi, THE Kalkulator_Volumetrik SHALL menghitung berat volumetrik menggunakan rumus (Panjang x Lebar x Tinggi) / 6000 dalam satuan kilogram
2. THE Kalkulator_Tarif SHALL menggunakan nilai yang lebih besar antara Berat_Aktual (dikonversi ke kg) dan Berat_Volumetrik sebagai dasar perhitungan tarif
3. THE Kalkulator_Tarif SHALL menghitung tarif untuk setiap kombinasi kurir dan jenis layanan yang tersedia di Data_Kurir
4. WHEN Berat_Volumetrik lebih besar dari Berat_Aktual, THE Kartu_Layanan SHALL menampilkan penjelasan singkat bahwa tarif menggunakan berat volumetrik
5. FOR ALL input berat dan dimensi yang valid, menghitung tarif lalu mengekstrak berat dan dimensi dari tarif tersebut SHALL menghasilkan nilai yang ekuivalen dengan input awal (round-trip property)

### Persyaratan 4: Tampilan Hasil Cek Ongkir

**User Story:** Sebagai seller, saya ingin melihat perbandingan tarif dari berbagai kurir dalam format yang mudah dibaca, sehingga saya dapat memilih kurir terbaik dengan cepat.

#### Kriteria Penerimaan

1. THE Hasil_Ongkir SHALL menampilkan daftar Kartu_Layanan yang diurutkan berdasarkan tarif dari terendah ke tertinggi
2. THE Kartu_Layanan SHALL menampilkan informasi berikut: gambar/logo kurir, rating kurir, jenis layanan (lite, reguler, same day, cargo), estimasi waktu tiba, tarif ongkir, dan diskon ongkir (jika ada)
3. THE Hasil_Ongkir SHALL menandai Kurir_Rekomendasi dengan warna kartu yang berbeda dari kartu layanan lainnya
4. THE Hasil_Ongkir SHALL menentukan Kurir_Rekomendasi berdasarkan kombinasi tarif terendah dan rating tertinggi
5. WHEN tidak ada layanan kurir yang tersedia untuk rute yang dipilih, THE Hasil_Ongkir SHALL menampilkan pesan "Tidak ada layanan kurir tersedia untuk rute ini"

### Persyaratan 5: Mock Data Wilayah dan Kurir

**User Story:** Sebagai seller, saya ingin data kota dan kurir tersedia secara lokal tanpa koneksi internet, sehingga saya dapat mengecek ongkir kapan saja.

#### Kriteria Penerimaan

1. THE Data_Wilayah SHALL menggunakan data dari npm package `idn-area-data` yang berisi daftar kota/kabupaten (regencies) dan kecamatan (districts) Indonesia
2. THE Data_Wilayah SHALL memuat data regencies dan districts dari package `idn-area-data` menggunakan fungsi async yang disediakan package tersebut
3. THE QuickRate_App SHALL menggabungkan data regencies dan districts ke dalam satu struktur data yang dapat dicari secara unified, dengan setiap entri menyimpan tipe wilayah (regency/district) dan informasi induknya
2. THE Data_Kurir SHALL berisi minimal tiga kurir (contoh: JNE, J&T, SiCepat) dengan masing-masing memiliki minimal dua jenis layanan
3. THE Data_Kurir SHALL menyimpan informasi berikut untuk setiap layanan: nama kurir, logo kurir, jenis layanan, Tarif_Dasar per kilogram, estimasi waktu pengiriman, rating, dan persentase Diskon_Ongkir (jika ada)
4. THE QuickRate_App SHALL memuat Data_Kurir dari file JSON statis yang di-bundle bersama aplikasi

### Persyaratan 6: Riwayat Pencarian

**User Story:** Sebagai seller, saya ingin riwayat pencarian ongkir tersimpan otomatis, sehingga saya tidak perlu mengetik ulang rute yang sering digunakan.

#### Kriteria Penerimaan

1. WHEN seller menyelesaikan pencarian ongkir, THE Penyimpan_Riwayat SHALL menyimpan data pencarian (asal, tujuan, berat, dimensi, timestamp) ke localStorage
2. THE Penyimpan_Riwayat SHALL menyimpan maksimal 10 riwayat pencarian terakhir
3. WHEN jumlah riwayat melebihi 10, THE Penyimpan_Riwayat SHALL menghapus riwayat paling lama secara otomatis
4. WHEN seller membuka QuickRate_App, THE Form_Cek_Ongkir SHALL menampilkan daftar riwayat pencarian terakhir yang dapat dipilih
5. WHEN seller memilih salah satu riwayat pencarian, THE Form_Cek_Ongkir SHALL mengisi semua field dengan data dari riwayat yang dipilih
6. FOR ALL data riwayat yang disimpan, membaca riwayat dari localStorage lalu menyimpan kembali SHALL menghasilkan data yang identik dengan data asli (round-trip property)

### Persyaratan 7: Responsivitas dan Performa

**User Story:** Sebagai seller, saya ingin mengakses QuickRate dari perangkat apa pun dengan performa yang cepat, sehingga saya dapat mengecek ongkir di mana saja.

#### Kriteria Penerimaan

1. THE QuickRate_App SHALL menampilkan layout yang responsif pada layar desktop (≥1024px), tablet (≥768px), dan mobile (≥320px)
2. THE Form_Cek_Ongkir SHALL menampilkan daftar saran kota dalam waktu kurang dari 300ms setelah seller berhenti mengetik (debounce)
3. THE Kalkulator_Tarif SHALL menampilkan Hasil_Ongkir dalam waktu kurang dari 500ms setelah tombol "Cek Ongkir" ditekan
4. THE QuickRate_App SHALL menggunakan Tailwind CSS untuk seluruh styling tanpa CSS custom tambahan yang signifikan

### Persyaratan 8: Tema Visual Glassmorphism

**User Story:** Sebagai seller, saya ingin tampilan QuickRate terlihat modern dan clean, sehingga pengalaman mengecek ongkir terasa profesional dan menyenangkan.

#### Kriteria Penerimaan

1. THE QuickRate_App SHALL menggunakan tema glassmorphism dengan efek backdrop-blur dan background semi-transparan pada komponen kartu (Form_Cek_Ongkir, Kartu_Layanan, section cards)
2. THE QuickRate_App SHALL menggunakan warna primary hitam (#000000) untuk teks utama, heading, dan elemen interaktif utama (tombol, link aktif)
3. THE QuickRate_App SHALL menggunakan warna secondary abu-abu (#6B7280 dan variasinya) untuk teks sekunder, border, placeholder, dan elemen pendukung
4. THE QuickRate_App SHALL menggunakan background putih bersih (#FFFFFF) sebagai warna dasar halaman dengan tampilan clean dan minimalis
5. THE Kartu_Layanan SHALL menerapkan efek glassmorphism berupa background rgba(255,255,255,0.7), backdrop-filter: blur(10px), dan border 1px solid rgba(255,255,255,0.3)
6. THE Kartu_Layanan untuk Kurir_Rekomendasi SHALL menggunakan border atau aksen warna hitam yang lebih tegas untuk membedakan dari kartu biasa
7. THE Form_Cek_Ongkir SHALL menerapkan efek glassmorphism pada container form dengan shadow halus dan border semi-transparan
8. THE QuickRate_App SHALL memastikan kontras warna teks terhadap background memenuhi rasio minimum 4.5:1 untuk keterbacaan
