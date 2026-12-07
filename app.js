(function (root) {
  'use strict';

  const KEY = 'pomodoro-buddy-v1';
  const FALLBACK_GREETING = 'Tara, trabaho na.';
  let buddy = null;

  // The single place that asks the buddy for a reaction. Swap point for AI later.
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
      save: $('btn-save'), cancel: $('btn-cancel'), reset: $('btn-reset'),
      inputs: {
        focusMin: $('set-focus'), shortMin: $('set-short'),
        longMin: $('set-long'), roundsBeforeLong: $('set-rounds'),
      },
    };

    const saved = load();
    const durations = PB.clampDurations(saved.durations);
    let muted = saved.muted === true;
    const timer = PB.createTimer({ now: Date.now, durations });
    buddy = PB.createBuddy({ stats: PB.normalizeStats(saved.stats) });
    PB.say = say;
    const sound = PB.createSound();
    sound.setMuted(muted);

    function save() {
      try {
        root.localStorage.setItem(KEY, JSON.stringify({ durations, stats: buddy.getStats(), muted }));
      } catch (e) { /* storage may be blocked */ }
    }

    function clearComebacks() { el.comebacks.textContent = ''; }

    function restingMood() {
      const s = timer.getState();
      return s.status === 'running' && s.phase === 'focus' ? 'focused' : 'idle';
    }

    function handle(event) {
      const reaction = PB.say(event);
      clearComebacks();
      if (reaction) {
        el.bubble.textContent = reaction.text;
        PB.renderFace(el.face, reaction.mood);
        for (const c of reaction.comebacks) {
          const b = doc.createElement('button');
          b.type = 'button';
          b.textContent = c.label;
          b.addEventListener('click', () => {
            el.bubble.textContent = c.reply;
            PB.renderFace(el.face, c.mood);
            clearComebacks();
          });
          el.comebacks.appendChild(b);
        }
        sound.play(reaction.comebacks.length ? 'roast' : 'praise');
      }
      if (event.type === 'focusDone') sound.play('focusDone');
      if (event.type === 'breakDone') sound.play('breakDone');
      save();
      return !!reaction;
    }

    // A batch can hold a reaction followed by a quiet event (focusDone, then breakStart).
    // The face rests only when nothing in the batch spoke, so a proud face is not wiped.
    function run(events) {
      let spoke = false;
      for (const e of events) spoke = handle(e) || spoke;
      if (events.length && !spoke) PB.renderFace(el.face, restingMood());
      render();
    }

    function pad(n) { return String(n).padStart(2, '0'); }
    function clock(ms) {
      const total = Math.ceil(ms / 1000);
      return pad(Math.floor(total / 60)) + ':' + pad(total % 60);
    }

    function render() {
      const s = timer.getState();
      const over = s.status === 'overtime';
      const isBreak = s.phase !== 'focus';
      const text = over ? '+' + clock(s.overtimeMs) : clock(s.remainingMs);
      el.time.textContent = text;
      el.time.classList.toggle('over', over);
      el.mode.textContent = over ? 'Break is over'
        : s.phase === 'focus' ? 'Focus · round ' + s.round
        : s.phase === 'short' ? 'Short break' : 'Long break';
      doc.title = over ? text + ' · Break over' : s.status === 'idle' ? 'Pomodoro Buddy'
        : text + ' · ' + (isBreak ? 'Break' : 'Focus');
      el.main.textContent = { idle: 'Start', running: 'Pause', paused: 'Resume', overtime: 'Start focus' }[s.status];
      el.skip.hidden = s.status === 'idle' || over;
      const st = buddy.getStats();
      el.stats.hidden = st.roundsToday < 1;
      el.stats.textContent = st.roundsToday + (st.roundsToday === 1 ? ' round' : ' rounds') +
        ' today · ' + st.dayStreak + ' day streak';
      el.mute.textContent = muted ? 'Unmute' : 'Mute';
      el.mute.setAttribute('aria-pressed', String(muted));
    }

    el.main.addEventListener('click', () => {
      const s = timer.getState();
      run(s.status === 'running' ? timer.pause() : s.status === 'paused' ? timer.resume() : timer.start());
    });
    el.skip.addEventListener('click', () => run(timer.skip()));
    el.mute.addEventListener('click', () => {
      muted = !muted;
      sound.setMuted(muted);
      save();
      render();
    });

    function fillInputs() {
      for (const k of Object.keys(el.inputs)) el.inputs[k].value = durations[k];
    }
    el.settings.addEventListener('click', () => { fillInputs(); el.dialog.showModal(); });
    el.cancel.addEventListener('click', () => el.dialog.close());
    el.save.addEventListener('click', () => {
      const raw = {};
      for (const k of Object.keys(el.inputs)) raw[k] = el.inputs[k].value;
      Object.assign(durations, PB.clampDurations(raw));
      timer.setDurations(durations);
      fillInputs();
      save();
      render();
      el.dialog.close();
    });
    el.reset.addEventListener('click', () => {
      if (!root.confirm('Burahin lahat ng record mo?')) return;
      try { root.localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
      root.location.reload();
    });

    // Opener: at most once a day, so the real Start press stays quiet afterwards.
    const opener = PB.say({ type: 'focusStart', round: 1 });
    if (opener && opener.text) {
      el.bubble.textContent = opener.text;
      PB.renderFace(el.face, opener.mood);
    } else {
      el.bubble.textContent = FALLBACK_GREETING;
    }
    save();
    render();

    root.setInterval(() => run(timer.tick()), 250);
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', start);
  }
  if (typeof module !== 'undefined') module.exports = {};
})(typeof window !== 'undefined' ? window : globalThis);
