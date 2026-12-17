(function (root) {
  'use strict';

  const KEY = 'pomodoro-buddy-v1';
  let buddy = null;

  // All dialogue goes through here. For AI replies later, keep buddy.react for the stats and
  // the choice of situation, and replace only where the line text comes from.
  function say(event) { return buddy ? buddy.react(event) : null; }

  function load() {
    try {
      const saved = JSON.parse(root.localStorage.getItem(KEY));
      if (saved && typeof saved === 'object') return saved;
    } catch (e) { /* missing or corrupt: use defaults */ }
    return {};
  }

  function start() {
    const PB = root.PB;
    const doc = root.document;
    const $ = (id) => doc.getElementById(id);
    const el = {
      bubble: $('bubble'), face: $('face'), time: $('time'), mode: $('mode'),
      main: $('btn-main'), skip: $('btn-skip'), comebacks: $('comebacks'), stats: $('stats'),
      mute: $('btn-mute'), settings: $('btn-settings'), dialog: $('settings'),
      form: $('settings-form'), spicy: $('set-spicy'), auto: $('set-auto'), lang: $('set-lang'),
      cancel: $('btn-cancel'), reset: $('btn-reset'),
      tabs: { focus: $('tab-focus'), short: $('tab-short'), long: $('tab-long') },
      inputs: {
        focusMin: $('set-focus'), shortMin: $('set-short'),
        longMin: $('set-long'), roundsBeforeLong: $('set-rounds'),
      },
    };

    const saved = load();
    const durations = PB.clampDurations(saved.durations);
    let muted = saved.muted === true;
    let spicy = saved.spicy !== false; // mild curse words, on unless switched off
    let auto = saved.auto === true;    // start the next timer by itself, off unless switched on
    let lang = PB.normalizeLang(saved.lang); // 'auto' picks Taglish or English from the device
    const env = PB.deviceEnv();
    const spoken = () => PB.resolveLang(lang, env);
    const timer = PB.createTimer({ now: Date.now, durations, auto: () => auto });
    buddy = PB.createBuddy({
      stats: PB.normalizeStats(saved.stats),
      spicy: () => spicy,
      lines: () => (spoken() === 'en' ? PB.LINES_EN : PB.LINES),
    });
    PB.say = say;
    const sound = PB.createSound();
    sound.setMuted(muted);
    // Phone alerts: only in the Android app. On the website the notifier has no plugin and does nothing.
    const native = PB.isNativeApp(root);
    let notifyAsked = saved.notifyAsked === true;
    let notifyTold = saved.notifyTold === true; // Kamatis already said the notifications are off
    const notifier = PB.createNotifier({
      plugin: native ? PB.localNotificationsPlugin(root) : null,
      sound: native ? PB.alarmSoundPlugin(root) : null,
      asked: notifyAsked,
      onAsked: () => { notifyAsked = true; save(); },
    });

    function save() {
      try {
        root.localStorage.setItem(KEY, JSON.stringify({ durations, stats: buddy.getStats(), muted, spicy, auto, lang, notifyAsked, notifyTold }));
      } catch (e) { /* storage may be blocked */ }
    }

    function clearComebacks() { el.comebacks.textContent = ''; }

    // So screen readers pronounce Kamatis in the right language.
    function applyLang() {
      el.bubble.lang = spoken();
      el.comebacks.lang = spoken();
    }

    function restingMood() {
      const s = timer.getState();
      return s.status === 'running' && s.phase === 'focus' ? 'focused' : 'idle';
    }

    function show(reaction) {
      clearComebacks();
      el.bubble.textContent = reaction.text;
      PB.renderFace(el.face, reaction.mood);
      for (const c of reaction.comebacks) {
        const b = doc.createElement('button');
        b.type = 'button';
        b.textContent = c.label;
        b.addEventListener('click', () => {
          const r = buddy.clapBack(c);
          el.bubble.textContent = r.text;
          PB.renderFace(el.face, r.mood);
          clearComebacks();
          save();
          el.main.focus();
        });
        el.comebacks.appendChild(b);
      }
    }

    // After a refusal Kamatis says so once, because without the permission no alarm can show.
    function tellIfOff() {
      return notifier.state().then((st) => {
        if (st !== 'granted' && st !== 'unknown' && notifyAsked && !notifyTold) {
          notifyTold = true;
          save();
          clearComebacks();
          el.bubble.textContent = PB.UI_TEXT[spoken()].notifyOff;
          PB.renderFace(el.face, 'sleepy');
        }
      });
    }
    // Android app only. On open, ask for the notification permission straight away (once).
    function askForNotifications() {
      notifier.state().then((st) => {
        if (PB.shouldOfferNotifications(st, notifyAsked)) notifier.askOnce().then(tellIfOff);
      });
    }

    // Every event goes to the buddy (so stats stay right), but only the last reaction
    // is shown and one sound plays, so a long sleep catches up with a single bubble.
    function run(events) {
      let last = null;
      let tone = null;
      for (const e of events) {
        const reaction = PB.say(e);
        if (reaction) last = reaction;
        if (e.type === 'focusDone' || e.type === 'breakDone') tone = e.type;
      }
      if (last) {
        show(last);
        sound.play(tone || (last.comebacks.length ? 'roast' : 'praise'));
      } else {
        if (events.length) PB.renderFace(el.face, restingMood());
        if (tone) sound.play(tone);
      }
      if (events.length) save();
      schedule();
      render();
    }

    // Browsers slow the 250ms interval in a hidden tab, so also wake up exactly when the next
    // thing is due (end of the phase, or the next overtime mark).
    let wake = null;
    function schedule() {
      root.clearTimeout(wake);
      wake = null;
      const s = timer.getState();
      let delay = null;
      if (s.status === 'running') {
        delay = s.remainingMs;
      } else if (s.status === 'overtime') {
        const mark = PB.OVERTIME_MARKS.find((m) => m * 60000 > s.overtimeMs);
        if (mark) delay = mark * 60000 - s.overtimeMs;
      }
      if (delay !== null) wake = root.setTimeout(tickAll, delay + 30);
      notifier.sync(PB.planAlerts({ state: s, now: Date.now(), durations, auto, lang: spoken() }), { muted });
    }

    // Drain the clock: one tick makes one phase change, a long sleep needs several.
    function tickAll() {
      const events = [];
      for (let i = 0; i < 20; i++) {
        const batch = timer.tick();
        if (!batch.length) break;
        events.push(...batch);
      }
      run(events);
    }

    function pad(n) { return String(n).padStart(2, '0'); }
    function clock(ms, round) {
      const total = round(ms / 1000);
      return pad(Math.floor(total / 60)) + ':' + pad(total % 60);
    }

    function render() {
      const s = timer.getState();
      const over = s.status === 'overtime';
      const isBreak = s.phase !== 'focus';
      const text = over ? '+' + clock(s.overtimeMs, Math.floor) : clock(s.remainingMs, Math.ceil);
      el.time.textContent = text;
      el.time.classList.toggle('over', over);
      const paused = s.status === 'paused';
      el.mode.textContent = (over ? (isBreak ? 'Break is over' : 'Focus is over · take a break')
        : s.phase === 'focus' ? 'Focus · round ' + s.round
        : s.phase === 'short' ? 'Short break' : 'Long break') + (paused ? ' · Paused' : '');
      doc.title = over ? text + (isBreak ? ' · Break over' : ' · Focus over') : s.status === 'idle' ? 'Kamatis Pomodoro'
        : paused ? text + ' · Paused'
        : text + ' · ' + (isBreak ? 'Break' : 'Focus');
      el.main.textContent = { idle: 'Start', running: 'Pause', paused: 'Resume',
        overtime: isBreak ? 'Start focus' : 'Start break' }[s.status];
      el.skip.hidden = s.status === 'idle' || over;
      for (const p of Object.keys(el.tabs)) el.tabs[p].setAttribute('aria-pressed', String(p === s.phase));
      const st = buddy.getStats();
      el.stats.hidden = st.roundsToday < 1;
      el.stats.textContent = st.roundsToday + (st.roundsToday === 1 ? ' round' : ' rounds') +
        ' today · ' + st.dayStreak + ' day streak';
      el.mute.textContent = muted ? 'Unmute' : 'Mute';
      el.mute.setAttribute('aria-pressed', String(muted));
    }

    el.main.addEventListener('click', () => {
      const s = timer.getState();
      if (s.status !== 'running') notifier.askOnce().then(tellIfOff);
      run(s.status === 'running' ? timer.pause() : s.status === 'paused' ? timer.resume() : timer.start());
    });
    el.skip.addEventListener('click', () => run(timer.skip()));
    for (const p of Object.keys(el.tabs)) {
      el.tabs[p].addEventListener('click', () => run(timer.select(p)));
    }
    el.mute.addEventListener('click', () => {
      muted = !muted;
      sound.setMuted(muted);
      save();
      schedule();
      render();
    });

    function fillInputs() {
      for (const k of Object.keys(el.inputs)) el.inputs[k].value = durations[k];
      el.spicy.checked = spicy;
      el.auto.checked = auto;
      el.lang.value = lang;
    }
    el.settings.addEventListener('click', () => { fillInputs(); el.dialog.showModal(); });
    el.cancel.addEventListener('click', () => el.dialog.close());
    el.form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const raw = {};
      for (const k of Object.keys(el.inputs)) raw[k] = el.inputs[k].value;
      Object.assign(durations, PB.clampDurations(raw));
      timer.setDurations(durations);
      spicy = el.spicy.checked;
      auto = el.auto.checked;
      const before = spoken();
      lang = PB.normalizeLang(el.lang.value);
      if (spoken() !== before) {
        applyLang();
        const hi = buddy.greet();
        if (hi) show(hi); else el.bubble.textContent = PB.UI_TEXT[spoken()].greeting;
      }
      fillInputs();
      save();
      schedule();
      render();
      el.dialog.close();
    });
    el.reset.addEventListener('click', () => {
      if (!root.confirm(PB.UI_TEXT[spoken()].reset)) return;
      try { root.localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
      root.location.reload();
    });

    applyLang();
    // Opener: at most once a day, so the real Start press stays quiet afterwards.
    const opener = PB.say({ type: 'focusStart', round: 1 });
    if (opener && opener.text) {
      show(opener);
    } else {
      el.bubble.textContent = PB.UI_TEXT[spoken()].greeting;
    }
    save();
    render();
    if (native) askForNotifications();

    root.setInterval(() => tickAll(), 250);
    doc.addEventListener('visibilitychange', () => {
      if (!doc.hidden) tickAll();
    });

    // Install and offline support. Browsers only allow it on a real web address, not file://.
    const nav = root.navigator;
    if (!native && nav && 'serviceWorker' in nav && /^https?:$/.test(root.location.protocol)) {
      nav.serviceWorker.register('sw.js').catch(() => { /* still works, just not offline */ });
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', start);
  }
  if (typeof module !== 'undefined') module.exports = {};
})(typeof window !== 'undefined' ? window : globalThis);
