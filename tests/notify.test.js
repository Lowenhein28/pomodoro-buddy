const test = require('node:test');
const assert = require('node:assert/strict');
const { planAlerts, createNotifier, isNativeApp, localNotificationsPlugin, alarmSoundPlugin, shouldOfferNotifications, ALERT_TEXT } = require('../notify.js');

const D = { focusMin: 25, shortMin: 5, longMin: 15, roundsBeforeLong: 4 };
const running = (o) => Object.assign({ phase: 'focus', status: 'running', round: 1, remainingMs: 60000, overtimeMs: 0 }, o);
const flush = () => new Promise((r) => setImmediate(r));

function fakePlugin(over) {
  const p = {
    calls: [],
    schedule(o) { p.calls.push(['schedule', o]); return Promise.resolve(); },
    cancel(o) { p.calls.push(['cancel', o]); return Promise.resolve(); },
    getPending() { p.calls.push(['getPending']); return Promise.resolve({ notifications: p.pending || [] }); },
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
    [{ id: 1, at: 61000, title: 'Kamatis', body: 'Focus done. Take your break!', kind: 'focus' }]);
});

test('auto on: second alert after the short break', () => {
  const a = planAlerts({ state: running(), now: 0, durations: D, auto: true, lang: 'en' });
  assert.deepEqual(a[1], { id: 2, at: 60000 + 5 * 60000, title: 'Kamatis', body: "Break's over. Back to it.", kind: 'break' });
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

const A = [{ id: 1, at: 5000, title: 'Kamatis', body: 'x', kind: 'focus' }];

test('same plan twice schedules once', async () => {
  const p = fakePlugin();
  const n = createNotifier({ plugin: p });
  n.sync(A, { muted: false });
  n.sync(A, { muted: false });
  await flush();
  assert.equal(names(p).filter((x) => x === 'schedule').length, 1);
  assert.equal(names(p).filter((x) => x === 'getPending').length, 1);
});

test('first sync with no alerts cancels what an earlier run left waiting', async () => {
  const p = fakePlugin();
  p.pending = [{ id: 77 }, { id: 78 }];
  const n = createNotifier({ plugin: p });
  n.sync([], { muted: false });
  await flush();
  assert.deepEqual(p.calls.find((c) => c[0] === 'cancel')[1], { notifications: [{ id: 77 }, { id: 78 }] });
  assert.equal(names(p).filter((x) => x === 'schedule').length, 0);
});

test('nothing waiting means nothing to cancel, so a notification already showing is left alone', async () => {
  const p = fakePlugin();
  const n = createNotifier({ plugin: p });
  n.sync([], { muted: false });
  await flush();
  assert.equal(names(p).filter((x) => x === 'cancel').length, 0);
});

test('every scheduled alert gets its own new id, never one that may already be showing', async () => {
  const p = fakePlugin();
  const n = createNotifier({ plugin: p });
  n.sync([{ id: 1, at: 5000, title: 'Kamatis', body: 'a', kind: 'focus' }, { id: 2, at: 9000, title: 'Kamatis', body: 'b', kind: 'break' }], { muted: false });
  n.sync([{ id: 1, at: 20000, title: 'Kamatis', body: 'a', kind: 'focus' }], { muted: false });
  await flush();
  const ids = p.calls.filter((c) => c[0] === 'schedule').flatMap((c) => c[1].notifications.map((x) => x.id));
  assert.equal(ids.length, 3);
  assert.equal(new Set(ids).size, 3);
  for (const id of ids) assert.ok(Number.isInteger(id) && id > 0 && id < 2147483647, String(id));
});

test('plan going back to empty cancels only what is waiting, once', async () => {
  const p = fakePlugin();
  const n = createNotifier({ plugin: p });
  n.sync(A, { muted: false });
  await flush();
  p.pending = [{ id: 5 }];
  n.sync([], { muted: false });
  n.sync([], { muted: false });
  await flush();
  assert.equal(names(p).filter((x) => x === 'cancel').length, 1);
  assert.deepEqual(p.calls.find((c) => c[0] === 'cancel')[1], { notifications: [{ id: 5 }] });
});

test('mute switches channel and reschedules', async () => {
  const p = fakePlugin();
  const n = createNotifier({ plugin: p });
  n.sync(A, { muted: false });
  n.sync(A, { muted: true });
  await flush();
  const s = p.calls.filter((c) => c[0] === 'schedule');
  assert.equal(s.length, 2);
  assert.equal(s[0][1].notifications[0].channelId, 'kamatis-focus-done');
  assert.equal(s[1][1].notifications[0].channelId, 'kamatis-muted');
});

test('schedule payload', async () => {
  const p = fakePlugin();
  const n = createNotifier({ plugin: p });
  n.sync(A, { muted: false });
  await flush();
  const firstSchedule = names(p).indexOf('schedule');
  const channels = p.calls.filter((c) => c[0] === 'createChannel').map((c) => c[1].id).sort();
  assert.deepEqual(channels, ['kamatis-break-done', 'kamatis-focus-done', 'kamatis-muted']);
  assert.ok(names(p).lastIndexOf('createChannel') < firstSchedule, 'channels first');
  const note = p.calls[firstSchedule][1].notifications[0];
  assert.ok(note.schedule.at instanceof Date);
  assert.equal(note.schedule.at.getTime(), 5000);
  assert.equal(note.schedule.allowWhileIdle, true);
  assert.ok(Number.isInteger(note.id) && note.id > 0);
  assert.equal(note.title, 'Kamatis');
  assert.equal(note.body, 'x');
  // channels are made only once
  n.sync([{ id: 1, at: 9000, title: 'Kamatis', body: 'y' }], { muted: false });
  await flush();
  assert.equal(names(p).filter((x) => x === 'createChannel').length, 3);
});

test('notifier survives a missing or failing plugin', async () => {
  const n0 = createNotifier({ plugin: null });
  n0.sync(A, { muted: false });
  assert.equal(await n0.askOnce(), false);

  const boom = {};
  for (const m of ['schedule', 'cancel', 'getPending', 'createChannel', 'checkPermissions', 'requestPermissions']) boom[m] = () => Promise.reject(new Error('no'));
  const n1 = createNotifier({ plugin: boom });
  n1.sync(A, { muted: false });
  assert.equal(await n1.askOnce(), false);

  const thrower = {};
  for (const m of ['schedule', 'cancel', 'getPending', 'createChannel', 'checkPermissions', 'requestPermissions']) thrower[m] = () => { throw new Error('no'); };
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

test('an end time that drifts by a few milliseconds does not reschedule', async () => {
  const p = fakePlugin();
  const n = createNotifier({ plugin: p });
  n.sync([{ id: 1, at: 5000, title: 'Kamatis', body: 'x' }], { muted: false });
  n.sync([{ id: 1, at: 5003, title: 'Kamatis', body: 'x' }], { muted: false });
  n.sync([{ id: 1, at: 4998, title: 'Kamatis', body: 'x' }], { muted: false });
  await flush();
  assert.equal(names(p).filter((x) => x === 'schedule').length, 1);
  assert.equal(names(p).filter((x) => x === 'getPending').length, 1);
  // a real change (two seconds later) still reschedules
  n.sync([{ id: 1, at: 7000, title: 'Kamatis', body: 'x' }], { muted: false });
  await flush();
  assert.equal(names(p).filter((x) => x === 'schedule').length, 2);
});

test('each kind of alert uses its own sound channel', async () => {
  const p = fakePlugin();
  const n = createNotifier({ plugin: p });
  n.sync([
    { id: 1, at: 5000, title: 'Kamatis', body: 'a', kind: 'focus' },
    { id: 2, at: 9000, title: 'Kamatis', body: 'b', kind: 'break' },
  ], { muted: false });
  await flush();
  const notes = p.calls.find((c) => c[0] === 'schedule')[1].notifications;
  assert.deepEqual(notes.map((x) => x.channelId), ['kamatis-focus-done', 'kamatis-break-done']);
  const q = fakePlugin();
  const m = createNotifier({ plugin: q });
  m.sync([{ id: 1, at: 5000, title: 'Kamatis', body: 'a', kind: 'focus' }], { muted: true });
  await flush();
  assert.equal(q.calls.find((c) => c[0] === 'schedule')[1].notifications[0].channelId, 'kamatis-muted');
});

test('the sound files for the loud channels exist in the Android project', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  for (const f of ['kamatis_focus_done.wav', 'kamatis_break_done.wav'])
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'res', 'raw', f)), f);
});

function fakeSound(over) {
  const s = { calls: [], set(o) { s.calls.push(o); return Promise.resolve(); } };
  return Object.assign(s, over);
}

test('alarmSoundPlugin finds the plugin or returns null', () => {
  const plugin = {};
  assert.equal(alarmSoundPlugin({}), null);
  assert.equal(alarmSoundPlugin({ Capacitor: { isNativePlatform: () => false, Plugins: { KamatisAlarm: plugin } } }), null);
  assert.equal(alarmSoundPlugin({ Capacitor: { isNativePlatform: () => true, Plugins: { KamatisAlarm: plugin } } }), plugin);
  assert.equal(alarmSoundPlugin({ Capacitor: { isNativePlatform: () => true, registerPlugin: (n) => (n === 'KamatisAlarm' ? plugin : null) } }), plugin);
});

test('the alarm sound follows the plan: one set per change, with time and kind', async () => {
  const p = fakePlugin();
  const s = fakeSound();
  const n = createNotifier({ plugin: p, sound: s });
  const plan = [{ id: 1, at: 5000, title: 'Kamatis', body: 'a', kind: 'focus' }, { id: 2, at: 9000, title: 'Kamatis', body: 'b', kind: 'break' }];
  n.sync(plan, { muted: false });
  n.sync(plan, { muted: false });
  await flush();
  assert.deepEqual(s.calls, [{ alarms: [{ slot: 1, at: 5000, kind: 'focus' }, { slot: 2, at: 9000, kind: 'break' }] }]);
});

test('muted or empty plan clears the alarm sound', async () => {
  const p = fakePlugin();
  const s = fakeSound();
  const n = createNotifier({ plugin: p, sound: s });
  n.sync(A, { muted: true });
  n.sync([], { muted: true });
  await flush();
  assert.deepEqual(s.calls, [{ alarms: [] }, { alarms: [] }]);
});

test('a missing or failing alarm sound plugin changes nothing else', async () => {
  const p = fakePlugin();
  const n = createNotifier({ plugin: p, sound: { set() { throw new Error('no'); } } });
  n.sync(A, { muted: false });
  const n2 = createNotifier({ plugin: fakePlugin(), sound: { set() { return Promise.reject(new Error('no')); } } });
  n2.sync(A, { muted: false });
  await flush();
  assert.equal(names(p).filter((x) => x === 'schedule').length, 1);
  const n3 = createNotifier({ plugin: null, sound: fakeSound() });
  n3.sync(A, { muted: false });
});

test('the alarm sound still works when the notification plugin is missing', async () => {
  const s = fakeSound();
  const n = createNotifier({ plugin: null, sound: s });
  n.sync(A, { muted: false });
  await flush();
  assert.equal(s.calls.length, 1);
});

test('a first Start waits for the permission answer before scheduling', async () => {
  let answer;
  const p = fakePlugin({
    checkPermissions() { return Promise.resolve({ display: 'prompt' }); },
    requestPermissions() { p.calls.push(['requestPermissions']); return new Promise((r) => { answer = r; }); },
  });
  const n = createNotifier({ plugin: p });
  n.askOnce();
  n.sync(A, { muted: false });
  await flush();
  assert.equal(names(p).filter((x) => x === 'schedule').length, 0, 'not before the answer');
  answer({ display: 'granted' });
  await flush();
  assert.equal(names(p).filter((x) => x === 'schedule').length, 1, 'right after the answer');
});

test('the muted channel is high importance so the alert shows, but has no vibration and no sound', async () => {
  const p = fakePlugin();
  createNotifier({ plugin: p }).sync(A, { muted: true });
  await flush();
  const ch = p.calls.filter((c) => c[0] === 'createChannel').map((c) => c[1]).find((c) => c.id === 'kamatis-muted');
  assert.equal(ch.importance, 4);
  assert.equal(ch.vibration, false);
  assert.ok(!ch.sound || ch.sound === '', 'no sound file');
});

test('state reports the permission without asking', async () => {
  const mk = (display) => createNotifier({ plugin: fakePlugin({ checkPermissions() { return Promise.resolve({ display }); } }) });
  assert.equal(await mk('granted').state(), 'granted');
  assert.equal(await mk('denied').state(), 'denied');
  assert.equal(await mk('prompt').state(), 'prompt');
  assert.equal(await mk('prompt-with-rationale').state(), 'prompt');
  assert.equal(await mk('what').state(), 'unknown');
  assert.equal(await createNotifier({ plugin: null }).state(), 'unknown');
  const p = fakePlugin();
  await createNotifier({ plugin: p }).state();
  assert.equal(names(p).includes('requestPermissions'), false);
  assert.equal(await createNotifier({ plugin: { checkPermissions() { return Promise.reject(new Error('no')); } } }).state(), 'unknown');
});

test('the offer is made only while the question is still open and we have not asked yet', () => {
  assert.equal(shouldOfferNotifications('prompt', false), true);
  assert.equal(shouldOfferNotifications('prompt', true), false);
  assert.equal(shouldOfferNotifications('granted', false), false);
  assert.equal(shouldOfferNotifications('denied', false), false);
  assert.equal(shouldOfferNotifications('unknown', false), false);
});
