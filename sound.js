(function (root) {
  'use strict';

  // Each sound is a list of [frequencyHz, startSec, lengthSec].
  const VOLUME = 0.12;        // small reaction blips, under a second
  const ALARM_VOLUME = 0.3;   // end-of-timer alarms, about 3 seconds

  // Play a short phrase several times in a row, like a ringing alarm.
  function ring(phrase, times, every) {
    const notes = [];
    for (let i = 0; i < times; i++) {
      for (const [freq, start, len] of phrase) notes.push([freq, start + i * every, len]);
    }
    return notes;
  }

  const TUNES = {
    focusDone: { volume: ALARM_VOLUME, wave: 'triangle',
      notes: ring([[784, 0, 0.16], [988, 0.18, 0.16], [1175, 0.36, 0.3]], 4, 0.8) },
    breakDone: { volume: ALARM_VOLUME, wave: 'triangle',
      notes: ring([[880, 0, 0.14], [880, 0.2, 0.14], [660, 0.4, 0.3]], 4, 0.8) },
    roast: { volume: VOLUME, wave: 'sine', notes: [[330, 0, 0.12], [262, 0.12, 0.2]] },
    praise: { volume: VOLUME, wave: 'sine', notes: [[660, 0, 0.1], [880, 0.09, 0.16]] },
  };

  function createSound() {
    let ctx = null;
    let muted = false;

    function context() {
      if (ctx) return ctx;
      const Ctor = root.AudioContext || root.webkitAudioContext;
      if (!Ctor) return null;
      try { ctx = new Ctor(); } catch (e) { ctx = null; }
      return ctx;
    }

    function play(kind) {
      const tune = TUNES[kind];
      if (muted || !tune) return;
      const c = context();
      if (!c) return;
      try {
        if (c.state === 'suspended') c.resume();
        const t0 = c.currentTime + 0.01;
        for (const [freq, start, len] of tune.notes) {
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = tune.wave;
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0.0001, t0 + start);
          gain.gain.linearRampToValueAtTime(tune.volume, t0 + start + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + start + len);
          osc.connect(gain);
          gain.connect(c.destination);
          osc.start(t0 + start);
          osc.stop(t0 + start + len + 0.02);
        }
      } catch (e) { /* sound is optional */ }
    }

    function setMuted(value) { muted = !!value; }

    // Browsers block audio until a click, so make the context on the first one.
    if (root.document && root.document.addEventListener) {
      root.document.addEventListener('click', context, { once: true });
    }

    return { play, setMuted };
  }

  const api = { createSound, TUNES };
  root.PB = Object.assign(root.PB || {}, api);
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
