# Pomodoro Buddy Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A pomodoro timer web page where a tomato character (Kamatis) notices how you work and banters about it in Taglish, with comeback buttons.

**Architecture:** The clock (`timer.js`) and the character's judgment (`buddy.js`) are pure logic with no page access, so they can be tested with Node. The clock returns a list of events ("focus done", "paused for the 3rd time"); the buddy turns an event into a line, a mood and comebacks. `app.js` is the only file that touches the page, sound and storage.

**Tech Stack:** Plain HTML, CSS, JS. No libraries, no build step. Tests use Node's built-in runner (`node --test`).

**Spec:** `docs/superpowers/specs/2026-12-07-pomodoro-buddy-design.md`

## Global Constraints

- All paths are relative to `D:\AI Playground\Projects\pomodoro-buddy\`.
- The app must work by double-clicking `index.html` (a `file://` page). So: classic `<script src>` tags only, no `import`/`export`, no `type="module"`, no fetch of local files.
- Every JS file attaches its public names to `window.PB` and, when `module` exists, also to `module.exports`:
  `(function (root) { ... root.PB = Object.assign(root.PB || {}, api); if (typeof module !== 'undefined') module.exports = api; })(typeof window !== 'undefined' ? window : globalThis);`
- No dependencies. No `package.json`.
- Defaults: 25 min focus, 5 min short break, 15 min long break, long break after 4 focus rounds.
- Moods, exactly: `idle`, `focused`, `smug`, `proud`, `annoyed`, `sleepy`, `shocked`.
- Look A from the mockup `.superpowers/brainstorm/1802-1796611527/content/buddy-look.html` (the `.a` block and its SVG). Colors: background `#FFF3E2`, text `#3A2418`, accent `#D9482F`, tomato `#E4553B`, leaf `#4E9A51`, comeback chips `#FBE3C8`. Timer digits in Georgia, everything else in `'Segoe UI', system-ui, sans-serif`.
- Copy rules (from `AI_RULES.md`): no em dashes, no emoji in headings. Lines are Taglish, teasing like a friend, never insulting. No profanity.
- Works at 360px wide with no sideways scroll. Buttons at least 44px tall. Inputs use font-size 16px or more. Honor `prefers-reduced-motion`.
- No errors in the browser console.
- Git: run `git init` inside the project folder (the parent folder is not a repo). Commit locally, never push. End commit messages with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **The laptop sleeps or the tab is hidden past the end of a round.** One `tick()` far in the future must finish the round once, measure overtime from the real end time, and produce one overtime comment (the highest mark passed), not three at once. Test in Task 1.
2. **Saved data is missing, corrupt or from an older shape** (blocked storage, hand-edited JSON, `null`). The app loads with defaults and never throws. Tests in Task 1 (`clampDurations`) and Task 2 (`normalizeStats`); try/catch in Task 4.
3. **Bad numbers in settings** (blank, 0, negative, 9999, "abc", 2.7). Clamped to whole minutes from 1 to 180. Test in Task 1.
4. **Settings changed in the middle of a round.** The running countdown is untouched; new lengths apply from the next phase. Test in Task 1.
5. **Midnight passes while the app is open, or the computer clock moves backwards.** Today's counts reset, the day streak continues only if yesterday had a finished round, and no count goes negative. Test in Task 2.

---

### Task 1: The clock (`timer.js`)

**Files:**
- Create: `.gitignore` (lines: `.superpowers/`, `AI_CONTEXT.md`)
- Create: `timer.js`
- Test: `tests/timer.test.js`

**Interfaces:**
- Produces:
  - `PB.DEFAULT_DURATIONS = { focusMin: 25, shortMin: 5, longMin: 15, roundsBeforeLong: 4 }`
  - `PB.clampDurations(raw) -> durations`. Each field becomes a whole number; minutes clamp to 1..180, `roundsBeforeLong` to 1..12; anything not a finite number falls back to the default. `raw` may be `null` or not an object.
  - `PB.createTimer({ now = Date.now, durations } = {}) -> timer`
  - `timer.getState() -> { phase: 'focus'|'short'|'long', status: 'idle'|'running'|'paused'|'overtime', round: number, remainingMs: number, overtimeMs: number }`
  - `timer.start()`, `timer.pause()`, `timer.resume()`, `timer.skip()`, `timer.tick()`, each returning `Event[]` (empty array when the call does nothing).
  - `timer.setDurations(raw)`: clamps, applies from the next phase start.
  - Events:

| Call | From | Result | Events |
|---|---|---|---|
| `start` | idle | focus running | `{type:'focusStart', round}` |
| `tick` | focus reaches 0 | break running (long when `round === roundsBeforeLong`, else short) | `{type:'focusDone', round, pauses}`, `{type:'breakStart', phase}` |
| `tick` | break reaches 0 | status `overtime`, phase unchanged | `{type:'breakDone', phase}` |
| `tick` | overtime passes 1, 3 or 7 min | none | `{type:'overtime', minutes}`: only the highest mark newly passed, each mark at most once per break |
| `start` or `skip` | overtime | next focus running | `{type:'focusStart', round}` |
| `pause` | running | paused | `{type:'pause', phase, count}` (`count` = pauses so far in this focus round; `0` in breaks) |
| `resume` | paused | running | `{type:'resume', phase}` |
| `skip` | break running or paused | next focus running | `{type:'breakSkipped', phase}`, `{type:'focusStart', round}` |
| `skip` | focus running or paused | break running, round not counted as done | `{type:'focusSkipped', round}`, `{type:'breakStart', phase}` |

  - `round` goes 1..`roundsBeforeLong`, back to 1 after a long break. Pause count resets at every `focusStart`.
  - Time is always computed from a stored end timestamp and `now()`, never by counting ticks. While paused, `remainingMs` is frozen.

- [ ] **Step 1: Write failing tests** in `tests/timer.test.js` using `node:test` and `node:assert/strict`, with a fake clock `let t = 0; const now = () => t;`. One test per row of the table above, plus:

```js
test('clampDurations handles junk', () => {
  assert.deepEqual(clampDurations(null), DEFAULT_DURATIONS);
  assert.deepEqual(clampDurations({ focusMin: 0, shortMin: -3, longMin: 9999, roundsBeforeLong: 'abc' }),
    { focusMin: 1, shortMin: 1, longMin: 180, roundsBeforeLong: 4 });
  assert.equal(clampDurations({ focusMin: 2.7 }).focusMin, 3);
  assert.equal(clampDurations({ focusMin: '' }).focusMin, 25);
});

test('waking up long after the round ended', () => {
  const timer = createTimer({ now });
  timer.start();
  t = 25 * 60000 + 5 * 60000 + 10 * 60000;          // focus + break + 10 min over
  const first = timer.tick().map(e => e.type);
  assert.deepEqual(first, ['focusDone', 'breakStart']);
  const second = timer.tick();
  assert.deepEqual(second.map(e => e.type), ['breakDone']);
  const third = timer.tick();
  assert.deepEqual(third, [{ type: 'overtime', minutes: 7 }]);
  assert.equal(timer.getState().overtimeMs, 10 * 60000);
  assert.deepEqual(timer.tick(), []);
});

test('changing durations mid-round waits for the next phase', () => {
  const timer = createTimer({ now });
  timer.start();
  t = 60000;
  timer.setDurations({ focusMin: 50, shortMin: 10 });
  assert.equal(timer.getState().remainingMs, 24 * 60000);
  t = 25 * 60000; timer.tick();
  assert.equal(timer.getState().remainingMs, 10 * 60000);
});

test('pausing freezes the clock', () => {
  const timer = createTimer({ now });
  timer.start(); t = 60000;
  assert.deepEqual(timer.pause(), [{ type: 'pause', phase: 'focus', count: 1 }]);
  t = 600000;
  assert.equal(timer.getState().remainingMs, 24 * 60000);
  timer.resume(); t = 660000;
  assert.equal(timer.getState().remainingMs, 23 * 60000);
});
```

Note for the wake-up test: the break's end time is measured from the focus round's real end time, not from when `tick()` noticed.

- [ ] **Step 2: Run** `node --test tests/` and confirm the tests fail because `timer.js` does not exist.
- [ ] **Step 3: Implement `timer.js`** to the Interfaces above.
- [ ] **Step 4: Run** `node --test tests/`. Expected: all pass.
- [ ] **Step 5: Commit** (`git init` first): `git add .gitignore timer.js tests docs && git commit -m "Add pomodoro clock"`.

---

### Task 2: The buddy's judgment and its lines (`buddy.js`, `lines.js`)

**Files:**
- Create: `lines.js`, `buddy.js`
- Test: `tests/buddy.test.js`, `tests/lines.test.js`

**Interfaces:**
- Consumes: the events from Task 1.
- Produces:
  - `PB.MOODS = ['idle','focused','smug','proud','annoyed','sleepy','shocked']` (defined in `lines.js`).
  - `PB.LINES`: an object keyed by situation. Each value is `{ mood: string, lines: string[], comebacks?: { label: string, reply: string, mood: string }[] }`. `{n}` in a line is replaced by a number.
  - `PB.normalizeStats(raw) -> { day: string|null, roundsToday: number, cleanStreakToday: number, dayStreak: number, lastRoundDay: string|null, skipsInRow: number }`. Days are local `YYYY-MM-DD`. Counts are whole numbers of 0 or more; anything else becomes 0 or `null`.
  - `PB.createBuddy({ lines = PB.LINES, stats, random = Math.random, now = () => new Date() } = {}) -> buddy`
  - `buddy.react(event) -> { text: string, mood: string, comebacks: { label, reply, mood }[] } | null`
  - `buddy.getStats() -> stats` (a plain object, safe to `JSON.stringify`).

**Situations and rules.** `react` first rolls the day over (if `stats.day` is not today: `roundsToday = 0`, `cleanStreakToday = 0`, `day = today`), then:

| Event | Stat change | Situation spoken (first match wins) |
|---|---|---|
| `focusStart` | none | `late` if hour is 23 or 0 to 4; `welcomeBack` (`{n}` = days away) if `lastRoundDay` is 3 or more days before today; `greeting` if `round === 1` and `roundsToday === 0`; otherwise silent |
| `pause` | none | `pauseALot` (`{n}` = count) if phase is focus and count is 3 or 6; otherwise silent |
| `resume` | none | silent |
| `focusDone` | `roundsToday++`, `cleanStreakToday++`; `dayStreak`: unchanged if `lastRoundDay` is today, `+1` if it is yesterday, otherwise `1`; then `lastRoundDay = today` | `dayStreak` (`{n}`) if this is today's first round and `dayStreak >= 2`; `streak` (`{n}` = `cleanStreakToday`) if `cleanStreakToday >= 3`; `cleanRound` if `event.pauses === 0`; otherwise `focusDone` |
| `breakStart` | none | `longBreak` if phase is long; otherwise silent |
| `breakDone` | `skipsInRow = 0` | `breakDone` |
| `breakSkipped` | `skipsInRow++`, `cleanStreakToday = 0` | `breakSkippedAgain` if `skipsInRow >= 2`; otherwise `breakSkipped` |
| `focusSkipped` | none | `focusSkipped` |
| `overtime` | none | `overtime1`, `overtime3` or `overtime7` by `event.minutes` |

  - A `lastRoundDay` in the future (clock moved back) counts as "not yesterday": `dayStreak` becomes `1`.
  - Line choice: random from the situation's pool, never the same text as the previous spoken line. A pool of one line returns that line without looping forever.
  - `comebacks` is the situation's list, or `[]`.

**`lines.js` content.** All 16 situations: `greeting`, `late`, `welcomeBack`, `pauseALot`, `focusDone`, `cleanRound`, `streak`, `dayStreak`, `longBreak`, `breakDone`, `breakSkipped`, `breakSkippedAgain`, `focusSkipped`, `overtime1`, `overtime3`, `overtime7`. At least 8 lines each. The 8 roast situations (`late`, `pauseALot`, `breakSkipped`, `breakSkippedAgain`, `focusSkipped`, `overtime1`, `overtime3`, `overtime7`) each have exactly 3 comebacks. Moods: `greeting` idle; `late` sleepy; `welcomeBack` shocked; `pauseALot`, `focusSkipped`, `overtime1` smug; `focusDone`, `cleanRound`, `streak`, `dayStreak`, `longBreak` proud; `breakDone` focused; `breakSkipped` shocked; `breakSkippedAgain`, `overtime3`, `overtime7` annoyed. Overtime lines get more dramatic from 1 to 7. Tone samples to match:
  - `pauseALot`: "Pause na naman? Pang-{n} na 'yan ah."
  - comeback: label "5 minutes lang eh", reply "Sabi mo rin 'yan kanina. Tatlong beses.", mood smug
  - `cleanRound`: "Walang pause? Sino ka at anong ginawa mo sa dati kong amo?"
  - `overtime7`: "Seven minutes over. Break pa ba 'to o resignation na?"

- [ ] **Step 1: Write failing tests.**

`tests/lines.test.js`:
```js
test('every situation is complete', () => {
  const keys = ['greeting','late','welcomeBack','pauseALot','focusDone','cleanRound','streak','dayStreak',
    'longBreak','breakDone','breakSkipped','breakSkippedAgain','focusSkipped','overtime1','overtime3','overtime7'];
  assert.deepEqual(Object.keys(LINES).sort(), [...keys].sort());
  for (const k of keys) {
    assert.ok(LINES[k].lines.length >= 8, k);
    assert.equal(new Set(LINES[k].lines).size, LINES[k].lines.length, k + ' has duplicates');
    assert.ok(MOODS.includes(LINES[k].mood), k);
    for (const c of LINES[k].comebacks || []) assert.ok(c.label && c.reply && MOODS.includes(c.mood), k);
  }
  for (const k of ['late','pauseALot','breakSkipped','breakSkippedAgain','focusSkipped','overtime1','overtime3','overtime7'])
    assert.equal(LINES[k].comebacks.length, 3, k);
});
test('no em dashes anywhere', () => assert.ok(!JSON.stringify(LINES).includes('\u2014')));
```

`tests/buddy.test.js`: use a tiny fake `lines` object (one or two lines per situation, with `{n}`) and a settable `now`. One test per row of the rules table, plus:
```js
test('first two pauses are ignored, third gets a roast', () => {
  const b = createBuddy({ lines: fake, now });
  assert.equal(b.react({ type: 'pause', phase: 'focus', count: 1 }), null);
  assert.equal(b.react({ type: 'pause', phase: 'focus', count: 2 }), null);
  assert.match(b.react({ type: 'pause', phase: 'focus', count: 3 }).text, /3/);
});
test('never the same line twice in a row', () => { /* 50 focusDone-style calls against a 2-line pool, assert no adjacent repeats */ });
test('a one-line pool does not hang', () => { /* two calls, both return the line */ });
test('midnight resets today but keeps the day streak', () => {
  // finish a round on 2026-12-07, move now to 2026-12-08 00:05, finish another
  // expect roundsToday 1, cleanStreakToday 1, dayStreak 2
});
test('clock moved backwards does not break the streak maths', () => {
  // stats.lastRoundDay '2026-12-20', now 2026-12-07 -> after focusDone: dayStreak 1, no negative counts
});
test('normalizeStats handles junk', () => {
  const clean = { day: null, roundsToday: 0, cleanStreakToday: 0, dayStreak: 0, lastRoundDay: null, skipsInRow: 0 };
  for (const junk of [null, undefined, 'x', 42, [], { roundsToday: -5, dayStreak: 'lots', day: 7 }])
    assert.deepEqual(normalizeStats(junk), clean);
});
```
Write the three commented tests out in full.

- [ ] **Step 2: Run** `node --test tests/`. Expected: the new tests fail (missing files).
- [ ] **Step 3: Write `lines.js`** (all the dialogue) and **implement `buddy.js`**.
- [ ] **Step 4: Run** `node --test tests/`. Expected: all pass.
- [ ] **Step 5: Read every line in `lines.js` once** for tone: teasing, not mean; no profanity; sounds like a person. Fix any that miss.
- [ ] **Step 6: Commit:** `git add lines.js buddy.js tests && git commit -m "Add buddy reactions and dialogue"`.

---

### Task 3: The page and the face (`index.html`, `style.css`, `face.js`)

**Files:**
- Create: `index.html`, `style.css`, `face.js`
- Test: `tests/face.test.js`

**Interfaces:**
- Consumes: `PB.MOODS`.
- Produces:
  - `PB.FACE_MOODS`: object with one entry per mood in `PB.MOODS`.
  - `PB.renderFace(svgElement, mood)`: redraws the eyes, brows and mouth for that mood and sets `data-mood` on the SVG. An unknown mood falls back to `idle`.
  - Page element ids used by Task 4: `bubble`, `face`, `time`, `mode`, `btn-main`, `btn-skip`, `comebacks`, `stats`, `btn-mute`, `btn-settings`, `settings` (a `<dialog>`), `set-focus`, `set-short`, `set-long`, `set-rounds`, `btn-save`, `btn-reset`.

**Page layout,** one centered column, max width 420px, in this order: speech bubble, tomato, time, mode line ("Focus · round 3"), main button and Skip, comeback chips, a small stats line ("3 rounds today · 2 day streak"), and a quiet footer row with Mute and Settings. Script tags at the end of `<body>` in this order: `timer.js`, `lines.js`, `buddy.js`, `face.js`, `sound.js`, `app.js`.

**Face.** Reuse the tomato body, leaf, stem and blush from the mockup SVG (viewBox `0 0 130 130`). Only the group `<g id="face-parts">` changes per mood:
- `idle`: round open eyes, small smile.
- `focused`: straight determined brows, eyes looking down, flat mouth.
- `smug`: the mockup face (half-lid eyes, one-sided smirk).
- `proud`: closed happy arc eyes, wide smile, blush brighter.
- `annoyed`: angled-in brows, flat eyes, small frown.
- `sleepy`: closed line eyes, small "o" mouth, a "z" beside the head.
- `shocked`: wide round eyes with small pupils, open oval mouth.

**Motion:** the tomato has a slow breathing bob; on a mood change it does a short wobble (CSS class `pop`, removed on `animationend`). Both are disabled under `@media (prefers-reduced-motion: reduce)`.

- [ ] **Step 1: Write the failing test** `tests/face.test.js`:
```js
test('there is a face for every mood', () => {
  const { MOODS } = require('../lines.js');
  const { FACE_MOODS } = require('../face.js');
  assert.deepEqual(Object.keys(FACE_MOODS).sort(), [...MOODS].sort());
});
```
(`face.js` must not touch `document` when it loads, only inside `renderFace`.)
- [ ] **Step 2: Run** `node --test tests/`. Expected: this test fails.
- [ ] **Step 3: Build `face.js`, `index.html`, `style.css`.** For now, a temporary inline script at the bottom of `index.html` cycles `renderFace` through all seven moods on clicking the tomato, so the faces can be checked.
- [ ] **Step 4: Run** `node --test tests/`. Expected: all pass.
- [ ] **Step 5: Look at it.** Open `index.html` in a browser at 1280px and at 360px wide. Check: matches look A, all seven faces read clearly as their mood, no sideways scroll, no console errors. Take a screenshot of each width.
- [ ] **Step 6: Remove the temporary mood-cycling script. Commit:** `git add index.html style.css face.js tests && git commit -m "Add page and tomato face"`.

---

### Task 4: Wiring, sound, settings, saving (`app.js`, `sound.js`)

**Files:**
- Create: `app.js`, `sound.js`
- Modify: `index.html` only if an id is missing

**Interfaces:**
- Consumes: everything from Tasks 1 to 3.
- Produces:
  - `PB.createSound() -> { play(kind: 'focusDone'|'breakDone'|'roast'|'praise'), setMuted(boolean) }`. Short tones made with the Web Audio API, no audio files. The audio context is created on the first click (browsers block sound before that). If Web Audio is missing, `play` does nothing.
  - `PB.say(event) -> reaction | null`, defined in `app.js` as the single place that calls `buddy.react`. This is the swap point for AI later; leave a one-line comment saying so.

**Behavior:**
- A 250ms interval calls `timer.tick()`; every returned event goes through `handle(event)`, as do the events returned by button clicks.
- `handle(event)`: calls `PB.say(event)`. If it returns a reaction: show the text in the bubble, `renderFace` with its mood, render its comebacks as buttons, play `roast` when it has comebacks and `praise` otherwise. `focusDone` and `breakDone` also play their own tone. Then save stats.
- With no reaction, the face rests at `focused` while a focus round runs and `idle` otherwise. The previous bubble text stays until replaced.
- Clicking a comeback: bubble shows its `reply`, face shows its `mood`, all comeback buttons disappear. Comebacks also disappear when the next reaction arrives.
- Main button label by state: idle "Start", running "Pause", paused "Resume", overtime "Start focus". Skip is hidden when idle.
- Time display: `MM:SS` of `remainingMs`, rounded up to the second. In overtime it shows `+MM:SS` in the accent color. `document.title` is `"24:13 · Focus"` (or `"Break"`, or `"+02:10 · Break over"`).
- Mode line: "Focus · round 3", "Short break", "Long break", "Break is over".
- Stats line from `buddy.getStats()`: "3 rounds today · 2 day streak". Hidden until there is at least one round.
- Settings dialog: four number inputs filled from current durations. Save passes them through `timer.setDurations` (which clamps), writes the clamped values back into the inputs, saves, closes.
- Reset: asks with `confirm("Burahin lahat ng record mo?")`, then removes the storage key and reloads.
- Storage: one `localStorage` key `pomodoro-buddy-v1` holding `{ durations, stats, muted }`. Every read and write is in try/catch. On load: `PB.clampDurations(saved.durations)`, `PB.normalizeStats(saved.stats)`. The running countdown itself is not saved; a reload starts idle.
- On load the bubble shows a `greeting` line by calling `PB.say({ type: 'focusStart', round: 1 })` only if it returns one; otherwise a fixed "Tara, trabaho na." Do not start the timer.

- [ ] **Step 1: Implement `sound.js` and `app.js`.**
- [ ] **Step 2: Run** `node --test tests/`. Expected: still all pass.
- [ ] **Step 3: Drive it in a browser** with settings at 1 min focus, 1 min short break. Check each, and note the result:
  1. Start, pause 3 times: the third pause gets a roast with 3 comeback buttons; clicking one shows a reply and clears the buttons.
  2. Let focus finish: tone, proud face, break starts by itself.
  3. Let the break finish: timer shows `+00:xx`, a comment at 1 minute over.
  4. Skip a break twice in a row: the second one uses the angrier line.
  5. Type `0`, blank and `9999` in settings: saved as 1, default and 180.
  6. Reload: settings, mute and "rounds today" are still there.
  7. In the console run `localStorage.setItem('pomodoro-buddy-v1', '{broken')` and reload: the app loads with defaults, no error.
  8. 360px wide: no sideways scroll, buttons at least 44px tall.
  9. Console has no errors throughout.
- [ ] **Step 4: Fix anything that failed, re-run the failed check.**
- [ ] **Step 5: Commit:** `git add app.js sound.js index.html style.css && git commit -m "Wire up timer, buddy, sound and settings"`.
