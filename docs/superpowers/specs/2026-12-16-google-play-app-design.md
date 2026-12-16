# Kamatis on Google Play · design

## Why
The owner wants Kamatis Pomodoro on the Google Play Store as Biglaan Labs' first store app. The Play app must not depend on the website: if kamatis.biglaanlabs.com has a problem, the app keeps working, and the other way round. A Pomodoro app on a phone also has to tell you when a session ends while the phone is locked, which the website can't do reliably.

## Goals
- An Android app, published on Google Play, that carries its own copy of Kamatis and works fully offline from the first open.
- When a focus or break session ends with the phone locked or Kamatis in the background, Android shows a notification with sound.
- Built on GitHub Actions, so nothing has to be installed on the work laptop.
- The website keeps working exactly as today.

## Non-goals
- iPhone / App Store, Microsoft Store.
- Notifications for the overtime roasts (1, 5, 15, 30 minutes). Those stay in-app only.
- Analytics inside the app.
- The 12-tester closed test and store listing logistics (handled after the app builds; owner's call 2026-12-16).
- An automated emulator test on GitHub (deferred to the testing step).

## Anti-goals
- The app loading anything from kamatis.biglaanlabs.com, or breaking when the site is down.
- A late or missing alarm after a phone sleeps.
- A ringing alarm after the user paused, skipped, reset or switched tabs.
- Spicy curse words on the lock screen.
- The signing key or its passwords in this public repo.
- A second copy of the app code to maintain.

## Constraints
- The web app stays plain HTML, CSS, JS with no bundler. Capacitor tooling (`package.json`, `android/`) is added only for the Android build.
- No em dashes, buttons at least 44px, keep each file's line endings, `?v=N` rules still apply.
- Repo is public: secrets only as GitHub Actions secrets, names recorded, never values.
- Existing tests (`node --test tests/*.test.js`) keep passing; new logic gets tests.

## Approaches
1. **PWABuilder / Bubblewrap (Trusted Web Activity).** The app shows the live site. Free, tiny, auto-updates. Rejected by the owner: a site problem becomes an app problem.
2. **Capacitor (picked).** The app bundles the web files and adds native features through plugins (here, local notifications). Independent of the site and allows a real lock-screen alarm. Cost: each update is a new build plus Play review, and an Android build toolchain is needed.
3. **Native Kotlin rewrite.** Full control, but a second codebase to maintain. Rejected: too much for a simple timer.

Build machine (owner's call): **GitHub Actions** builds the app, because the work laptop has no Android tools and its emulator support (Windows Hypervisor Platform) is off. A personal laptop with Android Studio remains an option later.

## Design

### Project
- Capacitor added to the Kamatis repo: `package.json` (Capacitor CLI, core, android, local-notifications), `capacitor.config.json`, and the generated `android/` project committed.
- App ID `com.biglaanlabs.kamatis` (permanent once published). App name "Kamatis". Existing icons and colours (`#D9482F`, `#FFF3E2`) for launcher icon and splash.
- A copy step (`npm run build:web`, a small Node script) copies only the app files into `www/` (git-ignored). The file list comes from the same list the service worker uses, so there is one list to keep up to date. Docs, tests and config never reach the app.
- Website deploy (`.assetsignore`) excludes the new files (`package.json`, `node_modules`, `android`, `www`, `capacitor.config.json`, `.github`, `scripts`).

### App-only behaviour
- Detect the app with `window.Capacitor && Capacitor.isNativePlatform()`.
- In the app: don't register the service worker. Instagram, Facebook and biglaanlabs.com links open in the phone's browser, not inside the app.
- The CSP stays as it is (it already allows only the app's own files, plus the analytics beacon, which simply isn't present in the app). Builder checks the Capacitor bridge works under it.

### Phone alarm
- Hook into `schedule()` in `app.js`, which already runs after every state change. A new small module (`notify.js`) gets the timer state and keeps exactly one pending Android notification in step with it:
  - running: notification at the session's end time;
  - paused, idle, overtime, reset, tab switch: cancel it;
  - auto-start on: also schedule the following session's end (one step ahead), and reschedule when the app runs again.
- Text in Kamatis's voice, always clean, following the language setting. For example Taglish focus end "Focus tapos na. Break muna!", break end "Break over. Balik trabaho."; English focus end "Focus done. Take your break!", break end "Break's over. Back to it." Final wording can be tuned in the lines work.
- Muted in the app: notification still shows, silently.
- Permission asked the first time the user presses Start in the app. If refused, the app works like the website (sound only while open) and doesn't ask again on every Start.
- Exact timing: use exact alarms that fire in Doze where Android allows it; if exact-alarm permission is not available, fall back to Android's inexact allow-while-idle alarm. Builder checks the current Play policy on `SCHEDULE_EXACT_ALARM` vs `USE_EXACT_ALARM` for timer apps and picks the allowed one.
- On the website nothing changes: `notify.js` does nothing when not in the app.

### Builds
- GitHub Actions workflow on push to `main` and by hand: run tests, `build:web`, `cap sync android`, Gradle build. Uploads a **debug APK** to install on a phone for trying out.
- By hand (workflow input or tag): a **signed release AAB** for Play. Signing key and passwords come from GitHub Actions secrets (names: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`). The owner creates the key once and keeps a backup outside the repo; losing it means the app can't be updated.
- Version: `versionName` 1.0.0, `versionCode` raised for every Play upload.

### Store prep (drafts only, after the build works)
- Privacy policy page on biglaanlabs.com (Kamatis collects nothing; settings stay on the phone).
- Store listing text draft.

## Left to the builder
- Capacitor version and how the plugin is reached without a bundler (global `Capacitor.Plugins` or a copied core script), within the CSP.
- How the notification sound is set (default channel sound is fine).
- Exact workflow steps, Java/Gradle versions, caching.
- Tests for `notify.js` scheduling logic with a fake plugin.
