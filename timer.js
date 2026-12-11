(function (root) {
  const MIN = 60000;
  const OVERTIME_MARKS = [1, 5, 15, 30]; // minutes past the end; quiet after the last one
  const PHASES = ['focus', 'short', 'long'];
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

  // auto: a function, so the "auto-start the next timer" setting can change while running.
  // Off (the default): a finished timer counts up as overtime until the user starts the next.
  function createTimer({ now = Date.now, durations, auto } = {}) {
    const isAuto = typeof auto === 'function' ? auto : () => false;
    let dur = clampDurations(durations);
    let pending = null;      // durations set mid-phase, applied at the next phase start
    let phase = 'focus';
    let status = 'idle';
    let round = 1;
    let roundDone = false;   // the current round's focus reached 0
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

    // which: the break the user picked on the tabs. Without it, the usual one for this round.
    // earned: the break follows a finished round (not a skipped one, not picked from idle).
    function beginBreak(at, which) {
      applyPending();
      phase = which || (round >= dur.roundsBeforeLong ? 'long' : 'short');
      status = 'running';
      endAt = at + phaseMs(phase);
      return { type: 'breakStart', phase, earned: roundDone };
    }

    // Call while still in the break, before moving to focus.
    function leaveBreak() {
      // Only a long break that was really started sends the count back to round 1.
      if (roundDone || status !== 'idle') round = phase === 'long' && status !== 'idle' ? 1 : round + 1;
      roundDone = false;
    }

    function goOvertime() {
      status = 'overtime';
      overtimeStart = endAt;
      lastMark = 0;
    }

    function getState() {
      let remainingMs;
      if (status === 'idle') remainingMs = phaseMs(phase);
      else if (status === 'paused') remainingMs = frozenMs;
      else if (status === 'overtime') remainingMs = 0;
      else remainingMs = Math.max(0, endAt - now());
      const overtimeMs = status === 'overtime' ? Math.max(0, now() - overtimeStart) : 0;
      return { phase, status, round, remainingMs, overtimeMs };
    }

    function next() {
      if (phase === 'focus') return [beginBreak(now())];
      leaveBreak();
      return beginFocus(now());
    }

    function start() {
      if (status === 'idle') return phase === 'focus' ? beginFocus(now()) : [beginBreak(now(), phase)];
      if (status === 'overtime') return next();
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
      if (status === 'overtime') return next();
      if (status !== 'running' && status !== 'paused') return [];
      if (phase === 'focus') {
        const events = [{ type: 'focusSkipped', round }];
        events.push(beginBreak(now()));
        return events;
      }
      const events = [{ type: 'breakSkipped', phase }];
      leaveBreak();
      return events.concat(beginFocus(now()));
    }

    // The mode tabs: switch to a timer, ready but not started. Leaving a focus round or a
    // break that is still counting down is a skip.
    function select(p) {
      if (!PHASES.includes(p) || p === phase) return [];
      const events = [];
      const active = status === 'running' || status === 'paused';
      if (phase === 'focus') {
        if (active) events.push({ type: 'focusSkipped', round });
      } else if (p === 'focus') {
        if (active) events.push({ type: 'breakSkipped', phase });
        leaveBreak();
      }
      applyPending();
      phase = p;
      status = 'idle';
      pauses = 0;
      return events;
    }

    // One phase change per call; a late tick catches up over several calls.
    function tick() {
      const at = now();
      if (status === 'running' && at >= endAt) {
        if (phase === 'focus') {
          const events = [{ type: 'focusDone', round, pauses }];
          roundDone = true;
          if (isAuto()) events.push(beginBreak(endAt));   // measured from the real end time
          else goOvertime();
          return events;
        }
        const events = [{ type: 'breakDone', phase }];
        if (isAuto()) {
          leaveBreak();
          return events.concat(beginFocus(endAt));
        }
        goOvertime();
        return events;
      }
      if (status === 'overtime') {
        const minutes = (at - overtimeStart) / MIN;
        const passed = OVERTIME_MARKS.filter(m => m <= minutes && m > lastMark);
        if (passed.length) {
          lastMark = passed[passed.length - 1];
          return [{ type: 'overtime', phase, minutes: lastMark }];
        }
      }
      return [];
    }

    function setDurations(raw) {
      pending = clampDurations(raw);
      if (status === 'idle') applyPending();
    }

    return { getState, start, pause, resume, skip, select, tick, setDurations };
  }

  const api = { DEFAULT_DURATIONS, OVERTIME_MARKS, clampDurations, createTimer };
  root.PB = Object.assign(root.PB || {}, api);
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
