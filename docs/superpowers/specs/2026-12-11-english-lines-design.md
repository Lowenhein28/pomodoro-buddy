# English lines and language picker: design

## Why

The site is public. Visitors who do not speak Filipino should get Kamatis in plain English, with the same smug, roasting personality. Filipino visitors keep Taglish.

## Goals

- A full English set of Kamatis lines with the same shape as the Taglish set: 19 situations, each with regular lines, spicy lines (mild cursing) and clap-backs.
- The language is picked automatically on first visit, and the user can change it in Settings.
- The existing "Let Kamatis curse a little" switch works the same in both languages.

## Non-goals

- No other languages.
- No translation of the settings screen, buttons or stats. They are already in English.
- No voice clips for English.

## Anti-goals

- No word-for-word translation of the Taglish lines. English Kamatis should sound like a native English roaster, not translated Filipino.
- No outside service for location. Nothing about the visitor leaves their device.
- Clean mode must stay fully clean, with no swearing and no near-swears like "freaking".

## Approaches considered

- **A. Device time zone and language (picked).** Runs on the device, works offline, sends nothing out. A Filipino abroad on a foreign time zone gets English first and can switch.
- **B. IP lookup service.** More accurate, but sends every visitor's IP address to a third party, adds a network call and can fail. Rejected because the repo is public and privacy matters.

## How it works

**Auto-detect.** Taglish if either:
- the device time zone is `Asia/Manila`, or
- any browser language starts with `fil` or `tl`, or is `en-PH` (case does not matter).

Otherwise English.

**Setting.** Settings gets a "Language" dropdown: Auto (default), Taglish, English. It is saved in the existing `pomodoro-buddy-v1` storage as `lang: 'auto' | 'tl' | 'en'`. Old saves without `lang` count as Auto.

**Switching.** After a change is saved, the next thing Kamatis says uses the new language. The bubble immediately shows a greeting in the new language so the change is visible.

**Other Taglish text that follows the language:**
- the fallback greeting ("Tara, trabaho na."), with an English one added
- the "Reset everything" confirm message, with an English one added
- the `lang` attribute on the bubble and the clap-back area (`tl` or `en`), so screen readers pronounce it right

## English lines

- Written to match `docs/kamatis-persona.md`. That file wins over anything here about tone.
- Same 21 situation keys and same moods as the Taglish file (overtime and overwork now step at 1, 5, 15 and 30 minutes).
- Counts match the Taglish set per situation.
- Clap-backs marked `promise: true` use `{n}` for the day's "last one" count, the same as in Taglish.
- Lines that use `{n}` in Taglish also use `{n}` in English.
- Clap-back labels stay short so they fit on a button at 360px width.
- **Spicy words (my call):** damn, hell, crap, ass, shit, pissed. No f-word, no slurs, nothing aimed at who someone is. The roast is about the user's habits only.
- No em dashes, as with the rest of the project.

## What is left to the builder

- File layout: English lines in a new `lines-en.js` next to `lines.js`, and the detect function in a small file with tests.
- How the buddy gets the current line set (for example, passing a function, like `spicy` already is).
- Bump the `?v=4` tags to `?v=5` in `index.html`.
- Tests: the English file has the same keys and `{n}` usage as Taglish, every clap-back is complete, no em dashes; detection covers Manila, `fil`, `tl`, `en-PH`, and a non-PH case.
