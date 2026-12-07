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
        { label: 'Ikaw nga gising din', reply: 'Eh work ko \'to. Ikaw, may choice ka pa.', mood: 'shocked' }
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
        { label: 'Ikaw nga tamad', reply: 'Tomato ako. Hindi ako tamad, hinog lang.', mood: 'proud' }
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
        'May konting pause, pero pwede na. Good job pa rin.',
        'Nakaraos din. Proud ako, slight lang.',
        'Done na \'yan. Water break ka muna.',
        'Ayos! One more off the list.'
      ],
      spicy: [
        'Tangina, natapos mo! Kahit may pause, proud pa rin ako.',
        'Gago, done na! Akala ko hindi mo kakayanin.',
        'Putek, nakaraos din. Break ka muna, deserve.',
        'Pucha, ang galing. May pause nga lang, pero sige na.'
      ]
    },
    cleanRound: {
      mood: 'proud',
      lines: [
        'Walang pause? Who are you, and anong ginawa mo sa dati kong amo?',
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
        { label: 'Ang kulit mo', reply: 'Tomato ako, makulit talaga kami. Pero para sa\'yo rin \'to.', mood: 'proud' }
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
        { label: 'Sige na, magre-rest na', reply: 'Ayun! Dapat kanina pa, di ba?', mood: 'proud' }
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
        { label: 'Nag-try naman ako', reply: 'Sige, I believe you. Next time, tapusin mo naman.', mood: 'proud' }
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
        { label: 'Hindi ko narinig', reply: 'Eh di ngayon, narinig mo na. Balik na tayo.', mood: 'proud' }
      ]
    },
    overtime3: {
      mood: 'annoyed',
      lines: [
        'Three minutes na! Para saan pa ang timer ko?',
        'Hoy, three minutes na tayong lampas. Seryoso ka ba?',
        'Ayan, three minutes na. Nasaan ka ba talaga?',
        'Hindi mo ba ako naririnig? Three minutes overtime na.',
        'Three minutes na. Ang tigas ng ulo, di ba?',
        'Ang tagal mo naman. Tapos na nga ang break eh.',
        'Alam mo, three minutes lang, pero nakaka-inis na.',
        'Nakakahiya sa timer. Three minutes, wala man lang action.',
        'Uy, galaw na. Three minutes na ang sinasayang mo.'
      ],
      spicy: [
        'Tangina, three minutes na! Nasaan ka?!',
        'Gago, three minutes over. Break pa ba \'to, or bakasyon?',
        'Putek, three minutes na akong naghihintay dito.',
        'Bwisit, three minutes. Mag-start ka na nga!'
      ],
      comebacks: [
        { label: 'Wait lang', reply: 'Three minutes na ang "wait lang" mo.', mood: 'annoyed' },
        { label: 'Hindi ako nakatingin', reply: 'Kaya nga ako sumisigaw, di ba?', mood: 'annoyed' },
        { label: 'Sorry na', reply: 'Hmm, fine. Pero wag nang ulitin.', mood: 'smug' }
      ]
    },
    overtime7: {
      mood: 'annoyed',
      lines: [
        'Seven minutes over. Nagbe-break ka pa ba, or nag-resign ka na?',
        'Seven na! Seven! Alam mo ba kung ilang beses akong namula?',
        'Seven minutes. Pwede na akong maging sauce sa kahihintay.',
        'Hoy, seven minutes na! Gising ka pa ba, or nakahiga na?',
        'Seven minutes na ang lampas. Ako lang ba ang may pake dito?',
        'Seriously, seven na. Tama na ang drama, balik na tayo.',
        'Nakakaiyak na. Seven minutes, wala pa ring kibo.',
        'Seven minutes of silence. Nasaan ka na, boss?',
        'Pwede ba? Seven na. Nagiging gulay na ako dito.'
      ],
      spicy: [
        'Tangina, seven minutes! Nag-resign ka na ba?!',
        'Gago, seven minutes over. Buhay ka pa ba?',
        'Putek, seven na. Nabubulok na ako dito kakahintay.',
        'Seven minutes. Lintik, ako lang ba ang may pake?'
      ],
      comebacks: [
        { label: 'Nakatulog ako', reply: 'Eh di ikaw na ang pinaka-pagod. Gising na.', mood: 'annoyed' },
        { label: 'Resign na nga ako', reply: 'Bawal. Walang resignation sa tomato.', mood: 'shocked' },
        { label: 'Andito na ako', reply: 'Buti naman. Next time, wag mo na akong paghintayin.', mood: 'proud' }
      ]
    }
  };

  const api = { MOODS, LINES };
  root.PB = Object.assign(root.PB || {}, api);
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
