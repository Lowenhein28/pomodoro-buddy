// Phone alerts for the Android app. On the website none of this does anything.
// planAlerts says which alerts should exist; the notifier keeps Android's list in step with it.
(function (root) {
  const ALERT_TEXT = {
    tl: { focus: 'Focus tapos na. Break muna!', break: 'Break over. Balik trabaho.' },
    en: { focus: 'Focus done. Take your break!', break: "Break's over. Back to it." },
  };
  const CHANNEL_LOUD = 'kamatis-alerts';
  const CHANNEL_QUIET = 'kamatis-quiet';

  // key = the phase that just ended; short and long breaks both read "break".
  function textFor(lang, phase) {
    const t = ALERT_TEXT[lang] || ALERT_TEXT.en;
    return phase === 'focus' ? t.focus : t.break;
  }

  function planAlerts({ state, now, durations, auto, lang }) {
    if (!state || state.status !== 'running') return [];
    const first = now + state.remainingMs;
    const alerts = [{ id: 1, at: first, title: 'Kamatis', body: textFor(lang, state.phase) }];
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
      alerts.push({ id: 2, at: first + nextMin * 60000, title: 'Kamatis', body: textFor(lang, nextPhase) });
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

  function createNotifier({ plugin, asked = false, onAsked = () => {} }) {
    let lastKey = null;
    let channelsReady = null;
    let askedBefore = asked;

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
          call('createChannel', { id: CHANNEL_LOUD, name: 'Session alerts', importance: 4, vibration: true }),
          call('createChannel', { id: CHANNEL_QUIET, name: 'Quiet session alerts', importance: 3, vibration: false, sound: '' }),
        ]);
      }
      return channelsReady;
    }

    function sync(alerts, { muted } = {}) {
      if (!plugin) return;
      const key = JSON.stringify([!!muted, alerts.map((a) => [a.id, a.at, a.body])]);
      if (key === lastKey) return;
      lastKey = key;
      const channelId = muted ? CHANNEL_QUIET : CHANNEL_LOUD;
      const chain = makeChannels()
        .then(() => call('cancel', { notifications: [{ id: 1 }, { id: 2 }] }))
        .then(() => {
          if (!alerts.length) return undefined;
          return call('schedule', {
            notifications: alerts.map((a) => ({
              id: a.id,
              title: a.title,
              body: a.body,
              channelId,
              schedule: { at: new Date(a.at), allowWhileIdle: true },
            })),
          });
        });
      return chain;
    }

    async function askOnce() {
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

    return { sync, askOnce };
  }

  const api = { ALERT_TEXT, planAlerts, isNativeApp, localNotificationsPlugin, createNotifier };
  root.PB = Object.assign(root.PB || {}, api);
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
