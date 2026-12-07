(function (root) {
  const MIN = 60000;
  const OVERTIME_MARKS = [1, 3, 7];
  const DEFAULT_DURATIONS = { focusMin: 25, shortMin: 5, longMin: 15, roundsBeforeLong: 4 };
  const LIMITS = {
    focusMin: [1, 180],
    shortMin: [1, 180],
    longMin: [1, 180],
    roundsBeforeLong: [1, 12],
  };

  function clampDurations(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const out = {};
    for (const key of Object.keys(DEFAULT_DURATIONS)) {
      const v = src[key];
      const usable = typeof v === 'number' || (typeof v === 'string' && v.trim() !== '');
      const n = usable ? Number(v) : NaN;
      if (!Number.isFinite(n)) {
        out[key] = DEFAULT_DURATIONS[key];
      } else {
        const [lo, hi] = LIMITS[key];
        out[key] = Math.min(hi, Math.max(lo, Math.round(n)));
      }
    }
    return out;
  }

  function createTimer({ now = Date.now, durations } = {}) {
    let dur = clampDurations(durations);
    let pending = null;      // durations set mid-phase, applied at the next phase start
    let phase = 'focus';
    let status = 'idle';
    let round = 1;
    let pauses = 0;
    let endAt = 0;           // when the running phase ends
    let frozenMs = 0;        // remaining time while paused
    let overtimeStart = 0;
    let lastMark = 0;

    function applyPending() {
      if (pending) { dur = pending; pending = null; }
    }

    function phaseMs(p) {
      return (p === 'focus' ? dur.focusMin : p === 'long' ? dur.longMin : dur.shortMin) * MIN;
    }

    function beginFocus(at) {
      applyPending();
      phase = 'focus';
      status = 'running';
      pauses = 0;
      endAt = at + phaseMs('focus');
      return [{ type: 'focusStart', round }];
    }

    function beginBreak(at) {
      applyPending();
      phase = round >= dur.roundsBeforeLong ? 'long' : 'short';
      status = 'running';
      endAt = at + phaseMs(phase);
      return { type: 'breakStart', phase };
    }

    function nextRound() {
      round = phase === 'long' ? 1 : round + 1;
    }

    function getState() {
      let remainingMs;
      if (status === 'idle') remainingMs = phaseMs('focus');
      else if (status === 'paused') remainingMs = frozenMs;
      else if (status === 'overtime') remainingMs = 0;
      else remainingMs = Math.max(0, endAt - now());
      const overtimeMs = status === 'overtime' ? Math.max(0, now() - overtimeStart) : 0;
      return { phase, status, round, remainingMs, overtimeMs };
    }

    function start() {
      if (status === 'idle') { round = 1; return beginFocus(now()); }
      if (status === 'overtime') { nextRound(); return beginFocus(now()); }
      return [];
    }

    function pause() {
      if (status !== 'running') return [];
      frozenMs = Math.max(0, endAt - now());
      status = 'paused';
      if (phase === 'focus') pauses += 1;
      return [{ type: 'pause', phase, count: phase === 'focus' ? pauses : 0 }];
    }

    function resume() {
      if (status !== 'paused') return [];
      endAt = now() + frozenMs;
      status = 'running';
      return [{ type: 'resume', phase }];
    }

    function skip() {
      if (status === 'overtime') { nextRound(); return beginFocus(now()); }
      if (status !== 'running' && status !== 'paused') return [];
      if (phase === 'focus') {
        const events = [{ type: 'focusSkipped', round }];
        events.push(beginBreak(now()));
        return events;
      }
      const events = [{ type: 'breakSkipped', phase }];
      nextRound();
      return events.concat(beginFocus(now()));
    }

    // One phase change per call; a late tick catches up over several calls.
    function tick() {
      const at = now();
      if (status === 'running' && at >= endAt) {
        if (phase === 'focus') {
          const events = [{ type: 'focusDone', round, pauses }];
          events.push(beginBreak(endAt));   // measured from the real end time
          return events;
        }
        status = 'overtime';
        overtimeStart = endAt;
        lastMark = 0;
        return [{ type: 'breakDone', phase }];
      }
      if (status === 'overtime') {
        const minutes = (at - overtimeStart) / MIN;
        const passed = OVERTIME_MARKS.filter(m => m <= minutes && m > lastMark);
        if (passed.length) {
          lastMark = passed[passed.length - 1];
          return [{ type: 'overtime', minutes: lastMark }];
        }
      }
      return [];
    }

    function setDurations(raw) {
      pending = clampDurations(raw);
      if (status === 'idle') applyPending();
    }

    return { getState, start, pause, resume, skip, tick, setDurations };
  }

  const api = { DEFAULT_DURATIONS, clampDurations, createTimer };
  root.PB = Object.assign(root.PB || {}, api);
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
