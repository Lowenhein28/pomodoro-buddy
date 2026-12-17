const test = require('node:test');
const assert = require('node:assert/strict');
const { detectLang, normalizeLang, resolveLang, UI_TEXT } = require('../lang.js');

test('Manila time zone means Taglish', () => {
  assert.equal(detectLang({ timeZone: 'Asia/Manila', languages: ['en-US'] }), 'tl');
});

test('Filipino or Tagalog browser language means Taglish', () => {
  assert.equal(detectLang({ timeZone: 'Europe/London', languages: ['fil-PH'] }), 'tl');
  assert.equal(detectLang({ timeZone: 'Europe/London', languages: ['en-GB', 'tl'] }), 'tl');
  assert.equal(detectLang({ timeZone: 'Asia/Dubai', languages: ['EN-ph'] }), 'tl');
});

test('anywhere else means English', () => {
  assert.equal(detectLang({ timeZone: 'America/New_York', languages: ['en-US', 'es'] }), 'en');
  assert.equal(detectLang({ timeZone: 'Asia/Tokyo', languages: ['ja', 'fi'] }), 'en');
  assert.equal(detectLang({}), 'en');
  assert.equal(detectLang(), 'en');
  assert.equal(detectLang({ languages: [null, 5] }), 'en');
});

test('setting is auto unless it is tl or en', () => {
  assert.equal(normalizeLang('tl'), 'tl');
  assert.equal(normalizeLang('en'), 'en');
  for (const v of ['auto', 'xx', undefined, null, 3]) assert.equal(normalizeLang(v), 'auto');
});

test('a picked language beats detection', () => {
  const manila = { timeZone: 'Asia/Manila', languages: [] };
  assert.equal(resolveLang('en', manila), 'en');
  assert.equal(resolveLang('auto', manila), 'tl');
  assert.equal(resolveLang('junk', { timeZone: 'UTC' }), 'en');
});

test('UI text exists in both languages', () => {
  for (const l of ['tl', 'en']) {
    assert.ok(UI_TEXT[l].greeting && UI_TEXT[l].reset, l);
    assert.ok(!JSON.stringify(UI_TEXT[l]).includes('—'));
  }
});

test('the notifications-off text exists in both languages, short and without em dashes', () => {
  for (const lang of ['tl', 'en']) {
    for (const k of ['notifyOff']) {
      const s = UI_TEXT[lang][k];
      assert.ok(typeof s === 'string' && s.length > 0, lang + ' ' + k);
      assert.ok(!s.includes('\u2014'), lang + ' ' + k);
      assert.ok(s.length <= 110, lang + ' ' + k + ' is too long for a bubble');
    }
  }
});
