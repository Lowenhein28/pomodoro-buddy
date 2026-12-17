// Phone alerts for the Android app. On the website none of this does anything.
// planAlerts says which alerts should exist; the notifier keeps Android's list in step with it.
(function (root) {
  const ALERT_TEXT = {
    tl: { focus: 'Focus tapos na. Break muna!', break: 'Break over. Balik trabaho.' },
    en: { focus: 'Focus done. Take your break!', break: "Break's over. Back to it." },
  };
  // The loud channels only show the notification and vibrate. MainActivity makes them silent, because
  // the tune comes from KamatisAlarm (see alarmSoundPlugin).
  const CHANNEL_BY_KIND = { focus: 'kamatis-focus-done', break: 'kamatis-break-done' };
  const CHANNEL_QUIET = 'kamatis-muted';

  // key = the phase that just ended; short and long breaks both read "break".
  const kindOf = (phase) => (phase === 'focus' ? 'focus' : 'break');
  function textFor(lang, phase) {
    const t = ALERT_TEXT[lang] || ALERT_TEXT.en;
    return t[kindOf(phase)];
  }

  function planAlerts({ state, now, durations, auto, lang }) {
    if (!state || state.status !== 'running') return [];
    const first = now + state.remainingMs;
    const alerts = [{ id: 1, at: first, title: 'Kamatis', body: textFor(lang, state.phase), kind: kindOf(state.phase) }];
    if (auto) {
      let nextPhase;
      let nextMin;
      if (state.phase === 'focus') {
        nextPhase = state.round >= durations.roundsBeforeLong ? 'long' : 'short';
        nextMin = nextPhase === 'long' ? durations.longMin : durations.shortMin;
      } else {
        nextPhase = 'focus';
        nextMin = durations.focusMin;
      }
      alerts.push({ id: 2, at: first + nextMin * 60000, title: 'Kamatis', body: textFor(lang, nextPhase), kind: kindOf(nextPhase) });
    }
    return alerts;
  }

  function isNativeApp(r) {
    return !!(r && r.Capacitor && typeof r.Capacitor.isNativePlatform === 'function' && r.Capacitor.isNativePlatform());
  }

  function localNotificationsPlugin(r) {
    if (!isNativeApp(r)) return null;
    const cap = r.Capacitor;
    if (cap.Plugins && cap.Plugins.LocalNotifications) return cap.Plugins.LocalNotifications;
    if (typeof cap.registerPlugin === 'function') {
      try { return cap.registerPlugin('LocalNotifications') || null; } catch (e) { return null; }
    }
    return null;
  }

  // The alarm sound is played by the app's own native code (KamatisAlarm), on the alarm volume, so it
  // rings on silent and vibrate like an alarm clock. The notification itself is shown by the plugin.
  function alarmSoundPlugin(r) {
    if (!isNativeApp(r)) return null;
    const cap = r.Capacitor;
    if (cap.Plugins && cap.Plugins.KamatisAlarm) return cap.Plugins.KamatisAlarm;
    if (typeof cap.registerPlugin === 'function') {
      try { return cap.registerPlugin('KamatisAlarm') || null; } catch (e) { return null; }
    }
    return null;
  }

  function createNotifier({ plugin, sound = null, asked = false, onAsked = () => {} }) {
    let last = null; // what was last sent: { muted, alerts }
    let channelsReady = null;
    // Every alert gets a new number. Cancelling a number also removes a notification that is already
    // showing, so a number that may have fired must never be cancelled or reused.
    let nextId = (Date.now() % 1000000000) + 1;
    let askedBefore = asked;
    // While the permission question is open, scheduling waits. Android refuses alerts until it is answered.
    let gate = Promise.resolve();

    // Every plugin call goes through here so a missing or broken plugin never throws.
    function call(name, arg) {
      try {
        return Promise.resolve(plugin[name](arg)).catch(() => undefined);
      } catch (e) {
        return Promise.resolve(undefined);
      }
    }

    function makeChannels() {
      if (!channelsReady) {
        channelsReady = Promise.all([
          call('createChannel', { id: CHANNEL_BY_KIND.focus, name: 'Focus done', importance: 4, vibration: true }),
          call('createChannel', { id: CHANNEL_BY_KIND.break, name: 'Break over', importance: 4, vibration: true }),
          call('createChannel', { id: CHANNEL_QUIET, name: 'Muted session alerts', importance: 4, vibration: false }),
        ]);
      }
      return channelsReady;
    }

    // The end time is worked out from the clock on every tick and drifts by a few milliseconds.
    // Only a real change (more than half a second) should replace the alarm.
    function same(a, b) {
      return !!a && a.muted === b.muted && a.alerts.length === b.alerts.length
        && a.alerts.every((x, i) => x.id === b.alerts[i].id && x.body === b.alerts[i].body
          && Math.abs(x.at - b.alerts[i].at) <= 500);
    }

    function sync(alerts, { muted } = {}) {
      if (!plugin && !sound) return;
      if (same(last, { muted: !!muted, alerts })) return;
      last = { muted: !!muted, alerts };
      if (sound) {
        const alarms = muted ? [] : alerts.map((a, i) => ({ slot: i + 1, at: a.at, kind: a.kind }));
        try { Promise.resolve(sound.set({ alarms })).catch(() => undefined); } catch (e) { /* no alarm sound, notification still works */ }
      }
      if (!plugin) return undefined;
      const chain = makeChannels()
        .then(() => call('getPending'))
        .then((res) => {
          // Only alarms still waiting are cancelled. One that already went off is left alone.
          const waiting = res && Array.isArray(res.notifications) ? res.notifications.map((n) => ({ id: n.id })) : [];
          return waiting.length ? call('cancel', { notifications: waiting }) : undefined;
        })
        .then(() => gate)
        .then(() => {
          if (!alerts.length) return undefined;
          return call('schedule', {
            notifications: alerts.map((a) => ({
              id: nextId++,
              title: a.title,
              body: a.body,
              channelId: muted ? CHANNEL_QUIET : (CHANNEL_BY_KIND[a.kind] || CHANNEL_BY_KIND.focus),
              schedule: { at: new Date(a.at), allowWhileIdle: true },
            })),
          });
        });
      return chain;
    }

    function askOnce() {
      const answer = ask();
      gate = answer.then(() => undefined, () => undefined);
      return answer;
    }

    async function ask() {
      if (!plugin) return false;
      const status = await call('checkPermissions');
      const display = status && status.display;
      if (display === 'granted') return true;
      if (!askedBefore && typeof display === 'string' && display.indexOf('prompt') === 0) {
        askedBefore = true;
        try { onAsked(); } catch (e) { /* saving the flag must not block the question */ }
        const res = await call('requestPermissions');
        return !!res && res.display === 'granted';
      }
      return false;
    }

    // The permission as it is now, without asking: 'granted', 'denied', 'prompt' (not answered) or 'unknown'.
    async function state() {
      if (!plugin) return 'unknown';
      const res = await call('checkPermissions');
      const d = res && res.display;
      if (d === 'granted' || d === 'denied') return d;
      return typeof d === 'string' && d.indexOf('prompt') === 0 ? 'prompt' : 'unknown';
    }

    return { sync, askOnce, state };
  }

  // Kamatis offers to ask only while the question is still open and he has not asked before.
  function shouldOfferNotifications(state, asked) {
    return state === 'prompt' && !asked;
  }

  const api = { shouldOfferNotifications, ALERT_TEXT, planAlerts, isNativeApp, localNotificationsPlugin, alarmSoundPlugin, createNotifier };
  root.PB = Object.assign(root.PB || {}, api);
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
