(function (root) {
  'use strict';

  // Each sound is a list of [frequencyHz, startSec, lengthSec]. All stay under a second.
  const TUNES = {
    focusDone: [[523, 0, 0.18], [659, 0.16, 0.18], [784, 0.32, 0.3]],
    breakDone: [[587, 0, 0.2], [440, 0.18, 0.3]],
    roast: [[330, 0, 0.12], [262, 0.12, 0.2]],
    praise: [[660, 0, 0.1], [880, 0.09, 0.16]],
  };
  const VOLUME = 0.12;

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
        for (const [freq, start, len] of tune) {
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = 'sine';
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0.0001, t0 + start);
          gain.gain.linearRampToValueAtTime(VOLUME, t0 + start + 0.02);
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

  const api = { createSound };
  root.PB = Object.assign(root.PB || {}, api);
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
