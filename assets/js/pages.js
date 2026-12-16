'use strict';
const masterName = (key, id) => findById(db[key], id)?.nama || '—';
const detailLink = (a) => '#detail/' + a.id;
const addLink = `<a href="#tambah" class="btn primary">${icon('plus')}Tambah Aset</a>`;
const go = (key, id) => `data-action="${key}" data-id="${id}"`;
const charts = [];
const glyphs = [
  [/laptop/i, 'laptop'],
  [/proyektor|kamera/i, 'video'],
  [/kursi/i, 'chair'],
  [/printer/i, 'print'],
  [/komputer|monitor/i, 'desktop'],
  [/AC Split/i, 'snowflake'],
];
function identity(a) {
  const glyph =
    glyphs.find(([re]) => re.test(a.nama))?.[1] ||
    ['tv', 'couch', 'network-wired', 'archive', 'shield-alt', 'futbol'][+a.kategori - 1] ||
    'cube';
  return `<a class="identity" href="${detailLink(a)}"><span class="symbol ${['', 'violet', 'warn', 'good'][+a.kategori % 4]}">${icon(glyph)}</span>
    <span><b title="${esc(a.nama)}">${esc(a.nama)}</b><small>${esc(a.kode)}</small></span></a>`;
}
function activity(list) {
  return `<div class="timeline">${
    list
      .map((item) => {
        const deleted = item.aksi.startsWith('Menghapus'),
          added = item.aksi.startsWith('Menambah'),
          service = /servis|perbaikan/.test(item.aksi);
        return `<div><span class="symbol ${deleted ? 'bad' : added ? 'good' : service ? 'warn' : ''}">${icon(deleted ? 'trash-alt' : added ? 'plus' : service ? 'wrench' : 'pen')}</span>
      <div>${esc(item.aksi)} <strong>${esc(item.objek)}</strong><small>${esc(item.pelaku)} · ${dateText(item.waktu)}
      ${item.waktu.length > 10 ? ' · ' + new Date(item.waktu).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : ''}</small></div></div>`;
      })
      .join('') || '<p class="empty">Belum ada aktivitas.</p>'
  }</div>`;
}
function stat(title, val, caption, glyph, tone = '', href = '') {
  const tag = href ? 'a' : 'div';
  return `<${tag} ${href ? 'href="' + href + '"' : ''} class="panel stat"><div class="row"><span class="symbol ${tone}">${icon(glyph)}</span>${title}</div>
    <strong>${val}</strong><small>${caption}</small></${tag}>`;
}
function seeAll(path) {
  return `<a class="link" href="#${path}">Lihat semua ${icon('arrow-right')}</a>`;
}
function dashboard() {
  const total = units(db.aset),
    value = valueOfStock(db.aset);
  const counts = conditions.map((c) => units(db.aset.filter((a) => a.kondisi === c)));
  const percent = (n) =>
    total ? ((n * 100) / total).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + '%' : '0%';
  const recent = [...db.aset].sort((a, b) => b.tanggal.localeCompare(a.tanggal)).slice(0, 5);
  const colors = ['#2563EB', '#f5a524', '#ef5350'];
  const date = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const short = value >= 1e9 ? [1e9, 'M'] : value >= 1e6 ? [1e6, 'jt'] : null;
  const valueText = short
    ? 'Rp ' + (value / short[0]).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' ' + short[1]
    : money(value);
  main.innerHTML =
    heading(
      'Dashboard',
      'Ringkasan inventaris ' + db.admin.institusi,
      `<span class="date">${icon('calendar-alt')}${date}</span>${addLink}`,
    ) +
    `<div class="grid summary">
    ${stat('Total Aset', fmt(total) + ' <em>unit</em>', db.aset.length + ' kode aset · ' + db.kategori.length + ' kategori', 'cube', '', '#aset')}
    ${stat('Nilai Inventaris', valueText, money(value), 'wallet', 'violet', '#laporan')}
    ${stat('Kondisi Baik', fmt(counts[0]) + ' <em>unit</em>', percent(counts[0]) + ' dari total aset', 'check-circle', 'good', '#aset?k=Baik')}
    ${stat('Perlu Perhatian', fmt(counts[1] + counts[2]) + ' <em>unit</em>', counts[2] + ' rusak · ' + counts[1] + ' dalam perbaikan', 'exclamation-triangle', 'warn', '#aset?perhatian')}
   </div>
   <div class="grid overview">
    <section class="panel"><div class="panel-head"><h2 id="chart-title">Pengadaan Aset</h2>
      <select id="chart-mode" aria-label="Grafik inventaris"><option>12 bulan terakhir</option><option>6 bulan terakhir</option><option>Per kategori</option></select></div>
      <div class="plot"><canvas id="trend" role="img"></canvas></div>
    </section>
    <section class="panel"><div class="panel-head"><h2>Kondisi Aset</h2><a class="link" href="#aset">Detail ${icon('arrow-right')}</a></div>
      <div class="ring"><canvas id="condition" role="img" aria-label="Distribusi kondisi aset"></canvas><div><strong>${fmt(total)}</strong><small>Total unit</small></div></div>
      <div class="legend">${conditions.map((c, i) => `<a href="#aset?k=${encodeURIComponent(c)}"><span style="background:${colors[i]}"></span>${c}<b>${counts[i]}</b><small>${percent(counts[i])}</small></a>`).join('')}</div>
    </section>
    <section class="panel"><div class="panel-head"><h2>Aset Terbaru</h2>${seeAll('aset')}</div>
      ${table(
        ['Nama Aset', 'Lokasi', 'Jumlah', 'Kondisi'],
        recent.map(
          (a) =>
            `<tr><td>${identity(a)}</td><td>${esc(masterName('lokasi', a.lokasi))}</td><td>${a.jumlah} unit</td><td>${badge(a.kondisi)}</td></tr>`,
        ),
      )}
    </section>
    <section class="panel"><div class="panel-head"><h2>Riwayat Aktivitas</h2>${seeAll('aktivitas')}</div>${activity(db.aktivitas.slice(0, 5))}</section>
   </div>`;
  Chart.defaults.global.defaultFontFamily = 'Inter, sans-serif';
  const shared = {
    responsive: true,
    maintainAspectRatio: false,
    legend: { display: false },
    animation: { duration: 0 },
  };
  charts.push(
    new Chart($('#condition'), {
      type: 'doughnut',
      data: { labels: conditions, datasets: [{ data: counts, backgroundColor: colors, borderWidth: 3 }] },
      options: {
        ...shared,
        cutoutPercentage: 76,
        onClick: (event, items) => {
          if (items.length) location.hash = 'aset?k=' + encodeURIComponent(conditions[items[0]._index]);
        },
      },
    }),
  );
  function trend() {
    if (charts.length > 1) charts.pop().destroy();
    const mode = $('#chart-mode').selectedIndex,
      byCategory = mode === 2;
    const now = new Date(),
      months = Array.from(
        { length: mode === 1 ? 6 : 12 },
        (_, i) => new Date(now.getFullYear(), now.getMonth() - (mode === 1 ? 5 : 11) + i, 1),
      );
    const labels = byCategory
      ? db.kategori.map((c) => c.nama)
      : months.map((m) => m.toLocaleDateString('id-ID', { month: 'short' }));
    const data = byCategory
      ? db.kategori.map((c) => units(db.aset.filter((a) => a.kategori === c.id)))
      : months.map((m) => units(db.aset.filter((a) => a.tanggal.startsWith(localDate(m).slice(0, 7)))));
    $('#chart-title').textContent = byCategory ? 'Aset per Kategori' : 'Pengadaan Aset';
    $('#trend').setAttribute('aria-label', labels.map((l, i) => l + ' ' + data[i] + ' unit').join(', '));
    const gridLines = { drawBorder: false, color: '#e5eaf3', borderDash: [4, 4], zeroLineColor: '#e5eaf3' };
    charts.push(
      new Chart($('#trend'), {
        type: byCategory ? 'bar' : 'line',
        data: {
          labels,
          datasets: [
            {
              label: 'Jumlah unit',
              data,
              backgroundColor: byCategory ? '#2563eb' : 'rgba(37,99,235,.08)',
              borderColor: '#2563eb',
              borderWidth: byCategory ? 0 : 3,
              lineTension: 0.32,
              cubicInterpolationMode: 'monotone',
              pointRadius: 4,
              pointBackgroundColor: '#fff',
              pointBorderWidth: 2,
              pointHoverRadius: 6,
              maxBarThickness: 46,
            },
          ],
        },
        options: {
          ...shared,
          layout: { padding: { top: 10, right: 10 } },
          tooltips: { intersect: false, mode: 'index' },
          scales: {
            yAxes: [
              {
                gridLines,
                ticks: {
                  beginAtZero: true,
                  precision: 0,
                  maxTicksLimit: 6,
                  padding: 10,
                  fontColor: '#68778f',
                },
              },
            ],
            xAxes: [
              { gridLines: { display: false }, ticks: { padding: 8, fontColor: '#68778f', maxRotation: 35 } },
            ],
          },
        },
      }),
    );
  }
  $('#chart-mode').onchange = trend;
  trend();
}

const all = (name, title, entries, value = '') =>
  field(name, title, value, [{ id: '', nama: 'Semua' }, ...entries]);
const removeButton = (key, id) => action('Hapus', 'trash-alt', go(key, id), 'remove');
const editButton = (a) =>
  `<a class="icon" href="#edit/${a.id}" title="Edit" aria-label="Edit">${icon('pen')}</a>`;
const perPage = 8;
let lastList;
function listing(report, params) {
  const key = location.hash;
  const state = lastList?.key === key ? lastList : { key, page: 1, sort: 'tanggal', dir: -1, filters: {} };
  lastList = state;
  const headingText = report ? 'Laporan Inventaris' : 'Data Aset';
  const attention = params.has('perhatian');
  const initial = params.get('k') || '';
  const tools = report
    ? button('Ekspor CSV', 'file-csv', 'id="csv"') + button('Cetak', 'print', 'id="print"', 'primary')
    : addLink;
  main.innerHTML =
    heading(
      headingText,
      report
        ? db.admin.institusi + ' · Berdasarkan tanggal pengadaan'
        : 'Kelola inventaris dan ketersediaan aset.',
      tools,
    ) +
    `<section class="panel"><form class="filters" id="filters">
      ${
        report
          ? field('from', 'Dari tanggal', '', 'date') + field('to', 'Sampai tanggal', '', 'date')
          : field('q', 'Cari aset', params.get('q') || '', 'search', 'placeholder="Nama, kode, merek..."')
      }
      ${all('kategori', 'Kategori', db.kategori)}
      ${report ? '' : all('lokasi', 'Lokasi', db.lokasi)}
      ${all('kondisi', 'Kondisi', [...conditions, 'Perlu Perhatian'], attention ? 'Perlu Perhatian' : initial)}
      ${report ? '' : all('status', 'Status', statuses)}
      ${button('Reset', 'undo', 'type="button" id="reset"')}
    </form></section>
    <p id="period" class="print-only"></p><div id="results"></div>`;
  const form = $('#filters');
  for (const [name, v] of Object.entries(state.filters)) form.elements[name].value = v;
  const columns = report
    ? ['Nama Aset', 'Kategori', 'Pengadaan', 'Kondisi', 'Jumlah', 'Harga Satuan', 'Nilai']
    : ['Nama Aset', 'Kategori', 'Lokasi', 'Jumlah', 'Kondisi', 'Status', 'Aksi'];
  const sortKeys = report
    ? ['nama', 'kategori', 'tanggal', 'kondisi', 'jumlah', 'harga', 'nilai']
    : ['nama', 'kategori', 'lokasi', 'jumlah', 'kondisi', 'status', ''];
  const val = (a, k) =>
    ['lokasi', 'kategori'].includes(k) ? masterName(k, a[k]) : k === 'nilai' ? a.harga * a.jumlah : a[k];
  let rows;
  function update() {
    const f = (state.filters = readForm(form));
    const invalid = f.from && f.to && f.from > f.to;
    if (report) {
      $('#csv').disabled = $('#print').disabled = !!invalid;
      $('#period').textContent = [
        f.from || 'Awal',
        f.to || 'Sekarang',
        f.kategori ? masterName('kategori', f.kategori) : 'Semua kategori',
        f.kondisi || 'Semua kondisi',
      ].join(' · ');
      if (invalid) {
        $('#results').innerHTML =
          '<p class="error pad">Tanggal akhir harus sama atau setelah tanggal awal.</p>';
        return;
      }
    }
    rows = db.aset
      .filter(
        (a) =>
          (!f.q ||
            normalize(
              [
                a.kode,
                a.nama,
                a.merek,
                a.pic,
                masterName('kategori', a.kategori),
                masterName('lokasi', a.lokasi),
              ].join(' '),
            ).includes(normalize(f.q))) &&
          ['kategori', 'lokasi', 'status'].every((k) => !f[k] || f[k] === a[k]) &&
          (!f.kondisi ||
            (f.kondisi === 'Perlu Perhatian' ? a.kondisi !== 'Baik' : a.kondisi === f.kondisi)) &&
          (!f.from || a.tanggal >= f.from) &&
          (!f.to || a.tanggal <= f.to),
      )
      .sort(
        (a, b) =>
          state.dir *
          String(val(a, state.sort)).localeCompare(String(val(b, state.sort)), 'id', { numeric: true }),
      );
    const pages = Math.max(1, Math.ceil(rows.length / perPage));
    state.page = Math.max(1, Math.min(pages, state.page));
    const offset = (state.page - 1) * perPage;
    const visible = report ? rows : rows.slice(offset, offset + perPage);
    const headers = columns.map((c, i) =>
      sortKeys[i]
        ? `<button data-sort="${sortKeys[i]}">${c}${icon(state.sort === sortKeys[i] ? (state.dir === 1 ? 'sort-up' : 'sort-down') : 'sort')}</button>`
        : c,
    );
    const body = visible.map(
      (a) =>
        `<tr><td>${identity(a)}</td><td>${esc(masterName('kategori', a.kategori))}</td>` +
        (report
          ? `<td>${dateText(a.tanggal)}</td><td>${badge(a.kondisi)}</td><td>${fmt(a.jumlah)}</td><td>${money(a.harga)}</td><td>${money(a.harga * a.jumlah)}</td>`
          : `<td>${esc(masterName('lokasi', a.lokasi))}</td><td>${fmt(a.jumlah)}</td><td>${badge(a.kondisi)}</td><td>${badge(a.status)}</td>
       <td><div class="actions"><a class="icon" title="Detail" aria-label="Detail" href="${detailLink(a)}">${icon('eye')}</a>${editButton(a)}${removeButton('deleteAsset', a.id)}</div></td>`) +
        '</tr>',
    );
    $('#results').innerHTML =
      (report
        ? `<div class="grid report-stats">
      ${stat('Total Aset', fmt(units(rows)) + ' unit', rows.length + ' kode aset', 'cube')}
      ${stat('Nilai Inventaris', money(valueOfStock(rows)), 'Harga satuan × jumlah', 'wallet', 'violet')}</div>`
        : '') +
      `<section class="panel">${table(headers, body)}
      ${
        report
          ? ''
          : `<div class="pager">${rows.length} kode aset · ${fmt(units(rows))} unit
        <div class="row">${action('Sebelumnya', 'chevron-left', 'data-page="-1" ' + (state.page === 1 ? 'disabled' : ''))}
        ${state.page} / ${pages}${action('Berikutnya', 'chevron-right', 'data-page="1" ' + (state.page === pages ? 'disabled' : ''))}</div></div>`
      }</section>`;
  }
  form.onsubmit = (e) => e.preventDefault();
  form.oninput = () => {
    state.page = 1;
    update();
  };
  $('#reset').onclick = () => {
    for (const el of form.querySelectorAll('[name]')) el.value = '';
    state.page = 1;
    state.sort = 'tanggal';
    state.dir = -1;
    update();
  };
  $('#results').onclick = (e) => {
    const { sort, page } = e.target.dataset;
    if (sort) {
      state.dir = state.sort === sort ? -state.dir : 1;
      state.sort = sort;
      state.page = 1;
      update();
    }
    if (page) {
      state.page += Number(page);
      update();
    }
  };
  if (report) {
    $('#csv').onclick = () => exportReport(rows);
    $('#print').onclick = () => window.print();
  }
  update();
}
function exportReport(rows) {
  const data = [
    ['Kode', 'Nama', 'Kategori', 'Lokasi', 'Pengadaan', 'Kondisi', 'Jumlah', 'Harga Satuan', 'Nilai'],
    ...rows.map((a) => [
      a.kode,
      a.nama,
      masterName('kategori', a.kategori),
      masterName('lokasi', a.lokasi),
      a.tanggal,
      a.kondisi,
      a.jumlah,
      a.harga,
      a.jumlah * a.harga,
    ]),
  ];
  const cell = (v) =>
    '"' +
    String(v)
      .replace(/^[=+@-]/, "'$&")
      .replaceAll('"', '""') +
    '"';
  const csv = data.map((row) => row.map(cell).join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  a.download = 'SISARPAS-' + today() + '.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const required = 'required';
const numberField = (name, label, v, min = 0, max = 999999999999) =>
  field(name, label, v, 'number', `required min="${min}" max="${max}" step="1"`);
const saveActions = (
  back = '',
) => `<div class="full actions">${back ? `<a class="btn" href="${back}">Batal</a>` : '<button type="button" data-close class="btn">Batal</button>'}
  ${button('Simpan', 'check', 'type="submit"', 'primary')}</div>`;
const inService = (id) => db.pemeliharaan.some((s) => s.aset === id && s.status === 'Dalam Proses');
function assetForm(a) {
  const old = a || {};
  const missing = ['kategori', 'lokasi'].find((key) => !db[key].length);
  if (missing) {
    main.innerHTML = heading(
      'Tambah Aset',
      'Tambahkan ' + missing + ' sebelum mencatat aset.',
      `<a class="btn primary" href="#${missing}">${links[missing][0]}</a>`,
    );
    return;
  }
  const pick = (key, title) =>
    field(key, title, old[key], [{ id: '', nama: 'Pilih ' + title.toLowerCase() }, ...db[key]], required);
  main.innerHTML =
    heading(
      a ? 'Edit Aset' : 'Tambah Aset',
      'Lengkapi semua isian wajib. Gunakan satu kode untuk barang dengan atribut yang sama.',
    ) +
    `<form id="asset-form" class="panel grid pad" novalidate>
      <h2 class="full">Identitas dan spesifikasi</h2>
      ${field('kode', 'Kode aset', old.kode, 'text', 'required maxlength="32"', 'Maksimal 32 karakter, misalnya AST-0027.')}
      ${field('nama', 'Nama aset', old.nama, 'text', required)}
      ${pick('kategori', 'Kategori')}${field('merek', 'Merek atau tipe', old.merek, 'text', required)}
      <h2 class="full">Pengadaan</h2>
      ${field('tanggal', 'Tanggal pengadaan', old.tanggal || today(), 'date', 'required max="' + today() + '"')}
      ${numberField('harga', 'Harga satuan (Rp)', old.harga)}
      ${numberField('jumlah', 'Jumlah unit', old.jumlah ?? 1, 1, 999999)}
      <h2 class="full">Penempatan dan kondisi</h2>
      ${pick('lokasi', 'Lokasi')}${field('pic', 'Penanggung jawab', old.pic, 'text', required)}
      ${field('kondisi', 'Kondisi', old.kondisi, conditions, required)}
      ${field('status', 'Status aset', old.status, statuses, required, 'Aset rusak atau dalam perbaikan tidak tersedia.')}
      <div class="full">${field('keterangan', 'Keterangan (opsional)', old.keterangan, 'textarea')}</div>
      ${saveActions(a ? detailLink(a) : '#aset')}
    </form>`;
  const form = $('#asset-form'),
    f = form.elements;
  function sync() {
    const good = f.kondisi.value === 'Baik';
    for (const opt of f.status.options) opt.disabled = good === (opt.value === 'Tidak Tersedia');
    if (f.status.selectedOptions[0]?.disabled) f.status.value = good ? 'Tersedia' : 'Tidak Tersedia';
  }
  f.kondisi.onchange = sync;
  sync();
  form.onsubmit = (e) => {
    e.preventDefault();
    const item = readForm(form),
      errors = {};
    item.kode = item.kode.toUpperCase();
    if (item.kode && !/^[A-Z0-9_./-]{1,32}$/.test(item.kode))
      errors.kode = 'Gunakan huruf, angka, titik, garis miring, hubung atau bawah.';
    if (db.aset.some((x) => x.kode === item.kode && x.id !== old.id))
      errors.kode = 'Kode aset sudah digunakan.';
    if (a && inService(a.id) && item.kondisi !== 'Dalam Perbaikan')
      errors.kondisi = 'Selesaikan pemeliharaan aktif terlebih dahulu.';
    if (a && db.pemeliharaan.some((s) => s.aset === a.id && s.tanggal < item.tanggal))
      errors.tanggal = 'Tanggal tidak boleh melewati riwayat servis.';
    item.id = old.id || uid();
    item.harga = Number(item.harga);
    item.jumlah = Number(item.jumlah);
    if (
      !Number.isSafeInteger(item.harga * item.jumlah + valueOfStock(db.aset.filter((x) => x.id !== item.id)))
    )
      errors.harga = 'Periksa angka dan batas nilai total inventaris.';
    if (!validate(form, errors)) return;
    commit(
      a ? 'Mengubah' : 'Menambahkan',
      item.nama,
      (d) => {
        if (a) Object.assign(findById(d.aset, a.id), item);
        else d.aset.unshift(item);
      },
      detailLink(item),
    );
  };
}
function detail(a) {
  const block = (title, entries) =>
    `<section class="panel pad"><h2>${title}</h2><dl>${Object.entries(entries)
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v || '—')}</dd></div>`)
      .join('')}</dl></section>`;
  main.innerHTML =
    heading(
      'Detail Aset',
      a.kode + ' · ' + a.nama,
      `<a class="btn" href="#aset">Data Aset</a>${button('Hapus', 'trash-alt', go('deleteAsset', a.id))}<a class="btn primary" href="#edit/${a.id}">${icon('pen')}Edit Aset</a>`,
    ) +
    `<div class="grid">${block('Identitas dan spesifikasi', { 'Kode aset': a.kode, Nama: a.nama, Kategori: masterName('kategori', a.kategori), 'Merek atau tipe': a.merek, Keterangan: a.keterangan })}
      ${block('Pengadaan dan penempatan', { Tanggal: dateText(a.tanggal), 'Harga satuan': money(a.harga), Jumlah: fmt(a.jumlah) + ' unit', Nilai: money(a.jumlah * a.harga), Lokasi: masterName('lokasi', a.lokasi), 'Penanggung jawab': a.pic, Kondisi: a.kondisi, Status: a.status })}
      <section class="panel full"><div class="panel-head"><h2>Riwayat Pemeliharaan</h2>${button('Catat servis', 'plus', go('service', a.id))}</div>
      ${services(a.id)}</section></div>`;
}
function deleteAsset(id) {
  const a = findById(db.aset, id),
    n = db.pemeliharaan.filter((s) => s.aset === id).length;
  confirmDelete(
    `Hapus ${a.kode} · ${a.nama} (${a.jumlah} unit) dan ${n} catatan pemeliharaan terkait?`,
    () => {
      commit(
        'Menghapus',
        a.nama,
        (d) => {
          d.aset = d.aset.filter((x) => x.id !== id);
          d.pemeliharaan = d.pemeliharaan.filter((s) => s.aset !== id);
        },
        location.hash.startsWith('#detail/') ? '#aset' : '',
      );
    },
  );
}

function masterPage(key) {
  const label = key === 'kategori' ? 'Kategori' : 'Lokasi';
  main.innerHTML =
    heading(
      links[key][0],
      db[key].length + ' ' + key + ' terdaftar',
      button('Tambah ' + label, 'plus', go('master', ''), 'primary'),
    ) +
    `<section class="panel">${table(
      ['Nama ' + label, 'Kode Aset', 'Jumlah Unit', 'Nilai Inventaris', 'Aksi'],
      db[key].map((o) => {
        const items = db.aset.filter((a) => a[key] === o.id);
        return `<tr><td><strong>${esc(o.nama)}</strong></td><td>${items.length}</td><td>${fmt(units(items))}</td><td>${money(valueOfStock(items))}</td>
        <td><div class="actions">${action('Edit', 'pen', go('master', o.id))}${removeButton('deleteMaster', o.id)}</div></td></tr>`;
      }),
    )}</section>`;
}
function masterDialog(key, id) {
  const item = findById(db[key], id);
  showModal(
    (item ? 'Edit ' : 'Tambah ') + links[key][0],
    `<form novalidate>${field('nama', 'Nama ' + key, item?.nama, 'text', 'required autofocus')}${saveActions()}</form>`,
  );
  $('dialog form').onsubmit = (e) => {
    e.preventDefault();
    const { nama } = readForm(e.target);
    const duplicate = db[key].some((o) => normalize(o.nama) === normalize(nama) && o.id !== id);
    if (!validate(e.target, duplicate ? { nama: 'Nama sudah digunakan.' } : {})) return;
    commit((item ? 'Mengubah ' : 'Menambahkan ') + key, nama, (d) => {
      if (item) findById(d[key], id).nama = nama;
      else d[key].push({ id: uid(), nama });
    });
  };
}
function deleteMaster(key, id) {
  const item = findById(db[key], id);
  if (db.aset.some((a) => a[key] === id))
    return toast('Masih digunakan oleh aset. Ubah referensi aset terlebih dahulu.');
  confirmDelete('Hapus ' + key + ' ' + item.nama + '?', () =>
    commit('Menghapus ' + key, item.nama, (d) => {
      d[key] = d[key].filter((o) => o.id !== id);
    }),
  );
}

function services(id) {
  const rows = db.pemeliharaan
    .filter((s) => !id || s.aset === id)
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  return table(
    ['Aset', 'Tanggal', 'Jenis', 'Keterangan', 'Biaya', 'Status', 'Tindakan'],
    rows.map((s) => {
      const a = findById(db.aset, s.aset);
      return `<tr><td>${identity(a)}</td><td>${dateText(s.tanggal)}</td><td>${esc(s.jenis)}</td><td class="notes">${esc(s.keterangan)}</td>
      <td>${money(s.biaya)}</td><td>${badge(s.status)}</td><td>${s.status === 'Selesai' ? '—' : button('Selesaikan', 'check', go('finish', s.id))}</td></tr>`;
    }),
  );
}
function serviceDialog(id) {
  if (!db.aset.length) return toast('Tambahkan aset terlebih dahulu.');
  const choices = db.aset.map((a) => ({ id: a.id, nama: a.kode + ' · ' + a.nama }));
  showModal(
    'Catat Pemeliharaan',
    `<form novalidate>
    ${field('aset', 'Aset', id, choices, required)}
    ${field('tanggal', 'Tanggal pemeliharaan', today(), 'date', 'required max="' + today() + '"')}
    ${field('jenis', 'Jenis perawatan', '', 'text', required)}
    ${field('keterangan', 'Keterangan', '', 'textarea', required)}
    ${numberField('biaya', 'Biaya (Rp)', 0)}
    ${field('status', 'Status', '', ['Dalam Proses', 'Selesai'], required, 'Servis aktif menandai seluruh unit dalam perbaikan. Catatan selesai hanya menambah riwayat.')}
    ${saveActions()}</form>`,
  );
  $('dialog form').onsubmit = (e) => {
    e.preventDefault();
    const s = readForm(e.target),
      a = findById(db.aset, s.aset),
      active = s.status === 'Dalam Proses',
      errors = {};
    if (s.tanggal < a.tanggal) errors.tanggal = 'Servis tidak boleh mendahului pengadaan.';
    if (active && inService(s.aset)) errors.aset = 'Aset masih memiliki servis aktif.';
    if (!validate(e.target, errors)) return;
    s.id = uid();
    s.biaya = Number(s.biaya);
    commit(active ? 'Memulai perbaikan' : 'Mencatat servis', a.nama, (d) => {
      d.pemeliharaan.unshift(s);
      if (active)
        Object.assign(findById(d.aset, a.id), { kondisi: 'Dalam Perbaikan', status: 'Tidak Tersedia' });
    });
  };
}
function finishService(id) {
  const s = findById(db.pemeliharaan, id),
    a = findById(db.aset, s.aset);
  showModal(
    'Selesaikan pemeliharaan',
    `<p>Tandai ${esc(a.nama)} dalam kondisi baik dan tersedia kembali?</p><div class="actions">
    <button data-close class="btn">Batal</button>${button('Selesaikan', 'check', 'id="finish"', 'primary')}</div>`,
  );
  $('#finish').onclick = () =>
    commit('Menyelesaikan servis', a.nama, (d) => {
      findById(d.pemeliharaan, id).status = 'Selesai';
      Object.assign(findById(d.aset, a.id), { kondisi: 'Baik', status: 'Tersedia' });
    });
}
function settings() {
  main.innerHTML =
    heading('Pengaturan Sistem', 'Profil administrator dan identitas pada laporan.') +
    `<form class="panel grid pad" novalidate>${field('nama', 'Nama administrator', db.admin.nama, 'text', required)}
    ${field('institusi', 'Nama institusi', db.admin.institusi, 'text', required)}
    <p class="full muted">Simulasi lokal. Data hanya disimpan di browser ini dan terpisah dari akun PHP.</p>
    <div class="actions full">${button('Simpan', 'check', 'type="submit"', 'primary')}</div></form>`;
  $('main form').onsubmit = (e) => {
    e.preventDefault();
    if (validate(e.target))
      commit('Mengubah', 'pengaturan sistem', (d) => {
        d.admin = readForm(e.target);
      });
  };
}

let page;
function render() {
  while (charts.length) charts.pop().destroy();
  const [path, search] = location.hash.slice(1).split('?');
  const [route, id] = path.split('/');
  const extra = { tambah: 'Tambah Aset', edit: 'Edit Aset', detail: 'Detail Aset' };
  page = Object.hasOwn(extra, route) ? 'aset' : Object.hasOwn(links, route) ? route : 'dashboard';
  shell(page, Object.hasOwn(extra, route) ? extra[route] : links[page][0]);
  const a = findById(db.aset, id);
  if (page !== 'aset' && page !== 'laporan') lastList = null;
  if (['detail', 'edit'].includes(route) && !a) {
    main.innerHTML = '<p>Aset tidak ditemukan. <a class="link" href="#aset">Kembali ke daftar</a></p>';
  } else if (route === 'tambah' || route === 'edit') assetForm(route === 'edit' ? a : null);
  else if (route === 'detail') detail(a);
  else if (page === 'dashboard') dashboard();
  else if (page === 'aset' || page === 'laporan') listing(page === 'laporan', new URLSearchParams(search));
  else if (page === 'kategori' || page === 'lokasi') masterPage(page);
  else if (page === 'aktivitas')
    main.innerHTML =
      heading('Riwayat Aktivitas', 'Perubahan terbaru pada inventaris dan pengaturan.') +
      `<section class="panel pad">${activity(db.aktivitas)}</section>`;
  else if (page === 'pemeliharaan')
    main.innerHTML =
      heading(
        'Pemeliharaan',
        'Pantau pekerjaan servis dan biaya perawatan.',
        button('Catat servis', 'plus', go('service', ''), 'primary'),
      ) + `<section class="panel">${services()}</section>`;
  else settings();
  if (locked)
    main.insertAdjacentHTML(
      'afterbegin',
      '<p class="error pad">Penyimpanan lokal tidak tersedia atau data rusak. Contoh ditampilkan dalam mode baca.</p>',
    );
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
main.addEventListener('click', (e) => {
  const { action: key, id } = e.target.closest('[data-action]')?.dataset || {};
  if (key === 'deleteAsset') deleteAsset(id);
  if (key === 'master') masterDialog(page, id);
  if (key === 'deleteMaster') deleteMaster(page, id);
  if (key === 'service') serviceDialog(id);
  if (key === 'finish') finishService(id);
});
$('#global').onsubmit = (e) => {
  e.preventDefault();
  const input = $('#global input'),
    target = '#aset?q=' + encodeURIComponent(input.value.trim());
  input.value = '';
  lastList = null;
  if (location.hash === target) render();
  else location.hash = target;
};
$('#alerts').onclick = () => {
  const items = db.aset.filter((a) => a.kondisi !== 'Baik');
  showModal(
    'Notifikasi aset',
    items.length
      ? `<p>${units(items)} unit perlu perhatian.</p>
    ${items.map((a) => `<div class="alert-item">${identity(a)}${badge(a.kondisi)}</div>`).join('')}
    <a class="btn primary" href="#aset?perhatian">Lihat aset terkait</a>`
      : '<p>Semua aset dalam kondisi baik.</p>',
  );
};
$('nav').addEventListener('click', (e) => {
  const link = e.target.closest('a');
  if (link && link.hash === location.hash) {
    lastList = null;
    render();
  }
});
window.addEventListener('hashchange', render);
render();
