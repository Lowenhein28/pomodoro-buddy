const test = require('node:test');
const assert = require('node:assert/strict');
const { planAlerts, createNotifier, isNativeApp, localNotificationsPlugin, ALERT_TEXT } = require('../notify.js');

const D = { focusMin: 25, shortMin: 5, longMin: 15, roundsBeforeLong: 4 };
const running = (o) => Object.assign({ phase: 'focus', status: 'running', round: 1, remainingMs: 60000, overtimeMs: 0 }, o);
const flush = () => new Promise((r) => setImmediate(r));

function fakePlugin(over) {
  const p = {
    calls: [],
    schedule(o) { p.calls.push(['schedule', o]); return Promise.resolve(); },
    cancel(o) { p.calls.push(['cancel', o]); return Promise.resolve(); },
    createChannel(o) { p.calls.push(['createChannel', o]); return Promise.resolve(); },
    checkPermissions() { p.calls.push(['checkPermissions']); return Promise.resolve({ display: 'granted' }); },
    requestPermissions() { p.calls.push(['requestPermissions']); return Promise.resolve({ display: 'granted' }); },
  };
  return Object.assign(p, over);
}
const names = (p) => p.calls.map((c) => c[0]);

test('no alerts unless running', () => {
  for (const status of ['idle', 'paused', 'overtime'])
    assert.deepEqual(planAlerts({ state: running({ status }), now: 1000, durations: D, auto: true, lang: 'en' }), []);
});

test('focus running, auto off: one alert at the end', () => {
  assert.deepEqual(planAlerts({ state: running(), now: 1000, durations: D, auto: false, lang: 'en' }),
    [{ id: 1, at: 61000, title: 'Kamatis', body: 'Focus done. Take your break!' }]);
});

test('auto on: second alert after the short break', () => {
  const a = planAlerts({ state: running(), now: 0, durations: D, auto: true, lang: 'en' });
  assert.deepEqual(a[1], { id: 2, at: 60000 + 5 * 60000, title: 'Kamatis', body: "Break's over. Back to it." });
});

test('auto on, round 4 focus: next break is the long one', () => {
  const a = planAlerts({ state: running({ round: 4 }), now: 0, durations: D, auto: true, lang: 'en' });
  assert.equal(a[1].at, 60000 + 15 * 60000);
});

test('auto on, break running: next is focus', () => {
  const a = planAlerts({ state: running({ phase: 'short' }), now: 0, durations: D, auto: true, lang: 'tl' });
  assert.equal(a[0].body, 'Break over. Balik trabaho.');
  assert.deepEqual([a[1].at, a[1].body], [60000 + 25 * 60000, 'Focus tapos na. Break muna!']);
});

test('language changes the text', () => {
  const tl = planAlerts({ state: running(), now: 0, durations: D, auto: false, lang: 'tl' })[0].body;
  const en = planAlerts({ state: running(), now: 0, durations: D, auto: false, lang: 'en' })[0].body;
  assert.equal(tl, ALERT_TEXT.tl.focus);
  assert.equal(en, ALERT_TEXT.en.focus);
  assert.notEqual(tl, en);
  const brk = planAlerts({ state: running({ phase: 'long' }), now: 0, durations: D, auto: false, lang: 'en' })[0].body;
  assert.equal(brk, ALERT_TEXT.en.break);
});

test('alert text is clean and has no em dashes', () => {
  const CURSE = /\b(tangina|gago|putek|pucha|bwisit|leche|lintik|damn|hell|crap|ass|shit|pissed)\b/i;
  for (const lang of ['tl', 'en'])
    for (const s of Object.values(ALERT_TEXT[lang])) {
      assert.ok(!s.includes('—'), s);
      assert.ok(!CURSE.test(s), s);
    }
});

test('isNativeApp', () => {
  assert.equal(isNativeApp({}), false);
  assert.equal(isNativeApp({ Capacitor: { isNativePlatform: () => false } }), false);
  assert.equal(isNativeApp({ Capacitor: { isNativePlatform: () => true } }), true);
});

test('localNotificationsPlugin finds the plugin or returns null', () => {
  const plugin = {};
  assert.equal(localNotificationsPlugin({}), null);
  assert.equal(localNotificationsPlugin({ Capacitor: { isNativePlatform: () => false } }), null);
  assert.equal(localNotificationsPlugin({ Capacitor: { isNativePlatform: () => true, Plugins: { LocalNotifications: plugin } } }), plugin);
  assert.equal(localNotificationsPlugin({ Capacitor: { isNativePlatform: () => true, registerPlugin: (n) => (n === 'LocalNotifications' ? plugin : null) } }), plugin);
  assert.equal(localNotificationsPlugin({ Capacitor: { isNativePlatform: () => true } }), null);
});

const A = [{ id: 1, at: 5000, title: 'Kamatis', body: 'x' }];

test('same plan twice schedules once', async () => {
  const p = fakePlugin();
  const n = createNotifier({ plugin: p });
  n.sync(A, { muted: false });
  n.sync(A, { muted: false });
  await flush();
  assert.equal(names(p).filter((x) => x === 'schedule').length, 1);
  assert.equal(names(p).filter((x) => x === 'cancel').length, 1);
  assert.deepEqual(p.calls.find((c) => c[0] === 'cancel')[1], { notifications: [{ id: 1 }, { id: 2 }] });
});

test('first sync with no alerts still cancels', async () => {
  const p = fakePlugin();
  const n = createNotifier({ plugin: p });
  n.sync([], { muted: false });
  await flush();
  assert.equal(names(p).filter((x) => x === 'cancel').length, 1);
  assert.equal(names(p).filter((x) => x === 'schedule').length, 0);
});

test('plan going back to empty cancels once', async () => {
  const p = fakePlugin();
  const n = createNotifier({ plugin: p });
  n.sync(A, { muted: false });
  n.sync([], { muted: false });
  n.sync([], { muted: false });
  await flush();
  assert.equal(names(p).filter((x) => x === 'cancel').length, 2);
});

test('mute switches channel and reschedules', async () => {
  const p = fakePlugin();
  const n = createNotifier({ plugin: p });
  n.sync(A, { muted: false });
  n.sync(A, { muted: true });
  await flush();
  const s = p.calls.filter((c) => c[0] === 'schedule');
  assert.equal(s.length, 2);
  assert.equal(s[0][1].notifications[0].channelId, 'kamatis-alerts');
  assert.equal(s[1][1].notifications[0].channelId, 'kamatis-quiet');
});

test('schedule payload', async () => {
  const p = fakePlugin();
  const n = createNotifier({ plugin: p });
  n.sync(A, { muted: false });
  await flush();
  const firstSchedule = names(p).indexOf('schedule');
  const channels = p.calls.filter((c) => c[0] === 'createChannel').map((c) => c[1].id).sort();
  assert.deepEqual(channels, ['kamatis-alerts', 'kamatis-quiet']);
  assert.ok(names(p).lastIndexOf('createChannel') < firstSchedule, 'channels first');
  const note = p.calls[firstSchedule][1].notifications[0];
  assert.ok(note.schedule.at instanceof Date);
  assert.equal(note.schedule.at.getTime(), 5000);
  assert.equal(note.schedule.allowWhileIdle, true);
  assert.equal(note.id, 1);
  assert.equal(note.title, 'Kamatis');
  assert.equal(note.body, 'x');
  // channels are made only once
  n.sync([{ id: 1, at: 9000, title: 'Kamatis', body: 'y' }], { muted: false });
  await flush();
  assert.equal(names(p).filter((x) => x === 'createChannel').length, 2);
});

test('notifier survives a missing or failing plugin', async () => {
  const n0 = createNotifier({ plugin: null });
  n0.sync(A, { muted: false });
  assert.equal(await n0.askOnce(), false);

  const boom = {};
  for (const m of ['schedule', 'cancel', 'createChannel', 'checkPermissions', 'requestPermissions']) boom[m] = () => Promise.reject(new Error('no'));
  const n1 = createNotifier({ plugin: boom });
  n1.sync(A, { muted: false });
  assert.equal(await n1.askOnce(), false);

  const thrower = {};
  for (const m of ['schedule', 'cancel', 'createChannel', 'checkPermissions', 'requestPermissions']) thrower[m] = () => { throw new Error('no'); };
  const n2 = createNotifier({ plugin: thrower });
  n2.sync(A, { muted: false });
  assert.equal(await n2.askOnce(), false);
  await flush();
});

test('askOnce asks only once', async () => {
  let asked = 0;
  const p = fakePlugin({ checkPermissions() { p.calls.push(['checkPermissions']); return Promise.resolve({ display: 'prompt' }); } });
  const n = createNotifier({ plugin: p, onAsked: () => { asked++; } });
  assert.equal(await n.askOnce(), true);
  assert.equal(await n.askOnce(), false);
  assert.equal(asked, 1);
  assert.equal(names(p).filter((x) => x === 'requestPermissions').length, 1);

  const p2 = fakePlugin({ checkPermissions() { return Promise.resolve({ display: 'prompt' }); } });
  const n2 = createNotifier({ plugin: p2, asked: true });
  assert.equal(await n2.askOnce(), false);
  assert.equal(names(p2).filter((x) => x === 'requestPermissions').length, 0);

  const p3 = fakePlugin();
  assert.equal(await createNotifier({ plugin: p3, asked: true }).askOnce(), true);
});
