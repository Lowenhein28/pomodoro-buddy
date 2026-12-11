# English Lines and Language Picker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Kamatis speaks English to non-PH visitors, Taglish to PH visitors, with a Language setting to override.

**Architecture:** A new `lines-en.js` holds `LINES_EN` in the same shape as `LINES`. A new `lang.js` holds `detectLang` and the two UI strings that follow the language. The buddy takes `lines` as a function so the app can switch sets live.

**Tech Stack:** Plain JS, no build, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-11-english-lines-design.md`

## Global Constraints

- Every file uses the `(function (root) {...})(typeof window !== 'undefined' ? window : globalThis)` wrapper and works from `file://`.
- Lines follow `docs/kamatis-persona.md`: friend not servant, roasts behavior only, no em dashes.
- English spicy words: damn, hell, crap, ass, shit, pissed. Clean lines have none of these and no near-swears (freaking, frick, heck, dang, darn).
- Same 21 keys, same moods, same counts of lines / spicy / clap-backs per situation as Taglish.
- `{n}` used in the same places as Taglish; same number of `promise: true` clap-backs per situation.
- Lines at most 100 characters; clap-back labels at most 32.
- Storage: `lang: 'auto' | 'tl' | 'en'` in `pomodoro-buddy-v1`; anything else counts as `'auto'`.
- Detection: Taglish if time zone is `Asia/Manila`, or any browser language starts with `fil` or `tl`, or equals `en-PH` (any case). Otherwise English.
- Inputs and selects 16px font, 44px tall. Cache tags go to `?v=6`.

## Review Focus

- Switching language mid-session: next line comes from the new set; the no-repeat memory must not crash on lines from the old set.
- Old saves with no `lang`, or junk in `lang`: treated as Auto.
- `navigator.languages` missing or `Intl` throwing: detection falls back to `navigator.language`, then English.
- Clap-back buttons from the old language stay clickable after a switch (they carry their own reply).
- A greeting shown on switch must not use up the once-a-day opener.

---

### Task 1: Language detection

**Files:** Create `lang.js`, `tests/lang.test.js`

**Interfaces:**
- Produces: `PB.detectLang({ timeZone, languages }) -> 'tl' | 'en'`, `PB.normalizeLang(v) -> 'auto'|'tl'|'en'`, `PB.resolveLang(setting, env) -> 'tl'|'en'`, `PB.UI_TEXT = { tl: { greeting, reset }, en: { greeting, reset } }`, `PB.deviceEnv() -> { timeZone, languages }` (reads `Intl` and `navigator`, never throws).

- [ ] Tests: Manila -> tl; `fil-PH` -> tl; `tl` -> tl; `EN-ph` -> tl; `en-US` + `America/New_York` -> en; empty env -> en; `normalizeLang('xx')` -> 'auto'; `resolveLang('en', manilaEnv)` -> 'en'.
- [ ] Implement, run `node --test tests/lang.test.js`, commit.

### Task 2: English lines

**Files:** Create `lines-en.js`; modify `tests/lines.test.js`

**Interfaces:** Produces `PB.LINES_EN` (same shape as `PB.LINES`).

- [ ] Tests: same keys and moods as `LINES`; per situation equal counts; `{n}` parity; promise parity; spicy lines each contain an English spicy word; clean lines and clap-backs contain none and no near-swears; no em dashes, no emoji, length limits; no common Filipino words.
- [ ] Write the 21 situations in the persona's English voice.
- [ ] Run tests, commit.

### Task 3: Buddy takes a line-set function

**Files:** Modify `buddy.js`, `tests/buddy.test.js`

**Interfaces:** `createBuddy({ lines })` accepts an object or a function returning one. New `buddy.greet() -> reaction | null` speaks `greeting` without touching stats.

- [ ] Tests: a function switching from set A to set B mid-session makes the next line come from B; `greet()` returns a greeting and leaves `openerDay` unchanged.
- [ ] Implement, run all tests, commit.

### Task 4: Settings picker and wiring

**Files:** Modify `index.html`, `app.js`, `style.css`

- [ ] `index.html`: add `<select id="set-lang">` with Auto / Taglish / English under a "Language" label in a `.field`, load `lang.js` and `lines-en.js`, bump tags to `?v=6`.
- [ ] `style.css`: `.field select` gets the same style as `.field input`.
- [ ] `app.js`: keep `lang` setting, save it, fill the select; buddy `lines: () => resolved === 'en' ? PB.LINES_EN : PB.LINES`; set `lang` attribute on `#bubble` and `#comebacks`; fallback greeting and reset confirm from `PB.UI_TEXT`; on save, if the resolved language changed, show `buddy.greet()`.
- [ ] Run all tests, open in a browser if possible, commit.
