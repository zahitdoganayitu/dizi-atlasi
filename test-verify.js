// Outlier kalıcı doğrulama testi: node test-verify.js
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const dir = __dirname;
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.webmanifest'), 'utf8'));
const appCode = fs.readFileSync(path.join(dir, 'app.js'), 'utf8');

// 1. Marka & dosya kontrolü
assert(html.includes('<title>Outlier</title>'), 'Başlık Outlier olmalı');
assert(manifest.short_name === 'Outlier', 'Manifest short_name Outlier olmalı');
assert(fs.existsSync(path.join(dir, 'Outlier-Mobil.html')), 'Outlier-Mobil.html mevcut olmalı');

// 2. Katalog ve 5 farklılaştırıcı veri kontrolü
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(dir, 'data.js'), 'utf8'), ctx);
const { watchedShows, discoverShows, tasteAxes } = ctx.window.DIZI_DATA;

assert.strictEqual(watchedShows.length, 78, '78 kişisel dizi olmalı');
assert.strictEqual(discoverShows.length, 57, '57 öneri dizisi olmalı');
assert.strictEqual(tasteAxes.length, 6, '6 zevk ekseni olmalı');

for (const s of [...watchedShows, ...discoverShows]) {
  assert(typeof s.runtime === 'number' && s.runtime > 0, ` Eksik runtime: ${s.id}`);
  assert(typeof s.ended === 'boolean', `Eksik ended: ${s.id}`);
  assert(Array.isArray(s.trPlatforms) && s.trPlatforms.length > 0, `Eksik trPlatforms: ${s.id}`);
}

// 3. Modül varlık kontrolü (İkili Kıyas, DNF, Akıllı Yapıştır, Abonelik Radarı, Gece Teması)
for (const fnName of ['openDuelSheet', 'recordDuelResult', 'setShowDNF', 'toggleTheme']) {
  assert(appCode.includes(`function ${fnName}`), `${fnName} fonksiyonu eksik`);
}
assert(appCode.includes('COMMITMENT_FILTERS'), 'Süre/Bitmişlik filtresi eksik');
assert(appCode.includes('TR_PLATFORMS'), 'Türkiye platform radarı eksik');
assert(appCode.includes('parseNoteLines'), 'Akıllı not ayrıştırıcı eksik');

console.log('OK: Outlier V2 (135 dizi + 5 farklılaştırıcı modül) doğrulandı.');

// 4. Yeni Sezon Radarı kontrolü
assert(html.includes('data-tab="seasons"'), 'Alt barda Yeni Sezon sekmesi olmalı');
assert(appCode.includes('function renderNewSeasonsTab'), 'renderNewSeasonsTab olmalı');
assert(appCode.includes('function toggleSeenSeason'), 'toggleSeenSeason olmalı');
assert(appCode.includes('function refreshLiveSeasonsFromTVMaze'), 'Canlı takvim kontrolü olmalı');
const withLatest = [...watchedShows, ...discoverShows].filter(s => s.latestSeason && s.latestSeason.premiereDate);
assert(withLatest.length >= 120, 'En az 120 dizide gerçek sezon tarihi olmalı, bulunan: ' + withLatest.length);
console.log('OK: Yeni Sezon Radarı doğrulandı (' + withLatest.length + ' dizide gerçek sezon tarihi).');
