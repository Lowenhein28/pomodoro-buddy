(function (root) {
  'use strict';

  // Text outside the line sets that still follows Kamatis's language.
  const UI_TEXT = {
    tl: {
      greeting: 'Tara, trabaho na.',
      reset: 'Burahin lahat? Pati settings at streak mo, balik sa umpisa.',
      notifyOff: 'Naka-off ang notifications, kaya di kita makakalabit. I-on mo sa settings ng phone.',
    },
    en: {
      greeting: 'Alright. Let\'s get to work.',
      reset: 'Erase everything? Your settings and streak go back to zero.',
      notifyOff: "Notifications are off, so I can't nudge you. Turn them on in your phone's settings.",
    },
  };

  // Runs on the device only. Nothing about the visitor is sent anywhere.
  function detectLang(env) {
    const e = env || {};
    if (e.timeZone === 'Asia/Manila') return 'tl';
    for (const l of Array.isArray(e.languages) ? e.languages : []) {
      if (typeof l !== 'string') continue;
      const s = l.toLowerCase();
      if (s.startsWith('fil') || s.startsWith('tl') || s === 'en-ph') return 'tl';
    }
    return 'en';
  }

  function normalizeLang(v) {
    return v === 'tl' || v === 'en' ? v : 'auto';
  }

  function resolveLang(setting, env) {
    const s = normalizeLang(setting);
    return s === 'auto' ? detectLang(env) : s;
  }

  function deviceEnv() {
    let timeZone = null;
    try { timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { /* unknown */ }
    const nav = root.navigator || {};
    const languages = Array.isArray(nav.languages) && nav.languages.length ? nav.languages
      : nav.language ? [nav.language] : [];
    return { timeZone, languages };
  }

  const api = { UI_TEXT, detectLang, normalizeLang, resolveLang, deviceEnv };
  root.PB = Object.assign(root.PB || {}, api);
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
