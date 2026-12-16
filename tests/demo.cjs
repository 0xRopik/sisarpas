// Jalankan terhadap server demo lokal dengan profil browser sementara.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const launch = () => chromium.launch({ executablePath: process.env.CHROMIUM_PATH, headless: true });
(async () => {
  const b = await launch(),
    errors = [];
  try {
    const p = await b.newPage({ viewport: { width: 1366, height: 900 }, acceptDownloads: true });
    p.setDefaultTimeout(3000);
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (m) => {
      if (['warning', 'error'].includes(m.type())) errors.push(m.text().slice(0, 200));
    });
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    const base = 'http://127.0.0.1:8374/';
    const click = (s) => p.locator(s).first().click(),
      fill = (name, value) => p.fill('[name=' + name + ']', value),
      select = (name, v) => p.selectOption('[name=' + name + ']', v);
    const submit = () => click('[type=submit]'),
      nav = async (hash) => {
        await click('nav [href="#' + hash + '"]');
        await p.waitForSelector('nav [aria-current][href="#' + hash + '"]', { state: 'attached' });
      };
    const data = () => p.evaluate(() => JSON.parse(localStorage.getItem('sisarpas.inventory.v1')));
    const text = (s) => p.locator(s).first().innerText(),
      count = (s) => p.locator(s).count();
    const wait = () => p.waitForTimeout(85);
    await p.goto(base);
    assert.equal(await count('canvas'), 2);
    const seed = await data(),
      n = seed.aset.reduce((v, a) => v + a.jumlah, 0);
    assert.match(await text('.stat'), new RegExp(n));
    await p.selectOption('#chart-mode', { index: 2 });
    assert.equal(await p.evaluate(() => charts[1].data.datasets[0].data.reduce((s, v) => s + v)), n);
    await p.selectOption('#chart-mode', { index: 1 });
    assert.equal(await p.evaluate(() => charts[1].data.labels.length), 6);
    await click('#toggle');
    await p.waitForTimeout(350);
    assert.equal(await p.locator('body').getAttribute('class'), 'compact');
    await click('#toggle');
    await click('#alerts');
    await click('dialog a.btn');
    await p.waitForSelector('#results');
    assert.equal(await count('tbody tr'), 4);
    await click('#reset');
    await click('[aria-label=Berikutnya]');
    assert.match(await text('.pager'), /2 \/ 4/);
    await click('[data-sort=jumlah]');
    assert.equal(await text('tbody tr td:nth-child(4)'), '1');
    await select('kategori', '1');
    await select('lokasi', '1');
    await select('kondisi', 'Rusak');
    await select('status', 'Tidak Tersedia');
    assert.equal(await count('tbody tr'), 1);
    assert.match(await text('tbody'), /Monitor/);
    await p.fill('#global input', 'Laptop');
    await p.press('#global input', 'Enter');
    await wait();
    assert.match(await text('tbody'), /Lenovo/);
    assert.equal(await count('tbody tr'), 1);
    console.log('OK dashboard, charts, sidebar, alerts, filters, pagination, sort, search');
    await click('a[href="#tambah"]');
    await submit();
    assert.ok((await count('[aria-invalid=true]')) >= 5);
    await fill('kode', 'ast-0026');
    await fill('nama', 'Tablet Uji');
    await fill('merek', 'Samsung');
    await fill('pic', 'Dina');
    await select('kategori', '1');
    await select('lokasi', '1');
    await fill('harga', '-5');
    await fill('jumlah', '0');
    await submit();
    assert.match(await text('main'), /sudah digunakan/);
    assert.equal(await count('[aria-invalid=true]'), 3);
    await fill('kode', 'test-003');
    await fill('harga', '1250000');
    await fill('jumlah', '3');
    await submit();
    await p.waitForSelector('dl');
    assert.match(await text('main'), /3.750.000/);
    await p.reload();
    assert.match(await text('main'), /Tablet Uji/);
    await click('a[href^="#edit"]');
    await fill('jumlah', '4');
    await submit();
    await p.waitForSelector('dl');
    assert.match(await text('main'), /5.000.000/);
    await click('[data-action=service]');
    await fill('jenis', 'Tes servis');
    await fill('keterangan', 'Pembersihan');
    await submit();
    await wait();
    assert.match(await text('main'), /Dalam Perbaikan/);
    await click('[data-action=finish]');
    await click('#finish');
    await wait();
    assert.match(await text('main'), /Selesai/);
    await nav('dashboard');
    assert.match(await text('.stat'), new RegExp(n + 4));
    await nav('laporan');
    assert.match(await text('.stat'), new RegExp(n + 4));
    const d = (await data()).aset[0].tanggal;
    await fill('from', d);
    await fill('to', '2020-02-03');
    assert.equal(await p.isDisabled('#csv'), true);
    await fill('to', d);
    await select('kategori', '1');
    await select('kondisi', 'Baik');
    assert.equal(await count('tbody tr'), 2);
    assert.match(await text('.stat'), /9 unit/);
    const [dl] = await Promise.all([p.waitForEvent('download'), click('#csv')]);
    const csv = require('fs').readFileSync(await dl.path(), 'utf8');
    assert.match(csv, /TEST-003/);
    assert.equal(csv.split('\r\n').length, 3);
    await p.evaluate(() => (window.print = () => (window.printed = true)));
    await click('#print');
    assert.ok(await p.evaluate(() => window.printed));
    await p.emulateMedia({ media: 'print' });
    assert.equal(await p.isVisible('#sidebar'), false);
    assert.equal(await p.isVisible('#filters'), false);
    assert.ok((await p.pdf({ preferCSSPageSize: true })).length > 1000);
    await p.emulateMedia({ media: 'screen' });
    console.log('OK asset validation, create, persist, edit, service, reports, CSV and print');
    await click('tbody a');
    await p.waitForSelector('dl');
    await click('[data-action=deleteAsset]');
    await click('dialog .btn[data-close]');
    assert.equal((await data()).aset.length, 27);
    await click('[data-action=deleteAsset]');
    await click('#confirm');
    await wait();
    assert.equal((await data()).aset.length, 26);
    assert.equal((await data()).pemeliharaan.length, 3);
    for (const key of ['kategori', 'lokasi']) {
      await nav(key);
      await click('[data-action=deleteMaster]');
      assert.match(await text('#toast'), /digunakan/);
      await click('[data-action=master]');
      await fill('nama', 'Pengujian');
      await submit();
      await p.locator('tbody tr').last().locator('[data-action=master]').click();
      await fill('nama', 'Uji edit');
      await submit();
      assert.match(await text('tbody'), /Uji edit/);
      await p.locator('tbody tr').last().locator('[data-action=deleteMaster]').click();
      await click('#confirm');
      assert.equal((await data())[key].length, seed[key].length);
    }
    await click('#profile');
    await click('#account a');
    await fill('nama', 'Rina Putri');
    await fill('institusi', 'Kampus Uji');
    await submit();
    assert.match(await text('#profile'), /Rina/);
    await nav('aktivitas');
    assert.match(await text('main'), /Tablet Uji/);
    console.log('OK deletion, masters, protection, settings, activity');
    await p.setViewportSize({ width: 390, height: 844 });
    await click('#toggle');
    await nav('dashboard');
    await p.waitForTimeout(350);
    assert.equal(await p.isVisible('#shade'), false);
    for (const width of [320, 390, 768, 1024, 1280, 1440]) {
      await p.setViewportSize({ width, height: 844 });
      for (const hash of [
        'dashboard',
        'aset',
        'tambah',
        'edit/a0',
        'detail/a0',
        'kategori',
        'lokasi',
        'pemeliharaan',
        'aktivitas',
        'laporan',
        'pengaturan',
      ]) {
        await p.goto(base + '#' + hash);
        await wait();
        const metrics = await p.evaluate(() => [
          document.documentElement.scrollWidth,
          innerWidth,
          document.querySelector('main h1')?.textContent,
        ]);
        if (metrics[0] > metrics[1] || !metrics[2]) errors.push([width, hash, metrics]);
      }
    }
    console.log('OK routes at six widths');
    await p.evaluate(() => {
      const key = 'sisarpas.inventory.v1';
      const empty = JSON.parse(localStorage.getItem(key));
      empty.aset = [];
      empty.pemeliharaan = [];
      empty.kategori = [];
      localStorage.setItem(key, JSON.stringify(empty));
    });
    await p.reload();
    await p.goto(base + '#dashboard');
    await p.waitForSelector('.stat');
    assert.match(await text('.stat'), /0 unit/);
    await p.selectOption('#chart-mode', { index: 2 });
    await click('a[href="#tambah"]');
    await p.waitForSelector('main a[href="#kategori"]');
    console.log('OK empty state');
    assert.deepEqual([...new Set(errors)], []);
  } finally {
    console.log('errors', [...new Set(errors)].slice(0, 10));
    await b.close();
  }
})();
