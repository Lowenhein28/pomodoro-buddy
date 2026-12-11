(function (root) {
  'use strict';

  const MOODS = ['idle', 'focused', 'smug', 'proud', 'annoyed', 'sleepy', 'shocked'];

  // Each situation has `lines` (always used) and `spicy` (mild curse words, used only when
  // the "curse a little" setting is on). Comebacks stay clean either way.
  const LINES = {
    greeting: {
      mood: 'idle',
      lines: [
        'Uy, you\'re here na. Tara, let\'s start.',
        'Kamusta? Ready ka na ba, or scroll muna for 5 minutes?',
        'Oh, buhay ka pa pala. Sige, focus mode na tayo.',
        'Game na? Ako, super ripe and ready na.',
        'Wow, may plans ka pala today. Clap clap.',
        'One round lang muna. Then let\'s see kung kaya mo pa.',
        'Yung phone mo, ilayo mo muna. Promise, di siya mawawala.',
        'Good vibes lang. Then gawin na natin \'to, okay?',
        'Andito lang ako for moral support. Ikaw pa rin ang magwo-work, ha.',
        'Let\'s go na. Hindi naman gagawin ng task ang sarili niya.'
      ],
      spicy: [
        'Uy gago, andito ka na pala. Tara, start na tayo.',
        'Putek, ikaw na naman. Joke lang, na-miss kita. Start na.',
        'Tangina, may gagawin ka pala today. Proud ako, slight.',
        'Leche, work na naman. Sige na nga, let\'s go.'
      ]
    },
    late: {
      mood: 'sleepy',
      lines: [
        'Gising ka pa? Ako, super antok na, ha.',
        'At this hour? Sure ka bang deadline \'to and hindi lang kape?',
        'Ang lalim na ng gabi. Even tomatoes need sleep, you know.',
        'Uy, ang tahimik na outside. Kaya mo pa ba, or ako lang ang pagod?',
        'Night owl ka talaga. Sana may overtime pay \'to.',
        'Tulog na tayo. Charot, sige na, one round lang.',
        'Ang dilim na sa labas. Ikaw na lang yata ang may ilaw.',
        'Late na, friend. Pwede naman \'yan bukas, just saying.',
        'Ako nga half asleep na, ikaw gising pa. Bilib din ako sa\'yo.'
      ],
      spicy: [
        'Tangina, gising ka pa? Matulog ka naman minsan.',
        'Putek, anong oras na. Wala ka bang kama?',
        'Gago, ang lalim na ng gabi. Sige, one round, then sleep ha.',
        'Leche, puyat na naman tayo. Ikaw kasi eh.'
      ],
      comebacks: [
        { label: 'Deadline eh', reply: 'Lahat tayo may deadline. Pero may kama rin, just saying.', mood: 'sleepy' },
        { label: 'Coffee lang katapat nito', reply: 'Coffee lang? Ako nga tomato juice lang, lumalaban pa.', mood: 'smug' },
        { label: 'Ikaw nga gising din', reply: 'Eh work ko \'to. Ikaw, may choice ka pa.', mood: 'shocked' },
        { label: 'Hindi ako inaantok', reply: 'Sabi ng eyebags mo, iba ang kwento.', mood: 'smug' },
        { label: 'Last na \'to, tulog na after', reply: 'Noted. "Last" number {n} mo today. Nilista ko na.', mood: 'sleepy', promise: true },
        { label: 'Mas productive ako sa gabi', reply: 'Sige, pero bukas wag kang magrereklamo na antok ka.', mood: 'smug' },
        { label: 'Matulog ka na lang', reply: 'Gusto ko nga eh. Pero sino ang magbabantay sa\'yo?', mood: 'sleepy' },
        { label: 'Tahimik kasi pag gabi', reply: 'True naman. Tahimik, kasi tulog na ang matitino.', mood: 'smug' }
      ]
    },
    welcomeBack: {
      mood: 'shocked',
      lines: [
        '{n} days kang nawala! Akala ko iniwan mo na ako for good.',
        'Wow, {n} days. May bago ka na bang timer? Be honest.',
        'Ikaw ba \'yan? {n} days, wala man lang text.',
        'Bumalik ka rin. {n} days akong mag-isa dito, FYI.',
        '{n} days! Muntik na akong mabulok sa corner.',
        'Uy, nagpakita ka. {n} days, ha. Kamusta naman?',
        'Ay, you\'re back. {n} days kitang hinintay.',
        'Welcome back! {n} days lang naman. I\'m fine. Totally fine.',
        '{n} days. Pwede na akong gawing ketchup sa kahihintay.'
      ],
      spicy: [
        'Tangina, {n} days! Akala ko ghinost mo na ako.',
        'Gago, {n} days kang nawala. Buti naalala mo pa ako.',
        'Putek, {n} days. Na-miss kita, pero galit pa rin ako.',
        '{n} days?! Leche, muntik na akong mag-move on.'
      ]
    },
    pauseALot: {
      mood: 'smug',
      lines: [
        'Pause na naman? Pang-{n} na \'yan ah.',
        '{n} pauses na. Focus ba \'to, or stop-and-go traffic?',
        'Pang-{n} pause mo na. Consistent ka, sa pag-pause nga lang.',
        'Ilang beses ka pa titigil? {n} na, just so you know.',
        'Uy, pause number {n}. May ka-chat ka ba, or may pinapanood?',
        '{n} na. Naka-stop ang timer, pero ikaw, nagwo-work ba?',
        'Pause pa more. {n} na \'yan, collection mo ba \'to?',
        'Pang-{n} na. Tine-test mo ba ang patience ko?',
        'Hay, pause {n}. Sige, I\'ll wait. As usual.'
      ],
      spicy: [
        'Tangina, pause na naman? Pang-{n} na \'yan!',
        'Gago, {n} pauses na. EDSA ba \'to?',
        'Putek, pang-{n} na. Mag-focus ka naman, please lang.',
        'Pause {n}. Bwisit, mas marami pa yata ang pause kaysa work.'
      ],
      comebacks: [
        { label: '5 minutes lang eh', reply: 'Ganyan din sabi mo kanina. Ilang "5 minutes" na ba?', mood: 'smug' },
        { label: 'May ire-reply lang ako', reply: 'Kanino, kay crush? Pa-hi naman.', mood: 'smug' },
        { label: 'Ikaw nga tamad', reply: 'Tomato ako. Hindi ako tamad, hinog lang.', mood: 'proud' },
        { label: 'May tumawag kasi', reply: 'Sino, boss mo or nanay mo? Pareho namang urgent.', mood: 'smug' },
        { label: 'CR lang ako', reply: 'Pang-ilang CR na \'yan? Pa-check up ka na.', mood: 'shocked' },
        { label: 'Nag-iisip ako', reply: 'Pwede namang mag-isip habang tumatakbo ang timer.', mood: 'smug' },
        { label: 'Kumuha lang ng tubig', reply: 'Okay, valid ang hydration. This time lang.', mood: 'proud' },
        { label: 'Wag mo akong bilangan', reply: 'Timer ako. Pagbibilang lang ang talent ko.', mood: 'smug' }
      ]
    },
    focusDone: {
      mood: 'proud',
      lines: [
        'Tapos na! Not bad, ha.',
        'Ayan, may natapos ka. Break time, deserve mo \'yan.',
        'Nice one! Slowly but surely, may progress.',
        'Round complete. Pwede ka nang huminga.',
        'Galing! Sige, rest ka muna saglit.',
        '{n} pause lang naman, pero pwede na. Good job pa rin.',
        'Nakaraos din. Proud ako, slight lang.',
        'Done na \'yan. Water break ka muna.',
        'Ayos! One more off the list.'
      ],
      spicy: [
        'Tangina, natapos mo! Kahit may pause, proud pa rin ako.',
        'Gago, done na! Akala ko hindi mo kakayanin.',
        'Putek, nakaraos din. Break ka muna, deserve.',
        'Pucha, ang galing. {n} pause nga lang, pero sige na.'
      ]
    },
    cleanRound: {
      mood: 'proud',
      lines: [
        'Walang pause? Sino ka, at nasaan ang best friend kong pala-pause?',
        'Zero pauses! Legit ba \'to, or nagkamali lang ako ng bilang?',
        'Tuloy-tuloy, walang tigil. Ikaw ba talaga \'yan?',
        'Clean round! Naiyak ako slight, don\'t ask why.',
        'No distractions at all. Clap clap, pero quiet lang.',
        'Ang linis ng round mo. Parang bagong laba.',
        'Wow, no pause. May bago ka bang vitamins?',
        'Perfect focus! Sana always ganito, no?',
        'Hindi ka nag-pause kahit once. Medyo scary, pero I like it.'
      ],
      spicy: [
        'Tangina, zero pauses! Sino ka?!',
        'Gago, ang linis ng round mo. Kinilabutan ako.',
        'Putek, walang pause. Ikaw na, ikaw na talaga.',
        'Pucha, perfect focus. Sana all, sana always.'
      ]
    },
    streak: {
      mood: 'proud',
      lines: [
        '{n} rounds na, walang skip sa break! Who are you?',
        '{n} rounds in a row, hindi ka nag-skip ng break. Ikaw na talaga.',
        '{n} sunod-sunod! Hindi ako nagrereklamo, ha.',
        'On fire ka! {n} rounds na, walang palya.',
        '{n} na! Baka ikaw na ang bago kong motivation.',
        'Wow, {n} in a row. Pa-autograph naman.',
        '{n} rounds na tuloy-tuloy. Kinikilig ako, legit.',
        'Ang ganda ng rhythm mo. {n} na, ha.',
        '{n} straight! Pati ako napapa-focus na.'
      ],
      spicy: [
        'Tangina, {n} rounds in a row! Halimaw ka.',
        'Gago, {n} na sunod-sunod. Hindi na \'to normal.',
        'Putek, {n} straight. Sino ang nag-possess sa\'yo?',
        '{n} na! Pucha, ang lakas mo today.'
      ]
    },
    dayStreak: {
      mood: 'proud',
      lines: [
        '{n} days na tayong magkasama. Hindi mo na ako maiiwan.',
        'Day {n} na! Consistent ka na pala ngayon.',
        '{n} days in a row. Sino ang nagturo sa\'yo nito?',
        'Pang-{n} day mo na \'to. Parang may discipline ka na.',
        '{n} day streak! Wag mong sirain, please.',
        'Ayan, {n} days na. Habit na \'yan, hindi na mood.',
        'Day {n}. Proud na proud ako, may luha pa.',
        '{n} days na tayong andito. Ang tagal na natin, ah.',
        '{n} days, walang absent. Ikaw ang bida.'
      ],
      spicy: [
        'Tangina, day {n} na! Seryoso ka na talaga.',
        'Gago, {n} days in a row. May disiplina ka pala.',
        'Putek, {n} day streak. Wag mong sisirain \'yan, ha.',
        'Day {n}. Pucha, proud ako sa\'yo, totoo.'
      ]
    },
    longBreak: {
      mood: 'proud',
      lines: [
        'Long break na! Deserve mo \'to, promise.',
        'Natapos mo ang set. Ikaw ang MVP, rest ka muna.',
        'Long break, kain ka muna. Libre ko ang water.',
        'Grabe, tapos ang buong set! Stand up, stretch, breathe.',
        'Coffee or merienda muna. Long break \'to, hindi pang-scroll.',
        'Mahaba-habang break \'to! Wag mo munang buksan ang laptop.',
        'Ayan, complete na ang set. Lakad-lakad ka muna.',
        'Rest ka na. Seriously, bawal mag-work dito.',
        'Long break! Ako na bahala sa timer, ikaw bahala sa sarili mo.'
      ],
      spicy: [
        'Tangina, natapos mo ang buong set! Long break, deserve.',
        'Gago, MVP ka today. Kain ka muna, utang na loob.',
        'Putek, ang dami mong tinapos. Rest ka naman.',
        'Long break na. Leche, wag kang mag-work, magagalit ako.'
      ]
    },
    breakDone: {
      mood: 'focused',
      lines: [
        'Tapos na ang break. Back to work na tayo.',
        'Ayan, sana recharged ka na. Tara, one more round.',
        'Okay, break over. Wag ka nang umangal.',
        'Balik na tayo. Later ulit ang pahinga.',
        'Sana may energy ka na ulit. Let\'s start.',
        'Enough na ang tambay. Focus time na.',
        'Tapos na ang chika. Game ulit.',
        'Break is over, wala nang excuse.',
        'One more. Kaya mo \'yan, dali.'
      ],
      spicy: [
        'Tapos na ang break. Putek, work na ulit.',
        'Gago, break over na. Balik, dali.',
        'Leche, ang bilis ng break, no? Tara na, focus.',
        'Break over. Tangina, laban ulit tayo.'
      ]
    },
    breakSkipped: {
      mood: 'shocked',
      lines: [
        'Skip ang break? No rest at all? Seryoso ka?',
        'Uy, hindi ka ba napapagod? Ako, pagod na kakapanood sa\'yo.',
        'Hoy, break \'yan, hindi optional.',
        'No break? Robot ka ba, legit?',
        'Ay, skip! Ang tigas ng ulo mo, ha.',
        'Ang sipag mo naman, nakaka-scare.',
        'You need rest din. Hindi pwedeng puro work lang.',
        'Break skipped. Mamaya, wag kang magrereklamo na pagod ka, ha.',
        'Grabe ka sa sarili mo. Rest din minsan, okay?'
      ],
      spicy: [
        'Gago, skip ang break? Magpahinga ka naman.',
        'Tangina, robot ka ba? Break \'yan eh.',
        'Putek, ang tigas ng ulo. Rest lang, hindi ka mamamatay.',
        'Leche, ni-skip mo? Sige, ikaw na ang masipag.'
      ],
      comebacks: [
        { label: 'Hindi ako pagod', reply: 'Not yet. Wait ka lang mamaya.', mood: 'smug' },
        { label: 'Kaya ko pa', reply: 'Sige, prove it. Pero bibilangin ko ang reklamo mo.', mood: 'smug' },
        { label: 'Ang kulit mo', reply: 'Tomato ako, makulit talaga kami. Pero para sa\'yo rin \'to.', mood: 'proud' },
        { label: 'Sayang ang momentum', reply: 'Momentum ngayon, burnout mamaya. Ikaw bahala.', mood: 'smug' },
        { label: 'Marami pa akong gagawin', reply: 'Kaya nga may break, para matapos mo lahat.', mood: 'annoyed' },
        { label: 'Break is for the weak', reply: 'Wow, big words. Tingnan natin mamayang hapon.', mood: 'smug' },
        { label: 'Later na ang break', reply: 'Ililista ko \'yan. May utang kang break sa akin.', mood: 'smug' },
        { label: 'Sige, next break na lang', reply: 'Okay, pero witness ako. Wag mo nang i-skip ulit.', mood: 'proud' }
      ]
    },
    breakSkippedAgain: {
      mood: 'annoyed',
      lines: [
        'Skip na naman?! Ako na ang napapagod for you.',
        'Ilang beses mo na akong ni-reject. Break lang naman \'to.',
        'Hay naku. Hindi robot ang katawan mo, FYI.',
        'Ayaw mo talagang mag-rest. Sige, bahala ka.',
        'Skip ulit? Fine, ikaw ang boss. Pero rest naman.',
        'Ang tigas ng ulo mo. Tomato na ang sumusuko.',
        'Nasaan ang pahinga? Nasaan ang respeto?',
        'One more skip, magtatampo na talaga ako.',
        'Ewan ko sa\'yo. Break na nga, ayaw mo pa.'
      ],
      spicy: [
        'Tangina, skip na naman?! Magpahinga ka nga!',
        'Gago ka ba? Sunod-sunod na ang skip mo.',
        'Putek, ayaw mo talagang mag-rest. Bahala ka sa buhay mo.',
        'Bwisit, skip ulit. Ako na lang kaya ang mag-break for you?'
      ],
      comebacks: [
        { label: 'Busy ako eh', reply: 'Okay, pero yung katawan mo, nagrereklamo na.', mood: 'annoyed' },
        { label: 'Wag kang OA', reply: 'Hindi OA ang tomato pag galit. Red talaga kami.', mood: 'smug' },
        { label: 'Sige na, magre-rest na', reply: 'Ayun! Dapat kanina pa, di ba?', mood: 'proud' },
        { label: 'Nasa zone ako', reply: 'Zone ka diyan. Pati tomato, kailangan ng pahinga.', mood: 'annoyed' },
        { label: 'Last skip na \'to', reply: '"Last" number {n} today. May resibo ako.', mood: 'annoyed', promise: true },
        { label: 'Ikaw na lang magpahinga', reply: 'Ginagawa ko na. Ikaw na lang ang kulang.', mood: 'smug' },
        { label: 'Di ko kailangan ng break', reply: 'Lahat kailangan ng break. Kahit yung laptop mo.', mood: 'annoyed' },
        { label: 'Galit ka ba?', reply: 'Hindi. Namumula lang ako kasi tomato ako. Okay, slight.', mood: 'shocked' }
      ]
    },
    focusSkipped: {
      mood: 'smug',
      lines: [
        'Skip na? What happened, may sumingit ba?',
        'Uy, umatras ka? Tell me why naman.',
        'Ni-skip mo ang round? Sayang naman.',
        'Skip ng focus. Emergency ba, or chika lang?',
        'Skip na \'yun? Parang may kulang pa, ah.',
        'Kunwari hindi ako na-hurt. Charot, joke lang.',
        'Skip focus! Anong plan, mag-rest na?',
        'Ay, shortcut. Sana may pupuntahan ang shortcut mo.',
        'Okay lang, bawi ka next round. Pero bawi talaga, ha.'
      ],
      spicy: [
        'Gago, ni-skip mo? Sayang \'yung round.',
        'Tangina, skip? Anong nangyari, may sunog ba?',
        'Putek, umatras. Sige, bawi ka next round, ha.',
        'Leche, nag-shortcut. Sana worth it.'
      ],
      comebacks: [
        { label: 'Hindi pa ako ready', reply: 'Walang ready sa work. Basta start lang.', mood: 'smug' },
        { label: 'Nagbago isip ko', reply: 'Lagi naman. Pero okay lang, balik ka lang.', mood: 'smug' },
        { label: 'Nag-try naman ako', reply: 'Sige, I believe you. Next time, tapusin mo naman.', mood: 'proud' },
        { label: 'May emergency', reply: 'Sige, go. Andito lang ako, hindi ako aalis.', mood: 'proud' },
        { label: 'Pagod na ako', reply: 'Fair. Rest ka muna, then bawi tayo.', mood: 'proud' },
        { label: 'Wala ako sa mood', reply: 'Ang mood, dumarating pag nag-start ka na. Try mo.', mood: 'smug' },
        { label: 'Mali ang napindot ko', reply: 'Sure, "mali". Kunwari naniniwala ako.', mood: 'smug' },
        { label: 'Mamaya ko na gagawin', reply: 'Yung "mamaya" mo, kailan ba talaga \'yun?', mood: 'smug' }
      ]
    },
    overtime1: {
      mood: 'smug',
      lines: [
        'One minute pa lang ang lampas. Hindi pa naman late.',
        'Ayan, tapos na ang break. Magsa-start ka na ba?',
        'Uy, one minute overtime na. Okay lang, wag lang lumala.',
        'Tapos na ang break. Ikaw na ang mag-start, ha.',
        'One minute na. Sino ang unang susuko, ikaw or ang timer?',
        'Medyo late ka na. Pero hindi pa tayo galit.',
        'One minute na ang lampas. Chill pa ako, pero konti na lang.',
        'Waiting lang ako dito. Konti pa lang naman.',
        'Tapos na ang break, ba\'t nakatingin ka lang?'
      ],
      spicy: [
        'Uy gago, tapos na ang break. One minute na.',
        'Putek, one minute over na. Start na, dali.',
        'Tangina, nakatulala ka ba? Tapos na ang break.',
        'One minute na ang lampas. Leche, galaw-galaw din.'
      ],
      comebacks: [
        { label: 'One more minute', reply: 'One more, tapos one more ulit. Kilala na kita.', mood: 'smug' },
        { label: 'May tinatapos lang ako', reply: 'Siguro. Pero ako ang timer, hindi ikaw.', mood: 'smug' },
        { label: 'Hindi ko narinig', reply: 'Eh di ngayon, narinig mo na. Balik na tayo.', mood: 'proud' },
        { label: 'Papunta na', reply: 'Papunta na, pero naka-upo pa rin. Classic.', mood: 'smug' },
        { label: 'Nagtitimpla pa ng kape', reply: 'Sige, pero isama mo ako sa break mo next time.', mood: 'proud' },
        { label: 'Ang bilis naman ng break', reply: 'Same length lang lagi. Ikaw ang bumabagal.', mood: 'smug' },
        { label: 'Nasa CR pa ako', reply: 'Ay, sorry. Take your time, pero bilisan mo.', mood: 'shocked' },
        { label: 'Ito na, ito na', reply: 'Good. Hindi na kita sisigawan. For now.', mood: 'proud' }
      ]
    },
    overtime5: {
      mood: 'annoyed',
      lines: [
        'Five minutes na! Para saan pa ang timer ko?',
        'Hoy, five minutes na tayong lampas. Seryoso ka ba?',
        'Ayan, five minutes na. Nasaan ka ba talaga?',
        'Hindi mo ba ako naririnig? Five minutes overtime na.',
        'Five minutes na. Ang tigas ng ulo, di ba?',
        'Ang tagal mo naman. Tapos na nga ang break eh.',
        'Alam mo, five minutes lang, pero nakaka-inis na.',
        'Nakakahiya sa timer. Five minutes, wala man lang action.',
        'Uy, galaw na. Five minutes na ang sinasayang mo.'
      ],
      spicy: [
        'Tangina, five minutes na! Nasaan ka?!',
        'Gago, five minutes over. Break pa ba \'to, or bakasyon?',
        'Putek, five minutes na akong naghihintay dito.',
        'Bwisit, five minutes. Mag-start ka na nga!'
      ],
      comebacks: [
        { label: 'Wait lang', reply: 'Five minutes na ang "wait lang" mo.', mood: 'annoyed' },
        { label: 'Hindi ako nakatingin', reply: 'Kaya nga ako sumisigaw, di ba?', mood: 'annoyed' },
        { label: 'Sorry na', reply: 'Hmm, fine. Pero wag nang ulitin.', mood: 'smug' },
        { label: 'May kausap pa ako', reply: 'Sabihin mo, may tomato na naghihintay sa\'yo.', mood: 'annoyed' },
        { label: 'Kumakain pa ako', reply: 'Okay, valid. Nguya nang mabilis.', mood: 'smug' },
        { label: 'Chill ka lang', reply: 'Chill ako. Yung timer ang hindi.', mood: 'annoyed' },
        { label: 'Isa pang video', reply: 'Yung "isa pa" mo, laging may kasunod.', mood: 'annoyed' },
        { label: 'Babalik na nga eh', reply: 'Sige, nakatingin ako. Dali.', mood: 'smug' }
      ]
    },
    overtime15: {
      mood: 'annoyed',
      lines: [
        'Fifteen minutes over. Nagbe-break ka pa ba, or nag-resign ka na?',
        'Fifteen na! Fifteen! Alam mo ba kung ilang beses akong namula?',
        'Fifteen minutes. Pwede na akong maging sauce sa kahihintay.',
        'Hoy, fifteen minutes na! Gising ka pa ba, or nakahiga na?',
        'Fifteen minutes na ang lampas. Ako lang ba ang may pake dito?',
        'Seriously, fifteen na. Tama na ang drama, balik na tayo.',
        'Nakakaiyak na. Fifteen minutes, wala pa ring kibo.',
        'Fifteen minutes of silence. Nasaan ka na, boss?',
        'Pwede ba? Fifteen na. Nagiging gulay na ako dito.'
      ],
      spicy: [
        'Tangina, fifteen minutes! Nag-resign ka na ba?!',
        'Gago, fifteen minutes over. Buhay ka pa ba?',
        'Putek, fifteen na. Nabubulok na ako dito kakahintay.',
        'Fifteen minutes. Lintik, ako lang ba ang may pake?'
      ],
      comebacks: [
        { label: 'Nakatulog ako', reply: 'Eh di ikaw na ang pinaka-pagod. Gising na.', mood: 'annoyed' },
        { label: 'Resign na nga ako', reply: 'Bawal. Walang resignation sa tomato.', mood: 'shocked' },
        { label: 'Andito na ako', reply: 'Buti naman. Next time, wag mo na akong paghintayin.', mood: 'proud' },
        { label: 'Ang haba ng pila sa CR', reply: 'Fifteen minutes? Anong CR \'yan, sa mall?', mood: 'shocked' },
        { label: 'Na-distract ako', reply: 'Halata naman. Okay lang, balik na tayo.', mood: 'smug' },
        { label: 'Kailangan ko pa ng pahinga', reply: 'Fair. Pero sabihin mo, hindi yung nawawala ka lang.', mood: 'proud' },
        { label: 'Nag-scroll lang saglit', reply: 'Fifteen minutes na "saglit". Ang galing ng algorithm, no?', mood: 'annoyed' },
        { label: 'Wag ka nang magalit', reply: 'Hindi ako galit. Disappointed lang. Joke, start na.', mood: 'smug' }
      ]
    },
    overtime30: {
      mood: 'shocked',
      lines: [
        'Thirty minutes na. Ketchup na ako sa kahihintay.',
        'Half hour na ang lampas sa break. Okay ka lang ba?',
        'Thirty minutes. Kung kailangan mo ng mas mahabang pahinga, okay lang. Sabihin mo lang.',
        'Thirty na. Hindi ako nagbibilang. (Nagbibilang ako.)',
        'Thirty minutes. Nilista ko na, naka-bold pa.',
        'Half hour na. Nagiging sauce na ako dito, FYI.',
        'Thirty minutes. Kung napagod ka, valid \'yan. Balik ka lang pag ready ka na.',
        'Thirty na. Andito pa rin ako. Hindi ako umalis, ikaw lang.',
        'Thirty minutes. Ibote mo na lang ako, ketchup na talaga \'to.'
      ],
      spicy: [
        'Tangina, thirty minutes na! Ketchup na ako dito.',
        'Gago, half hour na. Buhay ka pa? Sagot naman diyan.',
        'Putek, thirty na. Sauce na ako kakahintay.',
        'Thirty minutes. Leche, kung pagod ka, okay lang. Sabihin mo lang.'
      ],
      comebacks: [
        { label: 'Nakatulog ako', reply: 'Okay, valid. Kailangan mo pala. Tubig muna, then start.', mood: 'proud' },
        { label: 'Kailangan ko ng mahabang pahinga', reply: 'Fair. Habaan mo sa settings, para hindi ako nag-aalala. Sa timer. Para sa timer.', mood: 'proud' },
        { label: 'Na-distract ako nang malala', reply: 'Thirty minutes na distraction? Respect. Balik na tayo.', mood: 'smug' },
        { label: 'Kumain ako', reply: 'Good. Sana walang kamatis sa ulam mo. Joke. Slight.', mood: 'shocked' },
        { label: 'Nakalimutan kita', reply: 'Okay lang. Ako, naalala kita. Every. Single. Minute.', mood: 'smug' },
        { label: 'Andito na ako', reply: 'Finally. Ketchup na sana ako. Start na tayo.', mood: 'proud' },
        { label: 'Ayoko pa mag-work', reply: 'Okay lang. Pero sabihin mo, para hindi ako naghihintay dito.', mood: 'smug' },
        { label: 'Sorry, Kamatis', reply: 'Fine. Pero nasa resibo \'to.', mood: 'smug' }
      ]
    },
    // overwork: the focus round ended but the break has not been started yet.
    overwork1: {
      mood: 'smug',
      lines: [
        'Tapos na ang round, uy. Break na, click mo lang.',
        'One minute over na. Ang sipag, pero break muna.',
        'Time\'s up na kanina pa. Hindi mo ba narinig ang alarm?',
        'Uy, done na ang focus. Pwede ka nang tumayo.',
        'One minute na ang extra mo. Walang bonus dito, ha.',
        'Round complete na. Ikaw na lang ang ayaw tumigil.',
        'Tapos na, friend. Yung break mo, naghihintay.',
        'Overtime agad? One minute pa lang, pero nakikita kita.',
        'Okay na \'yan. Save mo na, then break.'
      ],
      spicy: [
        'Uy gago, tapos na ang round. Break na.',
        'Putek, one minute over na. Tumigil ka muna.',
        'Tangina, hindi mo narinig ang alarm? Break na!',
        'Leche, ang sipag. Pero tapos na, break muna.'
      ],
      comebacks: [
        { label: 'Tapusin ko lang \'to', reply: 'Lagi namang "ito lang". Sige, pero binibilang ko.', mood: 'smug' },
        { label: 'Nasa zone ako eh', reply: 'Zone ka diyan. Yung likod mo, nasa danger zone na.', mood: 'smug' },
        { label: 'Last na \'to, promise', reply: 'Promise number {n} today. Parang timer ko, laging lumalampas.', mood: 'smug', promise: true },
        { label: 'Hindi ko narinig', reply: 'Ang lakas na nga ng ring ko. Sige, ngayon alam mo na.', mood: 'annoyed' },
        { label: 'One minute lang', reply: 'One minute na nga ang lampas. Math tayo, dali.', mood: 'smug' },
        { label: 'Sayang ang momentum', reply: 'Mas sayang ang mata mo. Break muna, balik ka fresh.', mood: 'proud' },
        { label: 'Ikaw na lang mag-break', reply: 'Tomato ako, lagi akong naka-break. Ikaw ang kailangan nito.', mood: 'proud' },
        { label: 'Sige na, break na', reply: 'Ayun! Ang bait mo pala pag gusto mo.', mood: 'proud' }
      ]
    },
    overwork5: {
      mood: 'annoyed',
      lines: [
        'Five minutes over na. Nagwo-work ka pa rin?',
        'Hoy, five minutes na ang extra. Break na, seryoso.',
        'Tapos na ang round kanina pa. Five minutes na, ha.',
        'Ayaw mo talagang tumigil? Five minutes na.',
        'Five minutes na ang lampas. Yung mata mo, kawawa na.',
        'Uy, bitawan mo muna \'yan. Five minutes over ka na.',
        'Hindi contest \'to. Five minutes na, break na.',
        'Five minutes na. Kahit water break lang, please.',
        'Ang tigas ng ulo. Five minutes na akong nagre-remind.'
      ],
      spicy: [
        'Tangina, five minutes over na! Break na!',
        'Gago, tumigil ka muna. Five minutes na ang lampas.',
        'Putek, five minutes na. Hindi ka ba napapagod?',
        'Bwisit, five minutes. Tumayo ka nga diyan!'
      ],
      comebacks: [
        { label: 'Malapit na matapos', reply: 'Five minutes ago, malapit na rin daw.', mood: 'annoyed' },
        { label: 'Wag mo akong istorbohin', reply: 'Trabaho ko ang mang-istorbo. Break na.', mood: 'smug' },
        { label: 'May deadline ako', reply: 'May katawan ka rin. Mas mahal \'yan kaysa deadline.', mood: 'annoyed' },
        { label: 'Kaya ko pa', reply: 'Alam kong kaya mo. Hindi lang dapat.', mood: 'smug' },
        { label: 'Saglit na lang', reply: 'Ang "saglit" mo, five minutes na and counting.', mood: 'annoyed' },
        { label: 'Ang ingay mo', reply: 'Maingay talaga ako pag may pake ako sa\'yo.', mood: 'proud' },
        { label: 'Mamaya na ang break', reply: 'Mamaya, mamaya. Hanggang maging bukas na.', mood: 'annoyed' },
        { label: 'Oo na, tatayo na', reply: 'Salamat naman. Stretch ka na rin, ha.', mood: 'proud' }
      ]
    },
    overwork15: {
      mood: 'annoyed',
      lines: [
        'Fifteen minutes over! May balak ka pa bang mag-break?',
        'Fifteen na. Hindi na \'to sipag, kulit na \'to.',
        'Hoy! Fifteen minutes na ang lampas. Tumayo ka na.',
        'Fifteen minutes na akong nagmamakaawa. Break na, please.',
        'Fifteen minutes extra. Sino ang magbabayad ng overtime mo?',
        'Ayoko na. Fifteen minutes, ayaw pa ring mag-break.',
        'Fifteen na! Yung likod mo, sumisigaw na rin.',
        'Fifteen minutes over. Mag-break ka na bago pa ako mabulok.',
        'Grabe ka. Fifteen minutes na, tuloy pa rin.'
      ],
      spicy: [
        'Tangina, fifteen minutes over! Mag-break ka na nga!',
        'Gago, fifteen na. Hindi ka robot, tumigil ka muna.',
        'Putek, fifteen minutes. Sumusuko na ako sa\'yo.',
        'Fifteen minutes na. Lintik, ang tigas ng ulo mo.'
      ],
      comebacks: [
        { label: 'Nakalimutan ko', reply: 'Fifteen minutes mong nakalimutan? Ako, hindi kita nakalimutan.', mood: 'annoyed' },
        { label: 'Ayoko mag-break', reply: 'Hindi kita tinatanong. Break na.', mood: 'annoyed' },
        { label: 'Ito na talaga, last na', reply: 'Pang-ilang "last" na \'yan? Hindi ako nagbibilang. ({n}.)', mood: 'annoyed', promise: true },
        { label: 'Workaholic ako eh', reply: 'Hindi \'yan flex. Pahinga ang flex.', mood: 'smug' },
        { label: 'Wala namang mangyayari', reply: 'Meron. Sasakit ang ulo mo, tapos ako ang sisisihin.', mood: 'annoyed' },
        { label: 'Bayaran mo overtime ko', reply: 'Tomato ako, wala akong wallet. Break na lang ang libre.', mood: 'shocked' },
        { label: 'Relax ka lang', reply: 'Ikaw ang dapat mag-relax. Kaya nga may break.', mood: 'smug' },
        { label: 'Sige, break na talaga', reply: 'Finally! Akala ko magiging ketchup muna ako.', mood: 'proud' }
      ]
    },
    overwork30: {
      mood: 'shocked',
      lines: [
        'Thirty minutes over. Ketchup na talaga ako. Tayo ka muna, tubig.',
        'Thirty na. Hindi na ako galit. Tumayo ka lang at uminom ng tubig, please.',
        'Half hour na ang extra mo. Nilista ko na, pati yung tubig na hindi mo ininom.',
        'Thirty minutes. Pwede na akong ibote at ibenta as sauce.',
        'Okay, thirty na. Walang roast. Stretch ka lang muna, saglit lang.',
        'Thirty minutes over. Hindi ako nagbibilang. (Nagbibilang ako.) Break na.',
        'Thirty na. Overripe ka na, friend. Tayo, tubig, then balik.',
        'Half hour na. Ubos na ang tinta ng resibo ko. Break ka na, please.',
        'Thirty minutes. Seryoso na ako ngayon. Tayo ka muna, tubig.'
      ],
      spicy: [
        'Tangina, thirty minutes over! Ketchup na ako. Tubig ka muna, please.',
        'Gago, half hour na. Tumayo ka na, uminom ka ng tubig.',
        'Putek, thirty na. Overripe ka na niyan, break muna.',
        'Thirty minutes. Leche, sauce na ako dito. Tayo ka muna.'
      ],
      comebacks: [
        { label: 'Malapit na talaga', reply: 'Thirty minutes ago, malapit na rin daw. Nasa resibo.', mood: 'annoyed' },
        { label: 'Hindi ko namalayan', reply: 'Kaya nga ako andito. Tayo ka muna, tubig.', mood: 'proud' },
        { label: 'Okay lang ako', reply: 'Sige. Pero uminom ka pa rin ng tubig, para sure.', mood: 'smug' },
        { label: 'Deadline talaga \'to', reply: 'Gets ko. Five minutes na break lang, then balik ka. Deal?', mood: 'proud' },
        { label: 'Ang OA mo', reply: 'Thirty minutes, friend. Hindi na \'to OA, sauce na \'to.', mood: 'shocked' },
        { label: 'Wag mo akong pakialaman', reply: 'Huli na. Kasama ka na sa resibo ko.', mood: 'smug' },
        { label: 'Ikaw na lang uminom ng tubig', reply: 'Tomato ako, puro tubig na ako. Ikaw ang kulang.', mood: 'smug' },
        { label: 'Sige, tatayo na ako', reply: 'Salamat. Seryoso. ...Okay, tubig na, dali.', mood: 'proud' }
      ]
    }
  };

  const api = { MOODS, LINES };
  root.PB = Object.assign(root.PB || {}, api);
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
