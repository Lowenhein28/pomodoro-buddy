# Installable app and studio link Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make Pomodoro Buddy installable with a Kamatis icon, working offline, and add a "Made by Biglaan Labs" Instagram link.

**Architecture:** A web manifest plus PNG/SVG icons drawn from the idle tomato, a network-first service worker that keeps a saved copy for offline, registered from `app.js` only on http(s). A small credit link under the stats and in Settings.

**Tech Stack:** Plain HTML/CSS/JS, `node --test`. Pillow used once locally to draw PNGs (not a project dependency).

**Spec:** `docs/superpowers/specs/2026-12-12-pwa-and-studio-link-design.md`

## Global Constraints
- No build step, no new dependencies. Must still work from `file://` (no errors there).
- All manifest and service worker paths relative (`./`).
- CSP becomes: `default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'`.
- Layout fits without scrolling. Tap targets at least 44px. No em dashes.
- Colors: background `#FFF3E2`, theme `#D9482F`, muted text `#8F5539`.
- Bump every `?v=` in `index.html` to `9`.
- Keep each file's own line endings (all LF now).

## Review Focus
1. Opening the installed app offline: start URL is `./`, not `index.html`, so `./` must be in the saved list and navigations must fall back to the saved page. Test in Task 3.
2. A `?v=` bump: the saved list must name the exact URLs `index.html` loads, or offline breaks after an update. Test in Task 3.
3. Online after an update: users must get the new files, not the saved ones (network first). Checked in the browser in Task 5.
4. Double-click `file://`: no service worker attempt and no console errors. Checked in Task 5.
5. The credit link pushing the worst case into scrolling at 360x640, 640x360 and 568x320. Checked in Task 5.

---

### Task 1: Icons

**Files:**
- Create: `icons/icon-192.png`, `icons/icon-512.png` (tomato on transparent, filling about 90%), `icons/icon-maskable-512.png` (tomato about 60% wide on `#FFF3E2`, inside the center 80% safe circle), `icons/apple-touch-icon.png` (180px, cream background, tomato about 80%), `icons/favicon.svg` (the idle tomato SVG from `index.html`, shadow ellipse removed, viewBox cropped to the tomato).

- [ ] **Step 1:** Build `icons/favicon.svg` from the tomato group and idle `#face-parts` in `index.html`.
- [ ] **Step 2:** Render the PNGs from that SVG in a headless browser (Playwright screenshot with transparent background), compose backgrounds with Pillow. Script lives in the scratchpad, not the repo.
- [ ] **Step 3:** Look at each PNG. Expected: the tomato is recognizable at 48px, nothing cut off.

### Task 2: Manifest and page head

**Files:**
- Create: `manifest.webmanifest`
- Modify: `index.html` head (CSP, `<link rel="manifest">`, `<meta name="theme-color" content="#D9482F">`, `<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">`, `<meta name="apple-mobile-web-app-title" content="Pomodoro">`, favicon `icons/favicon.svg` replacing `data:,`)
- Test: `tests/pwa.test.js`

- [ ] **Step 1: Write the failing test** `manifest has what installing needs`: parses as JSON; `name === 'Pomodoro Buddy'`, `short_name === 'Pomodoro'`, `start_url === './'`, `scope === './'`, `display === 'standalone'`, `background_color === '#FFF3E2'`, `theme_color === '#D9482F'`; icons include 192 and 512 `any` and a 512 `maskable`; every icon `src` exists on disk and its PNG header width/height match `sizes`. Also `index.html links the manifest and icons`: contains `rel="manifest" href="manifest.webmanifest"`, the apple-touch-icon link, and the CSP string from Global Constraints.
- [ ] **Step 2:** Run `node --test tests/pwa.test.js`. Expected: FAIL (no manifest).
- [ ] **Step 3:** Write `manifest.webmanifest` and the head changes.
- [ ] **Step 4:** Run `node --test tests/*.test.js`. Expected: all pass.
- [ ] **Step 5:** Commit.

### Task 3: Service worker

**Files:**
- Create: `sw.js`
- Modify: `app.js` (registration at the end of `start()`)
- Test: `tests/pwa.test.js`

**Interfaces:**
- Produces: `sw.js` sets `const CACHE = 'pomodoro-buddy-v9'` and `const FILES = [...]`, and ends with `if (typeof module !== 'undefined') module.exports = { CACHE, FILES };` so the test can read them. Event listeners are added only when `self.addEventListener` exists.

- [ ] **Step 1: Write the failing tests** `service worker saves every file the page loads`: every `src="..."`/`href="..."` local path in `index.html` (scripts, stylesheet, manifest, icons) is in `FILES`, exactly as written (with `?v=9`); `FILES` includes `'./'` and `'index.html'` and every icon in the manifest. `cache name follows the asset version`: `CACHE` ends with the same `v9` as `index.html`.
- [ ] **Step 2:** Run. Expected: FAIL (no `sw.js`).
- [ ] **Step 3:** Write `sw.js`: `install` saves `FILES` and calls `skipWaiting()`; `activate` deletes caches other than `CACHE` and calls `clients.claim()`; `fetch` (GET, same origin only) tries the network, puts the response in the cache, and on failure returns the cached match, using `caches.match('index.html')` for navigations with no match.
- [ ] **Step 4:** In `app.js`, after setup: register `'sw.js'` only if `'serviceWorker' in navigator` and `location.protocol` is `http:` or `https:`; swallow registration errors.
- [ ] **Step 5:** Run all tests. Expected: all pass. Commit.

### Task 4: Credit link

**Files:**
- Modify: `index.html` (after `#stats`: `<p class="credit"><a href="https://www.instagram.com/biglaan.labs/" target="_blank" rel="noopener">Made by Biglaan Labs</a></p>`; same link as a `.note` line at the bottom of the Settings form), `style.css`

- [ ] **Step 1:** Style `.credit a`: 14px, `#8F5539`, `min-height: 44px`, inline-flex centered, underline on hover and focus. `.credit` gets `grid-area: credit` in the sideways layout (add `"credit credit"` row) and `display: none` in the `max-height: 340px` query.
- [ ] **Step 2:** Commit with Task 5's check results.

### Task 5: Check in the browser, notes, commit

- [ ] **Step 1:** Serve on `http://127.0.0.1:8765`. Check: no console errors; `navigator.serviceWorker.controller` set after a reload; manifest loads (DevTools-equivalent: `fetch('manifest.webmanifest')` ok, no CSP errors).
- [ ] **Step 2:** Offline check: with the worker active, set the browser offline, reload `./`. Expected: app loads.
- [ ] **Step 3:** Worst case (longest line, three longest clap-backs, stats, Skip shown) at 360x640, 640x360, 568x320 and 1280x720: `scrollHeight <= innerHeight`, no sideways scroll. Fix spacing if not.
- [ ] **Step 4:** `file://` in headless Edge: scripts run, no service worker errors.
- [ ] **Step 5:** Update `AI_CONTEXT.md` (structure, CSP decision, gotcha: bump `CACHE` with `?v=`, change log). Commit. List unpushed commits.
