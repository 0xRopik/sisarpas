# Perancangan SISARPAS
**Sistem Informasi Manajemen Sarana dan Prasarana**

| Identitas | Keterangan |
|---|---|
| Nama | MUHAMAD ROPIK |
| NIM | 231011403029 |
| Kelas | 07TPLE016 |
| Mata kuliah | Pemrograman Web 2 (Client-Side Programming) |
| Tema | Sistem Manajemen Sarana dan Prasarana (Asset Management) |

## Latar belakang dan tujuan

Madrasah perlu mengetahui jumlah barang per ruang, kondisi, penanggung jawab dan biaya pengadaan. Perubahan pada daftar yang terpisah berisiko membuat laporan berbeda dari stok. SISARPAS menyatukan pencatatan, penelusuran dan pelaporan dalam simulasi admin MI Nurjalin Pesahangan. Tujuan pembelajaran adalah menerapkan DOM, validasi, visualisasi, navigasi dan persistensi di browser.

## Hierarki dan fungsi

- Menu Utama
  - Dashboard merangkum unit, nilai, kondisi, kategori, grafik pengadaan, aset baru dan aktivitas. Lonceng mengarahkan pengguna ke aset yang memerlukan perhatian.
  - Data Aset menyediakan pencarian, penyaringan, pengurutan dan halaman tabel. Form tambah/ubah mencatat identitas, spesifikasi, pengadaan dan penempatan. Detail memperlihatkan seluruh atribut serta servis terkait. Penghapusan meminta konfirmasi.
  - Kategori Aset mengelola klasifikasi dan rekap unit.
  - Lokasi Aset mengelola ruang dan rekap unit.
- Manajemen
  - Pemeliharaan mencatat tanggal, jenis, pekerjaan, biaya dan status per aset.
  - Riwayat Aktivitas menyimpan kronologi tindakan admin.
  - Laporan menghitung unit dan nilai per periode pengadaan, kategori dan kondisi untuk dicetak atau diekspor ke CSV.
- Pengaturan
  - Pengaturan Sistem mengubah nama admin dan institusi pada perangkat ini.

## Alur pengguna

```mermaid
flowchart TD
    A[Buka demo] --> B{Ada data lokal?}
    B -->|Ya| C[Baca data]
    B -->|Tidak| D[Muat contoh]
    D --> E[Dashboard]
    C --> E
    E --> F[Data Aset]
    F --> G[Cari dan filter]
    G --> H[Detail]
    H --> I[Ubah]
    F --> I2[Tambah]
    I2 --> J{Valid?}
    I --> J
    J -->|Tidak| K[Perbaiki isian]
    K --> J
    J -->|Ya| L[Simpan dan catat aktivitas]
    H --> M{Konfirmasi hapus?}
    M -->|Ya| L
    M -->|Batal| H
    E --> N[Master dan pemeliharaan]
    N --> L
    L --> F
    E --> O[Filter laporan]
    O --> P[Cetak atau CSV]
```

## ERD konseptual

```mermaid
erDiagram
    KATEGORI ||--o{ ASET : mengelompokkan
    LOKASI ||--o{ ASET : menyimpan
    ASET ||--o{ PEMELIHARAAN : menjalani
    ADMIN ||--o{ AKTIVITAS : mencatat
    KATEGORI {
        string id PK
        string nama
    }
    LOKASI {
        string id PK
        string nama
    }
    ASET {
        string id PK
        string kode UK
        string nama
        string kategori FK
        string lokasi FK
        string merek
        date tanggal
        int harga
        int jumlah
        string kondisi
        string status
        string pic
        string keterangan
    }
    PEMELIHARAAN {
        string id PK
        string aset FK
        date tanggal
        string jenis
        string keterangan
        int biaya
        string status
    }
    ADMIN {
        string nama
        string institusi
    }
    AKTIVITAS {
        datetime waktu
        string pelaku
        string aksi
        string objek
    }
```

Satu kode mewakili satu kelompok barang dengan atribut seragam. Harga adalah rupiah per unit. Seluruh unit dalam satu kelompok memiliki kondisi dan status sama. Nama kategori dan lokasi dapat berubah dengan ID tetap. Referensi yang dipakai tidak bisa dihapus. Riwayat servis mengikuti aset dan ikut terhapus setelah konfirmasi. Aktivitas menyimpan nama pelaku dan objek saat kejadian agar tetap terbaca setelah perubahan. Admin adalah profil lokal tunggal. Diagram ini menggambarkan model konseptual tanpa server database.

## Sistem desain Material

| Token | Nilai | Penggunaan |
|---|---|---|
| Primary / Secondary | #0D2359 / #2563EB | Navigasi, aksi utama dan fokus |
| Background / Surface | #F5F7FA / #FFFFFF | Latar kerja, tabel dan panel |
| Text / Secondary | #111827 / #6B7280 | Judul, isi dan metadata |
| Border | #E5E7EB | Pemisah |
| Success / Warning / Danger | #16A34A / #D97706 / #DC2626 | Kondisi, progres dan peringatan |

Inter dengan fallback sans-serif sistem, angka tabular, judul 24–28 px dan teks isi 13–16 px. Jarak berbasis 4 px, panel bersudut 12–16 px, garis batas tipis. Ikon selalu disertai teks atau nama aksesibel. Sidebar dapat diringkas dan berubah menjadi drawer. Grid menyusut menjadi satu kolom dan tabel bergulir dalam panelnya.

## Implementasi client-side

HTML5 semantik, CSS Grid/Flexbox dan JavaScript DOM menggunakan hash URL untuk pergantian halaman. Shell tetap memuat navigasi, pencarian dan profil. Komponen bersama meliputi judul halaman, statistik, tabel, badge, filter, field, dialog konfirmasi dan toast. Grafik memakai Chart.js lokal dan ikon Font Awesome. Satu snapshot JSON LocalStorage memasok data lintas tampilan. Validasi dan penyimpanan dilakukan sebelum render ulang. PHP dan MySQLi tetap menjadi jalur terpisah untuk sistem lama.

## Lampiran rancangan

| Media | Status | Frame yang disiapkan |
|---|---|---|
| Figma | Belum ada tautan publik | Dashboard desktop, tabel dan form |
| Stitch | Belum ada tautan publik | Drawer ponsel dan detail aset |
| Tangkapan layar | Dashboard desktop dan ponsel tersedia | [Desktop](../screenshots/dashboard-1440.png) dan [ponsel](../screenshots/dashboard-390.png) |
