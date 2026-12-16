# Checkpoint SISARPAS

## Fase 1 selesai · 16 Desember 2026

Dibuat TECHNICAL_AUDIT.md dan CODEX_PROGRESS.md di docs. Inspeksi rute dan aset serta lint PHP entry point, config, process dan views selesai tanpa kesalahan sintaks. PHP lama belum diuji dengan DB. Tidak ada Git. Chromium bawaan kekurangan library sistem, alat uji sementara disiapkan di .qa dalam root. Belum ada perubahan aplikasi. Berikutnya perbarui dokumen perancangan dan tetapkan kontrak data demo.

## Fase 2 selesai

docs/perancangan.md diperbarui menjadi docs/PERANCANGAN.md. Struktur menu, ERD, alur, palet dan model agregasi ditetapkan. Chromium 133 berhasil dijalankan dengan Playwright sementara di .qa. Belum ada uji UI. Berikutnya buat shell responsif dan komponen umum.

## Fase 3 selesai

Dibuat index.html, assets/css/panel.css, assets/js/panel.js, assets/img/sisarpas.svg dan font Inter beserta lisensi di assets/fonts. Shell, navigasi, komponen tabel, validasi, dialog dan notifikasi tersedia. node --check panel.js lulus. Entry point menunggu inventory.js dan pages.js, lalu pengujian browser.

## Fase 4 · data dan dashboard

Dibuat assets/js/inventory.js dan assets/js/pages.js, dilengkapi panel.css. Snapshot lokal, data contoh, statistik unit/nilai, grafik bulanan/kategori dan kondisi, tabel terbaru dan aktivitas tersusun. Lint JS lulus. Berikutnya daftar, laporan, detail, form, master, servis dan penghubung rute. Uji runtime menunggu rute.

## Fase 4 dan 5 selesai di tingkat implementasi

pages.js dan panel.css mencakup seluruh rute, daftar, detail, tambah/edit, pengelolaan kategori/lokasi, servis, profil dan laporan. Form dan aksi dihubungkan ke snapshot, grafik dan log. Lint tiga modul lulus. Belum diverifikasi di browser. Berikutnya uji interaksi dan responsivitas, perbaiki temuan, siapkan build statis dan README.

## Fase 6 selesai · verifikasi dan distribusi

- Dibuat build-static.sh, .vercelignore, tests/demo.cjs, screenshots/dashboard-1440.png dan screenshots/dashboard-390.png. Diperbarui README.md, docs/PERANCANGAN.md, .gitignore dan vercel.json. Build dist hanya menggunakan aset demo pada direktori baru. Tidak ada perubahan file PHP atau database.
- Chromium 133 dan playwright-core 1.51.1 menguji hasil build melalui HTTP lokal dengan profil sementara. Pengujian awal mendeteksi pemeriksaan visibilitas drawer yang keliru dan overflow kanvas sesaat ketika beralih ke lebar 1024 px. Pemeriksaan mengikuti atribut navigasi aktif dan CSS membatasi kanvas. Uji ulang tests/demo.cjs selesai dengan kode 0.
- Cakupan mencakup grafik kategori dan bulanan, sidebar, drawer, notifikasi, cari, filter gabungan, sort, paginasi, validasi wajib/duplikat/angka, tambah, reload, edit, detail, servis dan penyelesaian, batal/hapus beserta relasi, CRUD kategori/lokasi dan proteksi referensi, profil, aktivitas, filter periode, nilai, unduhan CSV dan mode cetak. Handler print diuji dengan pengganti window.print dan rendering PDF Chromium. Dialog cetak sistem tidak diotomasi.
- Sebelas rute diuji pada 320, 390, 768, 1024, 1280 dan 1440 px. Tidak ada overflow dokumen, error konsol JS atau respons HTTP gagal pada pengujian akhir. Kondisi tanpa data ikut diuji. Pemeriksaan visual dilakukan pada dashboard desktop/ponsel serta daftar, form dan laporan ponsel.
- Tidak ada kegagalan demo yang tersisa dari pengujian tersebut. Belum ada uji PHP dengan database aktif, uji lintas mesin browser, unggahan GitHub atau deployment jarak jauh. Kredensial cadangan PHP lama dan rute backup lama tetap menjadi risiko terpisah. Jangan memublikasikan root mentah.
- Berkas terakhir adalah README.md dan checkpoint ini. Untuk melanjutkan, baca checkpoint, audit dan perancangan. Jalankan perintah build dan server di README, lalu tests/demo.cjs jika ada perubahan. Alat uji sementara .qa tidak diperlukan saat demo.

## Persiapan repositori GitHub

Git diinisialisasi pada branch main dengan origin https://github.com/0xRopik/sisarpas.git. Remote kosong saat diperiksa. Hanya sumber demo, aset runtime, dokumentasi, pengujian dan konfigurasi build yang dipilih untuk commit publik. PHP lama, data privat dan hasil build tetap lokal. Verifikasi publikasi dengan membandingkan git rev-parse HEAD dan git ls-remote origin refs/heads/main.
