# Pomodoro Buddy: design

Date: 2026-12-07

## Intent

A pomodoro timer that is fun to keep open. Instead of only ringing, a chibi tomato character ("Kamatis") notices how you work and banters with you about it (bardagulan: playful roasting, and you can clap back).

## Goals

- A working pomodoro timer: focus, short break, long break.
- A character with a face that changes mood and comments on what you do.
- The user can answer back and the buddy replies.
- Runs by opening one file. No install, no account, no cost.

## Non-goals

- Real AI replies (planned for later, see "Left open").
- Task lists, accounts, syncing between devices, a phone app.

## Anti-goals

- A buddy that nags so often it gets muted. It speaks at moments that matter, not every minute.
- Roasts that are mean. The tone is a friend teasing you, and it is proud of you when you do well.
- Lines that repeat back to back.

## Approaches considered

1. **Scripted brain, one page.** The buddy picks lines from a written pool based on what just happened. Free and offline. Lines can repeat over time.
2. **Real AI replies.** Never repeats, but needs a paid API key and a server.
3. **Scripted now, AI later (picked by the user).** Same as 1, but all buddy talk goes through one function, so an AI source can replace the line pool later without touching the timer.

## Decided by the user

- The buddy reacts to: skipped breaks, pausing a lot, working late, streaks, breaks that run too long.
- Tone: fun, bardagulan.
- Look A, "Kamatis": a smug tomato on a warm cream background, tomato-red accent, serif timer digits, white speech bubble above the buddy, comeback buttons below the controls. Mockup: `.superpowers/brainstorm/1802-1796611527/content/buddy-look.html`.
- Clap-back buttons, Taglish lines, mood faces drawn in code, saved streaks, sounds with mute (proposed by Claude, agreed by the user).

## Claude's calls (not discussed, change freely)

- **Stack:** plain HTML, CSS and JS, no build step, no libraries. Folder `Projects/pomodoro-buddy/`.
- **Files:** `index.html`, `style.css`, `timer.js` (the clock), `buddy.js` (what it notices and which line it picks), `lines.js` (all the dialogue, easy to edit), `face.js` (the SVG face and moods), `app.js` (wires them together).
- **Times:** 25 min focus, 5 min short break, 15 min long break after 4 focus rounds. Adjustable in a small settings panel.
- **Clock accuracy:** the timer works from the real end time, not by counting ticks, so it stays correct when the tab is in the background. The tab title shows the time left.
- **What counts as what:**
  - Pausing a lot: 3 or more pauses in one focus round.
  - Skipped break: pressing Skip during a break. It escalates when done twice in a row.
  - Break too long: when a break ends, the next focus round does not auto-start. The buddy waits, and comments at 1, 3 and 7 minutes over.
  - Working late: a focus round started between 11pm and 5am.
  - Streak: focus rounds finished today without skipping a break, plus days in a row with at least one finished round.
  - Also praised: finishing a round with zero pauses, and coming back after days away.
- **Moods:** idle, focused, smug, proud, annoyed, sleepy, shocked. Each is a different set of eyes, brows and mouth on the same tomato, with a small bounce or wobble. Motion is turned off for people who set "reduce motion".
- **Clap back:** after a roast, 2 or 3 comeback buttons appear. Each has its own reply from the buddy. One exchange, then the buttons go away. Ignoring them is fine.
- **Lines:** at least 8 per situation so repeats are rare, and the buddy never says the same line twice in a row. Lines can use numbers ("pang-apat na 'yan").
- **Sound:** short chirps made in the browser (no audio files), different for round end, break end and roasts. Mute button, remembered.
- **Saved in the browser only:** settings, mute, streaks, today's counts. A "reset" button clears it.
- **Works on phones** at 360px wide, buttons at least 44px tall.

## Left open

- **AI later:** `buddy.js` exposes one function that takes "what happened" plus the stats and returns a line and a mood. Swapping in an AI means replacing that one function. Not built now.
- Exact wording of the lines is the builder's job, in the tone above.
