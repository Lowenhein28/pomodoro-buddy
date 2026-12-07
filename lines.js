(function (root) {
  'use strict';

  const MOODS = ['idle', 'focused', 'smug', 'proud', 'annoyed', 'sleepy', 'shocked'];

  const LINES = {
    greeting: {
      mood: 'idle',
      lines: [
        'Uy, andito ka na. Tara, simulan na natin.',
        'Kamusta? Handa ka na ba o scroll muna ng 5 minutes?',
        'Oh, buhay ka pa pala. Sige, focus tayo.',
        'Game na? Ako, hinog na hinog na ako.',
        'Ayan, may balak ka pala ngayon. Palakpakan.',
        'Isang round lang muna. Tapos tingnan natin kung kaya mo pa.',
        'Phone mo, ilayo mo muna. Promise, babalik naman siya.',
        'Good vibes lang. Tapos gawin na natin \'to.',
        'Andito lang ako. Ikaw ang magtatrabaho, ha.',
        'Pasok na tayo. Hindi gagawa ng sarili niya \'yan.'
      ]
    },
    late: {
      mood: 'sleepy',
      lines: [
        'Gising ka pa? Ako antok na antok na, ha.',
        'Ganitong oras? Sigurado ka bang deadline \'to at hindi kape lang?',
        'Ang lalim na ng gabi. Kahit kamatis, natutulog din.',
        'Uy, ang tahimik na ng paligid. Kaya mo pa ba o ako lang ang pagod?',
        'Night owl ka talaga. Sana may sahod \'to.',
        'Tulog na nga tayo. Charot, sige na, isang round lang.',
        'Ang dilim na sa labas. Ikaw na lang ang may ilaw.',
        'Gabi na gabi na, di ba? Bukas na lang \'yan, ako na ang magpapaalala.',
        'Ako nga halos nakapikit na, ikaw gising pa. Bilib ako.'
      ],
      comebacks: [
        { label: 'Deadline eh', reply: 'Lahat tayo may deadline. Pero may kama rin.', mood: 'sleepy' },
        { label: 'Kape lang katapat', reply: 'Kape lang? Eh ako, katas ng kamatis lang.', mood: 'smug' },
        { label: 'Ikaw nga gising din', reply: 'Eh trabaho ko \'to. Ikaw, may choice ka pa.', mood: 'shocked' }
      ]
    },
    welcomeBack: {
      mood: 'shocked',
      lines: [
        '{n} days kang nawala! Akala ko iniwan mo na ako.',
        'Wow, {n} days. May bago ka na bang timer?',
        'Ikaw ba \'yan? {n} days, hindi man lang nag-text.',
        'Bumalik ka rin. {n} days akong nag-isa dito.',
        '{n} days! Muntik na akong mabulok sa tabi.',
        'Uy, nagpakita ka na. {n} days, ha. Kumusta?',
        'Ay, andiyan ka na pala. {n} days kitang hinintay.',
        'Welcome back! {n} days lang naman. Okay lang ako.',
        '{n} days. Pwede na akong gawing sawsawan sa kahihintay.'
      ]
    },
    pauseALot: {
      mood: 'smug',
      lines: [
        'Pause na naman? Pang-{n} na \'yan ah.',
        '{n} pauses na. Focus ba \'to o stop-and-go?',
        'Pang-{n} pause mo na. Bilib ako sa tiyaga mo, sa pag-pause.',
        'Ilang beses ka na ba titigil? {n} na, ha.',
        'Uy, pause {n}. May kausap ka ba o may pinapanood?',
        '{n} na. Tumigil na ang oras, pero ikaw ba, nagtatrabaho?',
        'Pause pa more. {n} na yan, may kinokolekta ka bang pause?',
        'Pang-{n} na. Sinusubukan mo ba ang pasensya ko?',
        'Hay, pause {n}. Sige, hihintayin kita. Gaya ng dati.'
      ],
      comebacks: [
        { label: '5 minutes lang eh', reply: 'Ganyan din ang sabi mo kanina. Ilang beses na ba?', mood: 'smug' },
        { label: 'May kailangan lang akong sagutin', reply: 'Sino, si crush? Pakisabi hi.', mood: 'smug' },
        { label: 'Ikaw nga tamad', reply: 'Kamatis ako. Hindi ako tamad, hinog lang.', mood: 'proud' }
      ]
    },
    focusDone: {
      mood: 'proud',
      lines: [
        'Tapos na! Hindi masama, ha.',
        'Ayan, may natapos ka. Break na, deserve mo.',
        'Nice one! Unti-unti, may nangyayari.',
        'Round complete. Pwede ka nang huminga.',
        'Galing! Sige, pahinga muna ng konti.',
        'Yan ang tamang focus. Medyo may pause, pero pwede na.',
        'Nakaraos din. Proud ako, kahit konti lang.',
        'Done na yan. Uminom ka muna ng tubig.',
        'Ayos! Isa na naman sa listahan.'
      ]
    },
    cleanRound: {
      mood: 'proud',
      lines: [
        'Walang pause? Sino ka at anong ginawa mo sa dati kong amo?',
        'Zero pauses! Totoo ba \'to o nagkamali lang ako ng bilang?',
        'Diretso lang, walang tigil. Ikaw ba talaga \'yan?',
        'Clean round! Lumuha ako ng onti, hindi ko sasabihin kung bakit.',
        'Walang distraksyon. Palakpakan, pero tahimik lang.',
        'Ang linis ng round mo. Parang bagong laba.',
        'Wow, walang pause. May bago ka bang pampalakas?',
        'Perfect focus! Sana laging ganito, no?',
        'Hindi ka huminto kahit isang beses. Medyo natatakot ako.'
      ]
    },
    streak: {
      mood: 'proud',
      lines: [
        '{n} rounds na walang skip sa break! Sino ka ba?',
        '{n} rounds na sunod-sunod, hindi ka nag-skip ng break. Ikaw na talaga.',
        '{n} sunod-sunod! Hindi ako nagrereklamo, ha.',
        'On fire ka! {n} rounds na walang palya.',
        '{n} na! Baka ikaw na ang bagong motivation ko.',
        'Wow, {n} sunod. Gusto ko na ng autograph.',
        '{n} rounds na tuloy-tuloy. Kinikilig ako.',
        'Ang galing ng ritmo mo. {n} na, ha.',
        '{n} straight! Pati ako napapa-focus na.'
      ]
    },
    dayStreak: {
      mood: 'proud',
      lines: [
        '{n} days na tayong magkasama. Hindi mo na ako maiiwan.',
        'Day {n} na! Consistent ka na pala ngayon.',
        '{n} araw nang sunod-sunod. Sino nagturo sayo nito?',
        'Pang-{n} araw mo na \'to. Parang may disiplina ka na.',
        '{n} days streak! Wag mong sirain, ha.',
        'Ayan, {n} days na. Habit na yan, hindi na mood.',
        'Day {n}. Proud na proud ako, may luha pa.',
        '{n} araw na tayong andito. Ang tagal na natin, ah.',
        '{n} days nang walang palya. Ikaw ang bida.'
      ]
    },
    longBreak: {
      mood: 'proud',
      lines: [
        'Long break na! Deserve mo \'to, promise.',
        'Natapos mo ang set. Ikaw na ang MVP, pahinga ka muna.',
        'Mahabang pahinga, kain ka muna. Libre ko yung tubig.',
        'Grabe, natapos mo ang buong set! Tumayo ka, mag-unat, huminga.',
        'Kape o merienda muna. Long break \'to, hindi pang-scroll.',
        'Mahaba-habang break \'to! Wag mo munang buksan ang laptop.',
        'Ayan, kumpleto na ang set. Maglakad-lakad ka muna.',
        'Pahinga ka na. Seryoso, wag kang magtrabaho dito.',
        'Long break! Ako na ang bahala sa timer, ikaw bahala sa sarili mo.'
      ]
    },
    breakDone: {
      mood: 'focused',
      lines: [
        'Tapos na ang pahinga. Balik tayo sa trabaho.',
        'Ayan, sana recharged ka na. Tara, isa pang round.',
        'Okay, break over. Wag ka nang umangal.',
        'Balik na tayo. Mamaya ulit ang pahinga.',
        'Sana malakas ka na ulit. Simulan na natin.',
        'Sapat na ang tulog-tulugan. Focus time na.',
        'Tapos na ang chika. Game ulit.',
        'Tapos na ang break, wala nang dahilan.',
        'Isa pa nga. Kaya mo \'yan, dali.'
      ]
    },
    breakSkipped: {
      mood: 'shocked',
      lines: [
        'Skip ang break? Walang pahinga? Seryoso ka?',
        'Uy, hindi ka ba napapagod? Ako, pagod na sa panonood sayo.',
        'Hoy, break yan, hindi optional.',
        'Walang break? Robot ka ba talaga?',
        'Ay, skip! Matigas ang ulo mo, ha.',
        'Ang sipag mo naman, nakakatakot.',
        'Kailangan mo ng pahinga. Hindi pwedeng puro trabaho lang.',
        'Break skipped. Mamaya ka magrereklamo ng pagod, ha.',
        'Grabe ka sa sarili mo. Pahinga rin minsan.'
      ],
      comebacks: [
        { label: 'Hindi ako pagod', reply: 'Hindi pa. Hintay ka lang mamaya.', mood: 'smug' },
        { label: 'Kaya ko pa', reply: 'Sige, ipakita mo. Pero ako ang magbibilang ng reklamo mo.', mood: 'smug' },
        { label: 'Ang kulit mo', reply: 'Kamatis ako, makulit talaga kami. Pero para sa\'yo naman \'to.', mood: 'proud' }
      ]
    },
    breakSkippedAgain: {
      mood: 'annoyed',
      lines: [
        'Skip na naman?! Ako na ang napapagod para sayo.',
        'Ilang beses mo na akong tinanggihan. Break lang naman \'to.',
        'Hay naku. Hindi robot ang katawan mo, ha.',
        'Hindi ka talaga nagpapahinga. Sige, bahala ka.',
        'Skip ulit? Sige, ikaw ang boss. Pero pahinga naman.',
        'Ang tigas ng ulo mo. Kamatis na ang sumusuko.',
        'Nasaan ang pahinga? Nasaan ang respeto?',
        'Isa pang skip, magtatampo na ako.',
        'Ewan ko sayo. Break nga, sayang naman.'
      ],
      comebacks: [
        { label: 'Busy ako eh', reply: 'Sige, pero ang katawan mo, may reklamo na.', mood: 'annoyed' },
        { label: 'Wag kang OA', reply: 'Hindi OA magalit ang kamatis. Pula talaga kami.', mood: 'smug' },
        { label: 'Sige na, magpapahinga na', reply: 'Ayun! Dapat kanina pa, di ba?', mood: 'proud' }
      ]
    },
    focusSkipped: {
      mood: 'smug',
      lines: [
        'Skip na? Anong nangyari, may sumingit ba?',
        'Uy, umatras ka ba? Sabihin mo lang kung bakit.',
        'Ibinaba mo na ang round? Sayang, sayang.',
        'Skip ng focus. May emergency ba o chika lang?',
        'Tapos na? Parang may kulang pa, ah.',
        'Kunwari hindi ako nasaktan. Charot, nagbibiro lang ako.',
        'Skip focus! Anong plano, magpahinga na?',
        'Ay, shortcut. Sana may pupuntahan ang shortcut mo.',
        'Okay lang, bawi ka sa susunod. Pero bawi talaga ha.'
      ],
      comebacks: [
        { label: 'Hindi ako handa', reply: 'Walang handa sa trabaho. Basta gawin lang.', mood: 'smug' },
        { label: 'Nagbago isip ko', reply: 'Lagi naman. Pero ayos, balik ka lang.', mood: 'smug' },
        { label: 'Sinubukan ko naman', reply: 'Sige, naniniwala ako. Sa susunod, tapusin mo naman.', mood: 'proud' }
      ]
    },
    overtime1: {
      mood: 'smug',
      lines: [
        'Isang minuto pa lang ang lampas. Hindi pa naman huli.',
        'Ayan, tapos na ang oras. Magsisimula ka na ba?',
        'Uy, one minute na overtime. Ayos lang yan, wag lang lumala.',
        'Tapos na ang break. Ikaw na ang magsisimula, ha.',
        'One minute na. Sino ang unang susuko, ikaw o ang timer?',
        'Medyo late ka na. Pero hindi pa tayo galit.',
        'Isang minuto na ang lampas. Humihinga pa naman ako, pero konti na lang.',
        'Hinihintay lang kita. Konti pa lang naman.',
        'Tapos na ang break, ba\'t nakatingin ka lang?'
      ],
      comebacks: [
        { label: 'Isa pang minuto', reply: 'Isa pang minuto, tapos isa pa. Alam ko na ang takbo mo.', mood: 'smug' },
        { label: 'Tinatapos ko lang', reply: 'Siguro. Pero ako ang timer, hindi ikaw.', mood: 'smug' },
        { label: 'Hindi ko narinig', reply: 'Eh di ngayon, narinig mo na. Balik na tayo.', mood: 'proud' }
      ]
    },
    overtime3: {
      mood: 'annoyed',
      lines: [
        'Tatlong minuto na! Para saan pa ang timer ko?',
        'Hoy, tatlong minuto na tayong lampas. Seryoso ka ba?',
        'Ayan, three minutes na. Nasaan ka ba talaga?',
        'Hindi mo ako naririnig? Overtime na ng tatlong minuto.',
        'Tatlong minuto na. Ang tigas ng ulo, di ba?',
        'Ang tagal mo naman. Tapos na nga ang break eh.',
        'Alam mo, tatlong minuto lang pero nakakainis na.',
        'Nakakahiya sa timer. Tatlong minuto, wala man lang action.',
        'Uy, gumalaw ka na. Three minutes na itong sinasayang mo.'
      ],
      comebacks: [
        { label: 'Teka lang', reply: 'Tatlong minuto na ang teka mo.', mood: 'annoyed' },
        { label: 'Hindi ako nakatingin', reply: 'Kaya nga nagsisigaw ako, di ba?', mood: 'annoyed' },
        { label: 'Sorry na', reply: 'Hmm, sige. Pero wag nang ulitin.', mood: 'smug' }
      ]
    },
    overtime7: {
      mood: 'annoyed',
      lines: [
        'Seven minutes over. Nagpapahinga ka pa ba o nag-resign na?',
        'Pito na! Pito! Alam mo ba kung ilang beses akong pumula?',
        'Seven minutes. Pwede na akong maging sarsa sa kahihintay.',
        'Hoy, pitong minuto na! Gising ka ba o nakahiga na?',
        'Pitong minuto lampas. Ako na lang ba ang may pakialam?',
        'Seryoso, pito na. Tapos na ang drama, balik na tayo.',
        'Nakakaiyak na. Pitong minuto, wala pa ring kibo.',
        'Seven minutes ng katahimikan. Nasaan ka na ba, boss?',
        'Pwede ba? Pito na. Nagiging gulay na ako dito.'
      ],
      comebacks: [
        { label: 'Nakatulog ako', reply: 'Eh di ikaw na ang pinakapagod. Gising na.', mood: 'annoyed' },
        { label: 'Resignation na nga', reply: 'Hindi pwede. Walang resignation sa kamatis.', mood: 'shocked' },
        { label: 'Andito na ako', reply: 'Mabuti naman. Sa susunod, wag mo na akong pahintayin.', mood: 'proud' }
      ]
    }
  };

  const api = { MOODS, LINES };
  root.PB = Object.assign(root.PB || {}, api);
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
