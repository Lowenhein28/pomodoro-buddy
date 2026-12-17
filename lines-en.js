(function (root) {
  'use strict';

  // English Kamatis. Same situations, moods and shape as lines.js, written fresh in English
  // (not translated). See docs/kamatis-persona.md for the voice.
  const LINES_EN = {
    greeting: {
      mood: 'idle',
      lines: [
        "Ripe, ready, judging you. Start the timer.",
        "You opened the app. Bold. Now press the button.",
        "Oh, you're alive. Good. Let's make it count.",
        "Phone face down. It'll survive without you.",
        "One round first. Then I'll decide if I'm impressed.",
        "I'll be here, smug and supportive. You do the work.",
        "Wow, a plan. I'm clapping. Quietly.",
        "Ready when you are. I've been sitting here ripening.",
        "Scrolling can wait five minutes. Probably. Try it.",
        "That task won't do itself. I checked."
      ],
      spicy: [
        "Oh damn, you showed up. Fine, let's work.",
        "Hell yeah, you're here. I only missed you a little.",
        "Put the phone down. It's a pain in the ass and you know it.",
        "Alright, let's get this shit done. Together. Mostly you."
      ]
    },
    late: {
      mood: 'sleepy',
      lines: [
        "Still going? Even I'm wilting, and I've got a stem for a spine.",
        "Deadline, or just a lot of coffee? Be honest.",
        "Even tomatoes need sleep. I hear it's good for the skin.",
        "It's so quiet out. Either everyone's asleep or you're winning.",
        "Night owl mode. I hope this pays overtime.",
        "Let's sleep. Kidding. One round. Then bed.",
        "Everyone else is asleep. You're the last light on, friend.",
        "This could wait until tomorrow. I'm saying it with love.",
        "I'm half asleep and you're still going. Respect. Also, bed."
      ],
      spicy: [
        "Damn, still up? Sleep is free, you know.",
        "What the hell, do you not own a bed?",
        "Pain in my ass, you and that deadline. One more round, then sleep.",
        "Up again? I'm pissed. Also tired. Mostly tired."
      ],
      comebacks: [
        { label: "Deadline, okay?", reply: "Everyone has deadlines. Everyone also has a pillow.", mood: 'sleepy' },
        { label: "Coffee will fix it", reply: "Coffee is a loan, not a fix. I run on tomato juice and I'm fading.", mood: 'smug' },
        { label: "You're up too", reply: "It's my job. You have a choice. Make a better one.", mood: 'shocked' },
        { label: "I'm not sleepy", reply: "Your eye bags just filed a complaint.", mood: 'smug' },
        { label: "One more, then bed", reply: "Noted. \"Last one\" number {n} today. It's on the receipt.", mood: 'sleepy', promise: true },
        { label: "I work better at night", reply: "Sure. Just don't blame me tomorrow when you're a zombie.", mood: 'smug' },
        { label: "Then go to sleep", reply: "I would. But who'd keep an eye on you?", mood: 'sleepy' },
        { label: "It's quiet at night", reply: "Because the sensible people are asleep. Hi.", mood: 'smug' }
      ]
    },
    welcomeBack: {
      mood: 'shocked',
      lines: [
        "{n} days! I thought you left me for a better timer.",
        "{n} days. Got a new timer? Be honest.",
        "Is that you? {n} days and not a single text.",
        "You're back. I sat here alone for {n} days, FYI.",
        "{n} days! I almost went bad in the corner.",
        "{n} days, huh. Look who remembered me.",
        "Oh, you're back. I waited {n} days. Casually.",
        "Welcome back! Only {n} days. I'm fine. Totally fine.",
        "{n} days. I nearly turned into ketchup waiting."
      ],
      spicy: [
        "Damn, {n} days! I thought you ghosted me.",
        "{n} days?! Where the hell were you?",
        "{n} days and not one message? I'm pissed. Mostly relieved.",
        "Holy crap, {n} days. Missed you. Still mad, though."
      ]
    },
    pauseALot: {
      mood: 'smug',
      lines: [
        "Pause again? That's number {n}. I'm keeping score.",
        "{n} pauses. Is this focus or stop-and-go traffic?",
        "Pause number {n}. Consistent, I'll give you that.",
        "{n} stops. Just so you know, the timer noticed.",
        "Pause {n}. Who are you texting?",
        "{n} pauses. The clock's stopped. Are you working?",
        "Keep pausing. {n} now. Are you collecting them?",
        "Pause {n}. Testing my patience. It's working.",
        "Sigh. Pause {n}. Fine, I'll wait. As usual."
      ],
      spicy: [
        "Damn, another pause? That's {n}!",
        "{n} pauses. What the hell is this, rush hour?",
        "Pause {n}. Just focus for five minutes, damn it.",
        "Pause {n}. More pausing than working. That's bullshit."
      ],
      comebacks: [
        { label: "Just 5 minutes", reply: "You said that last time. That's a lot of \"5 minutes.\"", mood: 'smug' },
        { label: "Gotta reply to someone", reply: "Your crush? Tell them I said hi.", mood: 'smug' },
        { label: "You're the lazy one", reply: "I'm a tomato. I'm not lazy, I'm ripening.", mood: 'proud' },
        { label: "Someone called me", reply: "Your boss or your mom? Both urgent, I get it.", mood: 'smug' },
        { label: "Bathroom break", reply: "Which trip is this? Asking for my records.", mood: 'shocked' },
        { label: "I'm thinking", reply: "You can think while the timer runs. I'll be quiet.", mood: 'smug' },
        { label: "Just grabbed water", reply: "Hydration is valid. This time. Drink more.", mood: 'proud' },
        { label: "Stop counting me", reply: "I'm a timer. Counting is my whole talent.", mood: 'smug' }
      ]
    },
    focusDone: {
      mood: 'proud',
      lines: [
        "Done. That was mostly me, but you helped. Break time.",
        "You finished something. Break time, you earned it.",
        "Nice one. Now go rest, friend.",
        "Round complete. You can breathe now.",
        "Good round. Go rest for a bit.",
        "Pause count: {n}. Still counts. Good job.",
        "Made it. I'm proud. A little. Don't make it weird.",
        "Done. Go drink some water.",
        "One more off the list. Stand up and stretch."
      ],
      spicy: [
        "Damn, you finished! Pauses and all, I'm proud.",
        "Time's up. Go drink water, you stubborn crap.",
        "Hell yeah, you made it. Take your break, you earned it.",
        "Damn, nice. Pause count: {n}, but sure, I'll allow it."
      ]
    },
    cleanRound: {
      mood: 'proud',
      lines: [
        "Zero pauses? Who are you, and where's my friend who pauses every minute?",
        "No pauses. Is this real, or did I miscount?",
        "Straight through. No stopping. Is that really you?",
        "Clean round. I'm crying a little. Don't ask.",
        "Zero distractions. I'm clapping. Quietly.",
        "That round was spotless. Like fresh laundry.",
        "No pauses. New vitamins or something?",
        "Perfect focus. Could we do this every time?",
        "Not one pause. A little scary. I like it."
      ],
      spicy: [
        "Holy shit, zero pauses! Who are you?!",
        "No pauses at all? Damn. Okay. I'm proud. Slightly.",
        "That round was clean as hell. I got chills.",
        "Perfect focus. Damn, can it always be like this?"
      ]
    },
    streak: {
      mood: 'proud',
      lines: [
        "{n} rounds and no skipped breaks. Who are you?",
        "{n} in a row, breaks and all. Look at you.",
        "{n} straight. I'm not complaining.",
        "You're on fire. {n} rounds, no misses.",
        "{n} already. You might be my new motivation.",
        "{n} in a row. Can I get an autograph?",
        "{n} rounds straight. I'm giddy. For real.",
        "Nice rhythm. That's {n}. Don't get cocky.",
        "{n} straight. Now I'm focused too."
      ],
      spicy: [
        "Damn, {n} rounds in a row! You're a beast.",
        "{n} straight. What the hell, this isn't normal.",
        "Holy crap, {n} in a row. Who possessed you?",
        "{n} already! Damn, you're strong today."
      ]
    },
    dayStreak: {
      mood: 'proud',
      lines: [
        "{n} days together. You can't leave me now.",
        "Day {n}. Look at you being consistent.",
        "{n} days in a row. Who taught you this?",
        "Day {n}. It's almost like you have discipline.",
        "{n} day streak. Don't you dare break it.",
        "{n} days. That's a habit now, not a mood.",
        "Day {n}. I'm so proud I'm leaking juice.",
        "{n} days of this. We go way back now.",
        "{n} days, zero absences. You're the star."
      ],
      spicy: [
        "Damn, day {n}! You're serious now.",
        "{n} days in a row. Holy crap, discipline.",
        "{n} day streak. Break it and I'll be pissed.",
        "Day {n}. Hell, I'm actually proud of you."
      ]
    },
    longBreak: {
      mood: 'proud',
      lines: [
        "Long break. You earned this one, promise.",
        "Whole set done. MVP. Go rest.",
        "Long break. Go eat. The water's on me.",
        "Whole set done. Stand up, stretch, breathe.",
        "Coffee or a snack. This break is not for scrolling.",
        "This is a long one. Do not open the laptop.",
        "Set complete. Go take a little walk.",
        "Rest. Seriously. No working allowed here.",
        "Long break. I'll hold the timer. You go be a person."
      ],
      spicy: [
        "Damn, you finished the whole set! Long break, earned.",
        "Hell yeah, MVP. Go eat something.",
        "Holy crap, you got a lot done. Rest.",
        "Long break. Work now and I'll be pissed."
      ]
    },
    breakDone: {
      mood: 'focused',
      lines: [
        "Break's over. Back to it.",
        "Hope you're recharged. One more round.",
        "Break over. No whining. Okay, a little whining.",
        "Back at it. More rest comes later.",
        "Got some energy back? Let's go.",
        "Enough lounging. Focus time.",
        "Chit-chat's over. Game on.",
        "Break's over. No more excuses. I checked.",
        "One more round. You've got this. Go."
      ],
      spicy: [
        "Break's over. Crap, work again.",
        "Break's done. Get your ass back here.",
        "Damn, that break went fast, huh? Focus.",
        "Break over. Hell, let's go again."
      ]
    },
    breakSkipped: {
      mood: 'shocked',
      lines: [
        "Skipping the break? No rest at all? Seriously?",
        "That was a break. Not a suggestion. I'm keeping a receipt.",
        "Don't you get tired? I'm tired just watching you.",
        "No break? Are you a robot?",
        "Skipped. Stubborn much?",
        "You're so hardworking it's a little scary.",
        "You need rest too. It can't be all work.",
        "Break skipped. Don't complain later that you're tired.",
        "You're hard on yourself. Rest sometimes, okay?"
      ],
      spicy: [
        "You skipped the break? That's bullshit. Sit down. Drink water.",
        "What the hell, are you a robot? That was a break.",
        "Crap, so stubborn. Resting won't kill you.",
        "You skipped it? Fine. Hell of a work ethic."
      ],
      comebacks: [
        { label: "I'm not tired", reply: "Not yet. Give it an hour.", mood: 'smug' },
        { label: "I can keep going", reply: "Prove it. I'm counting your sighs, though.", mood: 'smug' },
        { label: "You're so annoying", reply: "Tomatoes are persistent. It's for your own good.", mood: 'proud' },
        { label: "Don't kill my momentum", reply: "Momentum now, burnout later. Your call.", mood: 'smug' },
        { label: "I have so much to do", reply: "That's exactly why you need the break.", mood: 'annoyed' },
        { label: "Breaks are for the weak", reply: "Big words. Check back with me in two rounds.", mood: 'smug' },
        { label: "I'll take one later", reply: "Noted. You owe me a break. It's on the receipt.", mood: 'smug' },
        { label: "Fine, next one for sure", reply: "Okay. I'm a witness. Don't skip the next one.", mood: 'proud' }
      ]
    },
    breakSkippedAgain: {
      mood: 'annoyed',
      lines: [
        "Skipping again? I'm tired for you.",
        "Rejected again. It's a break, not a breakup.",
        "Ugh. Your body is not a robot, FYI.",
        "You really won't rest. Fine. Your call. I'll be here, sighing.",
        "Skipping again? Fine, you win. But please rest.",
        "So stubborn. Even the tomato is giving up.",
        "Where's the rest? Where's the respect?",
        "One more skip and I'm sulking. For real.",
        "It's a break, friend. It's free. Take it."
      ],
      spicy: [
        "Damn, skipping again?! Rest, for real!",
        "What the hell? That's skip after skip.",
        "You really won't rest. Fine. I'm pissed.",
        "Skipped again. Crap, should I just take your break for you?"
      ],
      comebacks: [
        { label: "I'm busy", reply: "Sure. Your body is filing complaints, though.", mood: 'annoyed' },
        { label: "Don't be dramatic", reply: "I'm a tomato. Red isn't drama, it's biology.", mood: 'smug' },
        { label: "Fine, I'll rest", reply: "There it is. Was that so hard?", mood: 'proud' },
        { label: "I'm in the zone", reply: "The zone will wait. Even tomatoes rest.", mood: 'annoyed' },
        { label: "Last skip, I swear", reply: "\"Last\" number {n} today. I keep receipts.", mood: 'annoyed', promise: true },
        { label: "You rest, then", reply: "Already am. You're the one missing out.", mood: 'smug' },
        { label: "I don't need breaks", reply: "Everyone needs breaks. Even your laptop.", mood: 'annoyed' },
        { label: "Are you mad?", reply: "No. I'm red because I'm a tomato. Okay, a little.", mood: 'shocked' }
      ]
    },
    focusSkipped: {
      mood: 'smug',
      lines: [
        "Skipped? What happened, did something come up?",
        "Backing out? Tell me why.",
        "You skipped the round. I felt that.",
        "Skipping focus. Emergency, or just gossip?",
        "Skipped that one? Something feels missing.",
        "I'll pretend I'm not hurt. Kidding. I'm hurt.",
        "Skip focus? What's the plan, rest already?",
        "A shortcut. I hope it leads somewhere.",
        "It's fine. Make it up next round. Actually make it up."
      ],
      spicy: [
        "Damn, you skipped it? What a waste of a round.",
        "Skipped? What the hell happened, is something on fire?",
        "Crap, backing out. Fine, make it up next round.",
        "Shortcut, huh. Hell, I hope it was worth it."
      ],
      comebacks: [
        { label: "I wasn't ready", reply: "Nobody's ever ready. Just start.", mood: 'smug' },
        { label: "Changed my mind", reply: "As usual. It's fine, come back.", mood: 'smug' },
        { label: "I did try", reply: "I believe you. Next time, finish it.", mood: 'proud' },
        { label: "Emergency", reply: "Go. I'm right here, not going anywhere.", mood: 'proud' },
        { label: "I'm tired", reply: "Fair. Rest up, then we try again.", mood: 'proud' },
        { label: "Not in the mood", reply: "The mood shows up after you start. Try it.", mood: 'smug' },
        { label: "Wrong button", reply: "Sure. \"Wrong button.\" I totally believe you.", mood: 'smug' },
        { label: "I'll do it later", reply: "And when exactly is \"later\"?", mood: 'smug' }
      ]
    },
    overtime1: {
      mood: 'smug',
      lines: [
        "One minute over. Not late yet.",
        "Break's done. Starting anytime soon?",
        "One minute over. Fine, just don't let it grow.",
        "Break's over. Your move.",
        "One minute. Who blinks first, you or the timer?",
        "A little late. I'm not mad. Yet.",
        "One minute over. Still chill. Not for long.",
        "I'm just waiting here. It's only been a bit.",
        "Break's over. Why are you staring at me?"
      ],
      spicy: [
        "Oh damn, the break's over. One minute already.",
        "Crap, one minute over. Start, quick.",
        "You zoning out? Hell, the break's over.",
        "One minute over. Move your ass a little."
      ],
      comebacks: [
        { label: "One more minute", reply: "One more, then another one more. I know you.", mood: 'smug' },
        { label: "Just finishing something", reply: "Maybe. But I'm the timer here, not you.", mood: 'smug' },
        { label: "Didn't hear it", reply: "Well, now you did. Let's go.", mood: 'proud' },
        { label: "On my way", reply: "On your way, still sitting. Classic.", mood: 'smug' },
        { label: "Making coffee", reply: "Fine, but bring me along next break.", mood: 'proud' },
        { label: "That break was fast", reply: "Same length as always. Time flies when you scroll.", mood: 'smug' },
        { label: "I'm in the bathroom", reply: "Oh. Sorry. Take your time. But hurry.", mood: 'shocked' },
        { label: "Coming, coming", reply: "Good. I won't yell. For now.", mood: 'proud' }
      ]
    },
    overtime5: {
      mood: 'annoyed',
      lines: [
        "Five minutes over. I'm not counting. (Five. I'm counting.)",
        "Hey, five minutes over. Are you serious?",
        "Five minutes now. Where are you, really?",
        "Can you not hear me? Five minutes over.",
        "Five minutes. Stubborn, aren't we?",
        "Taking your time, huh? The break is over.",
        "It's only five minutes, but it's getting on my nerves.",
        "Five minutes, zero action. The timer is embarrassed.",
        "Move. That's five minutes you won't get back."
      ],
      spicy: [
        "Five minutes over and you didn't blink. What the hell, friend?",
        "Damn, five minutes! Where are you?!",
        "Crap, I've been waiting here five minutes.",
        "Five minutes. I'm pissed. Start already!"
      ],
      comebacks: [
        { label: "Wait a sec", reply: "Your \"sec\" is five minutes long now.", mood: 'annoyed' },
        { label: "I wasn't looking", reply: "That's why I'm yelling.", mood: 'annoyed' },
        { label: "Sorry", reply: "Hmm. Fine. Don't do it again.", mood: 'smug' },
        { label: "Still talking to someone", reply: "Tell them a tomato is waiting for you.", mood: 'annoyed' },
        { label: "Still eating", reply: "Okay, valid. Chew faster.", mood: 'smug' },
        { label: "Chill out", reply: "I'm chill. The timer isn't.", mood: 'annoyed' },
        { label: "One more video", reply: "Your \"one more\" always has a sequel.", mood: 'annoyed' },
        { label: "I'm coming back", reply: "I'm watching. Go.", mood: 'smug' }
      ]
    },
    overtime15: {
      mood: 'annoyed',
      lines: [
        "Fifteen minutes over. Still on break, or did you quit?",
        "Fifteen! Fifteen! Do you know how red I've gotten?",
        "Fifteen minutes. I could be pasta sauce by now.",
        "Fifteen minutes. Still awake, or lying down?",
        "Fifteen over. Am I the only one who cares here?",
        "Seriously, fifteen. Enough drama, come back.",
        "I could cry. Fifteen minutes and not a word.",
        "Fifteen minutes of silence. Hello? Anyone?",
        "Fifteen. I'm turning into a vegetable. Fine, a fruit."
      ],
      spicy: [
        "Damn, fifteen minutes! Did you quit?!",
        "Fifteen minutes over. Hell, are you even alive?",
        "Crap, fifteen. I'm going bad waiting here.",
        "Fifteen minutes. Am I the only one who gives a shit?"
      ],
      comebacks: [
        { label: "I fell asleep", reply: "Then you needed it. Okay, awake now?", mood: 'smug' },
        { label: "I quit", reply: "Not allowed. Tomatoes don't accept resignations.", mood: 'shocked' },
        { label: "I'm here now", reply: "Good. Next time, don't keep me waiting.", mood: 'proud' },
        { label: "Long bathroom line", reply: "Fifteen minutes? What is that bathroom, a theme park?", mood: 'shocked' },
        { label: "Got distracted", reply: "I noticed. It's fine, let's go.", mood: 'smug' },
        { label: "I need more rest", reply: "Fair. Just tell me, don't vanish on me.", mood: 'proud' },
        { label: "Just scrolled a bit", reply: "Fifteen minutes of \"a bit.\" The algorithm wins again.", mood: 'annoyed' },
        { label: "Don't be mad", reply: "I'm not mad. Just disappointed. Kidding. Start.", mood: 'smug' }
      ]
    },
    overtime30: {
      mood: 'shocked',
      lines: [
        "Thirty minutes. I'm officially ketchup.",
        "Half an hour past the break. You okay?",
        "Thirty minutes. Need a longer break? Fine. Just say so.",
        "Thirty. I'm not counting. (I am.)",
        "Thirty minutes. Noted. It's on the receipt, in bold.",
        "Half an hour. I'm turning into sauce here, FYI.",
        "Thirty minutes. If you're wiped, that's valid. Come back when you're ready.",
        "Thirty. I'm still here. I didn't leave. You did.",
        "Thirty minutes. Just bottle me up. I'm ketchup now."
      ],
      spicy: [
        "Damn, thirty minutes! I'm ketchup now.",
        "Half an hour. Hell, are you alive? Say something.",
        "Crap, thirty. I'm sauce from all this waiting.",
        "Thirty minutes. Shit, if you're tired, that's okay. Just tell me."
      ],
      comebacks: [
        { label: "I fell asleep", reply: "Okay, valid. You needed it. Water first, then start.", mood: 'proud' },
        { label: "I need a longer break", reply: "Fair. Make it longer in Settings so I don't worry. About the timer.", mood: 'proud' },
        { label: "Got really distracted", reply: "Thirty minutes of distraction? Respect. Let's go.", mood: 'smug' },
        { label: "I was eating", reply: "Good. Hope there were no tomatoes in it. Kidding. Mostly.", mood: 'shocked' },
        { label: "Forgot about you", reply: "That's fine. I thought about you. Every. Single. Minute.", mood: 'smug' },
        { label: "I'm here now", reply: "Finally. I was almost ketchup. Let's start.", mood: 'proud' },
        { label: "Don't feel like working", reply: "That's okay. Just tell me, so I'm not sitting here waiting.", mood: 'smug' },
        { label: "Sorry, Kamatis", reply: "Fine. But it's on the receipt.", mood: 'smug' }
      ]
    },
    // overwork: the focus round ended but the break has not been started yet.
    overwork1: {
      mood: 'smug',
      lines: [
        "Round's done. Your break is one click away.",
        "One minute over. Hardworking, sure, but break first.",
        "Time was up a minute ago. Didn't you hear the alarm?",
        "Focus is done. You're allowed to stand up.",
        "One extra minute. No bonus for this, FYI.",
        "Round complete. You're the only one who won't stop.",
        "It's done, friend. Your break is waiting.",
        "Overtime already? Just one minute, but I see you.",
        "That's good enough. Save it, then break."
      ],
      spicy: [
        "Damn, the round's done. Break time.",
        "Crap, one minute over. Stop for a sec.",
        "What the hell, didn't you hear the alarm? Break!",
        "Hardworking as hell. But it's done. Break."
      ],
      comebacks: [
        { label: "Let me finish this", reply: "It's always \"just this.\" Fine, but I'm counting.", mood: 'smug' },
        { label: "I'm in the zone", reply: "Your back is in the danger zone.", mood: 'smug' },
        { label: "Last one, promise", reply: "Promise number {n} today. Like my timer, you keep running over.", mood: 'smug', promise: true },
        { label: "Didn't hear it", reply: "I rang pretty loud. Well, now you know.", mood: 'annoyed' },
        { label: "Just one minute", reply: "You're already a minute over. Do the math.", mood: 'smug' },
        { label: "Don't kill my momentum", reply: "Your eyes need this more. Break, come back fresh.", mood: 'proud' },
        { label: "You take a break", reply: "I'm a tomato. I'm always on break. You need this.", mood: 'proud' },
        { label: "Fine, break time", reply: "There it is! You can be nice when you want.", mood: 'proud' }
      ]
    },
    overwork5: {
      mood: 'annoyed',
      lines: [
        "Five minutes over. Still working?",
        "Hey, five extra minutes. Break, seriously.",
        "The round ended a while ago. Five minutes now.",
        "You really won't stop? Five minutes.",
        "Five minutes over. Your poor eyes.",
        "Put it down for a sec. Five minutes over.",
        "It's not a contest. Five minutes. Break.",
        "Five minutes. Even just a water break, please.",
        "So stubborn. I've been reminding you for five minutes."
      ],
      spicy: [
        "Damn, five minutes over! Break!",
        "Hell, stop for a sec. Five minutes over.",
        "Crap, five minutes. Aren't you tired?",
        "Five minutes. Get your ass out of that chair!"
      ],
      comebacks: [
        { label: "Almost done", reply: "Five minutes ago, you were also \"almost done.\"", mood: 'annoyed' },
        { label: "Don't bother me", reply: "Bothering you is my job. Break.", mood: 'smug' },
        { label: "I have a deadline", reply: "You also have a body. It's worth more than a deadline.", mood: 'annoyed' },
        { label: "I can keep going", reply: "I know you can. You just shouldn't.", mood: 'smug' },
        { label: "Just a little longer", reply: "Your \"little longer\" is five minutes and counting.", mood: 'annoyed' },
        { label: "You're so loud", reply: "I get loud when I care. Don't make it weird.", mood: 'proud' },
        { label: "Break later", reply: "Later, later. Until later is tomorrow.", mood: 'annoyed' },
        { label: "Okay, I'm getting up", reply: "Thank you. Stretch too, okay?", mood: 'proud' }
      ]
    },
    overwork15: {
      mood: 'annoyed',
      lines: [
        "Fifteen minutes over! Planning to break at all?",
        "Fifteen. That's not hardworking anymore, that's stubborn.",
        "Hey! Fifteen minutes over. Stand up.",
        "I've been begging for fifteen minutes. Break, please.",
        "Fifteen extra minutes. Who's paying for this overtime?",
        "I give up. Fifteen minutes and still no break.",
        "Fifteen! Your back is screaming too.",
        "Fifteen minutes over. Take a break before I rot.",
        "Wow. Fifteen minutes and still going."
      ],
      spicy: [
        "Damn, fifteen minutes over! Take a break already!",
        "Fifteen. Hell, you're not a robot. Stop for a sec.",
        "Crap, fifteen minutes. I'm giving up on you.",
        "Fifteen minutes. Damn, you're stubborn."
      ],
      comebacks: [
        { label: "I forgot", reply: "You forgot for fifteen minutes? I didn't forget you.", mood: 'annoyed' },
        { label: "I don't want a break", reply: "I wasn't asking. Break.", mood: 'annoyed' },
        { label: "Really the last one", reply: "How many \"lasts\" is that? I'm not counting. ({n}.)", mood: 'annoyed', promise: true },
        { label: "I'm a workaholic", reply: "That's not a flex. Resting is the flex.", mood: 'smug' },
        { label: "Nothing bad will happen", reply: "Something will. A headache. Then you'll blame me.", mood: 'annoyed' },
        { label: "Pay me overtime, then", reply: "I'm a tomato. No wallet. Breaks are free, though.", mood: 'shocked' },
        { label: "Relax", reply: "You're the one who should relax. That's what breaks are for.", mood: 'smug' },
        { label: "Fine, break for real", reply: "Finally! I almost turned into ketchup first.", mood: 'proud' }
      ]
    },
    overwork30: {
      mood: 'shocked',
      lines: [
        "Thirty minutes over. I'm ketchup now. Stand up, get some water.",
        "Thirty. I'm not even mad. Just stand up and drink some water, please.",
        "Half an hour extra. Noted. Including the water you didn't drink.",
        "Thirty minutes. Bottle me and sell me as sauce.",
        "Okay, thirty. No roast. Just stretch for a minute.",
        "Thirty minutes over. I'm not counting. (I am.) Break.",
        "Thirty. You're getting overripe, friend. Stand, water, then back.",
        "Half an hour. My receipt ran out of ink. Please take a break.",
        "Thirty minutes. I'm serious now. Stand up, get some water."
      ],
      spicy: [
        "Damn, thirty minutes over! I'm ketchup. Water, please.",
        "Hell, half an hour. Stand up and drink some water.",
        "Crap, thirty. You're going overripe. Break.",
        "Thirty minutes. Get your ass up. Water. Now."
      ],
      comebacks: [
        { label: "Really almost done", reply: "Thirty minutes ago, you were \"almost done\" too. It's on the receipt.", mood: 'annoyed' },
        { label: "Didn't notice the time", reply: "That's why I'm here. Stand up, get some water.", mood: 'proud' },
        { label: "I'm fine", reply: "Sure. Drink some water anyway, just in case.", mood: 'smug' },
        { label: "It's a real deadline", reply: "I get it. Five-minute break, then back. Deal?", mood: 'proud' },
        { label: "You're so dramatic", reply: "Thirty minutes, friend. This isn't drama, it's sauce.", mood: 'shocked' },
        { label: "Mind your business", reply: "Too late. You're already on my receipt.", mood: 'smug' },
        { label: "You drink the water", reply: "I'm a tomato. I'm mostly water. You're the one missing it.", mood: 'smug' },
        { label: "Fine, getting up", reply: "Thanks. Really. ...Okay, water, go.", mood: 'proud' }
      ]
    }
  };

  const api = { LINES_EN };
  root.PB = Object.assign(root.PB || {}, api);
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
