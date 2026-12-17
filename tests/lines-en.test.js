const test = require('node:test');
const assert = require('node:assert/strict');
const { MOODS, LINES } = require('../lines.js');
const { LINES_EN } = require('../lines-en.js');

const CURSE = /\b(damn|hell|crap|ass|shit|bullshit|pissed)\b/i;
const NEAR = /\b(freaking|frickin|frick|heck|dang|darn|effing|fuck\w*|fck)\b/i;
const FILIPINO = /\b(na|ka|ang|mo|ko|lang|naman|ba|sa|tayo|uy|charot|po|ikaw|ako|hindi|sige|tara|resibo)\b/i;

function texts(v) {
  return [...v.lines, ...v.spicy, ...(v.comebacks || []).flatMap(c => [c.label, c.reply])];
}

test('same situations, moods and counts as Taglish', () => {
  assert.deepEqual(Object.keys(LINES_EN).sort(), Object.keys(LINES).sort());
  for (const [k, tl] of Object.entries(LINES)) {
    const en = LINES_EN[k];
    assert.equal(en.mood, tl.mood, k);
    assert.equal(en.lines.length, tl.lines.length, k + ' lines');
    assert.equal(en.spicy.length, tl.spicy.length, k + ' spicy');
    assert.equal((en.comebacks || []).length, (tl.comebacks || []).length, k + ' comebacks');
    assert.equal(new Set([...en.lines, ...en.spicy]).size, en.lines.length + en.spicy.length, k + ' has duplicates');
    const labels = (en.comebacks || []).map(c => c.label);
    assert.equal(new Set(labels).size, labels.length, k + ' repeats a label');
    for (const c of en.comebacks || []) assert.ok(c.label && c.reply && MOODS.includes(c.mood), k);
  }
});

test('{n} and promises in the same places as Taglish', () => {
  for (const [k, tl] of Object.entries(LINES)) {
    const en = LINES_EN[k];
    for (const part of ['lines', 'spicy']) {
      const count = (a) => a.filter(s => s.includes('{n}')).length;
      const tlN = count(tl[part]);
      const enN = count(en[part]);
      if (tlN === tl[part].length) assert.equal(enN, en[part].length, k + ' ' + part + ': every line needs {n}');
      else if (tlN > 0) assert.ok(enN > 0, k + ' ' + part + ': some line needs {n}');
      else assert.equal(enN, 0, k + ' ' + part + ': no {n} here');
    }
    const promises = (v) => (v.comebacks || []).filter(c => c.promise === true).length;
    assert.equal(promises(en), promises(tl), k + ' promises');
    for (const c of en.comebacks || []) assert.equal(c.reply.includes('{n}'), c.promise === true, k + ': ' + c.reply);
  }
});

test('spicy lines curse, clean ones never do', () => {
  for (const [k, v] of Object.entries(LINES_EN)) {
    for (const s of v.spicy) assert.ok(CURSE.test(s), k + ': spicy line has no curse word: ' + s);
    const clean = [...v.lines, ...(v.comebacks || []).flatMap(c => [c.label, c.reply])];
    for (const s of clean) assert.ok(!CURSE.test(s), k + ': curse word in a clean line: ' + s);
    for (const s of texts(v)) assert.ok(!NEAR.test(s), k + ': near-swear or f-word: ' + s);
  }
});

test('short, plain English, no em dashes or emoji', () => {
  for (const [k, v] of Object.entries(LINES_EN)) {
    for (const s of texts(v)) {
      assert.ok(s.length <= 100, k + ': too long: ' + s);
      assert.ok(!s.includes('—'), k + ': em dash: ' + s);
      assert.ok(!/\p{Extended_Pictographic}/u.test(s), k + ': emoji: ' + s);
      assert.ok(!FILIPINO.test(s), k + ': Filipino word: ' + s);
    }
    for (const c of v.comebacks || []) assert.ok(c.label.length <= 32, k + ': label too long: ' + c.label);
  }
});

test('Kamatis is a friend, never a servant', () => {
  for (const [k, v] of Object.entries(LINES_EN))
    for (const s of texts(v)) assert.ok(!/\b(boss|master|sir|ma'am)\b/i.test(s.replace(/your boss/gi, '')), k + ': ' + s);
});
