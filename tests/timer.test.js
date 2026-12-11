const test = require('node:test');
const assert = require('node:assert/strict');
const { DEFAULT_DURATIONS, clampDurations, createTimer } = require('../timer.js');

const MIN = 60000;
let t = 0;
const now = () => t;
test.beforeEach(() => { t = 0; });

const auto = () => true;

test('start from idle begins focus round 1', () => {
  const timer = createTimer({ now });
  assert.equal(timer.getState().status, 'idle');
  assert.deepEqual(timer.start(), [{ type: 'focusStart', round: 1 }]);
  const s = timer.getState();
  assert.equal(s.phase, 'focus');
  assert.equal(s.status, 'running');
  assert.equal(s.round, 1);
  assert.equal(s.remainingMs, 25 * MIN);
  assert.deepEqual(timer.start(), []);
});

test('focus reaching 0 waits in overtime until the break is started', () => {
  const timer = createTimer({ now });
  timer.start();
  t = 24 * MIN;
  assert.deepEqual(timer.tick(), []);
  t = 25 * MIN;
  assert.deepEqual(timer.tick(), [{ type: 'focusDone', round: 1, pauses: 0 }]);
  let s = timer.getState();
  assert.equal(s.phase, 'focus');
  assert.equal(s.status, 'overtime');
  assert.equal(s.remainingMs, 0);
  t = 27 * MIN;
  assert.equal(timer.getState().overtimeMs, 2 * MIN);
  assert.deepEqual(timer.start(), [{ type: 'breakStart', phase: 'short', earned: true }]);
  s = timer.getState();
  assert.equal(s.phase, 'short');
  assert.equal(s.status, 'running');
  assert.equal(s.remainingMs, 5 * MIN);
  assert.equal(s.round, 1);
});

test('focus overtime fires marks with phase focus', () => {
  const timer = createTimer({ now });
  timer.start();
  t = 25 * MIN; timer.tick();
  t = 26 * MIN;
  assert.deepEqual(timer.tick(), [{ type: 'overtime', phase: 'focus', minutes: 1 }]);
  t = 30 * MIN;
  assert.deepEqual(timer.tick(), [{ type: 'overtime', phase: 'focus', minutes: 5 }]);
  t = 40 * MIN;
  assert.deepEqual(timer.tick(), [{ type: 'overtime', phase: 'focus', minutes: 15 }]);
  t = 55 * MIN;
  assert.deepEqual(timer.tick(), [{ type: 'overtime', phase: 'focus', minutes: 30 }]);
  t = 120 * MIN;
  assert.deepEqual(timer.tick(), []);
});

test('auto: focus reaching 0 starts a short break by itself', () => {
  const timer = createTimer({ now, auto });
  timer.start();
  t = 25 * MIN;
  assert.deepEqual(timer.tick(), [
    { type: 'focusDone', round: 1, pauses: 0 },
    { type: 'breakStart', phase: 'short', earned: true },
  ]);
  const s = timer.getState();
  assert.equal(s.phase, 'short');
  assert.equal(s.status, 'running');
  assert.equal(s.remainingMs, 5 * MIN);
});

test('auto: break reaching 0 starts the next focus by itself', () => {
  const timer = createTimer({ now, auto });
  timer.start();
  t = 25 * MIN; timer.tick();
  t = 30 * MIN;
  assert.deepEqual(timer.tick(), [
    { type: 'breakDone', phase: 'short' },
    { type: 'focusStart', round: 2 },
  ]);
  assert.equal(timer.getState().remainingMs, 25 * MIN);
});

test('auto can be switched while running', () => {
  let on = false;
  const timer = createTimer({ now, auto: () => on });
  timer.start();
  on = true;
  t = 25 * MIN;
  assert.deepEqual(timer.tick().map(e => e.type), ['focusDone', 'breakStart']);
});

test('focusDone reports pauses and the break after the last round is long', () => {
  const timer = createTimer({ now, durations: { roundsBeforeLong: 2 } });
  timer.start();
  t = MIN; timer.pause(); timer.resume(); timer.pause(); timer.resume();
  t = 25 * MIN;
  assert.deepEqual(timer.tick(), [{ type: 'focusDone', round: 1, pauses: 2 }]);
  assert.deepEqual(timer.start(), [{ type: 'breakStart', phase: 'short', earned: true }]);
  timer.skip();
  assert.equal(timer.getState().round, 2);
  t += 25 * MIN;
  assert.deepEqual(timer.tick(), [{ type: 'focusDone', round: 2, pauses: 0 }]);
  assert.deepEqual(timer.start(), [{ type: 'breakStart', phase: 'long', earned: true }]);
  assert.equal(timer.getState().remainingMs, 15 * MIN);
  t += 15 * MIN; timer.tick();
  assert.deepEqual(timer.skip(), [{ type: 'focusStart', round: 1 }]);
});

function toBreak(timer) {
  timer.start();
  t = 25 * MIN; timer.tick();
  timer.start();
}

test('tick when break reaches 0 goes to overtime', () => {
  const timer = createTimer({ now });
  toBreak(timer);
  t = 30 * MIN;
  assert.deepEqual(timer.tick(), [{ type: 'breakDone', phase: 'short' }]);
  const s = timer.getState();
  assert.equal(s.status, 'overtime');
  assert.equal(s.phase, 'short');
  assert.equal(s.remainingMs, 0);
  assert.equal(s.overtimeMs, 0);
});

test('break overtime marks fire once each at 1, 5, 15 and 30 minutes, then stop', () => {
  const timer = createTimer({ now });
  toBreak(timer);
  t = 30 * MIN; timer.tick();
  t = 30 * MIN + 59000;
  assert.deepEqual(timer.tick(), []);
  t = 31 * MIN;
  assert.deepEqual(timer.tick(), [{ type: 'overtime', phase: 'short', minutes: 1 }]);
  assert.deepEqual(timer.tick(), []);
  t = 34 * MIN;
  assert.deepEqual(timer.tick(), []);
  t = 35 * MIN;
  assert.deepEqual(timer.tick(), [{ type: 'overtime', phase: 'short', minutes: 5 }]);
  t = 44 * MIN;
  assert.deepEqual(timer.tick(), []);
  t = 45 * MIN;
  assert.deepEqual(timer.tick(), [{ type: 'overtime', phase: 'short', minutes: 15 }]);
  t = 60 * MIN;
  assert.deepEqual(timer.tick(), [{ type: 'overtime', phase: 'short', minutes: 30 }]);
  t = 200 * MIN;
  assert.deepEqual(timer.tick(), []);
  assert.equal(timer.getState().overtimeMs, 170 * MIN);
});

test('start or skip from break overtime begins the next focus', () => {
  for (const action of ['start', 'skip']) {
    t = 0;
    const timer = createTimer({ now });
    toBreak(timer);
    t = 30 * MIN; timer.tick();
    t = 32 * MIN;
    assert.deepEqual(timer[action](), [{ type: 'focusStart', round: 2 }]);
    const s = timer.getState();
    assert.equal(s.phase, 'focus');
    assert.equal(s.status, 'running');
    assert.equal(s.remainingMs, 25 * MIN);
    assert.equal(s.overtimeMs, 0);
  }
});

test('pause in focus counts pauses, resume reports phase', () => {
  const timer = createTimer({ now });
  assert.deepEqual(timer.pause(), []);
  assert.deepEqual(timer.resume(), []);
  timer.start();
  assert.deepEqual(timer.pause(), [{ type: 'pause', phase: 'focus', count: 1 }]);
  assert.equal(timer.getState().status, 'paused');
  assert.deepEqual(timer.pause(), []);
  assert.deepEqual(timer.resume(), [{ type: 'resume', phase: 'focus' }]);
  assert.deepEqual(timer.pause(), [{ type: 'pause', phase: 'focus', count: 2 }]);
});

test('pause count resets at each focusStart and is 0 in breaks', () => {
  const timer = createTimer({ now });
  timer.start();
  timer.pause(); timer.resume();
  t = 25 * MIN; timer.tick(); timer.start();
  assert.deepEqual(timer.pause(), [{ type: 'pause', phase: 'short', count: 0 }]);
  assert.deepEqual(timer.resume(), [{ type: 'resume', phase: 'short' }]);
  timer.skip();
  assert.deepEqual(timer.pause(), [{ type: 'pause', phase: 'focus', count: 1 }]);
});

test('skip during a break goes to the next focus', () => {
  for (const pauseFirst of [false, true]) {
    t = 0;
    const timer = createTimer({ now });
    toBreak(timer);
    if (pauseFirst) timer.pause();
    assert.deepEqual(timer.skip(), [
      { type: 'breakSkipped', phase: 'short' },
      { type: 'focusStart', round: 2 },
    ]);
    assert.equal(timer.getState().status, 'running');
    assert.equal(timer.getState().remainingMs, 25 * MIN);
  }
});

test('skip during focus starts a break without counting the round', () => {
  const timer = createTimer({ now });
  timer.start();
  t = 2 * MIN;
  assert.deepEqual(timer.skip(), [
    { type: 'focusSkipped', round: 1 },
    { type: 'breakStart', phase: 'short', earned: false },
  ]);
  const s = timer.getState();
  assert.equal(s.phase, 'short');
  assert.equal(s.status, 'running');
  assert.equal(s.remainingMs, 5 * MIN);
  assert.equal(s.round, 1);
});

test('skip and tick do nothing when idle', () => {
  const timer = createTimer({ now });
  assert.deepEqual(timer.skip(), []);
  assert.deepEqual(timer.tick(), []);
});

test('rounds go back to 1 after a long break', () => {
  const timer = createTimer({ now, durations: { roundsBeforeLong: 2 } });
  timer.start();
  const rounds = [];
  for (let i = 0; i < 3; i++) {
    rounds.push(timer.getState().round);
    timer.skip(); // focus -> break
    timer.skip(); // break -> next focus
  }
  assert.deepEqual(rounds, [1, 2, 1]);
});

test('select switches to a timer that is ready but not started', () => {
  const timer = createTimer({ now });
  assert.deepEqual(timer.select('long'), []);
  let s = timer.getState();
  assert.equal(s.phase, 'long');
  assert.equal(s.status, 'idle');
  assert.equal(s.remainingMs, 15 * MIN);
  assert.deepEqual(timer.select('short'), []);
  assert.equal(timer.getState().remainingMs, 5 * MIN);
  assert.deepEqual(timer.start(), [{ type: 'breakStart', phase: 'short', earned: false }]);
  assert.equal(timer.getState().status, 'running');
  assert.deepEqual(timer.select('short'), []);
  assert.equal(timer.getState().status, 'running');
  assert.deepEqual(timer.select('nope'), []);
});

test('select and back from idle does not change the round', () => {
  const timer = createTimer({ now });
  timer.select('short');
  timer.select('focus');
  assert.deepEqual(timer.start(), [{ type: 'focusStart', round: 1 }]);
});

test('select away from a running or paused focus skips the round', () => {
  for (const pauseFirst of [false, true]) {
    t = 0;
    const timer = createTimer({ now });
    timer.start();
    t = MIN;
    if (pauseFirst) timer.pause();
    assert.deepEqual(timer.select('long'), [{ type: 'focusSkipped', round: 1 }]);
    const s = timer.getState();
    assert.equal(s.phase, 'long');
    assert.equal(s.status, 'idle');
    assert.equal(s.round, 1);
    assert.deepEqual(timer.start(), [{ type: 'breakStart', phase: 'long', earned: false }]);
  }
});

test('select a break after focus is done keeps the round as earned', () => {
  const timer = createTimer({ now });
  timer.start();
  t = 25 * MIN; timer.tick();
  assert.deepEqual(timer.select('long'), []);
  assert.deepEqual(timer.start(), [{ type: 'breakStart', phase: 'long', earned: true }]);
  t += 15 * MIN; timer.tick();
  assert.deepEqual(timer.start(), [{ type: 'focusStart', round: 1 }]);
});

test('select focus from a running break skips the break', () => {
  const timer = createTimer({ now });
  toBreak(timer);
  assert.deepEqual(timer.select('focus'), [{ type: 'breakSkipped', phase: 'short' }]);
  const s = timer.getState();
  assert.equal(s.phase, 'focus');
  assert.equal(s.status, 'idle');
  assert.equal(s.round, 2);
  assert.deepEqual(timer.start(), [{ type: 'focusStart', round: 2 }]);
});

test('select between break tabs is free, and focus after a finished break is quiet', () => {
  const timer = createTimer({ now });
  toBreak(timer);
  assert.deepEqual(timer.select('long'), []);
  assert.equal(timer.getState().status, 'idle');
  timer.start();
  t += 15 * MIN; timer.tick();
  assert.deepEqual(timer.select('focus'), []);
  assert.equal(timer.getState().round, 1);
});

test('a round finished then left through the tabs still moves to the next round', () => {
  const timer = createTimer({ now });
  timer.start();
  t = 25 * MIN; timer.tick();
  timer.select('short');
  timer.select('focus');
  assert.deepEqual(timer.start(), [{ type: 'focusStart', round: 2 }]);
});

test('clampDurations handles junk', () => {
  assert.deepEqual(clampDurations(null), DEFAULT_DURATIONS);
  assert.deepEqual(clampDurations({ focusMin: 0, shortMin: -3, longMin: 9999, roundsBeforeLong: 'abc' }),
    { focusMin: 1, shortMin: 1, longMin: 180, roundsBeforeLong: 4 });
  assert.equal(clampDurations({ focusMin: 2.7 }).focusMin, 3);
  assert.equal(clampDurations({ focusMin: '' }).focusMin, 25);
  assert.deepEqual(clampDurations('nope'), DEFAULT_DURATIONS);
  assert.equal(clampDurations({ roundsBeforeLong: 99 }).roundsBeforeLong, 12);
  assert.equal(clampDurations({ focusMin: Infinity }).focusMin, 25);
});

test('waking up long after the round ended', () => {
  const timer = createTimer({ now });
  timer.start();
  t = 45 * MIN;                                      // focus + 20 min over
  assert.deepEqual(timer.tick(), [{ type: 'focusDone', round: 1, pauses: 0 }]);
  assert.deepEqual(timer.tick(), [{ type: 'overtime', phase: 'focus', minutes: 15 }]);
  assert.equal(timer.getState().overtimeMs, 20 * MIN);
  assert.deepEqual(timer.tick(), []);
});

test('auto: waking up long after catches up one phase per tick', () => {
  const timer = createTimer({ now, auto });
  timer.start();
  t = 31 * MIN;                                      // focus + break + 1 min into round 2
  assert.deepEqual(timer.tick().map(e => e.type), ['focusDone', 'breakStart']);
  assert.deepEqual(timer.tick().map(e => e.type), ['breakDone', 'focusStart']);
  assert.deepEqual(timer.tick(), []);
  assert.equal(timer.getState().remainingMs, 24 * MIN);
});

test('changing durations mid-round waits for the next phase', () => {
  const timer = createTimer({ now });
  timer.start();
  t = MIN;
  timer.setDurations({ focusMin: 50, shortMin: 10 });
  assert.equal(timer.getState().remainingMs, 24 * MIN);
  t = 25 * MIN; timer.tick(); timer.start();
  assert.equal(timer.getState().remainingMs, 10 * MIN);
});

test('pausing freezes the clock', () => {
  const timer = createTimer({ now });
  timer.start(); t = 60000;
  assert.deepEqual(timer.pause(), [{ type: 'pause', phase: 'focus', count: 1 }]);
  t = 600000;
  assert.equal(timer.getState().remainingMs, 24 * 60000);
  timer.resume(); t = 660000;
  assert.equal(timer.getState().remainingMs, 23 * 60000);
});

test('looking at the long break tab without starting it does not reset the round', () => {
  const timer = createTimer({ now });
  toBreak(timer);
  timer.select('long');
  timer.select('focus');
  assert.deepEqual(timer.start(), [{ type: 'focusStart', round: 2 }]);
});
