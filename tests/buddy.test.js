const test = require('node:test');
const assert = require('node:assert/strict');
const { createBuddy, normalizeStats } = require('../buddy.js');

const mk = (mood, lines, comebacks) => ({ mood, lines, comebacks });
const CB = [{ label: 'cb', reply: 'r', mood: 'smug' }];
const fake = {
  greeting: mk('idle', ['hello']),
  late: mk('sleepy', ['late']),
  welcomeBack: mk('shocked', ['away {n} days']),
  pauseALot: mk('smug', ['pause {n}'], CB),
  focusDone: mk('proud', ['done']),
  cleanRound: mk('proud', ['clean']),
  streak: mk('proud', ['streak {n}']),
  dayStreak: mk('proud', ['daystreak {n}']),
  longBreak: mk('proud', ['long']),
  breakDone: mk('focused', ['bdone']),
  breakSkipped: mk('shocked', ['skip'], CB),
  breakSkippedAgain: mk('annoyed', ['skipagain'], CB),
  focusSkipped: mk('smug', ['fskip'], CB),
  overtime1: mk('smug', ['ot1'], CB),
  overtime5: mk('annoyed', ['ot5'], CB),
  overtime15: mk('annoyed', ['ot15'], CB),
  overtime30: mk('shocked', ['ot30'], CB),
  overwork1: mk('smug', ['ow1'], CB),
  overwork5: mk('annoyed', ['ow5'], CB),
  overwork15: mk('annoyed', ['ow15'], CB),
  overwork30: mk('shocked', ['ow30'], CB),
};

let clock;
const now = () => clock;
const at = (y, m, d, h = 12, min = 0) => new Date(y, m - 1, d, h, min);
test.beforeEach(() => { clock = at(2026, 12, 7); });

const make = (stats, lines = fake, extra = {}) => createBuddy({ lines, now, stats, ...extra });

test('focusStart round 1 first of the day greets', () => {
  const r = make().react({ type: 'focusStart', round: 1 });
  assert.equal(r.text, 'hello');
  assert.equal(r.mood, 'idle');
  assert.deepEqual(r.comebacks, []);
});

test('focusStart is silent after rounds already done today, or for round 2', () => {
  const b = make();
  assert.equal(b.react({ type: 'focusStart', round: 2 }), null);
  b.react({ type: 'focusDone', round: 1, pauses: 0 });
  assert.equal(b.react({ type: 'focusStart', round: 1 }), null);
});

test('focusStart late at night (23 and 0 to 4) says late, 5 does not', () => {
  for (const h of [23, 0, 3, 4]) {
    clock = at(2026, 12, 7, h);
    assert.equal(make().react({ type: 'focusStart', round: 1 }).text, 'late', 'hour ' + h);
  }
  clock = at(2026, 12, 7, 5);
  assert.equal(make().react({ type: 'focusStart', round: 1 }).text, 'hello');
});

test('focusStart welcomes back after 3 or more days away', () => {
  const stats = { lastRoundDay: '2026-12-04', day: '2026-12-04' };
  assert.equal(make(stats).react({ type: 'focusStart', round: 1 }).text, 'away 3 days');
  assert.equal(make({ lastRoundDay: '2026-12-05', day: '2026-12-05' }).react({ type: 'focusStart', round: 1 }).text, 'hello');
});

test('late beats welcomeBack', () => {
  clock = at(2026, 12, 7, 1);
  assert.equal(make({ lastRoundDay: '2026-11-01' }).react({ type: 'focusStart', round: 1 }).text, 'late');
});

test('first two pauses are ignored, third gets a roast', () => {
  const b = make();
  assert.equal(b.react({ type: 'pause', phase: 'focus', count: 1 }), null);
  assert.equal(b.react({ type: 'pause', phase: 'focus', count: 2 }), null);
  assert.match(b.react({ type: 'pause', phase: 'focus', count: 3 }).text, /3/);
});

test('pause roast at 6, not 4, and not in a break', () => {
  const b = make();
  assert.match(b.react({ type: 'pause', phase: 'focus', count: 6 }).text, /6/);
  assert.equal(b.react({ type: 'pause', phase: 'focus', count: 4 }), null);
  assert.equal(b.react({ type: 'pause', phase: 'short', count: 3 }), null);
});

test('pause roast carries comebacks', () => {
  assert.deepEqual(make().react({ type: 'pause', phase: 'focus', count: 3 }).comebacks, CB);
});

test('resume is silent', () => {
  assert.equal(make().react({ type: 'resume', phase: 'focus' }), null);
});

test('focusDone updates stats and speaks plain focusDone when paused', () => {
  const b = make();
  const r = b.react({ type: 'focusDone', round: 1, pauses: 2 });
  assert.equal(r.text, 'done');
  assert.equal(r.mood, 'proud');
  const s = b.getStats();
  assert.equal(s.roundsToday, 1);
  assert.equal(s.cleanStreakToday, 1);
  assert.equal(s.dayStreak, 1);
  assert.equal(s.lastRoundDay, '2026-12-07');
  assert.equal(s.day, '2026-12-07');
});

test('focusDone with no pauses says cleanRound', () => {
  assert.equal(make().react({ type: 'focusDone', round: 1, pauses: 0 }).text, 'clean');
});

test('focusDone third clean round in a row says streak with the count', () => {
  const b = make();
  b.react({ type: 'focusDone', round: 1, pauses: 0 });
  b.react({ type: 'focusDone', round: 2, pauses: 0 });
  assert.equal(b.react({ type: 'focusDone', round: 3, pauses: 0 }).text, 'streak 3');
});

test('focusDone first round of the day with day streak 2+ says dayStreak', () => {
  const b = make({ day: '2026-12-06', lastRoundDay: '2026-12-06', dayStreak: 1, roundsToday: 2 });
  assert.equal(b.react({ type: 'focusDone', round: 1, pauses: 0 }).text, 'daystreak 2');
  assert.equal(b.getStats().dayStreak, 2);
});

test('dayStreak is unchanged when lastRoundDay is today', () => {
  const b = make({ day: '2026-12-07', lastRoundDay: '2026-12-07', dayStreak: 4, roundsToday: 1 });
  b.react({ type: 'focusDone', round: 2, pauses: 0 });
  assert.equal(b.getStats().dayStreak, 4);
});

test('dayStreak resets to 1 after a gap', () => {
  const b = make({ day: '2026-12-04', lastRoundDay: '2026-12-04', dayStreak: 9, roundsToday: 1 });
  b.react({ type: 'focusDone', round: 1, pauses: 1 });
  assert.equal(b.getStats().dayStreak, 1);
});

test('breakStart speaks only for long breaks', () => {
  const b = make();
  assert.equal(b.react({ type: 'breakStart', phase: 'short' }), null);
  assert.equal(b.react({ type: 'breakStart', phase: 'long' }).text, 'long');
});

test('breakDone speaks and clears skipsInRow', () => {
  const b = make();
  b.react({ type: 'breakSkipped', phase: 'short' });
  assert.equal(b.getStats().skipsInRow, 1);
  assert.equal(b.react({ type: 'breakDone', phase: 'short' }).text, 'bdone');
  assert.equal(b.getStats().skipsInRow, 0);
});

test('breakSkipped, then again; also resets clean streak', () => {
  const b = make();
  b.react({ type: 'focusDone', round: 1, pauses: 0 });
  assert.equal(b.getStats().cleanStreakToday, 1);
  const r1 = b.react({ type: 'breakSkipped', phase: 'short' });
  assert.equal(r1.text, 'skip');
  assert.equal(r1.mood, 'shocked');
  assert.equal(b.getStats().cleanStreakToday, 0);
  const r2 = b.react({ type: 'breakSkipped', phase: 'short' });
  assert.equal(r2.text, 'skipagain');
  assert.equal(r2.comebacks.length, 1);
  assert.equal(b.getStats().skipsInRow, 2);
});

test('focusSkipped speaks and changes no stats', () => {
  const b = make({ day: '2026-12-07' });
  const before = b.getStats();
  assert.equal(b.react({ type: 'focusSkipped', round: 1 }).text, 'fskip');
  assert.deepEqual(b.getStats(), before);
});

test('overtime picks the line by minutes', () => {
  const b = make();
  assert.equal(b.react({ type: 'overtime', minutes: 1 }).text, 'ot1');
  assert.equal(b.react({ type: 'overtime', minutes: 5 }).text, 'ot5');
  assert.equal(b.react({ type: 'overtime', minutes: 15 }).text, 'ot15');
  assert.equal(b.react({ type: 'overtime', minutes: 30 }).text, 'ot30');
  assert.equal(b.react({ type: 'overtime', minutes: 3 }), null);
  assert.equal(b.react({ type: 'overtime', minutes: 7 }), null);
});

test('unknown events return null', () => {
  assert.equal(make().react({ type: 'bogus' }), null);
  assert.equal(make().react(null), null);
});

test('never the same line twice in a row', () => {
  const lines = { ...fake, focusDone: mk('proud', ['a', 'b']) };
  const b = make(undefined, lines, { random: () => 0 });
  let prev = null;
  for (let i = 0; i < 50; i++) {
    const text = b.react({ type: 'focusDone', round: 1, pauses: 1 }).text;
    assert.notEqual(text, prev);
    prev = text;
  }
});

test('never repeats with real randomness either', () => {
  const lines = { ...fake, focusSkipped: mk('smug', ['a', 'b', 'c']) };
  const b = make(undefined, lines);
  let prev = null;
  for (let i = 0; i < 200; i++) {
    const text = b.react({ type: 'focusSkipped', round: 1 }).text;
    assert.notEqual(text, prev);
    prev = text;
  }
});

test('a one-line pool does not hang', () => {
  const b = make();
  assert.equal(b.react({ type: 'focusSkipped', round: 1 }).text, 'fskip');
  assert.equal(b.react({ type: 'focusSkipped', round: 1 }).text, 'fskip');
});

test('midnight resets today but keeps the day streak', () => {
  clock = at(2026, 12, 7, 23, 50);
  const b = make();
  b.react({ type: 'focusDone', round: 1, pauses: 0 });
  assert.equal(b.getStats().dayStreak, 1);
  clock = at(2026, 12, 8, 0, 5);
  b.react({ type: 'focusDone', round: 1, pauses: 0 });
  const s = b.getStats();
  assert.equal(s.roundsToday, 1);
  assert.equal(s.cleanStreakToday, 1);
  assert.equal(s.dayStreak, 2);
  assert.equal(s.day, '2026-12-08');
});

test('a day with no finished round does not continue the streak', () => {
  const b = make({ day: '2026-12-06', lastRoundDay: '2026-12-05', dayStreak: 3, roundsToday: 0 });
  b.react({ type: 'focusDone', round: 1, pauses: 0 });
  assert.equal(b.getStats().dayStreak, 1);
});

test('clock moved backwards does not break the streak maths', () => {
  const b = make({ day: '2026-12-20', lastRoundDay: '2026-12-20', dayStreak: 5, roundsToday: 3, cleanStreakToday: 2 });
  b.react({ type: 'focusDone', round: 1, pauses: 0 });
  const s = b.getStats();
  assert.equal(s.dayStreak, 1);
  assert.equal(s.roundsToday, 1);
  assert.equal(s.lastRoundDay, '2026-12-07');
  for (const k of ['roundsToday', 'cleanStreakToday', 'dayStreak', 'skipsInRow']) assert.ok(s[k] >= 0, k);
});

test('clock moved backwards then focusStart does not say welcomeBack', () => {
  const b = make({ day: '2026-12-20', lastRoundDay: '2026-12-20' });
  assert.equal(b.react({ type: 'focusStart', round: 1 }).text, 'hello');
});

test('getStats is JSON safe and a copy', () => {
  const b = make();
  b.react({ type: 'focusDone', round: 1, pauses: 0 });
  const s = b.getStats();
  assert.deepEqual(JSON.parse(JSON.stringify(s)), s);
  s.roundsToday = 99;
  assert.equal(b.getStats().roundsToday, 1);
});

test('createBuddy tolerates junk stats', () => {
  for (const junk of [null, 'x', 42, [], { roundsToday: -5 }]) {
    const b = make(junk);
    assert.doesNotThrow(() => b.react({ type: 'focusDone', round: 1, pauses: 0 }));
  }
});

test('normalizeStats handles junk', () => {
  const clean = { day: null, roundsToday: 0, cleanStreakToday: 0, dayStreak: 0, lastRoundDay: null, skipsInRow: 0, openerDay: null, lateDay: null, promisesToday: 0 };
  for (const junk of [null, undefined, 'x', 42, [], { roundsToday: -5, dayStreak: 'lots', day: 7 }])
    assert.deepEqual(normalizeStats(junk), clean);
});

test('normalizeStats keeps good values, floors decimals, rejects bad days', () => {
  const s = normalizeStats({ day: '2026-12-07', roundsToday: 2.7, cleanStreakToday: 1, dayStreak: 3,
    lastRoundDay: 'not-a-day', skipsInRow: NaN });
  assert.deepEqual(s, { day: '2026-12-07', roundsToday: 2, cleanStreakToday: 1, dayStreak: 3, lastRoundDay: null, skipsInRow: 0, openerDay: null, lateDay: null, promisesToday: 0 });
  assert.equal(normalizeStats({ roundsToday: Infinity }).roundsToday, 0);
});

test('default lines are used when none are given', () => {
  const b = createBuddy({ now });
  assert.ok(b.react({ type: 'focusStart', round: 1 }).text.length > 0);
});

test('late is spoken once per day, then falls through', () => {
  clock = at(2026, 12, 7, 23, 30);
  const b = make({ lastRoundDay: '2026-12-06', day: '2026-12-06' });
  assert.equal(b.react({ type: 'focusStart', round: 1 }).text, 'late');
  assert.equal(b.react({ type: 'focusStart', round: 1 }).text, 'hello');
  assert.equal(b.react({ type: 'focusStart', round: 1 }), null);
  assert.equal(b.getStats().lateDay, '2026-12-07');
});

test('welcomeBack is spoken once even if focusStart repeats before any focusDone', () => {
  const b = make({ lastRoundDay: '2026-12-01', day: '2026-12-01' });
  assert.equal(b.react({ type: 'focusStart', round: 1 }).text, 'away 6 days');
  assert.equal(b.react({ type: 'focusStart', round: 1 }), null);
  assert.equal(b.getStats().openerDay, '2026-12-07');
});

test('a reloaded buddy does not repeat the opener of the day, but speaks again tomorrow', () => {
  const b = make();
  assert.equal(b.react({ type: 'focusStart', round: 1 }).text, 'hello');
  const saved = JSON.parse(JSON.stringify(b.getStats()));
  const reloaded = make(saved);
  assert.equal(reloaded.react({ type: 'focusStart', round: 1 }), null);
  clock = at(2026, 12, 8);
  assert.equal(reloaded.react({ type: 'focusStart', round: 1 }).text, 'hello');
});

test('late today does not block tomorrow night', () => {
  clock = at(2026, 12, 7, 23, 30);
  const b = make();
  assert.equal(b.react({ type: 'focusStart', round: 1 }).text, 'late');
  clock = at(2026, 12, 8, 23, 30);
  assert.equal(b.react({ type: 'focusStart', round: 1 }).text, 'late');
});

test('breakStart long is silent right after focusSkipped, but speaks after focusDone', () => {
  const b = make();
  assert.ok(b.react({ type: 'focusSkipped', round: 4 }));
  assert.equal(b.react({ type: 'breakStart', phase: 'long' }), null);
  b.react({ type: 'focusDone', round: 4, pauses: 1 });
  assert.equal(b.react({ type: 'breakStart', phase: 'long' }).text, 'long');
});

test('late is spoken once per night, even across midnight', () => {
  clock = at(2026, 12, 7, 23, 30);
  const b = make();
  assert.equal(b.react({ type: 'focusStart', round: 1 }).text, 'late');
  clock = at(2026, 12, 8, 0, 30);
  assert.notEqual(b.react({ type: 'focusStart', round: 2 })?.text, 'late');
  clock = at(2026, 12, 8, 23, 30);
  assert.equal(b.react({ type: 'focusStart', round: 1 }).text, 'late');
});

test('skipsInRow resets at day rollover', () => {
  const b = make();
  b.react({ type: 'breakSkipped', phase: 'short' });
  assert.equal(b.getStats().skipsInRow, 1);
  clock = at(2026, 12, 8);
  assert.equal(b.react({ type: 'breakSkipped', phase: 'short' }).text, 'skip');
  assert.equal(b.getStats().skipsInRow, 1);
});

test('spicy lines are used only when spicy is on', () => {
  const lines = { breakDone: { mood: 'focused', lines: ['clean a', 'clean b'], spicy: ['spicy a', 'spicy b'] } };
  const said = (extra) => {
    const b = createBuddy({ lines, now, ...extra });
    const out = new Set();
    for (let i = 0; i < 80; i++) out.add(b.react({ type: 'breakDone', phase: 'short' }).text);
    return out;
  };
  assert.deepEqual([...said({})].sort(), ['clean a', 'clean b']);
  assert.deepEqual([...said({ spicy: () => false })].sort(), ['clean a', 'clean b']);
  assert.deepEqual([...said({ spicy: () => true })].sort(), ['clean a', 'clean b', 'spicy a', 'spicy b']);
});

test('spicy can be switched while running', () => {
  const lines = { breakDone: { mood: 'focused', lines: ['clean a', 'clean b'], spicy: ['spicy a'] } };
  let on = true;
  const b = createBuddy({ lines, now, spicy: () => on });
  on = false;
  for (let i = 0; i < 40; i++) assert.match(b.react({ type: 'breakDone', phase: 'short' }).text, /^clean/);
});

test('overtime past the end of focus uses the overwork lines', () => {
  const b = make();
  assert.equal(b.react({ type: 'overtime', phase: 'focus', minutes: 1 }).text, 'ow1');
  assert.equal(b.react({ type: 'overtime', phase: 'focus', minutes: 5 }).text, 'ow5');
  assert.equal(b.react({ type: 'overtime', phase: 'focus', minutes: 15 }).text, 'ow15');
  assert.equal(b.react({ type: 'overtime', phase: 'focus', minutes: 30 }).text, 'ow30');
  assert.equal(b.react({ type: 'overtime', phase: 'short', minutes: 1 }).text, 'ot1');
  assert.equal(b.react({ type: 'overtime', phase: 'long', minutes: 5 }).text, 'ot5');
});

test('a long break that was not earned gets no praise', () => {
  const b = make();
  assert.equal(b.react({ type: 'breakStart', phase: 'long', earned: false }), null);
  assert.equal(b.react({ type: 'breakStart', phase: 'long', earned: true }).text, 'long');
});

test('shows 3 comebacks from a bigger pool, and the choice changes', () => {
  const pool = 'abcdefgh'.split('').map((l) => ({ label: l, reply: 'r' + l, mood: 'smug' }));
  const lines = { ...fake, focusSkipped: mk('smug', ['x', 'y'], pool) };
  const b = make(undefined, lines);
  const seen = new Set();
  for (let i = 0; i < 100; i++) {
    const cbs = b.react({ type: 'focusSkipped', round: 1 }).comebacks;
    assert.equal(cbs.length, 3);
    assert.equal(new Set(cbs.map((c) => c.label)).size, 3);
    for (const c of cbs) {
      assert.equal(c.reply, 'r' + c.label);
      seen.add(c.label);
    }
  }
  assert.equal(seen.size, 8);
});

test('picked comebacks are copies', () => {
  const pool = [{ label: 'a', reply: 'r', mood: 'smug' }];
  const lines = { ...fake, focusSkipped: mk('smug', ['x'], pool) };
  const r = make(undefined, lines).react({ type: 'focusSkipped', round: 1 });
  r.comebacks[0].label = 'changed';
  assert.equal(pool[0].label, 'a');
});

test('no line comes back within the next 3 lines of the same situation', () => {
  const lines = { ...fake, focusSkipped: mk('smug', ['a', 'b', 'c', 'd', 'e']) };
  for (const random of [() => 0, () => 0.999, Math.random]) {
    const b = make(undefined, lines, { random });
    const seen = [];
    for (let i = 0; i < 200; i++) {
      const text = b.react({ type: 'focusSkipped', round: 1 }).text;
      assert.ok(!seen.slice(-3).includes(text), 'repeated ' + text + ' after ' + seen.slice(-3));
      seen.push(text);
    }
  }
});

test('a small pool still never repeats the line just said', () => {
  const lines = { ...fake, focusSkipped: mk('smug', ['a', 'b', 'c']) };
  const b = make(undefined, lines, { random: () => 0 });
  let prev = null;
  for (let i = 0; i < 30; i++) {
    const text = b.react({ type: 'focusSkipped', round: 1 }).text;
    assert.notEqual(text, prev);
    prev = text;
  }
});

test('a finished round with pauses fills {n} with the pause count', () => {
  const lines = { ...fake, focusDone: mk('proud', ['{n} pauses']) };
  assert.equal(make(undefined, lines).react({ type: 'focusDone', round: 1, pauses: 2 }).text, '2 pauses');
});

test('clapBack returns the reply and mood of a normal clap-back', () => {
  const b = make();
  assert.deepEqual(b.clapBack({ label: 'x', reply: 'plain', mood: 'smug' }), { text: 'plain', mood: 'smug' });
  assert.equal(b.getStats().promisesToday, 0);
});

test('clapBack counts "last na" promises for the day and fills {n}', () => {
  const b = make();
  const p = { label: 'Last na', reply: 'last {n}', mood: 'smug', promise: true };
  assert.equal(b.clapBack(p).text, 'last 1');
  assert.equal(b.clapBack(p).text, 'last 2');
  assert.equal(b.getStats().promisesToday, 2);
  clock = at(2026, 12, 8);
  assert.equal(b.clapBack(p).text, 'last 1');
});

test('promise count survives a reload, and is reset when the saved day is old', () => {
  assert.equal(make({ day: '2026-12-07', promisesToday: 4 }).getStats().promisesToday, 4);
  const p = { label: 'Last na', reply: 'last {n}', mood: 'smug', promise: true };
  assert.equal(make({ day: '2026-12-07', promisesToday: 4 }).clapBack(p).text, 'last 5');
  assert.equal(make({ day: '2026-12-01', promisesToday: 4 }).clapBack(p).text, 'last 1');
});

test('lines can be a function, so the language can switch mid-session', () => {
  const en = { ...fake, breakDone: mk('focused', ['english']) };
  let set = fake;
  const b = make(undefined, () => set);
  assert.equal(b.react({ type: 'breakDone' }).text, 'bdone');
  set = en;
  assert.equal(b.react({ type: 'breakDone' }).text, 'english');
});

test('greet says a greeting without using up the opener of the day', () => {
  const b = make();
  assert.equal(b.greet().text, 'hello');
  assert.equal(b.getStats().openerDay, null);
  assert.equal(b.react({ type: 'focusStart', round: 1 }).text, 'hello');
});
