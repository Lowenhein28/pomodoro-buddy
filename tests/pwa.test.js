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
  assert.equal(m.name, 'Pomodoro Buddy');
  assert.equal(m.short_name, 'Pomodoro');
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
  assert.match(html, /<meta name="apple-mobile-web-app-title" content="Pomodoro">/);
  assert.deepEqual(pngSize('icons/apple-touch-icon.png'), [180, 180]);
  assert.ok(html.includes("content=\"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; " +
    "manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'\""), 'CSP');
});
