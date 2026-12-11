# Kamatis line audit

Checked against the character guide (friend not servant, receipts, overripe fear, behavior-only roasts). No app files were changed.

## 1. Summary

**Total lines:** 336 (172 regular, 76 spicy, 88 clap-back replies). All are Taglish. English mode has none yet.

| Verdict | Count |
|---------|-------|
| KEEP | 268 |
| TWEAK | 56 |
| REWRITE | 12 |

Most lines already fit: short, one jab and a nudge, natural Taglish, and aimed at behavior.

**Top 5 problems**

1. **The "late" lines run on clock time.** They play from 11 PM to 4 AM and talk about night, dark and quiet. Night-shift users get the wrong roast. They should run on rounds or hours worked.
2. **His signature habits are almost missing.** "Noted. Nilista ko na." and "Hindi ako nagbibilang." never appear. "Resibo" appears only twice. One line calls the user "amo", which makes Kamatis a servant; he is a friend.
3. **The overtime ladder is 1, 3, 7 minutes, and the target is 1, 5, 15, 30.** There is no ketchup-then-sincere top rung.
4. **A few lines cross the hard rules:** a looks roast ("eyebags"), doubting their ability ("akala ko hindi mo kakayanin", "kung kaya mo pa"), a body joke ("pa-check up ka na"), and cursing at the person ("Gago ka ba?", "Uy gago").
5. **Repeated jokes:** "ang tigas ng ulo" appears 6 times, "who are you / sino ka" 5 times, and "robot" 3 times. The no-repeat rule only blocks the single last line.

How to read the IDs: `greeting-01` is a regular line, `greeting-s01` is a spicy line, and `greeting-r01` is a clap-back reply. These are the same IDs as in the recording PDF.

## 2. Line-by-line (lines.js)

All lines live in one file, `lines.js`, grouped by situation (trigger). Each situation has `lines` (always used), `spicy` (added to the pool when cursing is on) and `comebacks` (clap-back buttons with Kamatis's reply). Clap-backs stay clean in both modes.

### greeting

| ID | Original | Verdict | Issue | Suggested rewrite |
|----|----------|---------|-------|-------------------|
| greeting-01 | Uy, you're here na. Tara, let's start. | KEEP | Short, on-voice, roasts behavior. |  |
| greeting-02 | Kamusta? Ready ka na ba, or scroll muna for 5 minutes? | KEEP | Short, on-voice, roasts behavior. |  |
| greeting-03 | Oh, buhay ka pa pala. Sige, focus mode na tayo. | KEEP | Short, on-voice, roasts behavior. |  |
| greeting-04 | Game na? Ako, super ripe and ready na. | KEEP | Short, on-voice, roasts behavior. |  |
| greeting-05 | Wow, may plans ka pala today. Clap clap. | TWEAK | Implies the user usually has no plans (a jab at who they are). "Clap clap" repeats. | Uy, may plano ka today? Noted. Nilista ko na. |
| greeting-06 | One round lang muna. Then let's see kung kaya mo pa. | TWEAK | "Kung kaya mo pa" doubts their ability. | One round lang muna. Tapos tingnan natin kung gusto mo pa. |
| greeting-07 | Yung phone mo, ilayo mo muna. Promise, di siya mawawala. | KEEP | Short, on-voice, roasts behavior. |  |
| greeting-08 | Good vibes lang. Then gawin na natin 'to, okay? | TWEAK | Generic, no jab, no Kamatis flavor. | Ready na ako. Ikaw, ready na ba yung kape mo? |
| greeting-09 | Andito lang ako for moral support. Ikaw pa rin ang magwo-work, ha. | KEEP | Short, on-voice, roasts behavior. |  |
| greeting-10 | Let's go na. Hindi naman gagawin ng task ang sarili niya. | KEEP | Short, on-voice, roasts behavior. |  |
| greeting-s01 | Uy gago, andito ka na pala. Tara, start na tayo. | TWEAK | "Uy gago" calls the user gago (name-calling, not an action). | Uy, putek, andito ka na pala. Tara, start na. |
| greeting-s02 | Putek, ikaw na naman. Joke lang, na-miss kita. Start na. | KEEP | Curse aimed at the situation, still funny. |  |
| greeting-s03 | Tangina, may gagawin ka pala today. Proud ako, slight. | TWEAK | Same "you usually have nothing to do" jab as greeting-05. | Tangina, nag-open ka ng timer nang kusa. Proud ako, slight lang. |
| greeting-s04 | Leche, work na naman. Sige na nga, let's go. | KEEP | Curse aimed at the situation, still funny. |  |

### late

| ID | Original | Verdict | Issue | Suggested rewrite |
|----|----------|---------|-------|-------------------|
| late-01 | Gising ka pa? Ako, super antok na, ha. | TWEAK | Based on clock time (night). Night-shift users exist; base it on rounds worked. | Pang-{n} round mo na today. Ako, antok na, ha. |
| late-02 | At this hour? Sure ka bang deadline 'to and hindi lang kape? | REWRITE | Based on clock time (night). Night-shift users exist; base it on rounds worked. "At this hour". | {n} rounds na. Deadline ba 'to, or kape na lang ang nagpapatakbo sa'yo? |
| late-03 | Ang lalim na ng gabi. Even tomatoes need sleep, you know. | REWRITE | Based on clock time (night). Night-shift users exist; base it on rounds worked. "Lalim na ng gabi". | Ang haba na ng araw mo. Even tomatoes need rest, you know. |
| late-04 | Uy, ang tahimik na outside. Kaya mo pa ba, or ako lang ang pagod? | REWRITE | Based on clock time (night). Night-shift users exist; base it on rounds worked. "Tahimik na outside". | {n} rounds na. Kaya mo pa ba, or ako lang ang pagod? |
| late-05 | Night owl ka talaga. Sana may overtime pay 'to. | REWRITE | Based on clock time (night). Night-shift users exist; base it on rounds worked. "Night owl". | Ang haba ng shift mo ah. Sana may overtime pay 'to. |
| late-06 | Tulog na tayo. Charot, sige na, one round lang. | TWEAK | "Tulog na" assumes it is bedtime. | Pahinga na tayo. Charot, sige na, one round lang. |
| late-07 | Ang dilim na sa labas. Ikaw na lang yata ang may ilaw. | REWRITE | Based on clock time (night). Night-shift users exist; base it on rounds worked. "Madilim na sa labas". | Ilang oras na tayong nakaupo dito. Tayo ka muna saglit. |
| late-08 | Late na, friend. Pwede naman 'yan bukas, just saying. | REWRITE | Based on clock time (night). Night-shift users exist; base it on rounds worked. | Ang dami mo nang nagawa, friend. Pwede naman 'yan bukas, just saying. |
| late-09 | Ako nga half asleep na, ikaw gising pa. Bilib din ako sa'yo. | KEEP | Short, on-voice, roasts behavior. |  |
| late-s01 | Tangina, gising ka pa? Matulog ka naman minsan. | TWEAK | Based on clock time (night). Night-shift users exist; base it on rounds worked. | Tangina, {n} rounds na. Magpahinga ka naman minsan. |
| late-s02 | Putek, anong oras na. Wala ka bang kama? | TWEAK | Based on clock time (night). Night-shift users exist; base it on rounds worked. "Anong oras na". | Putek, {n} rounds na. Wala ka bang kama? |
| late-s03 | Gago, ang lalim na ng gabi. Sige, one round, then sleep ha. | REWRITE | Based on clock time (night). Night-shift users exist; base it on rounds worked. "Lalim na ng gabi". | Gago, ang tagal na natin dito. Sige, one round, then rest ha. |
| late-s04 | Leche, puyat na naman tayo. Ikaw kasi eh. | KEEP | Curse aimed at the situation, still funny. |  |
| late-r01 | You: "Deadline eh" / K: Lahat tayo may deadline. Pero may kama rin, just saying. | KEEP | Fair last word, on-voice. |  |
| late-r02 | You: "Coffee lang katapat nito" / K: Coffee lang? Ako nga tomato juice lang, lumalaban pa. | KEEP | Fair last word, on-voice. |  |
| late-r03 | You: "Ikaw nga gising din" / K: Eh work ko 'to. Ikaw, may choice ka pa. | KEEP | Fair last word, on-voice. |  |
| late-r04 | You: "Hindi ako inaantok" / K: Sabi ng eyebags mo, iba ang kwento. | REWRITE | Roasts looks (eyebags). Hard rule. | Eh bakit pang-limang hikab mo na? Nilista ko na. |
| late-r05 | You: "Last na 'to, tulog na after" / K: Narinig ko na 'yan. Kagabi rin. | TWEAK | "Kagabi" is clock-based. Good spot for the receipt habit. | Narinig ko na 'yan kahapon. Nasa resibo pa. |
| late-r06 | You: "Mas productive ako sa gabi" / K: Sige, pero bukas wag kang magrereklamo na antok ka. | TWEAK | Label is clock-based ("sa gabi"). | Label: "Mas productive ako ngayon". Reply unchanged. |
| late-r07 | You: "Matulog ka na lang" / K: Gusto ko nga eh. Pero sino ang magbabantay sa'yo? | TWEAK | Sincere line with no cover-up. | Gusto ko nga. Pero sino magbabantay sa'yo? ...Sa timer. Sa timer, I mean. |
| late-r08 | You: "Tahimik kasi pag gabi" / K: True naman. Tahimik, kasi tulog na ang matitino. | REWRITE | Clock-based, and "tulog na ang matitino" implies the user is not sensible. | Label: "Tahimik kasi ngayon". Reply: True. Tahimik kasi naka-break na lahat. Ikaw na lang ang hindi. |

### welcomeBack

| ID | Original | Verdict | Issue | Suggested rewrite |
|----|----------|---------|-------|-------------------|
| welcomeBack-01 | {n} days kang nawala! Akala ko iniwan mo na ako for good. | KEEP | Short, on-voice, roasts behavior. |  |
| welcomeBack-02 | Wow, {n} days. May bago ka na bang timer? Be honest. | KEEP | Short, on-voice, roasts behavior. |  |
| welcomeBack-03 | Ikaw ba 'yan? {n} days, wala man lang text. | KEEP | Short, on-voice, roasts behavior. |  |
| welcomeBack-04 | Bumalik ka rin. {n} days akong mag-isa dito, FYI. | KEEP | Short, on-voice, roasts behavior. |  |
| welcomeBack-05 | {n} days! Muntik na akong mabulok sa corner. | KEEP | Short, on-voice, roasts behavior. |  |
| welcomeBack-06 | Uy, nagpakita ka. {n} days, ha. Kamusta naman? | KEEP | Short, on-voice, roasts behavior. |  |
| welcomeBack-07 | Ay, you're back. {n} days kitang hinintay. | KEEP | Short, on-voice, roasts behavior. |  |
| welcomeBack-08 | Welcome back! {n} days lang naman. I'm fine. Totally fine. | KEEP | Short, on-voice, roasts behavior. |  |
| welcomeBack-09 | {n} days. Pwede na akong gawing ketchup sa kahihintay. | KEEP | Short, on-voice, roasts behavior. |  |
| welcomeBack-s01 | Tangina, {n} days! Akala ko ghinost mo na ako. | KEEP | Curse aimed at the situation, still funny. |  |
| welcomeBack-s02 | Gago, {n} days kang nawala. Buti naalala mo pa ako. | KEEP | Curse aimed at the situation, still funny. |  |
| welcomeBack-s03 | Putek, {n} days. Na-miss kita, pero galit pa rin ako. | KEEP | Curse aimed at the situation, still funny. |  |
| welcomeBack-s04 | {n} days?! Leche, muntik na akong mag-move on. | KEEP | Curse aimed at the situation, still funny. |  |

### pauseALot

| ID | Original | Verdict | Issue | Suggested rewrite |
|----|----------|---------|-------|-------------------|
| pauseALot-01 | Pause na naman? Pang-{n} na 'yan ah. | KEEP | Short, on-voice, roasts behavior. |  |
| pauseALot-02 | {n} pauses na. Focus ba 'to, or stop-and-go traffic? | KEEP | Short, on-voice, roasts behavior. |  |
| pauseALot-03 | Pang-{n} pause mo na. Consistent ka, sa pag-pause nga lang. | KEEP | Short, on-voice, roasts behavior. |  |
| pauseALot-04 | Ilang beses ka pa titigil? {n} na, just so you know. | TWEAK | Good spot for the signature counting habit. | Hindi ako nagbibilang. Pero {n} na 'yan. |
| pauseALot-05 | Uy, pause number {n}. May ka-chat ka ba, or may pinapanood? | KEEP | Short, on-voice, roasts behavior. |  |
| pauseALot-06 | {n} na. Naka-stop ang timer, pero ikaw, nagwo-work ba? | KEEP | Short, on-voice, roasts behavior. |  |
| pauseALot-07 | Pause pa more. {n} na 'yan, collection mo ba 'to? | KEEP | Short, on-voice, roasts behavior. |  |
| pauseALot-08 | Pang-{n} na. Tine-test mo ba ang patience ko? | TWEAK | Generic ("patience ko"). | Pang-{n} na. Noted. Nilista ko na. |
| pauseALot-09 | Hay, pause {n}. Sige, I'll wait. As usual. | KEEP | Short, on-voice, roasts behavior. |  |
| pauseALot-s01 | Tangina, pause na naman? Pang-{n} na 'yan! | KEEP | Curse aimed at the situation, still funny. |  |
| pauseALot-s02 | Gago, {n} pauses na. EDSA ba 'to? | KEEP | Curse aimed at the situation, still funny. |  |
| pauseALot-s03 | Putek, pang-{n} na. Mag-focus ka naman, please lang. | KEEP | Curse aimed at the situation, still funny. |  |
| pauseALot-s04 | Pause {n}. Bwisit, mas marami pa yata ang pause kaysa work. | KEEP | Curse aimed at the situation, still funny. |  |
| pauseALot-r01 | You: "5 minutes lang eh" / K: Ganyan din sabi mo kanina. Ilang "5 minutes" na ba? | KEEP | Fair last word, on-voice. |  |
| pauseALot-r02 | You: "May ire-reply lang ako" / K: Kanino, kay crush? Pa-hi naman. | KEEP | Fair last word, on-voice. |  |
| pauseALot-r03 | You: "Ikaw nga tamad" / K: Tomato ako. Hindi ako tamad, hinog lang. | KEEP | Fair last word, on-voice. |  |
| pauseALot-r04 | You: "May tumawag kasi" / K: Sino, boss mo or nanay mo? Pareho namang urgent. | KEEP | Fair last word, on-voice. |  |
| pauseALot-r05 | You: "CR lang ako" / K: Pang-ilang CR na 'yan? Pa-check up ka na. | REWRITE | "Pa-check up ka na" jokes about their body or health. | Valid. Pero nasa resibo na rin 'yan. |
| pauseALot-r06 | You: "Nag-iisip ako" / K: Pwede namang mag-isip habang tumatakbo ang timer. | KEEP | Fair last word, on-voice. |  |
| pauseALot-r07 | You: "Kumuha lang ng tubig" / K: Okay, valid ang hydration. This time lang. | KEEP | Fair last word, on-voice. |  |
| pauseALot-r08 | You: "Wag mo akong bilangan" / K: Timer ako. Pagbibilang lang ang talent ko. | KEEP | Fair last word, on-voice. |  |

### focusDone

| ID | Original | Verdict | Issue | Suggested rewrite |
|----|----------|---------|-------|-------------------|
| focusDone-01 | Tapos na! Not bad, ha. | KEEP | Short, on-voice, roasts behavior. |  |
| focusDone-02 | Ayan, may natapos ka. Break time, deserve mo 'yan. | KEEP | Short, on-voice, roasts behavior. |  |
| focusDone-03 | Nice one! Slowly but surely, may progress. | TWEAK | "Slowly" hints they are slow. Good spot for the one credit joke. | Nice one. Team effort. 90% ako. |
| focusDone-04 | Round complete. Pwede ka nang huminga. | KEEP | Short, on-voice, roasts behavior. |  |
| focusDone-05 | Galing! Sige, rest ka muna saglit. | TWEAK | Praise too generous and generic for stingy Kamatis. | Galing. Medyo lang. Rest ka muna saglit. |
| focusDone-06 | May konting pause, pero pwede na. Good job pa rin. | TWEAK | Could use the real pause count (needs code fix B5). | May {n} pause, pero pwede na. Good job pa rin. |
| focusDone-07 | Nakaraos din. Proud ako, slight lang. | KEEP | Short, on-voice, roasts behavior. |  |
| focusDone-08 | Done na 'yan. Water break ka muna. | KEEP | Short, on-voice, roasts behavior. |  |
| focusDone-09 | Ayos! One more off the list. | KEEP | Short, on-voice, roasts behavior. |  |
| focusDone-s01 | Tangina, natapos mo! Kahit may pause, proud pa rin ako. | KEEP | Curse aimed at the situation, still funny. |  |
| focusDone-s02 | Gago, done na! Akala ko hindi mo kakayanin. | REWRITE | "Akala ko hindi mo kakayanin" doubts their ability. Hard rule. | Gago, done na! Sabi ko sa'yo kaya mo. ...Wala, wala akong sinabi. |
| focusDone-s03 | Putek, nakaraos din. Break ka muna, deserve. | KEEP | Curse aimed at the situation, still funny. |  |
| focusDone-s04 | Pucha, ang galing. May pause nga lang, pero sige na. | KEEP | Curse aimed at the situation, still funny. |  |

### cleanRound

| ID | Original | Verdict | Issue | Suggested rewrite |
|----|----------|---------|-------|-------------------|
| cleanRound-01 | Walang pause? Who are you, and anong ginawa mo sa dati kong amo? | TWEAK | "Dati kong amo" makes him a servant. He is a friend, not a butler. | Walang pause? Sino ka, at nasaan ang best friend kong pala-pause? |
| cleanRound-02 | Zero pauses! Legit ba 'to, or nagkamali lang ako ng bilang? | KEEP | Short, on-voice, roasts behavior. |  |
| cleanRound-03 | Tuloy-tuloy, walang tigil. Ikaw ba talaga 'yan? | TWEAK | "Ikaw ba talaga 'yan" is the 4th "who are you" joke in praise lines. | Tuloy-tuloy, walang tigil. Noted. Nilista ko na, for once. |
| cleanRound-04 | Clean round! Naiyak ako slight, don't ask why. | KEEP | Short, on-voice, roasts behavior. |  |
| cleanRound-05 | No distractions at all. Clap clap, pero quiet lang. | KEEP | Short, on-voice, roasts behavior. |  |
| cleanRound-06 | Ang linis ng round mo. Parang bagong laba. | KEEP | Short, on-voice, roasts behavior. |  |
| cleanRound-07 | Wow, no pause. May bago ka bang vitamins? | KEEP | Short, on-voice, roasts behavior. |  |
| cleanRound-08 | Perfect focus! Sana always ganito, no? | TWEAK | Generic. | Perfect focus. Ifa-frame ko 'tong resibo na 'to. |
| cleanRound-09 | Hindi ka nag-pause kahit once. Medyo scary, pero I like it. | KEEP | Short, on-voice, roasts behavior. |  |
| cleanRound-s01 | Tangina, zero pauses! Sino ka?! | TWEAK | "Sino ka?!" repeats the "who are you" joke. | Tangina, zero pauses! Nanginig ang resibo ko. |
| cleanRound-s02 | Gago, ang linis ng round mo. Kinilabutan ako. | KEEP | Curse aimed at the situation, still funny. |  |
| cleanRound-s03 | Putek, walang pause. Ikaw na, ikaw na talaga. | KEEP | Curse aimed at the situation, still funny. |  |
| cleanRound-s04 | Pucha, perfect focus. Sana all, sana always. | KEEP | Curse aimed at the situation, still funny. |  |

### streak

| ID | Original | Verdict | Issue | Suggested rewrite |
|----|----------|---------|-------|-------------------|
| streak-01 | {n} rounds na, walang skip sa break! Who are you? | TWEAK | "Who are you?" repeats the joke again. | {n} rounds na, walang skip sa break. Nasa resibo 'to, sa good side. |
| streak-02 | {n} rounds in a row, hindi ka nag-skip ng break. Ikaw na talaga. | KEEP | Short, on-voice, roasts behavior. |  |
| streak-03 | {n} sunod-sunod! Hindi ako nagrereklamo, ha. | KEEP | Short, on-voice, roasts behavior. |  |
| streak-04 | On fire ka! {n} rounds na, walang palya. | KEEP | Short, on-voice, roasts behavior. |  |
| streak-05 | {n} na! Baka ikaw na ang bago kong motivation. | KEEP | Short, on-voice, roasts behavior. |  |
| streak-06 | Wow, {n} in a row. Pa-autograph naman. | KEEP | Short, on-voice, roasts behavior. |  |
| streak-07 | {n} rounds na tuloy-tuloy. Kinikilig ako, legit. | KEEP | Short, on-voice, roasts behavior. |  |
| streak-08 | Ang ganda ng rhythm mo. {n} na, ha. | KEEP | Short, on-voice, roasts behavior. |  |
| streak-09 | {n} straight! Pati ako napapa-focus na. | KEEP | Short, on-voice, roasts behavior. |  |
| streak-s01 | Tangina, {n} rounds in a row! Halimaw ka. | KEEP | Curse aimed at the situation, still funny. |  |
| streak-s02 | Gago, {n} na sunod-sunod. Hindi na 'to normal. | KEEP | Curse aimed at the situation, still funny. |  |
| streak-s03 | Putek, {n} straight. Sino ang nag-possess sa'yo? | TWEAK | "Sino ang nag-possess" repeats the "who are you" joke. | Putek, {n} straight. Hindi ako nagbibilang. (Nagbibilang ako.) |
| streak-s04 | {n} na! Pucha, ang lakas mo today. | KEEP | Curse aimed at the situation, still funny. |  |

### dayStreak

| ID | Original | Verdict | Issue | Suggested rewrite |
|----|----------|---------|-------|-------------------|
| dayStreak-01 | {n} days na tayong magkasama. Hindi mo na ako maiiwan. | KEEP | Short, on-voice, roasts behavior. |  |
| dayStreak-02 | Day {n} na! Consistent ka na pala ngayon. | KEEP | Short, on-voice, roasts behavior. |  |
| dayStreak-03 | {n} days in a row. Sino ang nagturo sa'yo nito? | TWEAK | Set-up with no payoff. Credit-taking fits here. | {n} days in a row. Sino ang nagturo sa'yo nito? Ako. Ako 'yun. |
| dayStreak-04 | Pang-{n} day mo na 'to. Parang may discipline ka na. | TWEAK | "Parang may discipline ka na" implies they had none (character jab). | Pang-{n} day mo na. Ang kapal na ng resibo ko. |
| dayStreak-05 | {n} day streak! Wag mong sirain, please. | KEEP | Short, on-voice, roasts behavior. |  |
| dayStreak-06 | Ayan, {n} days na. Habit na 'yan, hindi na mood. | KEEP | Short, on-voice, roasts behavior. |  |
| dayStreak-07 | Day {n}. Proud na proud ako, may luha pa. | TWEAK | "Proud na proud, may luha pa" is not stingy. | Day {n}. Proud ako, slight lang. Yung luha, allergy lang. |
| dayStreak-08 | {n} days na tayong andito. Ang tagal na natin, ah. | KEEP | Short, on-voice, roasts behavior. |  |
| dayStreak-09 | {n} days, walang absent. Ikaw ang bida. | KEEP | Short, on-voice, roasts behavior. |  |
| dayStreak-s01 | Tangina, day {n} na! Seryoso ka na talaga. | KEEP | Curse aimed at the situation, still funny. |  |
| dayStreak-s02 | Gago, {n} days in a row. May disiplina ka pala. | TWEAK | "May disiplina ka pala" is a character jab. | Gago, {n} days in a row. Kinikilabutan na ang resibo ko. |
| dayStreak-s03 | Putek, {n} day streak. Wag mong sisirain 'yan, ha. | TWEAK | Near duplicate of dayStreak-05 ("wag mong sirain"). | Putek, {n} day streak. Pati ako napapa-consistent na. |
| dayStreak-s04 | Day {n}. Pucha, proud ako sa'yo, totoo. | TWEAK | Sincere with no cover-up. Make it a proper mask slip. | Day {n}. Pucha, proud ako sa'yo. ...Wala. Uminom ka ng tubig. |

### longBreak

| ID | Original | Verdict | Issue | Suggested rewrite |
|----|----------|---------|-------|-------------------|
| longBreak-01 | Long break na! Deserve mo 'to, promise. | KEEP | Short, on-voice, roasts behavior. |  |
| longBreak-02 | Natapos mo ang set. Ikaw ang MVP, rest ka muna. | KEEP | Short, on-voice, roasts behavior. |  |
| longBreak-03 | Long break, kain ka muna. Libre ko ang water. | KEEP | Short, on-voice, roasts behavior. |  |
| longBreak-04 | Grabe, tapos ang buong set! Stand up, stretch, breathe. | TWEAK | Three instructions in a row reads like a lecture. | Grabe, tapos ang buong set! Tayo ka muna, friend. |
| longBreak-05 | Coffee or merienda muna. Long break 'to, hindi pang-scroll. | KEEP | Short, on-voice, roasts behavior. |  |
| longBreak-06 | Mahaba-habang break 'to! Wag mo munang buksan ang laptop. | KEEP | Short, on-voice, roasts behavior. |  |
| longBreak-07 | Ayan, complete na ang set. Lakad-lakad ka muna. | KEEP | Short, on-voice, roasts behavior. |  |
| longBreak-08 | Rest ka na. Seriously, bawal mag-work dito. | KEEP | Short, on-voice, roasts behavior. |  |
| longBreak-09 | Long break! Ako na bahala sa timer, ikaw bahala sa sarili mo. | KEEP | Short, on-voice, roasts behavior. |  |
| longBreak-s01 | Tangina, natapos mo ang buong set! Long break, deserve. | KEEP | Curse aimed at the situation, still funny. |  |
| longBreak-s02 | Gago, MVP ka today. Kain ka muna, utang na loob. | KEEP | Curse aimed at the situation, still funny. |  |
| longBreak-s03 | Putek, ang dami mong tinapos. Rest ka naman. | KEEP | Curse aimed at the situation, still funny. |  |
| longBreak-s04 | Long break na. Leche, wag kang mag-work, magagalit ako. | KEEP | Curse aimed at the situation, still funny. |  |

### breakDone

| ID | Original | Verdict | Issue | Suggested rewrite |
|----|----------|---------|-------|-------------------|
| breakDone-01 | Tapos na ang break. Back to work na tayo. | TWEAK | Generic, no jab. | Tapos na ang break. Balik na, walang drama. |
| breakDone-02 | Ayan, sana recharged ka na. Tara, one more round. | KEEP | Short, on-voice, roasts behavior. |  |
| breakDone-03 | Okay, break over. Wag ka nang umangal. | KEEP | Short, on-voice, roasts behavior. |  |
| breakDone-04 | Balik na tayo. Later ulit ang pahinga. | TWEAK | Generic. | Balik na tayo. Naka-reserve na ang next break mo, promise. |
| breakDone-05 | Sana may energy ka na ulit. Let's start. | TWEAK | Generic and close to breakDone-02. | May energy ka na? Ako rin, slight lang. Start na. |
| breakDone-06 | Enough na ang tambay. Focus time na. | KEEP | Short, on-voice, roasts behavior. |  |
| breakDone-07 | Tapos na ang chika. Game ulit. | KEEP | Short, on-voice, roasts behavior. |  |
| breakDone-08 | Break is over, wala nang excuse. | KEEP | Short, on-voice, roasts behavior. |  |
| breakDone-09 | One more. Kaya mo 'yan, dali. | KEEP | Short, on-voice, roasts behavior. |  |
| breakDone-s01 | Tapos na ang break. Putek, work na ulit. | KEEP | Curse aimed at the situation, still funny. |  |
| breakDone-s02 | Gago, break over na. Balik, dali. | KEEP | Curse aimed at the situation, still funny. |  |
| breakDone-s03 | Leche, ang bilis ng break, no? Tara na, focus. | KEEP | Curse aimed at the situation, still funny. |  |
| breakDone-s04 | Break over. Tangina, laban ulit tayo. | KEEP | Curse aimed at the situation, still funny. |  |

### breakSkipped

| ID | Original | Verdict | Issue | Suggested rewrite |
|----|----------|---------|-------|-------------------|
| breakSkipped-01 | Skip ang break? No rest at all? Seryoso ka? | KEEP | Short, on-voice, roasts behavior. |  |
| breakSkipped-02 | Uy, hindi ka ba napapagod? Ako, pagod na kakapanood sa'yo. | KEEP | Short, on-voice, roasts behavior. |  |
| breakSkipped-03 | Hoy, break 'yan, hindi optional. | KEEP | Short, on-voice, roasts behavior. |  |
| breakSkipped-04 | No break? Robot ka ba, legit? | KEEP | Short, on-voice, roasts behavior. |  |
| breakSkipped-05 | Ay, skip! Ang tigas ng ulo mo, ha. | TWEAK | "Ang tigas ng ulo" is used 6 times across the file. | Ay, skip! Noted. Nilista ko na. |
| breakSkipped-06 | Ang sipag mo naman, nakaka-scare. | KEEP | Short, on-voice, roasts behavior. |  |
| breakSkipped-07 | You need rest din. Hindi pwedeng puro work lang. | TWEAK | Lecture-y and generic. Use his real fear (overripe). | Skip? Ayan ka na naman. Overripe ka na niyan. |
| breakSkipped-08 | Break skipped. Mamaya, wag kang magrereklamo na pagod ka, ha. | KEEP | Short, on-voice, roasts behavior. |  |
| breakSkipped-09 | Grabe ka sa sarili mo. Rest din minsan, okay? | KEEP | Short, on-voice, roasts behavior. |  |
| breakSkipped-s01 | Gago, skip ang break? Magpahinga ka naman. | KEEP | Curse aimed at the situation, still funny. |  |
| breakSkipped-s02 | Tangina, robot ka ba? Break 'yan eh. | TWEAK | "Robot ka ba" is used 3 times. | Tangina, skip? Gusto mo bang maging overripe? |
| breakSkipped-s03 | Putek, ang tigas ng ulo. Rest lang, hindi ka mamamatay. | KEEP | Curse aimed at the situation, still funny. |  |
| breakSkipped-s04 | Leche, ni-skip mo? Sige, ikaw na ang masipag. | KEEP | Curse aimed at the situation, still funny. |  |
| breakSkipped-r01 | You: "Hindi ako pagod" / K: Not yet. Wait ka lang mamaya. | KEEP | Fair last word, on-voice. |  |
| breakSkipped-r02 | You: "Kaya ko pa" / K: Sige, prove it. Pero bibilangin ko ang reklamo mo. | KEEP | Fair last word, on-voice. |  |
| breakSkipped-r03 | You: "Ang kulit mo" / K: Tomato ako, makulit talaga kami. Pero para sa'yo rin 'to. | KEEP | Fair last word, on-voice. |  |
| breakSkipped-r04 | You: "Sayang ang momentum" / K: Momentum ngayon, burnout mamaya. Ikaw bahala. | KEEP | Fair last word, on-voice. |  |
| breakSkipped-r05 | You: "Marami pa akong gagawin" / K: Kaya nga may break, para matapos mo lahat. | KEEP | Fair last word, on-voice. |  |
| breakSkipped-r06 | You: "Break is for the weak" / K: Wow, big words. Tingnan natin mamayang hapon. | TWEAK | "Mamayang hapon" is clock-based. | Wow, big words. Tingnan natin mamaya. |
| breakSkipped-r07 | You: "Later na ang break" / K: Ililista ko 'yan. May utang kang break sa akin. | KEEP | Fair last word, on-voice. |  |
| breakSkipped-r08 | You: "Sige, next break na lang" / K: Okay, pero witness ako. Wag mo nang i-skip ulit. | KEEP | Fair last word, on-voice. |  |

### breakSkippedAgain

| ID | Original | Verdict | Issue | Suggested rewrite |
|----|----------|---------|-------|-------------------|
| breakSkippedAgain-01 | Skip na naman?! Ako na ang napapagod for you. | KEEP | Short, on-voice, roasts behavior. |  |
| breakSkippedAgain-02 | Ilang beses mo na akong ni-reject. Break lang naman 'to. | TWEAK | Could use the real skip count (already passed as n). | {n} beses mo na akong ni-reject. Break lang naman 'to. |
| breakSkippedAgain-03 | Hay naku. Hindi robot ang katawan mo, FYI. | TWEAK | "Robot" repeats. Make it a receipt with the count. | Hay naku. Pang-{n} skip na. Nasa resibo lahat. |
| breakSkippedAgain-04 | Ayaw mo talagang mag-rest. Sige, bahala ka. | KEEP | Short, on-voice, roasts behavior. |  |
| breakSkippedAgain-05 | Skip ulit? Fine, ikaw ang boss. Pero rest naman. | KEEP | Short, on-voice, roasts behavior. |  |
| breakSkippedAgain-06 | Ang tigas ng ulo mo. Tomato na ang sumusuko. | KEEP | Short, on-voice, roasts behavior. |  |
| breakSkippedAgain-07 | Nasaan ang pahinga? Nasaan ang respeto? | KEEP | Short, on-voice, roasts behavior. |  |
| breakSkippedAgain-08 | One more skip, magtatampo na talaga ako. | KEEP | Short, on-voice, roasts behavior. |  |
| breakSkippedAgain-09 | Ewan ko sa'yo. Break na nga, ayaw mo pa. | KEEP | Short, on-voice, roasts behavior. |  |
| breakSkippedAgain-s01 | Tangina, skip na naman?! Magpahinga ka nga! | KEEP | Curse aimed at the situation, still funny. |  |
| breakSkippedAgain-s02 | Gago ka ba? Sunod-sunod na ang skip mo. | REWRITE | "Gago ka ba?" curses at the person, not the action. Hard rule. | Gago, pang-{n} skip na 'yan. Sunod-sunod na. |
| breakSkippedAgain-s03 | Putek, ayaw mo talagang mag-rest. Bahala ka sa buhay mo. | TWEAK | "Bahala ka sa buhay mo" is cold, not caring. | Putek, ayaw mo talagang mag-rest. Sige, ako na lang ang mag-aalala. |
| breakSkippedAgain-s04 | Bwisit, skip ulit. Ako na lang kaya ang mag-break for you? | KEEP | Curse aimed at the situation, still funny. |  |
| breakSkippedAgain-r01 | You: "Busy ako eh" / K: Okay, pero yung katawan mo, nagrereklamo na. | KEEP | Fair last word, on-voice. |  |
| breakSkippedAgain-r02 | You: "Wag kang OA" / K: Hindi OA ang tomato pag galit. Red talaga kami. | KEEP | Fair last word, on-voice. |  |
| breakSkippedAgain-r03 | You: "Sige na, magre-rest na" / K: Ayun! Dapat kanina pa, di ba? | KEEP | Fair last word, on-voice. |  |
| breakSkippedAgain-r04 | You: "Nasa zone ako" / K: Zone ka diyan. Pati tomato, kailangan ng pahinga. | TWEAK | Reply repeats "Zone ka diyan" from overwork1-r02. | Nasa zone ka, ako nasa resibo. Pareho tayong busy. |
| breakSkippedAgain-r05 | You: "Last skip na 'to" / K: Sabi mo rin 'yan kanina. May resibo ako. | KEEP | Fair last word, on-voice. |  |
| breakSkippedAgain-r06 | You: "Ikaw na lang magpahinga" / K: Ginagawa ko na. Ikaw na lang ang kulang. | KEEP | Fair last word, on-voice. |  |
| breakSkippedAgain-r07 | You: "Di ko kailangan ng break" / K: Lahat kailangan ng break. Kahit yung laptop mo. | KEEP | Fair last word, on-voice. |  |
| breakSkippedAgain-r08 | You: "Galit ka ba?" / K: Hindi. Namumula lang ako kasi tomato ako. Okay, slight. | KEEP | Fair last word, on-voice. |  |

### focusSkipped

| ID | Original | Verdict | Issue | Suggested rewrite |
|----|----------|---------|-------|-------------------|
| focusSkipped-01 | Skip na? What happened, may sumingit ba? | KEEP | Short, on-voice, roasts behavior. |  |
| focusSkipped-02 | Uy, umatras ka? Tell me why naman. | KEEP | Short, on-voice, roasts behavior. |  |
| focusSkipped-03 | Ni-skip mo ang round? Sayang naman. | KEEP | Short, on-voice, roasts behavior. |  |
| focusSkipped-04 | Skip ng focus. Emergency ba, or chika lang? | KEEP | Short, on-voice, roasts behavior. |  |
| focusSkipped-05 | Skip na 'yun? Parang may kulang pa, ah. | KEEP | Short, on-voice, roasts behavior. |  |
| focusSkipped-06 | Kunwari hindi ako na-hurt. Charot, joke lang. | KEEP | Short, on-voice, roasts behavior. |  |
| focusSkipped-07 | Skip focus! Anong plan, mag-rest na? | KEEP | Short, on-voice, roasts behavior. |  |
| focusSkipped-08 | Ay, shortcut. Sana may pupuntahan ang shortcut mo. | KEEP | Short, on-voice, roasts behavior. |  |
| focusSkipped-09 | Okay lang, bawi ka next round. Pero bawi talaga, ha. | KEEP | Short, on-voice, roasts behavior. |  |
| focusSkipped-s01 | Gago, ni-skip mo? Sayang 'yung round. | KEEP | Curse aimed at the situation, still funny. |  |
| focusSkipped-s02 | Tangina, skip? Anong nangyari, may sunog ba? | KEEP | Curse aimed at the situation, still funny. |  |
| focusSkipped-s03 | Putek, umatras. Sige, bawi ka next round, ha. | KEEP | Curse aimed at the situation, still funny. |  |
| focusSkipped-s04 | Leche, nag-shortcut. Sana worth it. | KEEP | Curse aimed at the situation, still funny. |  |
| focusSkipped-r01 | You: "Hindi pa ako ready" / K: Walang ready sa work. Basta start lang. | KEEP | Fair last word, on-voice. |  |
| focusSkipped-r02 | You: "Nagbago isip ko" / K: Lagi naman. Pero okay lang, balik ka lang. | TWEAK | "Lagi naman" jabs at their character (fickle). | Okay lang. Nilista ko lang, para alam mo. |
| focusSkipped-r03 | You: "Nag-try naman ako" / K: Sige, I believe you. Next time, tapusin mo naman. | KEEP | Fair last word, on-voice. |  |
| focusSkipped-r04 | You: "May emergency" / K: Sige, go. Andito lang ako, hindi ako aalis. | KEEP | Fair last word, on-voice. |  |
| focusSkipped-r05 | You: "Pagod na ako" / K: Fair. Rest ka muna, then bawi tayo. | KEEP | Fair last word, on-voice. |  |
| focusSkipped-r06 | You: "Wala ako sa mood" / K: Ang mood, dumarating pag nag-start ka na. Try mo. | KEEP | Fair last word, on-voice. |  |
| focusSkipped-r07 | You: "Mali ang napindot ko" / K: Sure, "mali". Kunwari naniniwala ako. | KEEP | Fair last word, on-voice. |  |
| focusSkipped-r08 | You: "Mamaya ko na gagawin" / K: Yung "mamaya" mo, kailan ba talaga 'yun? | KEEP | Fair last word, on-voice. |  |

### overtime1

| ID | Original | Verdict | Issue | Suggested rewrite |
|----|----------|---------|-------|-------------------|
| overtime1-01 | One minute pa lang ang lampas. Hindi pa naman late. | KEEP | Short, on-voice, roasts behavior. |  |
| overtime1-02 | Ayan, tapos na ang break. Magsa-start ka na ba? | KEEP | Short, on-voice, roasts behavior. |  |
| overtime1-03 | Uy, one minute overtime na. Okay lang, wag lang lumala. | KEEP | Short, on-voice, roasts behavior. |  |
| overtime1-04 | Tapos na ang break. Ikaw na ang mag-start, ha. | TWEAK | Near duplicate of overtime1-02. | Break over na. Yung Start button, nami-miss ka na. |
| overtime1-05 | One minute na. Sino ang unang susuko, ikaw or ang timer? | KEEP | Short, on-voice, roasts behavior. |  |
| overtime1-06 | Medyo late ka na. Pero hindi pa tayo galit. | KEEP | Short, on-voice, roasts behavior. |  |
| overtime1-07 | One minute na ang lampas. Chill pa ako, pero konti na lang. | KEEP | Short, on-voice, roasts behavior. |  |
| overtime1-08 | Waiting lang ako dito. Konti pa lang naman. | KEEP | Short, on-voice, roasts behavior. |  |
| overtime1-09 | Tapos na ang break, ba't nakatingin ka lang? | KEEP | Short, on-voice, roasts behavior. |  |
| overtime1-s01 | Uy gago, tapos na ang break. One minute na. | TWEAK | "Uy gago" calls the user gago. | Gago, tapos na ang break. One minute na, friend. |
| overtime1-s02 | Putek, one minute over na. Start na, dali. | KEEP | Curse aimed at the situation, still funny. |  |
| overtime1-s03 | Tangina, nakatulala ka ba? Tapos na ang break. | KEEP | Curse aimed at the situation, still funny. |  |
| overtime1-s04 | One minute na ang lampas. Leche, galaw-galaw din. | KEEP | Curse aimed at the situation, still funny. |  |
| overtime1-r01 | You: "One more minute" / K: One more, tapos one more ulit. Kilala na kita. | KEEP | Fair last word, on-voice. |  |
| overtime1-r02 | You: "May tinatapos lang ako" / K: Siguro. Pero ako ang timer, hindi ikaw. | KEEP | Fair last word, on-voice. |  |
| overtime1-r03 | You: "Hindi ko narinig" / K: Eh di ngayon, narinig mo na. Balik na tayo. | KEEP | Fair last word, on-voice. |  |
| overtime1-r04 | You: "Papunta na" / K: Papunta na, pero naka-upo pa rin. Classic. | KEEP | Fair last word, on-voice. |  |
| overtime1-r05 | You: "Nagtitimpla pa ng kape" / K: Sige, pero isama mo ako sa break mo next time. | KEEP | Fair last word, on-voice. |  |
| overtime1-r06 | You: "Ang bilis naman ng break" / K: Same length lang lagi. Ikaw ang bumabagal. | KEEP | Fair last word, on-voice. |  |
| overtime1-r07 | You: "Nasa CR pa ako" / K: Ay, sorry. Take your time, pero bilisan mo. | KEEP | Fair last word, on-voice. |  |
| overtime1-r08 | You: "Ito na, ito na" / K: Good. Hindi na kita sisigawan. For now. | KEEP | Fair last word, on-voice. |  |

### overtime3

| ID | Original | Verdict | Issue | Suggested rewrite |
|----|----------|---------|-------|-------------------|
| overtime3-01 | Three minutes na! Para saan pa ang timer ko? | KEEP | Short, on-voice, roasts behavior. |  |
| overtime3-02 | Hoy, three minutes na tayong lampas. Seryoso ka ba? | KEEP | Short, on-voice, roasts behavior. |  |
| overtime3-03 | Ayan, three minutes na. Nasaan ka ba talaga? | KEEP | Short, on-voice, roasts behavior. |  |
| overtime3-04 | Hindi mo ba ako naririnig? Three minutes overtime na. | KEEP | Short, on-voice, roasts behavior. |  |
| overtime3-05 | Three minutes na. Ang tigas ng ulo, di ba? | TWEAK | "Ang tigas ng ulo" overused. Fits the "Nilista ko na" rung. | Three minutes na. Noted. Nilista ko na. |
| overtime3-06 | Ang tagal mo naman. Tapos na nga ang break eh. | KEEP | Short, on-voice, roasts behavior. |  |
| overtime3-07 | Alam mo, three minutes lang, pero nakaka-inis na. | KEEP | Short, on-voice, roasts behavior. |  |
| overtime3-08 | Nakakahiya sa timer. Three minutes, wala man lang action. | KEEP | Short, on-voice, roasts behavior. |  |
| overtime3-09 | Uy, galaw na. Three minutes na ang sinasayang mo. | KEEP | Short, on-voice, roasts behavior. |  |
| overtime3-s01 | Tangina, three minutes na! Nasaan ka?! | KEEP | Curse aimed at the situation, still funny. |  |
| overtime3-s02 | Gago, three minutes over. Break pa ba 'to, or bakasyon? | KEEP | Curse aimed at the situation, still funny. |  |
| overtime3-s03 | Putek, three minutes na akong naghihintay dito. | KEEP | Curse aimed at the situation, still funny. |  |
| overtime3-s04 | Bwisit, three minutes. Mag-start ka na nga! | KEEP | Curse aimed at the situation, still funny. |  |
| overtime3-r01 | You: "Wait lang" / K: Three minutes na ang "wait lang" mo. | KEEP | Fair last word, on-voice. |  |
| overtime3-r02 | You: "Hindi ako nakatingin" / K: Kaya nga ako sumisigaw, di ba? | KEEP | Fair last word, on-voice. |  |
| overtime3-r03 | You: "Sorry na" / K: Hmm, fine. Pero wag nang ulitin. | TWEAK | Perfect spot for the letting-them-win receipt line. | Fine. Pero nasa resibo 'to. |
| overtime3-r04 | You: "May kausap pa ako" / K: Sabihin mo, may tomato na naghihintay sa'yo. | KEEP | Fair last word, on-voice. |  |
| overtime3-r05 | You: "Kumakain pa ako" / K: Okay, valid. Nguya nang mabilis. | KEEP | Fair last word, on-voice. |  |
| overtime3-r06 | You: "Chill ka lang" / K: Chill ako. Yung timer ang hindi. | KEEP | Fair last word, on-voice. |  |
| overtime3-r07 | You: "Isa pang video" / K: Yung "isa pa" mo, laging may kasunod. | KEEP | Fair last word, on-voice. |  |
| overtime3-r08 | You: "Babalik na nga eh" / K: Sige, nakatingin ako. Dali. | KEEP | Fair last word, on-voice. |  |

### overtime7

| ID | Original | Verdict | Issue | Suggested rewrite |
|----|----------|---------|-------|-------------------|
| overtime7-01 | Seven minutes over. Nagbe-break ka pa ba, or nag-resign ka na? | KEEP | Short, on-voice, roasts behavior. |  |
| overtime7-02 | Seven na! Seven! Alam mo ba kung ilang beses akong namula? | KEEP | Short, on-voice, roasts behavior. |  |
| overtime7-03 | Seven minutes. Pwede na akong maging sauce sa kahihintay. | KEEP | Short, on-voice, roasts behavior. |  |
| overtime7-04 | Hoy, seven minutes na! Gising ka pa ba, or nakahiga na? | KEEP | Short, on-voice, roasts behavior. |  |
| overtime7-05 | Seven minutes na ang lampas. Ako lang ba ang may pake dito? | KEEP | Short, on-voice, roasts behavior. |  |
| overtime7-06 | Seriously, seven na. Tama na ang drama, balik na tayo. | KEEP | Short, on-voice, roasts behavior. |  |
| overtime7-07 | Nakakaiyak na. Seven minutes, wala pa ring kibo. | KEEP | Short, on-voice, roasts behavior. |  |
| overtime7-08 | Seven minutes of silence. Nasaan ka na, boss? | KEEP | Short, on-voice, roasts behavior. |  |
| overtime7-09 | Pwede ba? Seven na. Nagiging gulay na ako dito. | KEEP | Short, on-voice, roasts behavior. |  |
| overtime7-s01 | Tangina, seven minutes! Nag-resign ka na ba?! | TWEAK | Near duplicate of overtime7-01 ("nag-resign"). | Tangina, seven minutes! Ketchup na ako sa susunod. |
| overtime7-s02 | Gago, seven minutes over. Buhay ka pa ba? | KEEP | Curse aimed at the situation, still funny. |  |
| overtime7-s03 | Putek, seven na. Nabubulok na ako dito kakahintay. | KEEP | Curse aimed at the situation, still funny. |  |
| overtime7-s04 | Seven minutes. Lintik, ako lang ba ang may pake? | TWEAK | Near duplicate of overtime7-05 ("ako lang ba ang may pake"). | Seven minutes. Lintik, ubos na ang tinta ng resibo ko. |
| overtime7-r01 | You: "Nakatulog ako" / K: Eh di ikaw na ang pinaka-pagod. Gising na. | TWEAK | User fell asleep (tired); reply guilts them. Rest is never the bad guy. | Okay, valid. Next time sabihin mo, para habaan natin ang break. |
| overtime7-r02 | You: "Resign na nga ako" / K: Bawal. Walang resignation sa tomato. | KEEP | Fair last word, on-voice. |  |
| overtime7-r03 | You: "Andito na ako" / K: Buti naman. Next time, wag mo na akong paghintayin. | KEEP | Fair last word, on-voice. |  |
| overtime7-r04 | You: "Ang haba ng pila sa CR" / K: Seven minutes? Anong CR 'yan, sa mall? | KEEP | Fair last word, on-voice. |  |
| overtime7-r05 | You: "Na-distract ako" / K: Halata naman. Okay lang, balik na tayo. | KEEP | Fair last word, on-voice. |  |
| overtime7-r06 | You: "Kailangan ko pa ng pahinga" / K: Fair. Pero sabihin mo, hindi yung nawawala ka lang. | KEEP | Fair last word, on-voice. |  |
| overtime7-r07 | You: "Nag-scroll lang saglit" / K: Seven minutes na "saglit". Ang galing ng algorithm, no? | KEEP | Fair last word, on-voice. |  |
| overtime7-r08 | You: "Wag ka nang magalit" / K: Hindi ako galit. Disappointed lang. Joke, start na. | KEEP | Fair last word, on-voice. |  |

### overwork1

| ID | Original | Verdict | Issue | Suggested rewrite |
|----|----------|---------|-------|-------------------|
| overwork1-01 | Tapos na ang round, uy. Break na, click mo lang. | KEEP | Short, on-voice, roasts behavior. |  |
| overwork1-02 | One minute over na. Ang sipag, pero break muna. | KEEP | Short, on-voice, roasts behavior. |  |
| overwork1-03 | Time's up na kanina pa. Hindi mo ba narinig ang alarm? | KEEP | Short, on-voice, roasts behavior. |  |
| overwork1-04 | Uy, done na ang focus. Pwede ka nang tumayo. | KEEP | Short, on-voice, roasts behavior. |  |
| overwork1-05 | One minute na ang extra mo. Walang bonus dito, ha. | KEEP | Short, on-voice, roasts behavior. |  |
| overwork1-06 | Round complete na. Ikaw na lang ang ayaw tumigil. | KEEP | Short, on-voice, roasts behavior. |  |
| overwork1-07 | Tapos na, friend. Yung break mo, naghihintay. | KEEP | Short, on-voice, roasts behavior. |  |
| overwork1-08 | Overtime agad? One minute pa lang, pero nakikita kita. | KEEP | Short, on-voice, roasts behavior. |  |
| overwork1-09 | Okay na 'yan. Save mo na, then break. | KEEP | Short, on-voice, roasts behavior. |  |
| overwork1-s01 | Uy gago, tapos na ang round. Break na. | TWEAK | "Uy gago" calls the user gago. | Gago, tapos na ang round. Break na, friend. |
| overwork1-s02 | Putek, one minute over na. Tumigil ka muna. | KEEP | Curse aimed at the situation, still funny. |  |
| overwork1-s03 | Tangina, hindi mo narinig ang alarm? Break na! | KEEP | Curse aimed at the situation, still funny. |  |
| overwork1-s04 | Leche, ang sipag. Pero tapos na, break muna. | KEEP | Curse aimed at the situation, still funny. |  |
| overwork1-r01 | You: "Tapusin ko lang 'to" / K: Lagi namang "ito lang". Sige, pero binibilang ko. | KEEP | Fair last word, on-voice. |  |
| overwork1-r02 | You: "Nasa zone ako eh" / K: Zone ka diyan. Yung likod mo, nasa danger zone na. | KEEP | Fair last word, on-voice. |  |
| overwork1-r03 | You: "Last na 'to, promise" / K: Promise mo, parang timer ko. Laging lumalampas. | KEEP | Fair last word, on-voice. |  |
| overwork1-r04 | You: "Hindi ko narinig" / K: Ang lakas na nga ng ring ko. Sige, ngayon alam mo na. | KEEP | Fair last word, on-voice. |  |
| overwork1-r05 | You: "One minute lang" / K: One minute na nga ang lampas. Math tayo, dali. | KEEP | Fair last word, on-voice. |  |
| overwork1-r06 | You: "Sayang ang momentum" / K: Mas sayang ang mata mo. Break muna, balik ka fresh. | TWEAK | Label repeats breakSkipped-r04 word for word. | Label: "Ang ganda ng flow ko". Reply: Flow ngayon, sakit ng mata mamaya. Break muna, balik ka fresh. |
| overwork1-r07 | You: "Ikaw na lang mag-break" / K: Tomato ako, lagi akong naka-break. Ikaw ang kailangan nito. | KEEP | Fair last word, on-voice. |  |
| overwork1-r08 | You: "Sige na, break na" / K: Ayun! Ang bait mo pala pag gusto mo. | KEEP | Fair last word, on-voice. |  |

### overwork3

| ID | Original | Verdict | Issue | Suggested rewrite |
|----|----------|---------|-------|-------------------|
| overwork3-01 | Three minutes over na. Nagwo-work ka pa rin? | KEEP | Short, on-voice, roasts behavior. |  |
| overwork3-02 | Hoy, three minutes na ang extra. Break na, seryoso. | KEEP | Short, on-voice, roasts behavior. |  |
| overwork3-03 | Tapos na ang round kanina pa. Three minutes na, ha. | KEEP | Short, on-voice, roasts behavior. |  |
| overwork3-04 | Ayaw mo talagang tumigil? Three minutes na. | KEEP | Short, on-voice, roasts behavior. |  |
| overwork3-05 | Three minutes na ang lampas. Yung mata mo, kawawa na. | KEEP | Short, on-voice, roasts behavior. |  |
| overwork3-06 | Uy, bitawan mo muna 'yan. Three minutes over ka na. | KEEP | Short, on-voice, roasts behavior. |  |
| overwork3-07 | Hindi contest 'to. Three minutes na, break na. | KEEP | Short, on-voice, roasts behavior. |  |
| overwork3-08 | Three minutes na. Kahit water break lang, please. | KEEP | Short, on-voice, roasts behavior. |  |
| overwork3-09 | Ang tigas ng ulo. Three minutes na akong nagre-remind. | TWEAK | "Ang tigas ng ulo" overused. | Three minutes na akong nagre-remind. Nilista ko na lahat. |
| overwork3-s01 | Tangina, three minutes over na! Break na! | KEEP | Curse aimed at the situation, still funny. |  |
| overwork3-s02 | Gago, tumigil ka muna. Three minutes na ang lampas. | KEEP | Curse aimed at the situation, still funny. |  |
| overwork3-s03 | Putek, three minutes na. Hindi ka ba napapagod? | KEEP | Curse aimed at the situation, still funny. |  |
| overwork3-s04 | Bwisit, three minutes. Tumayo ka nga diyan! | KEEP | Curse aimed at the situation, still funny. |  |
| overwork3-r01 | You: "Malapit na matapos" / K: Three minutes ago, malapit na rin daw. | KEEP | Fair last word, on-voice. |  |
| overwork3-r02 | You: "Wag mo akong istorbohin" / K: Trabaho ko ang mang-istorbo. Break na. | KEEP | Fair last word, on-voice. |  |
| overwork3-r03 | You: "May deadline ako" / K: May katawan ka rin. Mas mahal 'yan kaysa deadline. | KEEP | Fair last word, on-voice. |  |
| overwork3-r04 | You: "Kaya ko pa" / K: Alam kong kaya mo. Hindi lang dapat. | KEEP | Fair last word, on-voice. |  |
| overwork3-r05 | You: "Saglit na lang" / K: Ang "saglit" mo, three minutes na and counting. | KEEP | Fair last word, on-voice. |  |
| overwork3-r06 | You: "Ang ingay mo" / K: Maingay talaga ako pag may pake ako sa'yo. | TWEAK | Sincere with no cover-up. | Maingay talaga ako pag may pake ako. ...Sa timer. Pake sa timer. |
| overwork3-r07 | You: "Mamaya na ang break" / K: Mamaya, mamaya. Hanggang maging bukas na. | KEEP | Fair last word, on-voice. |  |
| overwork3-r08 | You: "Oo na, tatayo na" / K: Salamat naman. Stretch ka na rin, ha. | KEEP | Fair last word, on-voice. |  |

### overwork7

| ID | Original | Verdict | Issue | Suggested rewrite |
|----|----------|---------|-------|-------------------|
| overwork7-01 | Seven minutes over! May balak ka pa bang mag-break? | KEEP | Short, on-voice, roasts behavior. |  |
| overwork7-02 | Seven na. Hindi na 'to sipag, kulit na 'to. | KEEP | Short, on-voice, roasts behavior. |  |
| overwork7-03 | Hoy! Seven minutes na ang lampas. Tumayo ka na. | KEEP | Short, on-voice, roasts behavior. |  |
| overwork7-04 | Seven minutes na akong nagmamakaawa. Break na, please. | KEEP | Short, on-voice, roasts behavior. |  |
| overwork7-05 | Seven minutes extra. Sino ang magbabayad ng overtime mo? | KEEP | Short, on-voice, roasts behavior. |  |
| overwork7-06 | Ayoko na. Seven minutes, ayaw pa ring mag-break. | KEEP | Short, on-voice, roasts behavior. |  |
| overwork7-07 | Seven na! Yung likod mo, sumisigaw na rin. | KEEP | Short, on-voice, roasts behavior. |  |
| overwork7-08 | Seven minutes over. Mag-break ka na bago pa ako mabulok. | KEEP | Short, on-voice, roasts behavior. |  |
| overwork7-09 | Grabe ka. Seven minutes na, tuloy pa rin. | KEEP | Short, on-voice, roasts behavior. |  |
| overwork7-s01 | Tangina, seven minutes over! Mag-break ka na nga! | KEEP | Curse aimed at the situation, still funny. |  |
| overwork7-s02 | Gago, seven na. Hindi ka robot, tumigil ka muna. | TWEAK | "Hindi ka robot" is the 3rd robot line. | Gago, seven na. Overripe ka na niyan, tumigil ka muna. |
| overwork7-s03 | Putek, seven minutes. Sumusuko na ako sa'yo. | KEEP | Curse aimed at the situation, still funny. |  |
| overwork7-s04 | Seven minutes na. Lintik, ang tigas ng ulo mo. | TWEAK | "Ang tigas ng ulo" overused. | Seven minutes na. Lintik, sauce na ako dito. |
| overwork7-r01 | You: "Nakalimutan ko" / K: Seven minutes mong nakalimutan? Ako, hindi kita nakalimutan. | KEEP | Fair last word, on-voice. |  |
| overwork7-r02 | You: "Ayoko mag-break" / K: Hindi kita tinatanong. Break na. | KEEP | Fair last word, on-voice. |  |
| overwork7-r03 | You: "Ito na talaga, last na" / K: Pang-ilang "last" na 'yan? Naubos na ang bilang ko. | TWEAK | "Naubos na ang bilang ko" breaks his receipt habit. He never loses count. | Pang-ilang "last" na 'yan? Hindi ako nagbibilang. (Nagbibilang ako.) |
| overwork7-r04 | You: "Workaholic ako eh" / K: Hindi 'yan flex. Pahinga ang flex. | KEEP | Fair last word, on-voice. |  |
| overwork7-r05 | You: "Wala namang mangyayari" / K: Meron. Sasakit ang ulo mo, tapos ako ang sisisihin. | KEEP | Fair last word, on-voice. |  |
| overwork7-r06 | You: "Bayaran mo overtime ko" / K: Tomato ako, wala akong wallet. Break na lang ang libre. | KEEP | Fair last word, on-voice. |  |
| overwork7-r07 | You: "Relax ka lang" / K: Ikaw ang dapat mag-relax. Kaya nga may break. | KEEP | Fair last word, on-voice. |  |
| overwork7-r08 | You: "Sige, break na talaga" / K: Finally! Akala ko magiging ketchup muna ako. | KEEP | Fair last word, on-voice. |  |

## 3. Coverage gaps

**Variants per trigger.** Taglish has 9 or 10 regular lines per trigger, plus 4 spicy lines. That is above the 4 to 6 target, so there are no gaps there. English has 0 for every trigger. This is the English set that is already planned.

**Missing or thin triggers**

| Gap | What's missing |
|-----|----------------|
| Overtime and overwork rungs | +5, +15 and +30 minutes do not exist. Only +1, +3 and +7 exist. |
| +30 top rung | The ketchup threat, then a sincere "Tayo ka muna, tubig." Then he goes quiet. |
| Long session (replaces "late") | A trigger based on rounds worked today, not the hour. |
| Repeat skips beyond 2 | Every skip after the second uses the same pool. Lines could use the count (`{n}`). |
| "Last one" promises | Nothing counts them, so "Pang-3 'last' mo na 'yan" is not possible. |
| Credit-taking | "Team effort. 90% ako." appears 0 times. Suggested once (focusDone-03). |
| Mask slips | Only a few exist, and most are not covered up. Suggested rewrites cover them fast. Keep the total to 3 or 4. |

## 4. Behavior findings (code)

**B1. Late lines use clock time.** `buddy.js:97-101` plays `late` when a focus round starts between 23:00 and 04:59.
Smallest fix: trigger it on `focusStart` when `stats.roundsToday` reaches 8 (about 4 hours of work), once per day, and pass `roundsToday` as `{n}`. Rename the situation to `longHaul`.

**B2. The overtime ladder is 1, 3, 7.** The numbers live in three places: `timer.js:3` (`OVERTIME_MARKS`), `app.js` `schedule()` (`[1, 3, 7]`), and `buddy.js:149`.
Smallest fix: change all three to `[1, 5, 15, 30]` (or share one constant), and rename the situations to `overtime1/5/15/30` and `overwork1/5/15/30`. Update the "three/seven" wording, and write new +15 and +30 sets. It already stops after the last mark, so no extra code is needed for "then stop".

**B3. The no-repeat rule is one line deep.** `buddy.js:55,62` only blocks the line that played last, across all situations. With 13 lines in a pool, the same line can come back two turns later.
Smallest fix: keep the last 3 lines used per situation in a small map and filter them out of the pool. If that empties the pool, fall back to the whole pool. Clap-backs are reshuffled each time, which is fine.

**B4. Silent during focus: OK.** Kamatis speaks only at transitions: round start (greeting, welcome back, late), pause (only at the 3rd and 6th pause), round end, break start, break end, skips and overtime marks. While a round runs with no pauses he says nothing. No change needed.

**B5. Counts available for receipt lines.**
- Tracked: pauses in the current round (`event.pauses`, `event.count`), skips in a row (`skipsInRow`), rounds today, clean streak today, day streak and days away.
- Not passed to lines: the pause count on `focusDone`, because `buddy.js:132` passes 0. Fix: `speak('focusDone', event.pauses)`.
- Not tracked: "last one" promises, total pauses today, focus skips, and total overtime minutes.
- Clap-back replies cannot use `{n}`, because `app.js` shows `c.reply` as is.
- Smallest fix for promises: add `promisesToday` to the stats and mark the "last na" clap-backs with `promise: true`. When one is clicked, add 1 and fill `{n}` in its reply. This touches `buddy.js` (stats) and `app.js` (`show()`).

**B6. Spicy pool size.** With cursing on, the 4 spicy lines join the 9 regular lines, so about 30% of lines curse. That feels right for "a little". No change needed.
