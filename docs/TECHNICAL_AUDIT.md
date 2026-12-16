# Audit teknis SISARPAS · 16 Desember 2026

## Kondisi awal

Root adalah direktori kerja tanpa metadata Git. Pemeriksaan terbatas pada struktur, dependensi, rute, contoh view, skrip, konfigurasi, skema dan lint PHP. Tidak ada koneksi ke basis data aktif atau pengujian dengan akun riil. Status berikut menggambarkan implementasi yang ditemukan secara statis.

PHP prosedural merender halaman. `index.php` memeriksa sesi, `login.php` menangani akses, `config/page.php` memilih view berdasarkan parameter query. Header, sidebar, topbar dan footer dipakai bersama di `config/`. Helper memakai MySQLi melalui `config/conn.php`. Aksi form, respons AJAX dan cetak berada di `process/`. Tidak ada manifest paket atau build frontend. `assets/` memuat SB Admin 2, tema SISARPAS, jQuery, Bootstrap, DataTables, Select2, SweetAlert2, Font Awesome dan Chart.js 2.9.4 lokal.

| Halaman awal | Yang tersedia dan batasannya |
|---|---|
| Login & akun | Sesi, peran, ganti sandi, logout. Memerlukan PHP dan basis data. |
| Home | Hitungan baris barang, fasilitas, transaksi, grafik dan mutasi terakhir. Belum ada nilai perolehan atau rekap kondisi berbasis unit. |
| Master merek, kategori, ruangan, kondisi | View dan proses kelola tersedia, ruangan mewakili lokasi. Belum ada relasi lokal untuk demo. |
| Inventaris lahan, bangunan, barang | Modul terpisah. Form barang mengelola jumlah, merek, ruang dan kondisi. Perlu biaya satuan, PIC, status dan detail terpadu. |
| Masuk, keluar, pinjam | Halaman transaksi dengan proses masing-masing. Pertahankan untuk pengguna PHP. |
| Laporan barang, masuk, keluar, pinjam | View dan skrip cetak berbasis server. Perlu filter lintas atribut dan ekspor lokal. |
| Pemeliharaan, aktivitas, pengaturan | Ada skrip terkait perbaikan, tetapi tidak ada rute view pemeliharaan di router utama. Log perubahan lintas entitas dan preferensi demo belum tersedia. |

## Temuan dan risiko

- Tema hijau dan beberapa lapisan CSS lama, gaya inline, menu berjenjang dan tindakan akun tanpa pencarian global menyulitkan penyatuan visual. Tabel padat dan dialog perlu pengujian layar sempit. Belum ada pengukuran visual runtime PHP.
- Router memuat referensi backup ke direktori `proses/` yang tidak ditemukan. Jangan menjalankan aksi tersebut untuk demo.
- Konfigurasi koneksi berisi nilai kredensial cadangan. Dump SQL, log, arsip dan berkas internal tidak layak dipublikasikan. Pemilik perlu merotasi kredensial jika pernah terekspos. Jangan mengubah koneksi aktif tanpa migrasi konfigurasi.
- Aturan Vercel awal mengarahkan seluruh rute ke PHP. Mengganti perilaku root Apache dapat memutus redirect login dan tautan query lama. LocalStorage terpisah per origin, dapat dihapus dan tidak memberi otorisasi.

## Rencana

Pertahankan jalur PHP beserta modul dan tema lamanya. Tambahkan `index.html` dengan navigasi hash, JavaScript DOM, stylesheet khusus demo, ikon dan grafik lokal yang sudah tersedia. Pakai satu model data berversi, referensi ID stabil dan agregasi jumlah × harga satuan. Batasi build statis pada daftar berkas yang digunakan. Verifikasi CRUD, relasi, angka, persistensi, ekspor, cetak, navigasi, tampilan responsif dan lint. Detail hasil dicatat di CODEX_PROGRESS.md.
