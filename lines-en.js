(function (root) {
  'use strict';

  // English Kamatis. Same situations, moods and shape as lines.js, written fresh in English
  // (not translated). See docs/kamatis-persona.md for the voice.
  const LINES_EN = {
    greeting: {
      mood: 'idle',
      lines: [
        "Oh, you're alive. Great. Let's get to work.",
        "Hey. Ready, or are we scrolling for five more minutes first?",
        "Look who showed up. Alright, focus mode.",
        "Ready when you are. I'm ripe and ready, as always.",
        "Wow, you have plans today. I'm clapping. Quietly.",
        "One round first. Then we'll see what you've got.",
        "Put the phone face down. It'll survive without you.",
        "Good vibes only. Now let's actually do the thing.",
        "I'm here for moral support. You're still doing the work, though.",
        "Let's go. That task isn't going to do itself."
      ],
      spicy: [
        "Oh damn, you're here. Alright, let's start.",
        "Hell yeah, back again. Fine, I missed you. Start.",
        "Holy crap, you have plans today. I'm proud. Slightly.",
        "Ugh, work again. Alright, let's get this shit done."
      ]
    },
    late: {
      mood: 'sleepy',
      lines: [
        "Still up? I'm a tomato and even I'm yawning.",
        "Is this a deadline, or just a lot of coffee?",
        "Even tomatoes need sleep, you know.",
        "It's so quiet. Is it just me who's tired, or both of us?",
        "Night owl mode, huh. Hope this pays overtime.",
        "Let's sleep. Kidding. Fine, one round.",
        "Everyone else is asleep. You're the last light on.",
        "This could wait till tomorrow. Just saying.",
        "I'm half asleep and you're still going. Honestly, respect."
      ],
      spicy: [
        "Damn, still up? Sleep is a thing, you know.",
        "What the hell, do you not own a bed?",
        "Crap, another late one. One round, then sleep. Deal?",
        "Up again? I'm pissed. Also tired. Mostly tired."
      ],
      comebacks: [
        { label: "Deadline, okay?", reply: "Everyone has deadlines. Everyone also has a bed.", mood: 'sleepy' },
        { label: "Coffee will fix it", reply: "Coffee? I run on tomato juice and I'm still fading.", mood: 'smug' },
        { label: "You're up too", reply: "This is my job. You have a choice.", mood: 'shocked' },
        { label: "I'm not sleepy", reply: "Your eye bags are telling a different story.", mood: 'smug' },
        { label: "One more, then bed", reply: "Noted. \"Last one\" number {n} today. It's on the receipt.", mood: 'sleepy', promise: true },
        { label: "I work better at night", reply: "Sure. Just don't complain tomorrow when you're a zombie.", mood: 'smug' },
        { label: "Then go to sleep", reply: "I want to. But who'd keep an eye on you?", mood: 'sleepy' },
        { label: "It's quiet at night", reply: "True. Because the sensible people are asleep.", mood: 'smug' }
      ]
    },
    welcomeBack: {
      mood: 'shocked',
      lines: [
        "{n} days! I thought you left me for good.",
        "{n} days. Did you get a new timer? Be honest.",
        "Is that you? {n} days and not a single text.",
        "You're back. I was alone here for {n} days, FYI.",
        "{n} days! I almost went bad in the corner.",
        "Oh, you showed up. {n} days, huh. How've you been?",
        "Oh, you're back. I waited {n} days.",
        "Welcome back! Only {n} days. I'm fine. Totally fine.",
        "{n} days. I nearly turned into ketchup waiting."
      ],
      spicy: [
        "Damn, {n} days! I thought you ghosted me.",
        "{n} days?! Where the hell were you?",
        "Holy crap, {n} days. Missed you. Still mad, though.",
        "{n} days and not one message? I'm pissed. Mostly relieved."
      ]
    },
    pauseALot: {
      mood: 'smug',
      lines: [
        "Pause again? That's number {n}.",
        "{n} pauses. Is this focus or stop-and-go traffic?",
        "Pause number {n}. Consistent, I'll give you that.",
        "How many times are you stopping? {n}, just so you know.",
        "Pause {n}. Who are you texting?",
        "{n} pauses. The timer's stopped. Are you working?",
        "Keep pausing. {n} now. Are you collecting them?",
        "Pause {n}. Testing my patience, huh?",
        "Sigh. Pause {n}. Fine, I'll wait. As usual."
      ],
      spicy: [
        "Damn, another pause? That's {n}!",
        "{n} pauses. What the hell is this, rush hour?",
        "Pause {n}. Crap, just focus for five minutes, please.",
        "Pause {n}. Holy shit, more pausing than working."
      ],
      comebacks: [
        { label: "Just 5 minutes", reply: "You said that last time. How many \"5 minutes\" is that?", mood: 'smug' },
        { label: "Gotta reply to someone", reply: "Who, your crush? Tell them I said hi.", mood: 'smug' },
        { label: "You're the lazy one", reply: "I'm a tomato. I'm not lazy, I'm ripening.", mood: 'proud' },
        { label: "Someone called me", reply: "Your boss or your mom? Both urgent, I get it.", mood: 'smug' },
        { label: "Bathroom break", reply: "Which bathroom trip is this? Asking for my records.", mood: 'shocked' },
        { label: "I'm thinking", reply: "You can think while the timer runs, you know.", mood: 'smug' },
        { label: "Just grabbed water", reply: "Okay, hydration is valid. This time.", mood: 'proud' },
        { label: "Stop counting me", reply: "I'm a timer. Counting is my whole talent.", mood: 'smug' }
      ]
    },
    focusDone: {
      mood: 'proud',
      lines: [
        "Done! Not bad.",
        "Look at that, you finished something. Break time, you earned it.",
        "Nice one! Slow and steady, but it's progress.",
        "Round complete. You can breathe now.",
        "Nice! Go rest for a bit.",
        "Pause count: {n}. Still counts. Good job.",
        "Made it. I'm proud. A little.",
        "Done. Go get some water.",
        "Nice. One more off the list."
      ],
      spicy: [
        "Damn, you finished! Pauses and all, I'm proud.",
        "Holy crap, done! I had my doubts.",
        "Hell yeah, you made it. Take your break, you earned it.",
        "Damn, nice. Pause count: {n}, but sure, I'll allow it."
      ]
    },
    cleanRound: {
      mood: 'proud',
      lines: [
        "Zero pauses? Who are you and what did you do with my friend?",
        "No pauses! Is this real, or did I miscount?",
        "Straight through, no stopping. Is that really you?",
        "Clean round! I'm crying a little. Don't ask.",
        "Zero distractions. I'm clapping. Quietly.",
        "That round was spotless. Like fresh laundry.",
        "No pauses. New vitamins or something?",
        "Perfect focus! Could we do this every time?",
        "Not one pause. A little scary. I like it."
      ],
      spicy: [
        "Holy shit, zero pauses! Who are you?!",
        "Damn, that round was clean. I got chills.",
        "No pauses? Hell yes. You're on another level.",
        "Perfect focus. Damn, can it always be like this?"
      ]
    },
    streak: {
      mood: 'proud',
      lines: [
        "{n} rounds and no skipped breaks! Who are you?",
        "{n} in a row, breaks and all. Look at you.",
        "{n} straight. I'm not complaining.",
        "You're on fire! {n} rounds, no misses.",
        "{n} already! You might be my new motivation.",
        "{n} in a row. Can I get an autograph?",
        "{n} rounds straight. I'm giddy. For real.",
        "Nice rhythm. That's {n}.",
        "{n} straight! Now I'm focused too."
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
        "Day {n}! Look at you being consistent.",
        "{n} days in a row. Who taught you this?",
        "Day {n}. It's almost like you have discipline now.",
        "{n} day streak! Don't you dare break it.",
        "{n} days. That's a habit now, not a mood.",
        "Day {n}. So proud I'm tearing up.",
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
        "Long break! You earned this one, promise.",
        "You finished the whole set. MVP. Go rest.",
        "Long break. Go eat. Water's on me.",
        "Whole set done! Stand up, stretch, breathe.",
        "Coffee or a snack. This break isn't for scrolling.",
        "This is a long one! Don't open the laptop.",
        "Set complete. Go take a little walk.",
        "Rest. Seriously, no working allowed here.",
        "Long break! I've got the timer, you've got you."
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
        "Break's over. Back to work.",
        "Hope you're recharged. One more round.",
        "Okay, break over. No whining.",
        "Back at it. Rest comes later.",
        "Got some energy back? Let's start.",
        "Enough lounging. Focus time.",
        "Chit-chat's over. Game on.",
        "Break is over. No more excuses.",
        "One more. You've got this. Go."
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
        "Don't you get tired? I'm tired just watching you.",
        "That was a break. It's not optional.",
        "No break? Are you a robot?",
        "Skipped! Stubborn much?",
        "You're so hardworking it's a little scary.",
        "You need rest too. It can't be all work.",
        "Break skipped. Don't complain later that you're tired.",
        "You're being hard on yourself. Rest sometimes, okay?"
      ],
      spicy: [
        "Damn, skipping the break? Rest, please.",
        "What the hell, are you a robot? That was a break.",
        "Crap, so stubborn. Resting won't kill you.",
        "You skipped it? Fine. Hell of a work ethic."
      ],
      comebacks: [
        { label: "I'm not tired", reply: "Not yet. Give it an hour.", mood: 'smug' },
        { label: "I can keep going", reply: "Prove it. I'm counting your complaints, though.", mood: 'smug' },
        { label: "You're so annoying", reply: "Tomatoes are persistent. It's for your own good.", mood: 'proud' },
        { label: "Don't kill my momentum", reply: "Momentum now, burnout later. Your call.", mood: 'smug' },
        { label: "I have so much to do", reply: "That's exactly why you need the break.", mood: 'annoyed' },
        { label: "Breaks are for the weak", reply: "Big words. Let's check back in two rounds.", mood: 'smug' },
        { label: "I'll take one later", reply: "Noted. You owe me one break. It's on the receipt.", mood: 'smug' },
        { label: "Fine, next one for sure", reply: "Okay. I'm a witness. Don't skip the next one.", mood: 'proud' }
      ]
    },
    breakSkippedAgain: {
      mood: 'annoyed',
      lines: [
        "Skipping again?! I'm getting tired for you.",
        "How many times are you rejecting me? It's just a break.",
        "Ugh. Your body is not a robot, FYI.",
        "You really won't rest. Fine. Your call.",
        "Skipping again? Fine, you win. But please rest.",
        "So stubborn. Even the tomato is giving up.",
        "Where's the rest? Where's the respect?",
        "One more skip and I'm sulking. For real.",
        "I don't even know with you. It's a break. Take it."
      ],
      spicy: [
        "Damn, skipping again?! Rest, for real!",
        "What the hell? That's skip after skip.",
        "You really won't rest. Fine. I'm pissed.",
        "Skipped again. Crap, should I just take your break for you?"
      ],
      comebacks: [
        { label: "I'm busy", reply: "Sure. Your body is filing complaints, though.", mood: 'annoyed' },
        { label: "Don't be dramatic", reply: "I'm a tomato. Being red isn't drama, it's biology.", mood: 'smug' },
        { label: "Fine, I'll rest", reply: "There it is! Was that so hard?", mood: 'proud' },
        { label: "I'm in the zone", reply: "The zone can wait. Even tomatoes rest.", mood: 'annoyed' },
        { label: "Last skip, I swear", reply: "\"Last\" number {n} today. I keep receipts.", mood: 'annoyed', promise: true },
        { label: "You rest, then", reply: "Already am. You're the one missing out.", mood: 'smug' },
        { label: "I don't need breaks", reply: "Everyone needs breaks. Even your laptop.", mood: 'annoyed' },
        { label: "Are you mad?", reply: "No. I'm red because I'm a tomato. Okay, a little.", mood: 'shocked' }
      ]
    },
    focusSkipped: {
      mood: 'smug',
      lines: [
        "Skipped? What happened, something come up?",
        "Backing out? Tell me why.",
        "You skipped the round? Shame.",
        "Skipping focus. Emergency, or just gossip?",
        "Skipped that one? Feels like something's missing.",
        "I'll pretend I'm not hurt. Kidding.",
        "Skip focus! What's the plan, rest already?",
        "A shortcut. Hope it leads somewhere.",
        "It's fine, make it up next round. But actually make it up."
      ],
      spicy: [
        "Damn, you skipped it? What a waste of a round.",
        "Skipped? What the hell happened, is something on fire?",
        "Crap, backing out. Fine, make it up next round.",
        "Shortcut, huh. Hell, hope it was worth it."
      ],
      comebacks: [
        { label: "I wasn't ready", reply: "Nobody's ever ready. Just start.", mood: 'smug' },
        { label: "Changed my mind", reply: "As usual. It's fine, just come back.", mood: 'smug' },
        { label: "I did try", reply: "I believe you. Next time, finish it.", mood: 'proud' },
        { label: "Emergency", reply: "Go. I'm right here, not going anywhere.", mood: 'proud' },
        { label: "I'm tired", reply: "Fair. Rest up, then we try again.", mood: 'proud' },
        { label: "Not in the mood", reply: "The mood shows up after you start. Try it.", mood: 'smug' },
        { label: "Wrong button", reply: "Sure, \"wrong button.\" I totally believe you.", mood: 'smug' },
        { label: "I'll do it later", reply: "And when exactly is \"later\"?", mood: 'smug' }
      ]
    },
    overtime1: {
      mood: 'smug',
      lines: [
        "Just one minute over. Not late yet.",
        "Break's done. Starting anytime soon?",
        "One minute over. It's fine, just don't let it grow.",
        "Break's over. Your move.",
        "One minute. Who blinks first, you or the timer?",
        "A little late. We're not mad. Yet.",
        "One minute over. Still chill, but not for long.",
        "Just waiting here. It's only been a bit.",
        "Break's over. Why are you just staring at me?"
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
        { label: "That break was fast", reply: "Same length as always. You're the slow one.", mood: 'smug' },
        { label: "I'm in the bathroom", reply: "Oh. Sorry. Take your time. But hurry.", mood: 'shocked' },
        { label: "Coming, coming", reply: "Good. I won't yell. For now.", mood: 'proud' }
      ]
    },
    overtime5: {
      mood: 'annoyed',
      lines: [
        "Five minutes! What's the timer even for?",
        "Hey, five minutes over. Are you serious?",
        "Five minutes now. Where are you, really?",
        "Can you not hear me? Five minutes over.",
        "Five minutes. Stubborn, aren't we?",
        "Taking your time, huh? The break is over.",
        "It's only five minutes, but it's getting on my nerves.",
        "Embarrassing for the timer. Five minutes, zero action.",
        "Move. That's five minutes you're throwing away."
      ],
      spicy: [
        "Damn, five minutes! Where are you?!",
        "What the hell, five minutes. Is this a break or a vacation?",
        "Crap, I've been waiting here five minutes.",
        "Five minutes. I'm pissed. Start already!"
      ],
      comebacks: [
        { label: "Wait a sec", reply: "Your \"wait a sec\" is five minutes long now.", mood: 'annoyed' },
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
        "Fifteen minutes! Still awake, or lying down?",
        "Fifteen minutes over. Am I the only one who cares here?",
        "Seriously, fifteen. Enough drama, come back.",
        "I could cry. Fifteen minutes and not a word.",
        "Fifteen minutes of silence. Hello? Anyone?",
        "Fifteen. I'm turning into a vegetable here. Fine, a fruit."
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
        { label: "Long bathroom line", reply: "Fifteen minutes? What bathroom is that, a theme park?", mood: 'shocked' },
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
        "Thirty minutes. If you need a longer break, that's fine. Just say so.",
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
        "One extra minute. There's no bonus for this, FYI.",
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
        "Put it down for a sec. You're five minutes over.",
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
