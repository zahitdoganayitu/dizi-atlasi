// En küçük kalıcı doğrulama testi: node test-verify.js
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const dir = __dirname;
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(dir, 'data.js'), 'utf8'), ctx);
const { watchedShows, discoverShows, tasteAxes } = ctx.window.DIZI_DATA;

assert.strictEqual(watchedShows.length, 78, '78 kişisel dizi olmalı');
assert.strictEqual(watchedShows.filter(s => s.rating === 5).length, 4, '4 adet 5.0 dizi olmalı');
assert.strictEqual(watchedShows.filter(s => s.rating === 1).length, 2, '2 adet 1.0 dizi olmalı');
assert.strictEqual(watchedShows.filter(s => s.rating === null).length, 1, '1 adet puansız dizi (İnfaz Listesi) olmalı');
assert.strictEqual(tasteAxes.length, 6, '6 zevk ekseni olmalı');

const wIds = new Set(watchedShows.map(s => s.id));
for (const d of discoverShows) {
  assert(!wIds.has(d.id), 'Çakışan öneri dizisi: ' + d.id);
}
assert(fs.existsSync(path.join(dir, 'Dizi-Atlasi-Mobil.html')), 'Tek dosyalık mobil paket mevcut olmalı');
console.log('OK:', watchedShows.length, 'arşiv +', discoverShows.length, 'öneri dizisi doğrulandı.');
