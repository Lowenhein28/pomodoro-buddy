const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

// Width and height straight from a PNG file's header.
function pngSize(file) {
  const b = fs.readFileSync(path.join(ROOT, file));
  assert.equal(b.toString('ascii', 1, 4), 'PNG', file + ' is not a PNG');
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

test('manifest has what installing needs', () => {
  const m = JSON.parse(read('manifest.webmanifest'));
  assert.equal(m.name, 'Kamatis Pomodoro');
  assert.equal(m.short_name, 'Kamatis');
  assert.equal(m.start_url, './');
  assert.equal(m.scope, './');
  assert.equal(m.display, 'standalone');
  assert.equal(m.background_color, '#FFF3E2');
  assert.equal(m.theme_color, '#D9482F');

  const has = (size, purpose) => m.icons.some((i) => i.sizes === size && (i.purpose || 'any') === purpose);
  assert.ok(has('192x192', 'any'), '192 icon');
  assert.ok(has('512x512', 'any'), '512 icon');
  assert.ok(has('512x512', 'maskable'), 'maskable icon');

  for (const icon of m.icons) {
    const [w, h] = pngSize(icon.src);
    assert.equal(w + 'x' + h, icon.sizes, icon.src + ' size');
    assert.equal(icon.type, 'image/png');
  }
});

test('index.html links the manifest and icons', () => {
  const html = read('index.html');
  assert.match(html, /<link rel="manifest" href="manifest.webmanifest">/);
  assert.match(html, /<link rel="apple-touch-icon" href="icons\/apple-touch-icon.png">/);
  assert.match(html, /<link rel="icon" href="icons\/favicon.svg" type="image\/svg\+xml">/);
  assert.match(html, /<meta name="theme-color" content="#D9482F">/);
  assert.match(html, /<meta name="apple-mobile-web-app-title" content="Kamatis">/);
  assert.deepEqual(pngSize('icons/apple-touch-icon.png'), [180, 180]);
  assert.ok(html.includes("content=\"default-src 'none'; script-src 'self' https://static.cloudflareinsights.com; connect-src 'self' https://cloudflareinsights.com; style-src 'self'; img-src 'self' data:; " +
    "manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'\""), 'CSP');
});

test('service worker saves every file the page loads', () => {
  const { FILES } = require('../sw.js');
  const html = read('index.html');
  const local = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1])
    .filter((u) => !/^(https?:|data:|#|mailto:)/.test(u));
  assert.ok(local.length > 10, 'found the page files');
  for (const u of local) assert.ok(FILES.includes(u), u + ' is saved for offline');
  assert.ok(FILES.includes('./'), 'start page');
  assert.ok(FILES.includes('index.html'));
  for (const icon of JSON.parse(read('manifest.webmanifest')).icons) {
    assert.ok(FILES.includes(icon.src), icon.src + ' is saved for offline');
  }
});

test('cache name follows the asset version', () => {
  const { CACHE } = require('../sw.js');
  const v = read('index.html').match(/\?v=(\d+)"/)[1];
  assert.equal(CACHE, 'pomodoro-buddy-v' + v);
  assert.equal(v, '13');
});

test('studio links are on the main screen and in Settings, opening safely in a new tab', () => {
  const html = read('index.html');
  const site = '<a href="https://biglaanlabs.com" target="_blank" rel="noopener">Made by Biglaan Labs</a>';
  const ig = '<a class="social" href="https://www.instagram.com/biglaan.labs/" target="_blank" rel="noopener" aria-label="Biglaan Labs on Instagram">';
  const fb = '<a class="social" href="https://www.facebook.com/profile.php?id=61597657013044" target="_blank" rel="noopener" aria-label="Biglaan Labs on Facebook">';
  for (const a of [site, ig, fb]) assert.equal(html.split(a).length - 1, 2, a);
  const link = site + ig;
  assert.equal(html.split(link).length - 1, 2, 'icons sit right after the studio link');
  assert.ok(html.indexOf(link) > html.indexOf('id="stats"'), 'main screen link sits under the stats');
  assert.ok(html.lastIndexOf(link) > html.indexOf('id="settings"'), 'second link is in Settings');
});

// Loads sw.js with a small fake browser around it and returns its event handlers.
function loadWorker(existingCaches) {
  const handlers = {};
  const added = [];
  const deleted = [];
  global.self = { addEventListener: (t, f) => { handlers[t] = f; }, skipWaiting: () => {}, clients: { claim: () => {} }, location: { origin: 'https://x' } };
  global.Request = class { constructor(url, init) { this.url = url; this.cache = (init || {}).cache || 'default'; } };
  global.caches = {
    open: async () => ({ addAll: async (list) => { added.push(...list); }, put: async () => {} }),
    keys: async () => existingCaches,
    delete: async (k) => { deleted.push(k); return true; },
  };
  delete require.cache[require.resolve('../sw.js')];
  require('../sw.js');
  delete global.self; delete global.Request; delete global.caches;
  return { handlers, added, deleted };
}
const runEvent = async (handler) => {
  let p;
  handler({ waitUntil: (x) => { p = x; } });
  await p;
};

test('install skips the browser cache so an update never saves old files', async () => {
  const w = loadWorker([]);
  global.self = { skipWaiting: () => {} };
  global.caches = { open: async () => ({ addAll: async (list) => { w.added.push(...list); } }) };
  global.Request = class { constructor(url, init) { this.url = url; this.cache = (init || {}).cache || 'default'; } };
  try { await runEvent(w.handlers.install); } finally { delete global.self; delete global.caches; delete global.Request; }
  assert.ok(w.added.length > 10);
  for (const r of w.added) assert.equal(r.cache, 'reload', String(r.url || r));
});

test('activate removes only old Pomodoro Buddy caches, not other apps on the same site', async () => {
  const { CACHE } = require('../sw.js');
  const w = loadWorker([]);
  const deleted = [];
  global.self = { clients: { claim: () => {} } };
  global.caches = { keys: async () => ['pomodoro-buddy-v1', CACHE, 'other-project-v3'], delete: async (k) => { deleted.push(k); return true; } };
  try { await runEvent(w.handlers.activate); } finally { delete global.self; delete global.caches; }
  assert.deepEqual(deleted, ['pomodoro-buddy-v1']);
});
