(function (root) {
  'use strict';

  const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
  const DAY_MS = 86400000;
  const COMEBACKS_SHOWN = 3;
  const NO_REPEAT = 3; // a line stays out of its situation's pool for this many turns
  const MARKS = [1, 5, 15, 30]; // overtime minutes that have their own lines

  function count(v) {
    return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
  }

  function dayOrNull(v) {
    if (typeof v !== 'string' || !DAY_RE.test(v)) return null;
    return Number.isNaN(Date.parse(v + 'T00:00:00Z')) ? null : v;
  }

  function normalizeStats(raw) {
    const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    return {
      day: dayOrNull(r.day),
      roundsToday: count(r.roundsToday),
      cleanStreakToday: count(r.cleanStreakToday),
      dayStreak: count(r.dayStreak),
      lastRoundDay: dayOrNull(r.lastRoundDay),
      skipsInRow: count(r.skipsInRow),
      openerDay: dayOrNull(r.openerDay),
      lateDay: dayOrNull(r.lateDay),
      promisesToday: count(r.promisesToday),
    };
  }

  function dayString(date) {
    const p = (n) => String(n).padStart(2, '0');
    return date.getFullYear() + '-' + p(date.getMonth() + 1) + '-' + p(date.getDate());
  }

  // Whole days from a to b (both YYYY-MM-DD). Negative when a is after b.
  function daysBetween(a, b) {
    return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / DAY_MS);
  }

  function defaultLines() {
    if (root.PB && root.PB.LINES) return root.PB.LINES;
    if (typeof require === 'function') return require('./lines.js').LINES;
    return {};
  }

  function createBuddy(opts) {
    const o = opts || {};
    // An object, or a function returning one so the language can switch while the page is open.
    const fixed = o.lines || defaultLines();
    const getLines = typeof o.lines === 'function' ? o.lines : () => fixed;
    const random = o.random || Math.random;
    const now = o.now || (() => new Date());
    // A function, so the setting can be switched while the page is open.
    const spicy = typeof o.spicy === 'function' ? o.spicy : () => false;
    const stats = normalizeStats(o.stats);
    const recent = {}; // situation -> lines said lately, newest last
    let lastType = null;

    function speak(situation, n) {
      const entry = (getLines() || {})[situation];
      if (!entry || !entry.lines || !entry.lines.length) return null;
      const all = spicy() && entry.spicy ? entry.lines.concat(entry.spicy) : entry.lines;
      const said = recent[situation] || (recent[situation] = []);
      // Skip the last few lines, but always leave at least one to pick from.
      const avoid = said.slice(-Math.min(NO_REPEAT, all.length - 1));
      let pool = all.filter((l) => !avoid.includes(l));
      if (!pool.length) pool = all;
      const i = Math.min(Math.floor(random() * pool.length), pool.length - 1);
      const text = pool[i].replace(/\{n\}/g, String(n));
      said.push(pool[i]);
      if (said.length > NO_REPEAT) said.shift();
      return { text, mood: entry.mood, comebacks: pickComebacks(entry.comebacks || []) };
    }

    // Up to 3 clap-backs, drawn at random so the choices change from roast to roast.
    function pickComebacks(list) {
      const a = list.map((c) => ({ ...c }));
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.min(i, Math.floor(random() * (i + 1)));
        const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
      }
      return a.slice(0, COMEBACKS_SHOWN);
    }

    // Daily counters start over on a new day.
    function rollDay(today) {
      if (stats.day === today) return;
      stats.roundsToday = 0;
      stats.cleanStreakToday = 0;
      stats.skipsInRow = 0;
      stats.promisesToday = 0;
      stats.day = today;
    }

    // The user tapped a clap-back. "Last na" promises are counted for the day and fill {n}.
    function clapBack(c) {
      if (!c.promise) return { text: c.reply, mood: c.mood };
      rollDay(dayString(now()));
      stats.promisesToday++;
      return { text: c.reply.replace(/\{n\}/g, String(stats.promisesToday)), mood: c.mood };
    }

    function react(event) {
      if (!event || typeof event !== 'object') return null;
      const date = now();
      const today = dayString(date);
      // One night = one key: the local date 5 hours ago (23:30 and 00:30 share it).
      const night = dayString(new Date(date.getTime() - 5 * 3600000));
      const prev = lastType;
      lastType = event.type;
      rollDay(today);

      switch (event.type) {
        case 'focusStart': {
          const h = date.getHours();
          if ((h === 23 || h <= 4) && stats.lateDay !== night) {
            stats.lateDay = night;
            return speak('late', 0);
          }
          if (stats.openerDay === today) return null;
          if (stats.lastRoundDay) {
            const away = daysBetween(stats.lastRoundDay, today);
            if (away >= 3) {
              stats.openerDay = today;
              return speak('welcomeBack', away);
            }
          }
          if (event.round === 1 && stats.roundsToday === 0) {
            stats.openerDay = today;
            return speak('greeting', 0);
          }
          return null;
        }
        case 'pause':
          if (event.phase === 'focus' && (event.count === 3 || event.count === 6)) return speak('pauseALot', event.count);
          return null;
        case 'focusDone': {
          stats.roundsToday++;
          stats.cleanStreakToday++;
          if (stats.lastRoundDay !== today) {
            const gap = stats.lastRoundDay ? daysBetween(stats.lastRoundDay, today) : 0;
            stats.dayStreak = gap === 1 ? stats.dayStreak + 1 : 1;
          } else if (stats.dayStreak < 1) {
            stats.dayStreak = 1;
          }
          stats.lastRoundDay = today;
          if (stats.roundsToday === 1 && stats.dayStreak >= 2) return speak('dayStreak', stats.dayStreak);
          if (stats.cleanStreakToday >= 3) return speak('streak', stats.cleanStreakToday);
          if (event.pauses === 0) return speak('cleanRound', 0);
          return speak('focusDone', event.pauses);
        }
        case 'breakStart':
          // Praise only a long break that follows a finished round.
          if (prev === 'focusSkipped' || event.earned === false) return null;
          return event.phase === 'long' ? speak('longBreak', 0) : null;
        case 'breakDone':
          stats.skipsInRow = 0;
          return speak('breakDone', 0);
        case 'breakSkipped':
          stats.skipsInRow++;
          stats.cleanStreakToday = 0;
          return speak(stats.skipsInRow >= 2 ? 'breakSkippedAgain' : 'breakSkipped', stats.skipsInRow);
        case 'focusSkipped':
          return speak('focusSkipped', 0);
        case 'overtime':
          // Past the end of focus = still working (overwork). Past the end of a break = overtime.
          if (MARKS.includes(event.minutes)) {
            return speak((event.phase === 'focus' ? 'overwork' : 'overtime') + event.minutes, event.minutes);
          }
          return null;
        default:
          return null;
      }
    }

    // A greeting on demand (after a language switch). Leaves the stats alone.
    function greet() { return speak('greeting', 0); }

    return { react, clapBack, greet, getStats: () => ({ ...stats }) };
  }

  const api = { normalizeStats, createBuddy };
  root.PB = Object.assign(root.PB || {}, api);
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
