# Kamatis on Google Play Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An Android app of Kamatis, built by GitHub Actions, that bundles its own web files and rings a notification when a session ends with the phone locked.

**Architecture:** The web app stays as is. A new `notify.js` turns the timer state into at most two planned Android notifications and keeps them in step through the Capacitor Local Notifications plugin; it does nothing on the website. A Node copy step builds `www/` from the service worker's file list, Capacitor wraps `www/` in an Android project, and a GitHub Actions workflow builds a debug APK (every push) and a signed AAB (by hand).

**Tech Stack:** Plain HTML/CSS/JS, Node 22 (`node --test`), Capacitor 9 (`@capacitor/cli`, `core`, `android` 9.2.x, `@capacitor/local-notifications` 9.0.x), `@capacitor/assets` for icons, GitHub Actions (ubuntu, Temurin JDK 21, Gradle wrapper from the Capacitor template).

**Spec:** `docs/superpowers/specs/2026-12-16-google-play-app-design.md`

## Global Constraints
- Website behaviour unchanged; `notify.js` is a no-op unless `Capacitor.isNativePlatform()` is true.
- App ID `com.biglaanlabs.kamatis`, app name `Kamatis`, colours `#D9482F` (theme) and `#FFF3E2` (background).
- Notification text always clean, `tl` or `en` from the resolved language. Title `Kamatis`. Bodies: tl focus end `Focus tapos na. Break muna!`, tl break end `Break over. Balik trabaho.`, en focus end `Focus done. Take your break!`, en break end `Break's over. Back to it.`
- No em dashes anywhere. Buttons at least 44px. Keep each file's line endings (app.js, sw.js, index.html, tests are CRLF; `.assetsignore` is LF).
- Bump every `?v=13` to `?v=14` together with `CACHE` `pomodoro-buddy-v14` and `FILES` in `sw.js`.
- Repo is public: no keystore, passwords or `.jks` in git. Secrets only as GitHub Actions secrets named `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.
- `versionName` `1.0.0`, `versionCode` 1, raised for every Play upload.
- All tests pass with `npm test` (runs `node --test tests/*.test.js`).

## Review Focus
- Plugin missing or bridge blocked (old WebView, CSP): the app must keep working like the website, no thrown errors. Pinned in Task 1 (`notifier survives a missing or failing plugin`).
- The 250 ms ticker calls `schedule()` four times a second: the plugin must not be rescheduled unless the plan changed. Pinned in Task 1 (`same plan twice schedules once`).
- App reopened (or Reset reloads the page) while an old alert is pending and the timer is now idle: the first sync must cancel leftovers. Pinned in Task 1 (`first sync with no alerts still cancels`).
- Settings changed mid-session (mute, language, auto-start): the pending alert must follow. Pinned in Task 1 (`mute switches channel and reschedules`, `language changes the text`).
- Links (`target="_blank"`) inside the app must open the phone's browser, not replace Kamatis with no way back. No unit test possible; manual check on the debug APK in Task 5.

---

### Task 1: Alert planning and notifier (`notify.js`)

**Files:**
- Create: `notify.js` (CRLF, same IIFE + `root.PB` + `module.exports` pattern as `timer.js`)
- Create: `tests/notify.test.js` (CRLF)
- Modify: `index.html` (add `<script src="notify.js?v=14"></script>` before `app.js`; all `?v=13` to `?v=14`)
- Modify: `sw.js` (`CACHE` to `pomodoro-buddy-v14`, `?v=14`, add `'notify.js?v=14'` before `'app.js?v=14'`)
- Modify: `tests/pwa.test.js` (version expects `'14'`)

**Interfaces:**
- Produces:
  - `PB.ALERT_TEXT: { tl: { focus: string, break: string }, en: { focus: string, break: string } }` (bodies from Global Constraints; key = the phase that just ended, `short`/`long` use `break`).
  - `PB.planAlerts({ state, now, durations, auto, lang }) -> Array<{ id: 1|2, at: number, title: 'Kamatis', body: string }>`. `state` is `timer.getState()`, `durations` the clamped durations, `lang` `'tl'|'en'`.
  - `PB.isNativeApp(root) -> boolean`
  - `PB.localNotificationsPlugin(root) -> object|null` (`root.Capacitor.Plugins.LocalNotifications`, else `root.Capacitor.registerPlugin('LocalNotifications')`, else null; null when not native).
  - `PB.createNotifier({ plugin, asked = false, onAsked = () => {} }) -> { sync(alerts, { muted }): void, askOnce(): Promise<boolean> }`
  - Channel ids: `kamatis-alerts` (sound, high importance) and `kamatis-quiet` (no sound, no vibration).

Rules for `planAlerts`: nothing unless `state.status === 'running'`. Alert 1 at `now + state.remainingMs`, body for the current phase. If `auto`, alert 2 at alert 1's time plus the next phase's length: after focus the break is `long` when `state.round >= durations.roundsBeforeLong`, else `short`; after any break it is focus. Alert 2's body is for that next phase.

Rules for the notifier: `plugin` null makes both methods no-ops (`askOnce` resolves `false`). Every plugin call is wrapped so a rejection or throw is swallowed. Channels are created once, before the first schedule. `sync` builds a key from `muted` and each alert's `id`, `at`, `body`; if it equals the last key, do nothing. Otherwise cancel ids 1 and 2, then schedule the alerts (if any) with `schedule: { at: new Date(at), allowWhileIdle: true }` and `channelId` `kamatis-quiet` when muted else `kamatis-alerts`. The very first `sync` always runs (initial key is `null`). `askOnce`: `checkPermissions()`; `display === 'granted'` resolves true; if `asked` is false and display starts with `prompt`, set asked, call `onAsked()`, `requestPermissions()` and resolve whether it was granted; otherwise false.

- [ ] **Step 1: Write the failing tests** in `tests/notify.test.js` with a fake plugin that records calls (`{ calls: [], schedule(o){...}, cancel(o){...}, createChannel(o){...}, checkPermissions(){...}, requestPermissions(){...} }`, all returning promises):

```js
const { planAlerts, createNotifier, isNativeApp, ALERT_TEXT } = require('../notify.js');
const D = { focusMin: 25, shortMin: 5, longMin: 15, roundsBeforeLong: 4 };
const running = (o) => Object.assign({ phase: 'focus', status: 'running', round: 1, remainingMs: 60000, overtimeMs: 0 }, o);

test('no alerts unless running', () => {
  for (const status of ['idle', 'paused', 'overtime'])
    assert.deepEqual(planAlerts({ state: running({ status }), now: 1000, durations: D, auto: true, lang: 'en' }), []);
});
test('focus running, auto off: one alert at the end', () => {
  assert.deepEqual(planAlerts({ state: running(), now: 1000, durations: D, auto: false, lang: 'en' }),
    [{ id: 1, at: 61000, title: 'Kamatis', body: "Focus done. Take your break!" }]);
});
test('auto on: second alert after the short break', () => {
  const a = planAlerts({ state: running(), now: 0, durations: D, auto: true, lang: 'en' });
  assert.deepEqual(a[1], { id: 2, at: 60000 + 5 * 60000, title: 'Kamatis', body: "Break's over. Back to it." });
});
test('auto on, round 4 focus: next break is the long one', () => {
  const a = planAlerts({ state: running({ round: 4 }), now: 0, durations: D, auto: true, lang: 'en' });
  assert.equal(a[1].at, 60000 + 15 * 60000);
});
test('auto on, break running: next is focus', () => {
  const a = planAlerts({ state: running({ phase: 'short' }), now: 0, durations: D, auto: true, lang: 'tl' });
  assert.equal(a[0].body, 'Break over. Balik trabaho.');
  assert.deepEqual([a[1].at, a[1].body], [60000 + 25 * 60000, 'Focus tapos na. Break muna!']);
});
test('language changes the text', () => { /* same state, lang tl vs en: bodies differ and match ALERT_TEXT */ });
test('alert text is clean and has no em dashes', () => { /* every ALERT_TEXT string: no '\u2014', none of the spicy words from lines.test.js */ });
test('isNativeApp', () => {
  assert.equal(isNativeApp({}), false);
  assert.equal(isNativeApp({ Capacitor: { isNativePlatform: () => false } }), false);
  assert.equal(isNativeApp({ Capacitor: { isNativePlatform: () => true } }), true);
});
test('same plan twice schedules once', async () => { /* sync(a,{muted:false}) twice: one schedule call, ids 1 and 2 cancelled once */ });
test('first sync with no alerts still cancels', async () => { /* sync([], {muted:false}) on a new notifier: one cancel of ids 1 and 2, no schedule */ });
test('mute switches channel and reschedules', async () => { /* sync(a,{muted:false}) then sync(a,{muted:true}): second schedule uses channelId 'kamatis-quiet' */ });
test('schedule payload', async () => { /* at becomes Date, allowWhileIdle true, channels created before first schedule */ });
test('notifier survives a missing or failing plugin', async () => { /* plugin null: sync no throw, askOnce resolves false; plugin whose every method rejects or throws: same */ });
test('askOnce asks only once', async () => { /* checkPermissions -> {display:'prompt'}: first call requests and calls onAsked; second returns false without requesting; asked:true from start never requests; 'granted' resolves true */ });
```

Fill in the commented tests with real assertions as described in each comment. Await a microtask flush (`await new Promise(r => setImmediate(r))`) before inspecting calls.

- [ ] **Step 2: Run** `node --test tests/notify.test.js`. Expected: FAIL, `Cannot find module '../notify.js'`.
- [ ] **Step 3: Implement `notify.js`** with the Interfaces above.
- [ ] **Step 4: Wire the file in:** script tag in `index.html`, `sw.js` list and `CACHE`, all `?v=` to 14, pwa test expects `'14'`.
- [ ] **Step 5: Run** `node --test tests/*.test.js`. Expected: all pass (111 existing plus the new ones).
- [ ] **Step 6: Commit** `notify.js tests/notify.test.js index.html sw.js tests/pwa.test.js` as "Plan and sync phone alerts for the app (no-op on the web)".

### Task 2: Use the notifier in `app.js`

**Files:**
- Modify: `app.js` (CRLF)

**Interfaces:**
- Consumes: `PB.isNativeApp`, `PB.localNotificationsPlugin`, `PB.createNotifier`, `PB.planAlerts` from Task 1.
- Produces: saved state gains `notifyAsked: boolean`.

- [ ] **Step 1:** In `start()`, after `sound` is made: `const native = PB.isNativeApp(root);` and `const notifier = PB.createNotifier({ plugin: native ? PB.localNotificationsPlugin(root) : null, asked: saved.notifyAsked === true, onAsked: () => { notifyAsked = true; save(); } });` with `let notifyAsked = saved.notifyAsked === true;` and `notifyAsked` added to the object in `save()`.
- [ ] **Step 2:** At the end of `schedule()`, call `notifier.sync(PB.planAlerts({ state: timer.getState(), now: Date.now(), durations, auto, lang: spoken() }), { muted })`. Also call `schedule()` after the mute click and after the settings submit (they change mute, auto, language), so the alert follows.
- [ ] **Step 3:** In the `el.main` click handler, when the press starts or resumes a timer (status was `idle`, `paused` or `overtime`), call `notifier.askOnce()` (not awaited).
- [ ] **Step 4:** Skip service worker registration when `native` is true.
- [ ] **Step 5: Verify the website is unchanged:** run `node --test tests/*.test.js` (all pass), then serve the folder (`npx serve -l 5173 .` or `python -m http.server 5173`), open it in Chrome DevTools, start and pause a 1 minute focus: no console errors, timer and sounds behave as before, `localStorage['pomodoro-buddy-v1']` now contains `"notifyAsked":false`.
- [ ] **Step 6: Commit** `app.js` as "Keep the app's phone alert in step with the timer".

### Task 3: Copy step for the app files

**Files:**
- Modify: `sw.js` (add at the end: `if (typeof module !== 'undefined') module.exports = { CACHE, FILES };`)
- Create: `scripts/build-web.js`, `package.json`
- Create: `tests/build-web.test.js` (CRLF)
- Modify: `.gitignore` (add `node_modules/`, `www/`), `.assetsignore` (LF; add `package.json`, `package-lock.json`, `node_modules`, `www`, `android`, `scripts`, `capacitor.config.json`, `.github`, `assets`)

**Interfaces:**
- Produces: `buildWeb(rootDir: string, outDir: string): string[]` exported from `scripts/build-web.js` (returns the relative paths written). Running `node scripts/build-web.js` builds `www/` next to it. `package.json` scripts: `"test": "node --test tests/*.test.js"`, `"build:web": "node scripts/build-web.js"`.

`buildWeb` empties `outDir`, copies each `FILES` entry (query string removed, `./` skipped), copies `node_modules/@capacitor/core/dist/capacitor.js` to `capacitor.js`, and in the copied `index.html` inserts `<script src="capacitor.js"></script>` on its own line before the first `<script src=`. The repo's own `index.html` is never changed.

- [ ] **Step 1: Write the failing tests:**
  - `every local file index.html loads is in the service worker list` (each local `src=`/`href=` in `index.html`, query removed, is in `FILES` without query; skip `http`).
  - `buildWeb copies only the app files`: into a temp dir; the set of written paths equals `FILES` (no query, no `./`) plus `capacitor.js`; none starts with `tests/`, `docs/`, `scripts/`, `android/`, and none is `package.json`.
  - `the app copy loads the Capacitor runtime first`: in `out/index.html`, `capacitor.js` appears before `timer.js`; the repo `index.html` does not contain `capacitor.js`.
  - `the website does not publish the build files`: `.assetsignore` lines include `node_modules`, `www`, `android`, `scripts`, `package.json`, `.github`.
- [ ] **Step 2:** `npm init -y` is not used; write `package.json` by hand (`"name": "kamatis"`, `"private": true`, scripts above). Then `npm i @capacitor/core@9 @capacitor/android@9 @capacitor/local-notifications@9` and `npm i -D @capacitor/cli@9 @capacitor/assets`. Run `node --test tests/build-web.test.js`. Expected: FAIL, `Cannot find module '../scripts/build-web.js'`.
- [ ] **Step 3: Implement** `sw.js` export and `scripts/build-web.js`. Update `.gitignore` and `.assetsignore` (keep LF).
- [ ] **Step 4: Run** `npm test`. Expected: all pass. Run `npm run build:web` and list `www/`: only app files plus `capacitor.js`.
- [ ] **Step 5: Commit** `sw.js scripts/build-web.js package.json package-lock.json tests/build-web.test.js .gitignore .assetsignore` as "Copy step that builds www/ for the Android app".

### Task 4: Capacitor Android project

**Files:**
- Create: `capacitor.config.json`, `android/` (generated), `assets/` (icon sources for `@capacitor/assets`)
- Modify: `android/app/src/main/AndroidManifest.xml`, `android/app/build.gradle`, `android/app/src/main/res/values/strings.xml` if needed

**Interfaces:**
- Consumes: `npm run build:web` from Task 3.
- Produces: `npx cap sync android` works from a clean checkout after `npm ci && npm run build:web`.

- [ ] **Step 1:** `capacitor.config.json`: `{ "appId": "com.biglaanlabs.kamatis", "appName": "Kamatis", "webDir": "www", "plugins": { "LocalNotifications": { "iconColor": "#D9482F" } } }`. Run `npm run build:web && npx cap add android`. Expected: `android/` created, no errors (no Android SDK is needed for this).
- [ ] **Step 2: Icons and splash:** put `icons/icon-512.png` as `assets/icon-only.png`, `icons/icon-maskable-512.png` as `assets/icon-foreground.png`, a plain `#FFF3E2` 1024 PNG as `assets/icon-background.png`; run `npx capacitor-assets generate --android --iconBackgroundColor "#FFF3E2" --splashBackgroundColor "#FFF3E2"`. Expected: `mipmap-*` and splash files updated under `android/app/src/main/res/`.
- [ ] **Step 3: Exact alarms:** in `AndroidManifest.xml` add `<uses-permission android:name="android.permission.USE_EXACT_ALARM" />` and `<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" android:maxSdkVersion="32" />`. Before committing, read Google Play's current "Exact alarm permission" policy and confirm a Pomodoro timer qualifies for `USE_EXACT_ALARM`; if it does not, drop that line, keep `SCHEDULE_EXACT_ALARM` without `maxSdkVersion`, and note in `AI_CONTEXT.md` that alarms may be a few minutes late on Android 14+ unless the user allows exact alarms.
- [ ] **Step 4: Version:** `versionCode 1`, `versionName "1.0.0"` in `android/app/build.gradle`.
- [ ] **Step 5: Verify:** `npx cap sync android` succeeds and lists `@capacitor/local-notifications`; `git status` shows no `www/`, `node_modules/`, `.jks` or `local.properties`; `npm test` passes.
- [ ] **Step 6: Commit** `capacitor.config.json assets android` as "Android app project (Capacitor)".

### Task 5: Debug build on GitHub Actions

**Files:**
- Create: `.github/workflows/android.yml`

**Interfaces:**
- Consumes: `npm test`, `npm run build:web`, `npx cap sync android`, `android/gradlew`.
- Produces: artifact `kamatis-debug-apk` (`app-debug.apk`) on every push to `main` and on manual run.

- [ ] **Step 1: Workflow:** `on: push (branches: main), workflow_dispatch (input release: boolean, default false)`. Job `build` on `ubuntu-latest`: checkout, `actions/setup-node` 22 with npm cache, `actions/setup-java` temurin 21 with gradle cache, `npm ci`, `npm test`, `npm run build:web`, `npx cap sync android`, `chmod +x android/gradlew`, `cd android && ./gradlew assembleDebug`, upload `android/app/build/outputs/apk/debug/app-debug.apk` as `kamatis-debug-apk`.
- [ ] **Step 2: Commit and push** `.github/workflows/android.yml` as "Build the Android app on GitHub".
- [ ] **Step 3: Verify:** `curl -s https://api.github.com/repos/Lowenhein28/pomodoro-buddy/actions/runs?per_page=1` until `status` is `completed`; expected `conclusion: success`. If it fails, read the job log in the browser (owner) and fix.
- [ ] **Step 4: Owner check on a phone:** download `kamatis-debug-apk` from the run page, install it, then:
  1. It opens offline (airplane mode).
  2. First Start asks for notifications.
  3. A 1 minute focus with the screen locked rings on time.
  4. Pause cancels it.
  5. Mute makes it silent.
  6. The Biglaan Labs, Instagram and Facebook links open the browser, and Back returns to Kamatis.

  Fix anything that fails before Task 6.

### Task 6: Signed release build (owner involved)

**Files:**
- Modify: `.github/workflows/android.yml`
- Modify: `C:\Users\goodwin.silva\ai-playground\project-notes\pomodoro-buddy\AI_CONTEXT.md` (Secrets section: names only, where the backup lives)

- [ ] **Step 1: Release job:** runs only when `workflow_dispatch` input `release` is true. Decode `ANDROID_KEYSTORE_BASE64` to `$RUNNER_TEMP/kamatis.jks`, run `./gradlew bundleRelease` with `-Pandroid.injected.signing.store.file=$RUNNER_TEMP/kamatis.jks -Pandroid.injected.signing.store.password=$ANDROID_KEYSTORE_PASSWORD -Pandroid.injected.signing.key.alias=$ANDROID_KEY_ALIAS -Pandroid.injected.signing.key.password=$ANDROID_KEY_PASSWORD` (from secrets via `env`), upload `android/app/build/outputs/bundle/release/app-release.aab` as `kamatis-release-aab`. Never `echo` a secret.
- [ ] **Step 2: Owner makes the key** on their own machine, outside any repo: `keytool -genkeypair -v -keystore kamatis-upload.jks -alias kamatis -keyalg RSA -keysize 2048 -validity 10000` (owner types the passwords), then backs up the `.jks` and passwords (password manager plus a second place). Owner adds the four secrets in GitHub (repo Settings, Secrets and variables, Actions); the base64 value comes from `[Convert]::ToBase64String([IO.File]::ReadAllBytes("kamatis-upload.jks"))`. Claude never sees the values.
- [ ] **Step 3: Commit and push** the workflow change as "Signed release build for Google Play", then run the workflow by hand with `release` true. Expected: success and a `kamatis-release-aab` artifact.
- [ ] **Step 4: Notes:** update `AI_CONTEXT.md` (Hosting/Play section: how to build a release, secret names, key backup rule, versionCode rule) and push the notes.
