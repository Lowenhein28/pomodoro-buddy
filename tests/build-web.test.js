const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { FILES } = require('../sw.js');
const { buildWeb } = require('../scripts/build-web.js');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const bare = (u) => u.split('?')[0];

function build() {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'kamatis-www-'));
  const written = buildWeb(ROOT, out);
  return { out, written };
}

test('every local file index.html loads is in the service worker list', () => {
  const html = read('index.html');
  const wanted = new Set(FILES.map(bare));
  const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]).filter((u) => !/^(https?:|#)/.test(u));
  assert.ok(refs.length > 5, 'found the references');
  for (const u of refs) assert.ok(wanted.has(bare(u)), u + ' is not in sw.js FILES');
});

test('every script in the service worker list is loaded by index.html', () => {
  const html = read('index.html');
  for (const f of FILES.map(bare).filter((u) => u.endsWith('.js')))
    assert.ok(html.includes('"' + f), f + ' is not loaded by index.html');
});

test('buildWeb copies only the app files', () => {
  const { written } = build();
  const expected = FILES.map(bare).filter((u) => u !== './').concat('capacitor.js').sort();
  assert.deepEqual([...written].sort(), expected);
  for (const f of written) {
    assert.ok(!/^(tests|docs|scripts|android|node_modules)\//.test(f), f);
    assert.notEqual(f, 'package.json');
  }
});

test('buildWeb writes the files to the output folder and empties it first', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'kamatis-www-'));
  fs.writeFileSync(path.join(out, 'old.txt'), 'x');
  const written = buildWeb(ROOT, out);
  assert.ok(!fs.existsSync(path.join(out, 'old.txt')));
  for (const f of written) assert.ok(fs.existsSync(path.join(out, f)), f);
});

test('the app copy loads the Capacitor runtime first', () => {
  const { out } = build();
  const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
  assert.ok(html.indexOf('capacitor.js') > -1);
  assert.ok(html.indexOf('capacitor.js') < html.indexOf('timer.js'));
  assert.ok(!read('index.html').includes('capacitor.js'));
});

test('the website does not publish the build files', () => {
  const lines = read('.assetsignore').split(/\r?\n/).map((l) => l.trim());
  for (const f of ['node_modules', 'www', 'android', 'scripts', 'package.json', '.github'])
    assert.ok(lines.includes(f), f + ' missing from .assetsignore');
});
