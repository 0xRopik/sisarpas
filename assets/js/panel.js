'use strict';
const $ = (selector) => document.querySelector(selector);
const main = $('main'),
  modal = $('dialog');
const esc = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (c) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[c],
  );
const icon = (name) => `<i class="fas fa-${name}" aria-hidden="true"></i>`;
const fmt = (n) => n.toLocaleString('id-ID');
const money = (n) => 'Rp ' + fmt(n);
const dateText = (date) =>
  new Date(date.length === 10 ? date + 'T00:00' : date).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
const links = {
  dashboard: ['Dashboard', 'th-large'],
  aset: ['Data Aset', 'cube'],
  kategori: ['Kategori Aset', 'layer-group'],
  lokasi: ['Lokasi Aset', 'map-marker-alt'],
  pemeliharaan: ['Pemeliharaan', 'tools'],
  aktivitas: ['Riwayat Aktivitas', 'history'],
  laporan: ['Laporan', 'chart-bar'],
  pengaturan: ['Pengaturan Sistem', 'cog'],
};
const groups = { dashboard: 'Menu Utama', pemeliharaan: 'Manajemen', pengaturan: 'Pengaturan' };
$('nav').innerHTML = Object.entries(links)
  .map(
    ([key, [label, glyph]]) =>
      (groups[key] ? `<h3>${groups[key]}</h3>` : '') +
      `<a href="#${key}" title="${label}" aria-label="${label}">${icon(glyph)}<span>${label}</span></a>`,
  )
  .join('');

function heading(title, subtitle, actions = '') {
  return `<div class="heading"><div><h1>${esc(title)}</h1><p>${esc(subtitle)}</p></div><div class="actions">${actions}</div></div>`;
}
function button(label, glyph, attrs = '', style = '') {
  return `<button class="btn ${style}" ${attrs}>${icon(glyph)}${label}</button>`;
}
function action(label, glyph, attrs, style = '') {
  return `<button type="button" title="${label}" aria-label="${label}" class="icon ${style}" ${attrs}>${icon(glyph)}</button>`;
}
function badge(label) {
  const tone = ['Baik', 'Tersedia', 'Selesai'].includes(label)
    ? 'good'
    : ['Rusak', 'Tidak Tersedia'].includes(label)
      ? 'bad'
      : label === 'Digunakan'
        ? ''
        : 'warn';
  return `<span class="badge ${tone}">${esc(label)}</span>`;
}
function table(columns, rows) {
  return `<div class="scroll" tabindex="0"><table><thead><tr>${columns.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead>
    <tbody>${rows.join('') || `<tr><td class="empty" colspan="${columns.length}">Tidak ada data yang sesuai.</td></tr>`}</tbody></table></div>`;
}
function options(entries, selected = '') {
  return entries
    .map((o) => {
      const [value, label] = typeof o === 'string' ? [o, o] : [o.id, o.nama];
      return `<option value="${esc(value)}" ${value === selected ? 'selected' : ''}>${esc(label)}</option>`;
    })
    .join('');
}
function field(name, label, value = '', type = 'text', attr = '', help = '') {
  const attrs = `name="${name}" ${attr}`;
  const control = Array.isArray(type)
    ? `<select ${attrs}>${options(type, value)}</select>`
    : type === 'textarea'
      ? `<textarea ${attrs} maxlength="600">${esc(value)}</textarea>`
      : `<input type="${type}" ${attrs} value="${esc(value)}" ${type === 'text' && !attr.includes('maxlength') ? 'maxlength="100"' : ''}>`;
  return `<label>${label}${control}${help ? `<small>${help}</small>` : ''}<span class="error" aria-live="polite"></span></label>`;
}
function validate(form, errors = {}) {
  let first;
  for (const input of form.querySelectorAll('[name]')) {
    const problem =
      errors[input.name] ||
      (input.validity.badInput
        ? 'Masukkan angka yang valid.'
        : input.required && !input.value.trim()
          ? 'Isian ini wajib diisi.'
          : input.validity.rangeOverflow
            ? 'Nilai maksimum ' + input.max + '.'
            : input.validity.rangeUnderflow
              ? 'Nilai minimum ' + input.min + '.'
              : !input.validity.valid
                ? 'Periksa format isian atau gunakan bilangan bulat.'
                : '');
    input.setAttribute('aria-invalid', !!problem);
    input.parentElement.querySelector('.error').textContent = problem;
    if (problem && !first) first = input;
  }
  first?.focus();
  return !first;
}
function readForm(form) {
  return Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
}
let timer;
function toast(message) {
  clearTimeout(timer);
  $('#toast').textContent = message;
  timer = setTimeout(() => ($('#toast').textContent = ''), 3500);
}
function showModal(title, content) {
  modal.innerHTML = `<div class="panel-head"><h2 id="modal-title">${title}</h2>${action('Tutup', 'times', 'data-close')}</div>${content}`;
  modal.showModal();
}
function confirmDelete(message, remove) {
  showModal(
    'Konfirmasi hapus',
    `<p>${esc(message)}</p><div class="actions"><button class="btn" data-close>Batal</button>
    ${button('Hapus', 'trash-alt', 'id="confirm"', 'danger')}</div>`,
  );
  $('#confirm').onclick = remove;
}
modal.onclick = (e) => {
  if (e.target.closest('[data-close], a')) modal.close();
};
const mobile = matchMedia('(max-width:960px)');
function setDrawer(open = false) {
  document.body.classList.toggle('open', open);
  $('#workspace').inert = open;
  $('#toggle').setAttribute(
    'aria-expanded',
    mobile.matches ? open : !document.body.classList.contains('compact'),
  );
  if (open) $('nav a').focus();
}
$('#toggle').onclick = () => {
  if (!mobile.matches) document.body.classList.toggle('compact');
  setDrawer(mobile.matches);
};
$('#shade').onclick = () => setDrawer();
mobile.onchange = () => setDrawer();
function account(open = false) {
  $('#account').hidden = !open;
  $('#profile').setAttribute('aria-expanded', open);
}
document.addEventListener('click', (e) => {
  account(!!e.target.closest('#profile') && $('#account').hidden);
  if (e.target.closest('a[href^="#"]')) setDrawer();
});
document.addEventListener('keydown', (e) => {
  if (modal.open) return;
  if (e.key === 'Escape') {
    setDrawer();
    account();
  }
  if (e.key === '/' && !e.target.closest('input,textarea,select') && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    setDrawer();
    $('#global input').focus();
  }
});
function shell(page, title) {
  setDrawer();
  account();
  modal.close();
  document.title = title + ' · SISARPAS';
  $('#current').textContent = title;
  for (const link of document.querySelectorAll('nav a')) {
    if (link.hash === '#' + page) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  const name = db.admin.nama;
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
  $('#profile').innerHTML =
    `<span class="avatar">${esc(initials)}</span><span><strong>${esc(name)}</strong><small>Administrator</small></span>${icon('chevron-down')}`;
  $('#alerts').classList.toggle(
    'dot',
    db.aset.some((a) => a.kondisi !== 'Baik'),
  );
}
