# Timer waits for you: design

Date: 2026-12-07. Approved by the user in chat.

## Why

After a day of real use: the end-of-focus chime was easy to miss, the app moved into the break by itself, and the clap-back choices repeated.

## What changes

1. Alarm. A ringing pattern of about 3 seconds when any timer ends. Mute still silences it.
2. The timer waits. When focus reaches 00:00 the alarm rings and the clock counts up until the user clicks Start break. Breaks already worked this way.
3. Overwork comments. Kamatis speaks at 1, 3 and 7 minutes past the end of focus (`overwork1`, `overwork3`, `overwork7`).
4. Setting "Auto-start the next timer". Off by default. On: the alarm rings and the next timer starts by itself, in both directions.
5. More clap-backs. At least 8 per situation, 3 random ones shown each time.
6. Mode tabs (Pomodoro, Short Break, Long Break). Clicking one switches to that timer, ready but not started.

## Decisions

- A round counts as done at 00:00, even if the user keeps working.
- Switching tabs in the middle of a focus round counts as skipping it. Switching from a running break to Pomodoro counts as skipping the break. Switching between the two break tabs is free.
- The Skip button stays.
- Short or long break is still suggested automatically; the tabs override it.
- The long-break praise line is spoken only when the break follows a finished round.

## Approaches considered

- Overtime in both directions with one setting (chosen): one rule for focus and break, small change to the timer.
- Separate settings for "auto-start breaks" and "auto-start focus": more control, more to explain. Not needed yet.
- A repeating alarm until clicked: hard to ignore, but annoying in an office. The 1, 3 and 7 minute comments already nudge.

## Not in this change

Voice, countdown surviving a reload, undo for Skip.
