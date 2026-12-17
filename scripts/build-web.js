// Builds www/ for the Android app: only the files the website itself serves, plus the Capacitor runtime.
// The list comes from sw.js (the service worker's file list), so there is one list to keep up to date.
const fs = require('node:fs');
const path = require('node:path');

function buildWeb(rootDir, outDir) {
  const { FILES } = require(path.join(rootDir, 'sw.js'));
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  const written = [];

  function copy(from, rel) {
    const to = path.join(outDir, rel);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
    written.push(rel);
  }

  for (const entry of FILES) {
    const rel = entry.split('?')[0];
    if (rel === './') continue;
    copy(path.join(rootDir, rel), rel);
  }
  copy(path.join(rootDir, 'node_modules', '@capacitor', 'core', 'dist', 'capacitor.js'), 'capacitor.js');

  // The app copy of index.html loads the Capacitor runtime before our own scripts.
  const indexPath = path.join(outDir, 'index.html');
  const html = fs.readFileSync(indexPath, 'utf8');
  const m = html.match(/^([ \t]*)<script src=/m);
  if (!m) throw new Error('index.html has no <script src=');
  const eol = html.includes('\r\n') ? '\r\n' : '\n';
  const patched = html.replace(m[0], m[1] + '<script src="capacitor.js"></script>' + eol + m[0]);
  fs.writeFileSync(indexPath, patched);
  return written;
}

if (require.main === module) {
  const root = path.join(__dirname, '..');
  const files = buildWeb(root, path.join(root, 'www'));
  console.log('www/ built: ' + files.length + ' files');
}

module.exports = { buildWeb };
