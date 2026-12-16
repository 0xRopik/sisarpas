'use strict';
const storageKey = 'sisarpas.inventory.v1';
const conditions = ['Baik', 'Dalam Perbaikan', 'Rusak'];
const statuses = ['Digunakan', 'Tersedia', 'Tidak Tersedia'];
const localDate = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const today = () => localDate(new Date());
const uid = () => crypto.getRandomValues(new Uint32Array(3)).join('-');
const units = (items) => items.reduce((n, a) => n + a.jumlah, 0);
const valueOfStock = (items) => items.reduce((n, a) => n + a.jumlah * a.harga, 0);
const findById = (list, id) => list.find((item) => item.id === id);
const normalize = (s) => s.trim().toLowerCase().replace(/\s+/g, ' ');

function sample() {
  const now = new Date();
  const ago = (days) => localDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - days));
  const master = (names) => names.map((nama, i) => ({ id: String(i + 1), nama }));
  const kategori = master(['Elektronik', 'Furnitur', 'Jaringan', 'Peralatan Kantor', 'Keamanan', 'Olahraga']);
  const lokasi = master([
    'Lab Komputer',
    'Ruang Guru',
    'Ruang Kelas 6',
    'Perpustakaan',
    'Ruang TU',
    'Lapangan',
    'Ruang Server',
    'Aula',
  ]);
  const people = [
    'Ahmad Fauzi',
    'Siti Aminah',
    'Rina Wulandari',
    'Yusuf Hidayat',
    'Dewi Lestari',
    'Andri Setiawan',
  ];
  // Nama, tipe, kategori, ruang, hari sejak pengadaan, harga satuan, unit, kondisi, status, catatan.
  const rows = [
    [
      'Laptop Lenovo ThinkPad',
      'Lenovo E14 Gen 5',
      1,
      1,
      0,
      11250000,
      5,
      0,
      0,
      'RAM 16 GB, SSD 512 GB untuk praktikum.',
    ],
    [
      'Proyektor Epson',
      'Epson EB-E01',
      1,
      8,
      2,
      5650000,
      2,
      0,
      1,
      'Resolusi XGA, termasuk tas dan kabel HDMI.',
    ],
    ['Kursi Kantor', 'Chitose Vista', 2, 2, 5, 825000, 12, 0, 0, 'Sandaran jaring, warna hitam.'],
    [
      'Printer Epson',
      'Epson EcoTank L3250',
      4,
      5,
      7,
      2540000,
      1,
      1,
      2,
      'Tinta tidak mengalir, sedang diservis.',
    ],
    ['AC Split', 'Daikin 1 PK', 1, 2, 12, 4720000, 2, 0, 0, 'Pendingin ruang guru.'],
    ['Meja Belajar', 'Olympic MDF 120', 2, 3, 17, 625000, 32, 0, 0, 'Meja siswa dengan laci.'],
    ['Router WiFi', 'MikroTik hAP ax2', 3, 7, 36, 1480000, 4, 0, 0, 'Distribusi internet antarruang.'],
    ['Kamera CCTV', 'Hikvision 2 MP', 5, 8, 45, 850000, 8, 0, 0, 'Pengawasan area aula dan koridor.'],
    ['Bola Futsal', 'Specs ukuran 4', 6, 6, 66, 245000, 10, 0, 1, 'Perlengkapan ekstrakurikuler.'],
    ['Kursi Siswa', 'Chitose School', 2, 3, 74, 318000, 32, 0, 0, 'Rangka baja, pelapis kayu.'],
    ['Lemari Arsip', 'Brother B-204', 2, 5, 95, 2450000, 4, 0, 0, 'Dua pintu dengan kunci.'],
    ['Komputer Desktop', 'Dell OptiPlex 7010', 1, 1, 105, 8750000, 3, 1, 2, 'Penggantian media penyimpanan.'],
    ['Rak Buku', 'Lunar RB 4', 2, 4, 123, 1750000, 8, 0, 0, 'Rak empat tingkat.'],
    ['Meja Kerja', 'Expo MD-1260', 2, 2, 132, 1300000, 14, 0, 0, 'Meja guru dan staf.'],
    ['Monitor LED', 'LG 22MP400', 1, 1, 152, 1670000, 4, 2, 2, 'Panel pecah, menunggu pemeriksaan.'],
    ['Papan Tulis', 'Sakura 120 × 240', 4, 3, 177, 920000, 2, 0, 0, 'Papan magnetik.'],
    ['Switch Jaringan', 'TP-Link TL-SG1024', 3, 7, 189, 1640000, 3, 0, 0, '24 port gigabit.'],
    ['Matras Senam', 'Kettler 8 mm', 6, 6, 203, 215000, 16, 0, 1, 'Disimpan di gudang lapangan.'],
    [
      'Kursi Lipat',
      'Chitose Yamato',
      2,
      8,
      218,
      375000,
      8,
      2,
      2,
      'Engsel patah, pisahkan dari stok siap pakai.',
    ],
    ['Komputer Desktop', 'HP ProDesk 400', 1, 1, 232, 7800000, 24, 0, 0, 'Praktikum komputer siswa.'],
    ['Pemindai Dokumen', 'Canon LiDE 300', 4, 5, 251, 1040000, 3, 0, 0, 'Untuk arsip digital.'],
    ['Meja Baca', 'Olympic MBR', 2, 4, 266, 940000, 12, 0, 0, 'Meja baca kelompok.'],
    ['Access Point', 'TP-Link EAP225', 3, 8, 282, 1260000, 6, 0, 0, 'Koneksi nirkabel aula.'],
    ['Kamera CCTV', 'Dahua HDCVI', 5, 4, 300, 725000, 4, 0, 0, 'Pengawasan koleksi buku.'],
    ['Raket Badminton', 'Yonex GR 303', 6, 6, 320, 245000, 20, 0, 1, 'Dapat dipinjam saat latihan.'],
    ['Kursi Lipat', 'Chitose Yamato', 2, 8, 338, 375000, 60, 0, 1, 'Persediaan untuk pertemuan.'],
  ];
  const aset = rows.map(([nama, merek, k, l, days, harga, jumlah, c, s, keterangan], i) => ({
    id: 'a' + i,
    kode: 'AST-' + String(rows.length - i).padStart(4, '0'),
    nama,
    merek,
    kategori: String(k),
    lokasi: String(l),
    tanggal: ago(days),
    harga,
    jumlah,
    kondisi: conditions[c],
    status: statuses[s],
    pic: people[l % people.length],
    keterangan,
  }));
  const pemeliharaan = [
    {
      id: 's1',
      aset: 'a3',
      tanggal: ago(1),
      jenis: 'Perbaikan',
      keterangan: 'Pembersihan kepala cetak.',
      biaya: 175000,
      status: 'Dalam Proses',
    },
    {
      id: 's2',
      aset: 'a11',
      tanggal: ago(4),
      jenis: 'Penggantian komponen',
      keterangan: 'Pemasangan tiga SSD baru.',
      biaya: 1620000,
      status: 'Dalam Proses',
    },
    {
      id: 's3',
      aset: 'a4',
      tanggal: ago(6),
      jenis: 'Perawatan rutin',
      keterangan: 'Pembersihan filter AC.',
      biaya: 150000,
      status: 'Selesai',
    },
  ];
  const admin = { nama: 'Muhamad Ropik', institusi: 'MI Nurjalin Pesahangan' };
  const aktivitas = [
    [0, 0, 'Menambahkan'],
    [1, 3, 'Memulai perbaikan'],
    [2, 1, 'Menambahkan'],
    [4, 11, 'Memulai perbaikan'],
    [5, 2, 'Menambahkan'],
    [6, 4, 'Menyelesaikan servis'],
  ].map(([days, i, aksi]) => ({ waktu: ago(days), pelaku: admin.nama, aksi, objek: aset[i].nama }));
  return { admin, kategori, lokasi, aset, pemeliharaan, aktivitas };
}

let db,
  snapshot,
  locked = false;
try {
  snapshot = localStorage.getItem(storageKey);
  if (snapshot === null) {
    snapshot = JSON.stringify(sample());
    localStorage.setItem(storageKey, snapshot);
  }
  db = JSON.parse(snapshot);
  if (
    !db.admin?.nama ||
    !['aset', 'kategori', 'lokasi', 'pemeliharaan', 'aktivitas'].every((k) => Array.isArray(db[k]))
  )
    throw Error();
} catch {
  db = sample();
  locked = true;
  document.getElementById('storage-status').textContent = 'Tidak dapat menyimpan';
}

// Tulis snapshot lengkap sebelum mengganti state yang sedang ditampilkan.
function commit(aksi, objek, change, destination) {
  const next = structuredClone(db);
  change(next);
  next.aktivitas.unshift({ waktu: new Date().toISOString(), pelaku: db.admin.nama, aksi, objek });
  try {
    if (locked) throw Error();
    if (localStorage.getItem(storageKey) !== snapshot) {
      return saveError('Data berubah di tab lain. Muat ulang sebelum menyimpan.');
    }
    const json = JSON.stringify(next);
    localStorage.setItem(storageKey, json);
    snapshot = json;
  } catch {
    return saveError('Gagal menyimpan. Periksa ruang dan izin penyimpanan browser.');
  }
  db = next;
  modal.close();
  if (destination && location.hash !== destination) location.hash = destination;
  else render();
  toast('Perubahan berhasil disimpan.');
}
function saveError(msg) {
  if (!modal.open) return toast(msg);
  let node = modal.querySelector('[role=alert]');
  if (!node) {
    node = document.createElement('p');
    node.setAttribute('role', 'alert');
    modal.append(node);
  }
  node.textContent = msg;
}
