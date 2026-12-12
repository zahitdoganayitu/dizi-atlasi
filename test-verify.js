// Outlier uçtan uca DOM + Çalışma Zamanı doğrulama testi: node test-verify.js
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const dir = __dirname;

class MockEl {
  constructor(tag, id = '') {
    this.tagName = tag;
    this.id = id;
    this._html = '';
    this.textContent = '';
    this.hidden = false;
    this.value = '';
    this.style = {};
    this.attributes = {};
    this.listeners = {};
    this.classList = { add(){}, remove(){}, toggle(){}, contains(){ return false; } };
  }
  set innerHTML(v) { this._html = String(v); }
  get innerHTML() { return this._html; }
  setAttribute(k, v) { this.attributes[k] = String(v); }
  removeAttribute(k) { delete this.attributes[k]; }
  getAttribute(k) { return this.attributes[k] ?? null; }
  addEventListener(ev, fn) { (this.listeners[ev] = this.listeners[ev] || []).push(fn); }
  click() { for (const fn of (this.listeners.click || [])) fn({ stopPropagation(){}, preventDefault(){}, target: this }); }
  querySelector() { return null; }
  querySelectorAll() { return []; }
  closest() { return null; }
  focus() {}
}

const els = {};
const ids = [
  'appFrame','headerSubtitle','backupMenuBtn','backupMenu','exportJsonBtn','importJsonInput',
  'resetDataBtn','resetBtnLabel','mainScroll','tabContent','sheetBackdrop','detailSheet',
  'sheetGrabber','sheetBody','toast','openAddShowBtn','themeToggleBtn','themeToggleIcon',
  'metaThemeColor','menuDuelBtn','phoneGuideBtn','seasonsTabBadge',
  'archiveHeaderZone','archiveDynamicZone','archiveSearchInput','archiveClearBtn','archiveSortSelect',
  'discoverDynamicZone','discoverSearchInput','discoverClearBtn', 'quickAddResults', 'quickAddInput'
];
for (const id of ids) els[id] = new MockEl('div', id);

const tabBtns = ['archive', 'foryou', 'seasons', 'discover', 'taste'].map((t) => {
  const b = new MockEl('button');
  b.setAttribute('data-tab', t);
  return b;
});

const doc = {
  readyState: 'complete',
  documentElement: new MockEl('html'),
  body: new MockEl('body'),
  getElementById(id) { return els[id] || null; },
  querySelectorAll(sel) { return sel === '.tab-btn' ? tabBtns : []; },
  addEventListener() {},
  createElement(t) { return new MockEl(t); }
};

const ctx = {
  window: { addEventListener(){}, DIZI_DATA: null, document: doc },
  document: doc,
  localStorage: { getItem(){ return null; }, setItem(){} },
  navigator: {},
  location: { protocol: 'https:', hostname: 'zahitdoganayitu.github.io' },
  requestAnimationFrame(fn) { fn(); },
  setTimeout() { return 1; },
  clearTimeout() {},
  console, Math, Date, Number, String, Array, Object, Set, Map, RegExp, JSON, Boolean, parseFloat, encodeURIComponent
};

vm.runInNewContext(fs.readFileSync(path.join(dir, 'data.js'), 'utf8'), ctx);
vm.runInNewContext(fs.readFileSync(path.join(dir, 'app.js'), 'utf8'), ctx);

// 1. Ana sayfa (Arşivim) 78 dizinin tamamını render etti mi?
const gridCount = (els.archiveDynamicZone.innerHTML.match(/class="grid-card"/g) || []).length;
assert.strictEqual(gridCount, 78, `Ana sayfada 78 dizi kartı görünmeli, bulunan: ${gridCount}`);
assert(els.archiveDynamicZone.innerHTML.includes('Vikings'), 'Vikings ana sayfada görünmeli');
assert(els.archiveDynamicZone.innerHTML.includes('Sherlock'), 'Sherlock ana sayfada görünmeli');
assert(els.archiveDynamicZone.innerHTML.includes('Dexter'), 'Dexter ana sayfada görünmeli');

// 2. Diğer 4 sekmenin tamamını tıklayıp çalışma zamanı hatası olmadığını doğrula
for (const btn of tabBtns) {
  btn.click();
  assert(els.tabContent.innerHTML.length > 200, `Sekme boş render oldu: ${btn.getAttribute('data-tab')}`);
}

// 3. Ekle ve İkili Kıyas pencerelerini açıp doğrula
els.openAddShowBtn.click();
assert(els.sheetBody.innerHTML.includes('Yeni Dizi Ekle'), 'Dizi Ekle penceresi açılmalı');
els.menuDuelBtn.click();
assert(els.sheetBody.innerHTML.includes('Hangisi Daha İyiydi'), 'İkili Kıyas penceresi açılmalı');

console.log(`OK: Ana sayfada ${gridCount}/78 dizi kartı, 5 sekme ve tüm pencereler hatasız çalıştı!`);
