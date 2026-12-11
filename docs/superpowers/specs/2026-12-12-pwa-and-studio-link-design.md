# Installable app and studio link · design

## Why
The owner is making Pomodoro Buddy public. People should be able to install it on their home screen and recognize it by Kamatis's face. People who like it should find the studio, Biglaan Labs, on Instagram.

## Goals
- Installable from the live site (GitHub Pages now, maybe a custom domain later), on Android, iPhone and desktop.
- App icon and browser tab icon are Kamatis, the tomato.
- Works offline once it has been opened online.
- A "Made by Biglaan Labs" link to https://www.instagram.com/biglaan.labs/ under the stats on the main screen, and in Settings.

## Non-goals
- Our own "Install" button or popup. Browsers offer install in their menu; iPhone uses Share, then Add to Home Screen.
- Notifications, background sync, app stores.
- Share previews for social posts (can come later).

## Anti-goals
- An installed copy stuck on an old version after an update.
- The link making the main screen scroll.
- Breaking the double-click (`file://`) way of opening it.

## Constraints
- Plain HTML, CSS, JS. No build step, no new dependencies (Pillow is used once, locally, to draw the icon images; the PNGs are committed).
- All paths relative (`./`), so it works under `/pomodoro-buddy/` and on a custom domain.
- Keep the Content-Security-Policy tight: add only `manifest-src 'self'`, `worker-src 'self'`, and `'self'` to `img-src`.
- Layout must still fit without scrolling. Link at least 44px tall to tap.

## Approaches
1. **Network first, saved copy when offline (picked).** Online users always get the latest files, offline still works. Fits the existing `?v=N` cache-busting.
2. Saved copy first. Faster offline start, but installed users see the old version until a second reload after each update. Rejected: the owner will be updating a public app.
3. Manifest only, no service worker. Some browsers install it, but no offline use and weaker install support. Rejected.

## Design
- `manifest.webmanifest`: name "Pomodoro Buddy", short name "Pomodoro" (fits under home-screen icons), `start_url` and `scope` `./`, `display: standalone`, background `#FFF3E2`, theme `#D9482F`, icons below.
- Icons drawn from the idle tomato in `index.html`: `icons/icon-192.png`, `icons/icon-512.png` (tomato on transparent), `icons/icon-maskable-512.png` and `icons/apple-touch-icon.png` (180px, tomato on the cream background, inside the safe area), `icons/favicon.svg` for the browser tab.
- `index.html`: manifest link, theme-color, apple-touch-icon, iOS title, favicon, CSP update, the credit link.
- `sw.js`: on install, save the app files; on fetch, try the network, update the saved copy, fall back to it when offline. Old saved copies are removed when a new version activates.
- `app.js`: register `sw.js` only when the page is on http(s) and the browser supports it.
- Credit link: small text in the muted brown, opens Instagram in a new tab (`rel="noopener"`). Hidden on screens 340px tall or less, where it would not fit. Also a line in the Settings dialog.
- Tests: manifest is valid JSON with the needed fields and existing icon files; every file `index.html` loads is in the service worker's list.

## Left to the builder
Exact icon size inside the canvas, credit link spacing, cache name.
