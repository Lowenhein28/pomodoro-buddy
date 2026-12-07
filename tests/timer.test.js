const test = require('node:test');
const assert = require('node:assert/strict');
const { DEFAULT_DURATIONS, clampDurations, createTimer } = require('../timer.js');

const MIN = 60000;
let t = 0;
const now = () => t;
test.beforeEach(() => { t = 0; });

function types(events) { return events.map(e => e.type); }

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

test('tick when focus reaches 0 starts a short break', () => {
  const timer = createTimer({ now });
  timer.start();
  t = 24 * MIN;
  assert.deepEqual(timer.tick(), []);
  t = 25 * MIN;
  assert.deepEqual(timer.tick(), [
    { type: 'focusDone', round: 1, pauses: 0 },
    { type: 'breakStart', phase: 'short' },
  ]);
  const s = timer.getState();
  assert.equal(s.phase, 'short');
  assert.equal(s.status, 'running');
  assert.equal(s.remainingMs, 5 * MIN);
});

test('focusDone reports pauses and the break after the last round is long', () => {
  const timer = createTimer({ now, durations: { roundsBeforeLong: 2 } });
  timer.start();
  t = MIN; timer.pause(); timer.resume(); timer.pause(); timer.resume();
  t = 25 * MIN;
  assert.deepEqual(timer.tick()[0], { type: 'focusDone', round: 1, pauses: 2 });
  assert.equal(timer.getState().phase, 'short');
  timer.skip();
  assert.equal(timer.getState().round, 2);
  t += 25 * MIN;
  assert.deepEqual(timer.tick(), [
    { type: 'focusDone', round: 2, pauses: 0 },
    { type: 'breakStart', phase: 'long' },
  ]);
  assert.equal(timer.getState().remainingMs, 15 * MIN);
  t += 15 * MIN; timer.tick();
  assert.deepEqual(timer.skip(), [{ type: 'focusStart', round: 1 }]);
});

test('tick when break reaches 0 goes to overtime', () => {
  const timer = createTimer({ now });
  timer.start();
  t = 25 * MIN; timer.tick();
  t = 30 * MIN;
  assert.deepEqual(timer.tick(), [{ type: 'breakDone', phase: 'short' }]);
  const s = timer.getState();
  assert.equal(s.status, 'overtime');
  assert.equal(s.phase, 'short');
  assert.equal(s.remainingMs, 0);
  assert.equal(s.overtimeMs, 0);
});

test('overtime marks fire once each at 1, 3 and 7 minutes', () => {
  const timer = createTimer({ now });
  timer.start();
  t = 25 * MIN; timer.tick();
  t = 30 * MIN; timer.tick();
  t = 30 * MIN + 59000;
  assert.deepEqual(timer.tick(), []);
  t = 31 * MIN;
  assert.deepEqual(timer.tick(), [{ type: 'overtime', minutes: 1 }]);
  assert.deepEqual(timer.tick(), []);
  t = 33 * MIN;
  assert.deepEqual(timer.tick(), [{ type: 'overtime', minutes: 3 }]);
  t = 36 * MIN;
  assert.deepEqual(timer.tick(), []);
  t = 37 * MIN;
  assert.deepEqual(timer.tick(), [{ type: 'overtime', minutes: 7 }]);
  t = 60 * MIN;
  assert.deepEqual(timer.tick(), []);
  assert.equal(timer.getState().overtimeMs, 30 * MIN);
});

test('start or skip from overtime begins the next focus', () => {
  for (const action of ['start', 'skip']) {
    t = 0;
    const timer = createTimer({ now });
    timer.start();
    t = 25 * MIN; timer.tick();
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
  t = 25 * MIN; timer.tick();
  assert.deepEqual(timer.pause(), [{ type: 'pause', phase: 'short', count: 0 }]);
  assert.deepEqual(timer.resume(), [{ type: 'resume', phase: 'short' }]);
  timer.skip();
  assert.deepEqual(timer.pause(), [{ type: 'pause', phase: 'focus', count: 1 }]);
});

test('skip during a break goes to the next focus', () => {
  for (const pauseFirst of [false, true]) {
    t = 0;
    const timer = createTimer({ now });
    timer.start();
    t = 25 * MIN; timer.tick();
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
    { type: 'breakStart', phase: 'short' },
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
  t = 25 * 60000 + 5 * 60000 + 10 * 60000;          // focus + break + 10 min over
  const first = timer.tick().map(e => e.type);
  assert.deepEqual(first, ['focusDone', 'breakStart']);
  const second = timer.tick();
  assert.deepEqual(second.map(e => e.type), ['breakDone']);
  const third = timer.tick();
  assert.deepEqual(third, [{ type: 'overtime', minutes: 7 }]);
  assert.equal(timer.getState().overtimeMs, 10 * 60000);
  assert.deepEqual(timer.tick(), []);
});

test('changing durations mid-round waits for the next phase', () => {
  const timer = createTimer({ now });
  timer.start();
  t = 60000;
  timer.setDurations({ focusMin: 50, shortMin: 10 });
  assert.equal(timer.getState().remainingMs, 24 * 60000);
  t = 25 * 60000; timer.tick();
  assert.equal(timer.getState().remainingMs, 10 * 60000);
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
