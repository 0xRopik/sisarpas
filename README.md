# SISARPAS

Sistem Informasi Manajemen Sarana dan Prasarana untuk simulasi inventaris MI Nurjalin Pesahangan. Panel client-side dapat dijalankan tanpa akun, instalasi paket aplikasi atau koneksi database.

**MUHAMAD ROPIK** · NIM 231011403029 · 07TPLE016<br>
Pemrograman Web 2 (Client-Side Programming) · Sistem Manajemen Sarana dan Prasarana (Asset Management)

[Perancangan dan diagram](docs/PERANCANGAN.md) · [Audit teknis](docs/TECHNICAL_AUDIT.md) · [Checkpoint](docs/CODEX_PROGRESS.md) · [Tampilan ponsel](screenshots/dashboard-390.png)

![Dashboard SISARPAS](screenshots/dashboard-1440.png)

## Menjalankan demo

Dari root proyek, gunakan shell POSIX dan Python 3 untuk menyajikan hanya berkas demo.

```sh
sh build-static.sh
(cd dist && python3 -B -m http.server 8374 --bind 127.0.0.1)
```

Buka [SISARPAS lokal](http://127.0.0.1:8374/) di browser modern. Hentikan dengan Ctrl+C. Jalankan kembali perintah build setelah mengubah sumber. Jika sudah memakai server web lokal pada root proyek, buka `/index.html` secara eksplisit. Hindari membagikan akses publik ke root proyek karena memuat berkas privat lama.

## Fitur dan skenario demonstrasi

1. Tunjukkan total unit, nilai inventaris, kondisi dan aktivitas di Dashboard. Alihkan grafik dari 12 bulan ke **Per kategori**. Klik kondisi untuk memeriksa aset terkait.
2. Kelola Kategori Aset dan Lokasi Aset, lalu tambah satu aset menggunakan master tersebut. Coba kode yang sudah ada atau harga negatif untuk melihat validasi.
3. Simpan 2 unit seharga Rp1.500.000 per unit. Periksa kenaikan 2 unit dan Rp3.000.000 pada dashboard dan laporan tanpa filter. Muat ulang untuk memeriksa persistensi.
4. Gunakan pencarian atas dengan tombol / lalu Enter. Di Data Aset, uji kombinasi filter, klik tajuk tabel untuk mengurutkan dan buka detail lewat nama. Di layar kecil, geser tabel secara horizontal untuk melihat kolom lainnya.
5. Ubah penanggung jawab. Catat servis aktif dari detail aset dan selesaikan di menu Pemeliharaan. Periksa perubahan kondisi, ketersediaan dan Riwayat Aktivitas.
6. Filter Laporan berdasarkan tanggal pengadaan, kategori dan kondisi. Unduh CSV atau gunakan Cetak untuk menyimpan PDF melalui browser.
7. Uji pembatalan dan konfirmasi hapus. Aset yang dihapus membawa serta riwayat servisnya. Kategori dan lokasi yang masih digunakan terlindungi.
8. Buka menu profil untuk mengubah nama administrator dan institusi. Uji sidebar ringkas di desktop serta drawer di ponsel.

## Data dan ruang lingkup

Data awal berisi 26 kode, 299 unit, 6 kategori dan 8 lokasi. Tanggal mengikuti hari inisialisasi. Satu kode mewakili sekelompok unit dengan harga satuan, kondisi dan status yang sama. Nilai dihitung dari jumlah × harga satuan. Biaya servis dicatat terpisah. Grafik bulanan menunjukkan unit yang diperoleh selama bulan kalender terkait, termasuk bulan berjalan.

LocalStorage menyimpan satu snapshot JSON dengan kunci `sisarpas.inventory.v1` per origin dan profil browser. Gunakan origin yang sama untuk melihat data setelah reload. Untuk demo bersih tanpa mengubah data sebelumnya, gunakan jendela privat baru. Menghapus kunci tersebut akan menghilangkan semua perubahan demo. Data tidak tersinkron ke server atau Google Sheets. Gunakan data simulasi saja.

## Teknologi dan struktur

HTML5, CSS Grid/Flexbox, JavaScript DOM, hash URL, dialog native, Intl, LocalStorage, Chart.js 2.9.4, Font Awesome dan Inter lokal. Seluruh aset runtime demo tersedia di proyek.

| Lokasi | Fungsi |
|---|---|
| index.html | Entry point demo dan shell responsif |
| assets/css/panel.css | Token, komponen, breakpoint dan cetak |
| assets/js/inventory.js | Contoh data, agregasi dan persistensi |
| assets/js/panel.js | Navigasi dan komponen bersama |
| assets/js/pages.js | Tampilan, tindakan, router dan ekspor |
| assets/fonts, assets/img, assets/vendor | Font, logo dan library lokal |
| docs, screenshots | Dokumen akademik dan tampilan nyata |
| tests/demo.cjs | Uji browser untuk demo lokal |
| build-static.sh, vercel.json | Build statis ke dist |
| index.php, login.php, config, views, process | Aplikasi PHP/MySQLi terpisah di workspace privat |

## Pengujian dan publikasi

Dengan server demo aktif, Node.js, `playwright-core` dan Chromium yang kompatibel tersedia, jalankan `CHROMIUM_PATH=/lokasi/berkas/chromium node tests/demo.cjs`. Jika modul berada di luar jalur standar Node, arahkan NODE_PATH ke direktori node_modules alat uji. Pengujian memakai profil browser sementara. Cakupan tercatat di [checkpoint](docs/CODEX_PROGRESS.md).

Vercel dikonfigurasi untuk menjalankan `sh build-static.sh` dan menyajikan `dist/` dari checkout bersih. Tidak perlu runtime PHP untuk demo. Gunakan direktori dist khusus hasil build, karena skrip menyalin daftar berkas demo tanpa menghapus berkas lain. Untuk hosting statis manual, unggah hanya hasil build bersih.

Untuk GitHub demo, pilih sumber statis, aset yang tercantum pada skrip build, dokumentasi, tangkapan layar dashboard, pengujian dan konfigurasi build. Periksa berkas yang akan di-commit. Jangan unggah dump SQL, konfigurasi koneksi privat, log atau arsip lama. Repositori publik ditujukan untuk demo client-side.

## Jalur PHP lama

Aplikasi lama memakai sesi, PHP dengan MySQLi, Bootstrap, jQuery dan database tersendiri. Pertahankan konfigurasi server lama yang memprioritaskan index.php di root karena redirect login dan navigasinya menggunakan URL dasar. Gunakan index.html untuk demo. Pada salinan privat PHP, konfigurasi koneksi di config/conn.php perlu disediakan terpisah. Variabel DB_HOST, DB_USER, DB_PASS dan DB_NAME mengikuti .env.example. Deployment statis tidak menyertakan modul PHP.
