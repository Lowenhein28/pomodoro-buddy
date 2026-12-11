const test = require('node:test');
const assert = require('node:assert/strict');
const { MOODS, LINES } = require('../lines.js');

test('every situation is complete', () => {
  const keys = ['greeting','late','welcomeBack','pauseALot','focusDone','cleanRound','streak','dayStreak',
    'longBreak','breakDone','breakSkipped','breakSkippedAgain','focusSkipped',
    'overtime1','overtime5','overtime15','overtime30','overwork1','overwork5','overwork15','overwork30'];
  assert.deepEqual(Object.keys(LINES).sort(), [...keys].sort());
  for (const k of keys) {
    assert.ok(LINES[k].lines.length >= 8, k);
    assert.equal(new Set(LINES[k].lines).size, LINES[k].lines.length, k + ' has duplicates');
    assert.ok(MOODS.includes(LINES[k].mood), k);
    for (const c of LINES[k].comebacks || []) assert.ok(c.label && c.reply && MOODS.includes(c.mood), k);
  }
  // 3 are shown at a time, so a pool of 8 keeps the choices from repeating.
  for (const k of ['late','pauseALot','breakSkipped','breakSkippedAgain','focusSkipped',
    'overtime1','overtime5','overtime15','overtime30','overwork1','overwork5','overwork15','overwork30']) {
    assert.ok(LINES[k].comebacks.length >= 8, k);
    assert.equal(new Set(LINES[k].comebacks.map(c => c.label)).size, LINES[k].comebacks.length, k + ' repeats a label');
  }
});

test('no em dashes anywhere', () => assert.ok(!JSON.stringify(LINES).includes('\u2014')));

test('moods match the plan', () => {
  const expected = { greeting: 'idle', late: 'sleepy', welcomeBack: 'shocked', pauseALot: 'smug', focusSkipped: 'smug',
    overtime1: 'smug', focusDone: 'proud', cleanRound: 'proud', streak: 'proud', dayStreak: 'proud', longBreak: 'proud',
    breakDone: 'focused', breakSkipped: 'shocked', breakSkippedAgain: 'annoyed', overtime5: 'annoyed', overtime15: 'annoyed',
    overtime30: 'shocked', overwork1: 'smug', overwork5: 'annoyed', overwork15: 'annoyed', overwork30: 'shocked' };
  for (const k of Object.keys(expected)) assert.equal(LINES[k].mood, expected[k], k);
});

test('lines are short, with no emoji', () => {
  for (const [k, v] of Object.entries(LINES)) {
    const all = [...v.lines, ...(v.comebacks || []).flatMap(c => [c.label, c.reply])];
    for (const s of all) {
      assert.ok(s.length <= 100, k + ': too long: ' + s);
      assert.ok(!/\p{Extended_Pictographic}/u.test(s), k + ': emoji: ' + s);
    }
  }
});

const CURSE = /\b(tangina|gago|putek|pucha|bwisit|leche|lintik)\b/i;

test('every situation has spicy lines, and only spicy lines curse', () => {
  for (const [k, v] of Object.entries(LINES)) {
    assert.ok(Array.isArray(v.spicy) && v.spicy.length >= 4, k + ' needs 4 spicy lines');
    assert.equal(new Set([...v.lines, ...v.spicy]).size, v.lines.length + v.spicy.length, k + ' has duplicates');
    for (const s of v.spicy) {
      assert.ok(CURSE.test(s), k + ': spicy line has no curse word: ' + s);
      assert.ok(s.length <= 100, k + ': too long: ' + s);
    }
    const clean = [...v.lines, ...(v.comebacks || []).flatMap(c => [c.label, c.reply])];
    for (const s of clean) assert.ok(!CURSE.test(s), k + ': curse word in a clean line: ' + s);
  }
});

test('spicy lines keep {n} where the situation has a number', () => {
  for (const k of ['welcomeBack', 'pauseALot', 'streak', 'dayStreak'])
    for (const s of [...LINES[k].lines, ...LINES[k].spicy]) assert.ok(s.includes('{n}'), k + ': ' + s);
});

test('overtime lines name their own minute mark, not an old one', () => {
  const stale = /\b(three|seven)\b/i;
  for (const m of [5, 15, 30]) {
    for (const k of ['overtime' + m, 'overwork' + m]) {
      const v = LINES[k];
      for (const s of [...v.lines, ...v.spicy, ...v.comebacks.map(c => c.reply)]) assert.ok(!stale.test(s), k + ': ' + s);
    }
  }
});

test('"last na" promise clap-backs count, and only they use {n}', () => {
  let promises = 0;
  for (const [k, v] of Object.entries(LINES)) {
    for (const c of v.comebacks || []) {
      if (c.promise) promises++;
      assert.equal(c.reply.includes('{n}'), c.promise === true, k + ': ' + c.reply);
    }
  }
  assert.ok(promises >= 4, 'at least 4 promise clap-backs');
});

test('some finished-round lines say the pause count', () => {
  assert.ok(LINES.focusDone.lines.some(s => s.includes('{n}')));
  assert.ok(LINES.focusDone.spicy.some(s => s.includes('{n}')));
});
