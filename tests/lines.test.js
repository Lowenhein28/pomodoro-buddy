const test = require('node:test');
const assert = require('node:assert/strict');
const { MOODS, LINES } = require('../lines.js');

test('every situation is complete', () => {
  const keys = ['greeting','late','welcomeBack','pauseALot','focusDone','cleanRound','streak','dayStreak',
    'longBreak','breakDone','breakSkipped','breakSkippedAgain','focusSkipped','overtime1','overtime3','overtime7'];
  assert.deepEqual(Object.keys(LINES).sort(), [...keys].sort());
  for (const k of keys) {
    assert.ok(LINES[k].lines.length >= 8, k);
    assert.equal(new Set(LINES[k].lines).size, LINES[k].lines.length, k + ' has duplicates');
    assert.ok(MOODS.includes(LINES[k].mood), k);
    for (const c of LINES[k].comebacks || []) assert.ok(c.label && c.reply && MOODS.includes(c.mood), k);
  }
  for (const k of ['late','pauseALot','breakSkipped','breakSkippedAgain','focusSkipped','overtime1','overtime3','overtime7'])
    assert.equal(LINES[k].comebacks.length, 3, k);
});

test('no em dashes anywhere', () => assert.ok(!JSON.stringify(LINES).includes('\u2014')));

test('moods match the plan', () => {
  const expected = { greeting: 'idle', late: 'sleepy', welcomeBack: 'shocked', pauseALot: 'smug', focusSkipped: 'smug',
    overtime1: 'smug', focusDone: 'proud', cleanRound: 'proud', streak: 'proud', dayStreak: 'proud', longBreak: 'proud',
    breakDone: 'focused', breakSkipped: 'shocked', breakSkippedAgain: 'annoyed', overtime3: 'annoyed', overtime7: 'annoyed' };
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
