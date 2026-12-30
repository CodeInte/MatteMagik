/* ==========================================================================
   MatteMagik – Bilingual Localization (SV / EN), Worlds & Parent Coaching Tips
   ========================================================================== */

window.I18N = {
  sv: {
    installApp: 'Installera App',
    toolboxBtn: 'Verktyg',
    parentBtn: 'Förälder',
    smartMixBtn: 'Smart Mix (Anpassad träning)',
    dailyBlitzBtn: 'Snabbrunda (5 slumpade)',
    exploreToolsBtn: 'Utforska Matte-verktyg',
    difficultyLabel: 'Svårighetsgrad:',
    diffEasy: 'Lätt',
    diffMed: 'Medel',
    diffHard: 'Utmaning',
    themeLabel: 'Tema:',
    dailyQuestsTitle: 'Dagens Uppdrag',
    mapBtn: 'Kartan',
    helpersBtn: 'Hjälpbilder',
    showTrickBtn: 'Visa knep!',
    nextStepBtn: 'Nästa steg ➡️',
    newStickerUnlocked: 'Nytt klistermärke upplåst!',
    reflectionPrompt: 'Hur kändes den här rundan?',
    refUnsure: 'Lite klurig',
    refGood: 'Ganska lätt',
    refConfident: 'Jättesäker!',
    playAgainNewRandom: 'Spela igen (Nya tal!)',
    smartMixShort: 'Smart Mix',
    backToMap: 'Till Kartan',
    parentDashboardTitle: '📊 Föräldrapanel – Analys & Utveckling',
    practiceWeakBtn: 'Träna förbättringsområden nu',
    resetStatsBtn: 'Nollställ',
    backToGameBtn: 'Till Spelet',
    strengthsHeading: 'Styrkor (Behärskar väl)',
    improvementsHeading: 'Utvecklingsområden & Föräldratips',
    weeklyActivityHeading: 'Aktivitet senaste 7 dagarna',
    skillMatrixHeading: 'Detaljerad analys per matematikområde',
    colSkill: 'Område',
    colAttempts: 'Uppgifter',
    colFirstTry: 'Träffsäkerhet (1:a försök)',
    colAvgTime: 'Snittid',
    colHints: 'Knep använda',
    colStatus: 'Status',
    mistakeLogHeading: 'Senaste felsvar (Felsökningslogg)',
    sessionHistoryHeading: 'Senaste spelrundor & Självskattning',
    toolboxModalTitle: 'Interaktiv Verktygslåda',
    toolFrames: 'Tiokompisar & Kulram',
    toolScale: 'Balansvåg',
    toolClock: 'Klock-labb',
    toolOddEven: 'Udda & Jämnt',
    stickersModalTitle: 'Min Klistermärkes- & Pokalsamling',
    settingsModalTitle: 'Inställningar & Spelarprofil',
    childNameLabel: 'Barnets namn (visas i hälsning):',
    saveBtn: 'Spara',
    sfxSettingLabel: 'Ljudeffekter (Chimes & Belöningar)',
    musicSettingLabel: 'Lugn bakgrundsmelodi',
    voiceSettingLabel: 'Läsa upp frågor automatiskt (Röst)',
    testVoiceBtn: '🔊 Testa röst',
    questionsPerRoundLabel: 'Antal frågor per runda:',
    adultGateTitle: 'Föräldralås',
    adultGateDesc: 'Lös vuxenfrågan för att nollställa all statistik:',
    cancelBtn: 'Avbryt',
    confirmResetBtn: 'Nollställ statistik',
    defaultHeroName: 'Mattehjälten',
    heroGreeting: (name) => `Hej ${name}! Redo för dagens matteäventyr? ✨`,
    heroSubtitle: 'Nya slumpade uppgifter varje runda! Bygg sviter, samla stjärnor och lås upp klistermärken.',
    levelLabel: (lvl, title) => `Nivå ${lvl} • ${title}`,
    rankTitles: ['Nyfiken Räknare', 'Sifferspårare', 'Stjärnhoppare', 'Knep-Detektiv', 'Balans-Trollkarl', 'Matte-Mästare'],
    quest1: (cur, max) => `Lös ${max} uppgifter idag (${Math.min(cur, max)}/${max})`,
    quest2: (cur, max) => `Nå en svit på ${max} rätt i rad (${Math.min(cur, max)}/${max})`,
    quest3: (cur, max) => `Öva i ${max} olika världar idag (${Math.min(cur, max)}/${max})`,
    praises: [
      'Helt rätt! Vilken fullträff! 🌟',
      'Superbra jobbat! Du är grym! ✨',
      'Ja! Precis så! Heja dig! 💖',
      'Fantastiskt! Snyggt räknat! 🚀',
      'Mitt i prick! Du knäckte den! 🏆'
    ],
    streakBonusMsg: (streak, bonus) => `🔥 ${streak} i rad! +${bonus} bonusstjärnor!`,
    gentleRetryMsg: 'Nästan! Kika på Matte-knepet nedanför och prova igen 💪',
    completeGreat: 'Fantastiskt jobbat! 🎉',
    completeSummary: (correctFirst, total, sec) => `${correctFirst} av ${total} rätt på första försöket • Tid: ${sec}s`,
    playBtn: 'Spela ▶',
    practiceBtn: 'Träna ▶',
    masteredBadge: '🌟 Stark',
    developingBadge: '🌱 På väg',
    needsPracticeBadge: '🎯 Träna mer',
    notStartedBadge: 'Ej startad',
    kpiSolved: 'Lösta uppgifter',
    kpiAccuracy: '1:a-försök rätt',
    kpiAvgSpeed: 'Snittid / fråga',
    kpiBestStreak: 'Bästa svit',
    kpiPracticeTime: 'Total träningstid',
    kpiSessions: 'Spelade rundor',
    noDataYet: 'Spela några rundor så dyker smarta insikter och styrkor upp här!',
    noMistakesYet: 'Inga registrerade felsvar ännu – imponerande!',
    yourAnswer: 'Svarade',
    correctWas: 'Rätt svar',
    smartMixTitle: '⚡ Smart Mix',
    dailyBlitzTitle: '🎲 Snabbrunda',
    weaknessMixTitle: '🎯 Träna Förbättringsområden',
    testSpeechSample: 'Hej! Jag läser upp dina matteuppgifter. Lycka till!',
    tapToCountTip: 'Tips: Tryck på figurerna för att numrera dem medan du räknar!',
    checkSymmetryBtn: '✨ Kolla min spegelbild!',
    payNowBtn: '🛍️ Betala nu!',
    orderTapInstruction: 'Tryck på talen i storleksordning från MINST till STÖRST:',
    resetOrderBtn: '↺ Börja om ordningen'
  },

  en: {
    installApp: 'Install App',
    toolboxBtn: 'Toolbox',
    parentBtn: 'Parents',
    smartMixBtn: 'Smart Mix (Adaptive Practice)',
    dailyBlitzBtn: 'Quick Blitz (5 Random)',
    exploreToolsBtn: 'Explore Math Tools',
    difficultyLabel: 'Difficulty:',
    diffEasy: 'Easy',
    diffMed: 'Medium',
    diffHard: 'Challenge',
    themeLabel: 'Theme:',
    dailyQuestsTitle: 'Daily Quests',
    mapBtn: 'Map',
    helpersBtn: 'Visual Hints',
    showTrickBtn: 'Show Trick!',
    nextStepBtn: 'Next Step ➡️',
    newStickerUnlocked: 'New Sticker Unlocked!',
    reflectionPrompt: 'How did this round feel?',
    refUnsure: 'A bit tricky',
    refGood: 'Pretty good',
    refConfident: 'Super easy!',
    playAgainNewRandom: 'Play Again (New Numbers!)',
    smartMixShort: 'Smart Mix',
    backToMap: 'Back to Map',
    parentDashboardTitle: '📊 Parent Analytics – Strengths & Growth',
    practiceWeakBtn: 'Practice Weak Areas Now',
    resetStatsBtn: 'Reset',
    backToGameBtn: 'Back to Game',
    strengthsHeading: 'Areas of Strength (Mastered)',
    improvementsHeading: 'Areas for Improvement & Coaching Tips',
    weeklyActivityHeading: 'Last 7 Days Activity',
    skillMatrixHeading: 'Detailed Breakdown by Math Skill',
    colSkill: 'Skill Area',
    colAttempts: 'Questions',
    colFirstTry: '1st-Try Accuracy',
    colAvgTime: 'Avg Speed',
    colHints: 'Hints Used',
    colStatus: 'Status',
    mistakeLogHeading: 'Recent Mistakes (Diagnostic Log)',
    sessionHistoryHeading: 'Recent Sessions & Child Confidence',
    toolboxModalTitle: 'Interactive Math Toolbox',
    toolFrames: 'Ten-Frames & Beads',
    toolScale: 'Balance Scale',
    toolClock: 'Clock Lab',
    toolOddEven: 'Odd & Even',
    stickersModalTitle: 'My Sticker & Trophy Room',
    settingsModalTitle: 'Settings & Player Profile',
    childNameLabel: 'Child Name (shown in greeting):',
    saveBtn: 'Save',
    sfxSettingLabel: 'Sound Effects (Chimes & Rewards)',
    musicSettingLabel: 'Gentle Background Melody',
    voiceSettingLabel: 'Read Questions Aloud Automatically',
    testVoiceBtn: '🔊 Test Voice',
    questionsPerRoundLabel: 'Questions per Round:',
    adultGateTitle: 'Parent Gate',
    adultGateDesc: 'Solve this adult check to reset all statistics:',
    cancelBtn: 'Cancel',
    confirmResetBtn: 'Reset Statistics',
    defaultHeroName: 'Math Hero',
    heroGreeting: (name) => `Hi ${name}! Ready for today's math adventure? ✨`,
    heroSubtitle: 'Fresh randomized questions every single round! Build streaks, earn stars, and collect stickers.',
    levelLabel: (lvl, title) => `Level ${lvl} • ${title}`,
    rankTitles: ['Curious Counter', 'Number Explorer', 'Star Jumper', 'Trick Detective', 'Balance Wizard', 'Math Master'],
    quest1: (cur, max) => `Solve ${max} questions today (${Math.min(cur, max)}/${max})`,
    quest2: (cur, max) => `Reach a ${max}-in-a-row streak (${Math.min(cur, max)}/${max})`,
    quest3: (cur, max) => `Practice ${max} different worlds today (${Math.min(cur, max)}/${max})`,
    praises: [
      'Spot on! You nailed it! 🌟',
      'Awesome job! Super math brain! ✨',
      'Yes! Exactly right! Way to go! 💖',
      'Fantastic calculation! 🚀',
      'Bullseye! Keep that streak going! 🏆'
    ],
    streakBonusMsg: (streak, bonus) => `🔥 ${streak} in a row! +${bonus} bonus stars!`,
    gentleRetryMsg: 'Almost! Check the step-by-step Math Trick below and try again 💪',
    completeGreat: 'Awesome Job! 🎉',
    completeSummary: (correctFirst, total, sec) => `${correctFirst} of ${total} correct on 1st try • Time: ${sec}s`,
    playBtn: 'Play ▶',
    practiceBtn: 'Practice ▶',
    masteredBadge: '🌟 Strong',
    developingBadge: '🌱 Growing',
    needsPracticeBadge: '🎯 Focus Area',
    notStartedBadge: 'Not started',
    kpiSolved: 'Questions Solved',
    kpiAccuracy: '1st-Try Accuracy',
    kpiAvgSpeed: 'Avg Time / Q',
    kpiBestStreak: 'Best Streak',
    kpiPracticeTime: 'Total Practice Time',
    kpiSessions: 'Sessions Played',
    noDataYet: 'Complete a round to unlock personalized strength and weakness insights!',
    noMistakesYet: 'No mistakes recorded yet — awesome accuracy!',
    yourAnswer: 'Answered',
    correctWas: 'Correct',
    smartMixTitle: '⚡ Smart Mix',
    dailyBlitzTitle: '🎲 Quick Blitz',
    weaknessMixTitle: '🎯 Focus Practice',
    testSpeechSample: 'Hello! I will read your math questions aloud. Have fun!',
    tapToCountTip: 'Tip: Tap the items to number them as you count!',
    checkSymmetryBtn: '✨ Check My Mirror Pattern!',
    payNowBtn: '🛍️ Pay Exact Amount!',
    orderTapInstruction: 'Tap the numbers in order from SMALLEST to BIGGEST:',
    resetOrderBtn: '↺ Reset Order'
  }
};

window.WORLDS = [
  {
    id: 'counting_line',
    code: '1',
    icon: '🦊',
    stickerId: 'stk_fox',
    sv: {
      title: 'Räkna & Tallinjen',
      desc: 'Peka-och-räkna, talgrannar, saknade tal på tallinjen & djurben.',
      parentTip: 'Öva på att inte alltid börja räkna från 1 – hitta 5 eller 10 som ankare på tallinjen och hoppa vidare.'
    },
    en: {
      title: 'Counting & Number Line',
      desc: 'Tap-to-count, number neighbors, missing number line spots & animal legs.',
      parentTip: 'Practice starting from benchmark numbers like 5 or 10 on the number line instead of counting from 1 every time.'
    }
  },
  {
    id: 'bubbles_ppw',
    code: '2',
    icon: '🫧',
    stickerId: 'stk_dolphin',
    sv: {
      title: 'Talbubblor (Del-Del-Helhet)',
      desc: 'Uppdelning av tal i 2 eller 3 bubblor med visuella räkneprickar.',
      parentTip: 'Använd legobitar eller vindruvor hemma: lägg helheten i en skål och dela upp i två mindre skålar för att se vilken del som saknas.'
    },
    en: {
      title: 'Number Bubbles (Part-Whole)',
      desc: 'Split whole numbers into 2 or 3 part-bubbles with visual counters.',
      parentTip: 'Use snacks or LEGO bricks: place the total in one bowl, move known parts away, and count what remains.'
    }
  },
  {
    id: 'compare_order',
    code: '3',
    icon: '🦄',
    stickerId: 'stk_unicorn',
    sv: {
      title: 'Jämföra, Ordna & Ordningstal',
      desc: 'Fler/färre, = och ≠, storleksordna tal samt första, andra, tredje.',
      parentTip: 'Jämför antal vid middagsbordet ("Hur många fler gafflar än skedar?") och öva ordningstal i köer från vänster.'
    },
    en: {
      title: 'Compare, Order & Ordinals',
      desc: 'More/fewer, = vs ≠, sorting numbers smallest-to-largest & 1st/2nd/3rd.',
      parentTip: 'Ask "how many more/fewer" questions with everyday objects and practice 1st, 2nd, 3rd from the left.'
    }
  },
  {
    id: 'ten_friends',
    code: '4',
    icon: '🤝',
    stickerId: 'stk_butterfly',
    sv: {
      title: 'Tiokompisar & Talfamiljer',
      desc: 'Tio-ramar, 10-fingrar-knepet, tiokompisar och samband mellan + och −.',
      parentTip: 'Tiokompisar (1+9, 2+8, 3+7, 4+6, 5+5) är superkraften för huvudräkning! Håll upp 10 fingrar och vik ner det kända talet.'
    },
    en: {
      title: 'Ten-Friends & Fact Families',
      desc: 'Ten-frames, 10-finger strategy, number bonds to 10 & +/- fact families.',
      parentTip: 'Number bonds to 10 (1+9, 2+8, 3+7, 4+6, 5+5) unlock fast mental math. Fold down fingers from 10 to visualize instantly!'
    }
  },
  {
    id: 'add_sub',
    code: '5',
    icon: '🦜',
    stickerId: 'stk_parrot',
    sv: {
      title: 'Plus, Minus & Mattesagor',
      desc: 'Addition, subtraktion, tiotalsövergång och roliga vardagsproblem.',
      parentTip: 'Vid t.ex. 8 + 5: träna "mellanlanda på 10" (8 + 2 = 10, och sedan + 3 = 13).'
    },
    en: {
      title: 'Addition, Subtraction & Stories',
      desc: 'Visual + and − expressions, bridging through 10, and mini word stories.',
      parentTip: 'For sums like 8 + 5, practice "make 10 first" (8 + 2 = 10, plus the remaining 3 = 13).'
    }
  },
  {
    id: 'balance_eq',
    code: '6',
    icon: '⚖️',
    stickerId: 'stk_flamingo',
    sv: {
      title: 'Balansvågen & Likhetstecknet',
      desc: 'Förstå = som en gungbräda! Lös ekvationer som 4 + 3 = ? + 5.',
      parentTip: 'Många barn tror att "=" betyder "nu kommer svaret". Påminn om att båda sidor om "=" ska väga exakt lika mycket!'
    },
    en: {
      title: 'Balance Scale & Equal Sign',
      desc: 'Understand = as a seesaw! Solve equations like 4 + 3 = ? + 5.',
      parentTip: 'Kids often think "=" means "write total". Emphasize that "=" means both sides must weigh the exact same!'
    }
  },
  {
    id: 'odd_even_double',
    code: '7',
    icon: '🍒',
    stickerId: 'stk_penguin',
    sv: {
      title: 'Udda, Jämnt, Dubbelt & Hälften',
      desc: 'Para ihop två och två, spegeldubbelt (6+6) och dela lika (hälften).',
      parentTip: 'Para ihop strumpor hemma! Blir en strumpa ensam över är antalet udda; går det jämnt ut i två högar kan man ta hälften.'
    },
    en: {
      title: 'Odd, Even, Doubles & Halves',
      desc: 'Pair up items two-by-two, mirror doubles (6+6), and fair sharing halves.',
      parentTip: 'Pair socks together at home! One left over means Odd; two equal groups shows Half and Double.'
    }
  },
  {
    id: 'clock_time',
    code: '8',
    icon: '🦉',
    stickerId: 'stk_owl',
    sv: {
      title: 'Klockan (Hel, Halv & Romersk)',
      desc: 'Läs analog klocka: hel timme, halv timme ("halv 8" = 7:30) & romerska tal.',
      parentTip: 'I svenskan betyder "halv 8" att korta visaren är PÅ VÄG MOT 8 (mellan 7 och 8). Titta i Klock-labbet i Verktygslådan tillsammans!'
    },
    en: {
      title: 'Clock & Time',
      desc: 'Read analog clocks: o\'clock, half past, quarter hours & Roman numerals.',
      parentTip: 'Point out the short hour hand first: at half-past 7, the short hand has walked halfway from 7 toward 8.'
    }
  },
  {
    id: 'money_coins',
    code: '9',
    icon: '👑',
    stickerId: 'stk_crown',
    sv: {
      title: 'Pengar, Priser & Växel',
      desc: 'Betala med 1-, 2-, 5- och 10-kronor, räkna spargrisen och få växel tillbaka.',
      parentTip: 'Lär ut "största myntet först": börja räkna tiorna och femmorna innan tvåkronor och enkronor läggs på.'
    },
    en: {
      title: 'Coins, Shopping & Change',
      desc: 'Tap coins (1, 2, 5, 10) to pay exact prices, count totals & find change.',
      parentTip: 'Always count largest coins first (10s and 5s) before counting on by 2s and 1s.'
    }
  },
  {
    id: 'geometry_sym',
    code: '10',
    icon: '🦚',
    stickerId: 'stk_peacock',
    sv: {
      title: 'Geometri, Mönster & Symmetri',
      desc: 'Måla spegelbilder över symmetrilinjen, känn igen former/hörn och mönster.',
      parentTip: 'Vid symmetri: räkna hur många rutor från den röda spegellinjen en färgad ruta ligger, och räkna lika långt åt andra hållet.'
    },
    en: {
      title: 'Shapes, Patterns & Symmetry',
      desc: 'Paint mirror reflections across symmetry lines, identify shapes & patterns.',
      parentTip: 'For mirror symmetry, count squares outward from the red center mirror line rather than from the outer edge.'
    }
  },
  {
    id: 'ruler_measure',
    code: '11',
    icon: '🦒',
    stickerId: 'stk_giraffe',
    sv: {
      title: 'Mäta Längd med Linjal',
      desc: 'Mät föremål i centimeter (cm), jämför längder och mät även från mitten på linjalen.',
      parentTip: 'Kontrollera alltid att föremålet startar vid 0-strecket på linjalen (inte vid linjalens plastkant!).'
    },
    en: {
      title: 'Measuring with a Ruler',
      desc: 'Measure objects in cm, compare lengths, and measure from shifted start points.',
      parentTip: 'Remind your child to line objects up with the 0 mark on a ruler, or count the cm jumps if starting elsewhere.'
    }
  },
  {
    id: 'space_position',
    code: '12',
    icon: '⛄',
    stickerId: 'stk_snowman',
    sv: {
      title: 'Lägesord & Rumsuppfattning',
      desc: 'På, under, framför, bakom, bredvid, över, mellan samt höger/vänster.',
      parentTip: 'Lek "Gömma nyckel" med lägesord hemma: "Ligger nallen under stolen, bakom kudden eller bredvid boken?"'
    },
    en: {
      title: 'Position & Spatial Words',
      desc: 'On, under, in front of, behind, beside, above, between & left/right.',
      parentTip: 'Play quick hide-and-seek games using spatial words: "Place the bear behind the box or beside the cup."'
    }
  }
];

window.STICKERS = [
  { id: 'stk_fox', emoji: '🦊', sv: 'Kloka Räven', en: 'Clever Fox', worldId: 'counting_line' },
  { id: 'stk_dolphin', emoji: '🐬', sv: 'Bubbel-Delfinen', en: 'Bubble Dolphin', worldId: 'bubbles_ppw' },
  { id: 'stk_unicorn', emoji: '🦄', sv: 'Glitter-Enhörningen', en: 'Sparkle Unicorn', worldId: 'compare_order' },
  { id: 'stk_butterfly', emoji: '🦋', sv: 'Tio-Fjärilen', en: 'Ten-Butterfly', worldId: 'ten_friends' },
  { id: 'stk_parrot', emoji: '🦜', sv: 'Plus-Papegojan', en: 'Plus Parrot', worldId: 'add_sub' },
  { id: 'stk_flamingo', emoji: '🦩', sv: 'Balans-Flamingon', en: 'Balance Flamingo', worldId: 'balance_eq' },
  { id: 'stk_penguin', emoji: '🐧', sv: 'Dubbel-Pingvinen', en: 'Double Penguin', worldId: 'odd_even_double' },
  { id: 'stk_owl', emoji: '🦉', sv: 'Tids-Ugglan', en: 'Time Owl', worldId: 'clock_time' },
  { id: 'stk_crown', emoji: '👑', sv: 'Guld-Kronan', en: 'Golden Crown', worldId: 'money_coins' },
  { id: 'stk_peacock', emoji: '🦚', sv: 'Spegel-Påfågeln', en: 'Mirror Peacock', worldId: 'geometry_sym' },
  { id: 'stk_giraffe', emoji: '🦒', sv: 'Linjal-Giraffen', en: 'Ruler Giraffe', worldId: 'ruler_measure' },
  { id: 'stk_snowman', emoji: '⛄', sv: 'Vinter-Kompisen', en: 'Snow Buddy', worldId: 'space_position' },
  // 8 Milestone Trophies
  { id: 'ach_streak5', emoji: '🔥', sv: '5 i rad-Eldklotet', en: '5-Streak Fireball', milestone: 'streak5' },
  { id: 'ach_streak10', emoji: '⚡', sv: '10 i rad-Blixten', en: '10-Streak Lightning', milestone: 'streak10' },
  { id: 'ach_solved25', emoji: '🌟', sv: '25 Lösta Tal', en: '25 Solved Club', milestone: 'solved25' },
  { id: 'ach_solved100', emoji: '💎', sv: '100-Diamanten', en: '100 Diamond Club', milestone: 'solved100' },
  { id: 'ach_perfect', emoji: '🎯', sv: 'Felfri Runda', en: 'Flawless Round', milestone: 'perfect' },
  { id: 'ach_quests', emoji: '🎁', sv: 'Uppdrags-Hjälten', en: 'Daily Quest Hero', milestone: 'quests' },
  { id: 'ach_explorer', emoji: '🧭', sv: 'Världs-Upptäckaren (6 världar)', en: 'World Explorer (6 Worlds)', milestone: 'explorer6' },
  { id: 'ach_master', emoji: '🏆', sv: 'Stora Triumf-Pokalen (Alla 12)', en: 'Grand Champion Trophy (All 12)', milestone: 'all12' }
];
