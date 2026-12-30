/* ==========================================================================
   MatteMagik – 100% Procedural Randomized Question & Step-by-Step Trick Engine
   Covers all 12 Math Worlds × 3 Difficulty Levels × Bilingual (SV / EN)
   ========================================================================== */

window.QuestionEngine = (() => {
  const recentSignatures = [];
  const MAX_RECENT = 24;

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function numericChoices(correct, min, max, count = 4) {
    const set = new Set([correct]);
    const offsets = shuffle([-3, -2, -1, 1, 2, 3, 4, -4]);
    for (const off of offsets) {
      if (set.size >= count) break;
      const cand = correct + off;
      if (cand >= min && cand <= max && cand !== correct) set.add(cand);
    }
    while (set.size < count) {
      const cand = randInt(min, Math.max(max, min + count + 2));
      if (cand !== correct) set.add(cand);
    }
    return shuffle([...set]).sort((a, b) => a - b);
  }

  const COUNTERS = [
    { icon: '🍓', sv: 'jordgubbar', en: 'strawberries' },
    { icon: '⭐', sv: 'stjärnor', en: 'stars' },
    { icon: '🍎', sv: 'äpplen', en: 'apples' },
    { icon: '🦋', sv: 'fjärilar', en: 'butterflies' },
    { icon: '🍪', sv: 'kakor', en: 'cookies' },
    { icon: '💎', sv: 'diamanter', en: 'gems' },
    { icon: '🐸', sv: 'grodor', en: 'frogs' }
  ];

  // --------------------------------------------------------------------------
  // WORLD 1: COUNTING & NUMBER LINE
  // --------------------------------------------------------------------------
  function genCountingLine(diff, lang) {
    const mode = pick(['count-tap', 'number-line', 'neighbor', 'animal-legs']);

    if (mode === 'count-tap') {
      const item = pick(COUNTERS);
      const count = diff === 1 ? randInt(3, 8) : (diff === 2 ? randInt(7, 14) : randInt(12, 19));
      const sv = lang === 'sv';
      return {
        sig: `cnt_${count}_${item.icon}`,
        worldId: 'counting_line',
        type: 'count-tap',
        itemIcon: item.icon,
        count,
        prompt: sv ? `Hur många ${item.sv} ser du? Tryck gärna på dem när du räknar!` : `How many ${item.en} do you see? Tap them as you count!`,
        speech: sv ? `Hur många ${item.sv} ser du?` : `How many ${item.en} do you see?`,
        choices: numericChoices(count, 1, Math.max(12, count + 4)),
        answer: count,
        trick: {
          title: sv ? 'Peka-och-gruppera-knepet' : 'Tap-and-Group Trick',
          steps: sv
            ? [
                `Tryck på varje ${item.icon} så får den ett litet nummer – då räknar du ingen två gånger!`,
                count >= 10
                  ? `Räkna först en grupp om 10, och lägg sedan på de sista ${count - 10}: 10 + ${count - 10} = ${count}!`
                  : `Räkna i lugn takt hela vägen upp till ${count}.`
              ]
            : [
                `Tap each ${item.icon} to tag it with a number so you never count one twice!`,
                count >= 10
                  ? `Count a group of 10 first, then add the remaining ${count - 10}: 10 + ${count - 10} = ${count}!`
                  : `Count steadily one by one up to ${count}.`
              ]
        }
      };
    }

    if (mode === 'number-line') {
      const step = diff === 3 && Math.random() < 0.45 ? 2 : 1;
      const start = diff === 1 ? 0 : (diff === 2 ? randInt(2, 10) : randInt(6, 18));
      const len = 8;
      const idx = randInt(1, len - 2);
      const nodes = Array.from({ length: len }, (_, i) => start + i * step);
      const missing = nodes[idx];
      const before = nodes[idx - 1];
      const after = nodes[idx + 1];
      const sv = lang === 'sv';
      return {
        sig: `nl_${start}_${step}_${missing}`,
        worldId: 'counting_line',
        type: 'number-line',
        nodes,
        missingIndex: idx,
        prompt: sv ? 'Vilket tal gömmer sig bakom stjärnan ⭐ på tallinjen?' : 'Which number is hiding behind the star ⭐ on the number line?',
        speech: sv ? 'Vilket tal saknas vid stjärnan på tallinjen?' : 'Which number is missing at the star on the number line?',
        choices: numericChoices(missing, Math.max(0, missing - 5), missing + 5),
        answer: missing,
        trick: {
          title: sv ? 'Grann-knepet på tallinjen' : 'Number Line Neighbor Trick',
          steps: sv
            ? [
                `Titta på grannen precis före stjärnan: ${before}, och grannen efter: ${after}.`,
                step === 2
                  ? `Tallinjen hoppar med +2 för varje steg: ${before} + 2 = ${missing}!`
                  : `Ett steg framåt från ${before} är ${missing}!`
              ]
            : [
                `Look at the neighbor right before the star (${before}) and right after (${after}).`,
                step === 2
                  ? `Each jump on this line adds 2: ${before} + 2 = ${missing}!`
                  : `One step up from ${before} lands on ${missing}!`
              ]
        }
      };
    }

    if (mode === 'neighbor') {
      const maxN = diff === 1 ? 10 : (diff === 2 ? 20 : 50);
      const base = randInt(2, maxN - 2);
      const isAfter = Math.random() < 0.5;
      const ans = isAfter ? base + 1 : base - 1;
      const sv = lang === 'sv';
      return {
        sig: `nb_${base}_${isAfter}`,
        worldId: 'counting_line',
        type: 'choice',
        visualHTML: `<div style="font-size:2.4rem; font-weight:900; display:flex; gap:12px; align-items:center;">
          <span class="nl-node ${!isAfter ? 'mystery' : ''}">${!isAfter ? '❓' : base - 1}</span>
          <span class="nl-node">${base}</span>
          <span class="nl-node ${isAfter ? 'mystery' : ''}">${isAfter ? '❓' : base + 1}</span>
        </div>`,
        prompt: sv
          ? `Vilket tal kommer precis ${isAfter ? 'EFTER' : 'FÖRE'} ${base}?`
          : `Which number comes right ${isAfter ? 'AFTER' : 'BEFORE'} ${base}?`,
        speech: sv
          ? `Vilket tal kommer precis ${isAfter ? 'efter' : 'före'} ${base}?`
          : `Which number comes right ${isAfter ? 'after' : 'before'} ${base}?`,
        choices: numericChoices(ans, 0, maxN + 2),
        answer: ans,
        trick: {
          title: sv ? 'Talgranne-knepet' : 'Neighbor Step Trick',
          steps: sv
            ? [
                isAfter ? `"Efter" betyder +1 steg framåt på tallinjen.` : `"Före" betyder −1 steg bakåt på tallinjen.`,
                `${base} ${isAfter ? '+ 1' : '− 1'} = ${ans}!`
              ]
            : [
                isAfter ? `"After" means +1 step forward.` : `"Before" means −1 step backward.`,
                `${base} ${isAfter ? '+ 1' : '− 1'} = ${ans}!`
              ]
        }
      };
    }

    // Animal legs puzzle (Triumf 1A favorite!)
    const animals = [
      { emoji: '🦆', legs: 2, sv: 'ankor', en: 'ducks' },
      { emoji: '🐔', legs: 2, sv: 'hönor', en: 'hens' },
      { emoji: '🐱', legs: 4, sv: 'katter', en: 'cats' },
      { emoji: '🐶', legs: 4, sv: 'hundar', en: 'dogs' }
    ];
    const a1 = animals[randInt(0, 1)]; // 2 legs
    const a2 = animals[randInt(2, 3)]; // 4 legs
    const c1 = diff === 1 ? randInt(1, 2) : randInt(1, 3);
    const c2 = diff === 1 ? 1 : randInt(1, 2);
    const ans = c1 * a1.legs + c2 * a2.legs;
    const sv = lang === 'sv';
    const icons = `${(a2.emoji + ' ').repeat(c2)} ${(a1.emoji + ' ').repeat(c1)}`;

    return {
      sig: `legs_${a1.emoji}${c1}_${a2.emoji}${c2}`,
      worldId: 'counting_line',
      type: 'choice',
      visualHTML: `<div style="font-size:2.7rem; letter-spacing:4px;">${icons}</div>`,
      prompt: sv
        ? `Hur många djurben har ${c2} ${c2 > 1 ? a2.sv : a2.sv.slice(0, -2)} och ${c1} ${c1 > 1 ? a1.sv : 'fågel'} tillsammans?`
        : `How many legs do these animals have altogether?`,
      speech: sv ? 'Räkna hur många ben djuren har tillsammans!' : 'How many legs do these animals have altogether?',
      choices: numericChoices(ans, 2, ans + 6),
      answer: ans,
      trick: {
        title: sv ? 'Börja-med-största-djuret-knepet' : 'Count-4-Legged-Animals-First Trick',
        steps: sv
          ? [
              `Varje ${a2.emoji} har 4 ben → ${c2} × 4 = ${c2 * 4} ben.`,
              `Varje ${a1.emoji} har 2 ben → ${c1} × 2 = ${c1 * 2} ben.`,
              `Lägg ihop: ${c2 * 4} + ${c1 * 2} = ${ans} ben!`
            ]
          : [
              `Each ${a2.emoji} has 4 legs → ${c2 * 4} legs.`,
              `Each ${a1.emoji} has 2 legs → ${c1 * 2} legs.`,
              `Together: ${c2 * 4} + ${c1 * 2} = ${ans} legs!`
            ]
      }
    };
  }

  // --------------------------------------------------------------------------
  // WORLD 2: PART-PART-WHOLE NUMBER BUBBLES
  // --------------------------------------------------------------------------
  function genBubblesPPW(diff, lang) {
    const item = pick(COUNTERS);
    const partsCount = diff === 1 ? 2 : (diff === 2 ? (Math.random() < 0.5 ? 2 : 3) : 3);
    const maxSum = diff === 1 ? 7 : (diff === 2 ? 12 : 18);
    const minSum = partsCount === 3 ? 5 : 3;
    const whole = randInt(minSum, maxSum);

    const parts = [];
    let rem = whole;
    for (let i = 0; i < partsCount - 1; i++) {
      const maxHere = rem - (partsCount - 1 - i);
      const val = randInt(1, maxHere);
      parts.push(val);
      rem -= val;
    }
    parts.push(rem);

    const missingIdx = randInt(0, parts.length - 1);
    const ans = parts[missingIdx];
    const knownSum = whole - ans;
    const sv = lang === 'sv';

    return {
      sig: `bub_${parts.join('+')}=${whole}_m${missingIdx}`,
      worldId: 'bubbles_ppw',
      type: 'bubbles',
      parts,
      missingIdx,
      whole,
      counterIcon: item.icon,
      prompt: sv
        ? `Vilket tal saknas i den gula bubblan så att delarna blir ${whole}?`
        : `Which number belongs in the yellow bubble to make ${whole}?`,
      speech: sv
        ? `Vilket tal saknas i bubblan så att summan blir ${whole}?`
        : `Which number is missing in the bubble to make ${whole}?`,
      choices: numericChoices(ans, 1, maxSum, 6),
      answer: ans,
      trick: {
        title: sv ? 'Räkna-upp-från-delarna-knepet' : 'Count-On-From-Known-Parts Trick',
        steps: sv
          ? [
              partsCount === 3
                ? `Lägg först ihop bubblorna du redan kan: summan av dem är ${knownSum}.`
                : `Du har redan ${knownSum} i den kända bubblan.`,
              `Räkna uppåt från ${knownSum} tills du når helheten ${whole}: ${whole} − ${knownSum} = ${ans}!`
            ]
          : [
              partsCount === 3
                ? `First add the known bubbles together: they make ${knownSum}.`
                : `You already have ${knownSum} in the known bubble.`,
              `Count up from ${knownSum} to ${whole}: ${whole} − ${knownSum} = ${ans}!`
            ]
      }
    };
  }

  // --------------------------------------------------------------------------
  // WORLD 3: COMPARE, ORDER & ORDINAL NUMBERS
  // --------------------------------------------------------------------------
  function genCompareOrder(diff, lang) {
    const mode = pick(['order', 'compare-sign', 'ordinal']);
    const sv = lang === 'sv';

    if (mode === 'order') {
      const count = diff === 1 ? 4 : 5;
      const maxVal = diff === 1 ? 12 : (diff === 2 ? 25 : 60);
      const set = new Set();
      while (set.size < count) set.add(randInt(0, maxVal));
      const numbers = shuffle([...set]);
      const sorted = [...numbers].sort((a, b) => a - b);
      return {
        sig: `ord_${sorted.join('_')}`,
        worldId: 'compare_order',
        type: 'order',
        numbers,
        answer: sorted.join(','),
        prompt: sv ? 'Storleksordna! Tryck på talen från MINST till STÖRST.' : 'Order the numbers from SMALLEST to LARGEST!',
        speech: sv ? 'Tryck på talen från det minsta till det största.' : 'Tap the numbers from smallest to largest.',
        trick: {
          title: sv ? 'Tallinje-scannings-knepet' : 'Scan-the-Smallest Trick',
          steps: sv
            ? [
                `Leta alltid efter det minsta tiotalet (eller entalet) som finns kvar.`,
                `Rätt ordning börjar med ${sorted[0]}, sedan ${sorted[1]}...`
              ]
            : [
                `Scan all remaining numbers for the smallest value first.`,
                `Start with ${sorted[0]}, then ${sorted[1]}...`
              ]
        }
      };
    }

    if (mode === 'ordinal') {
      const lineup = shuffle(['🦊', '🦄', '🐸', '🦉', '🐧', '🐱', '🦁']).slice(0, 5);
      const targetIdx = randInt(0, 4);
      const svOrd = ['första (1:a)', 'andra (2:a)', 'tredje (3:e)', 'fjärde (4:e)', 'femte (5:e)'];
      const enOrd = ['1st (first)', '2nd (second)', '3rd (third)', '4th (fourth)', '5th (fifth)'];
      const ans = lineup[targetIdx];
      return {
        sig: `ordi_${lineup.join('')}_${targetIdx}`,
        worldId: 'compare_order',
        type: 'choice',
        visualHTML: `<div style="display:flex; align-items:center; gap:10px; font-size:2.3rem; background:#fff; padding:12px 18px; border-radius:18px; border:2px solid var(--border-card);">
          <span title="Start / Goal">🏁</span>
          ${lineup.map((a) => `<span>${a}</span>`).join('')}
        </div>`,
        prompt: sv
          ? `Djuren står i kö mot målflaggan 🏁 till vänster! Vem står på ${svOrd[targetIdx]} plats?`
          : `The animals line up toward the flag 🏁 on the left! Who is ${enOrd[targetIdx]} in line?`,
        speech: sv ? `Vem står på ${svOrd[targetIdx].split(' ')[0]} plats i kön?` : `Who is ${enOrd[targetIdx]} in line?`,
        choices: shuffle(lineup.slice(0, 4).includes(ans) ? lineup.slice(0, 4) : [ans, ...lineup.filter((x) => x !== ans).slice(0, 3)]),
        answer: ans,
        trick: {
          title: sv ? 'Ordningstal-knepet' : 'Start-at-the-Flag Trick',
          steps: sv
            ? [
                `Börja räkna precis vid målflaggan 🏁 från vänster:`,
                `1:a = ${lineup[0]}, 2:a = ${lineup[1]}, 3:e = ${lineup[2]}... Svaret är ${ans}!`
              ]
            : [
                `Start counting right next to the flag 🏁 on the left:`,
                `1st = ${lineup[0]}, 2nd = ${lineup[1]}, 3rd = ${lineup[2]}... Answer: ${ans}!`
              ]
        }
      };
    }

    // compare-sign (= vs ≠ or <, =, >)
    const a1 = randInt(1, diff * 5);
    const a2 = randInt(1, diff * 4);
    const leftVal = a1 + a2;
    const makeEqual = Math.random() < 0.45;
    const rightVal = makeEqual ? leftVal : Math.max(1, leftVal + pick([-2, -1, 1, 2]));
    const b1 = randInt(0, rightVal);
    const b2 = rightVal - b1;
    const useThreeSigns = diff >= 2;
    const ans = useThreeSigns
      ? (leftVal === rightVal ? '=' : (leftVal > rightVal ? '>' : '<'))
      : (leftVal === rightVal ? '=' : '≠');
    const choices = useThreeSigns ? ['<', '=', '>'] : ['=', '≠'];

    return {
      sig: `cmp_${a1}+${a2}_${b1}+${b2}_${useThreeSigns}`,
      worldId: 'compare_order',
      type: 'choice',
      visualHTML: `<div style="font-size:2rem; font-weight:900; display:flex; align-items:center; gap:14px;">
        <span style="background:#fdf4ff; padding:10px 16px; border-radius:16px; border:2px solid var(--secondary);">${a1} + ${a2}</span>
        <span class="nl-node mystery">?</span>
        <span style="background:#f0f9ff; padding:10px 16px; border-radius:16px; border:2px solid var(--accent-sky);">${b1} + ${b2}</span>
      </div>`,
      prompt: sv ? 'Vilket tecken ska stå i rutan mellan uttrycken?' : 'Which symbol belongs in the box between the two sides?',
      speech: sv ? ' Är sidorna lika eller olika stora?' : 'Compare the two sides and pick the right symbol.',
      choices,
      answer: ans,
      trick: {
        title: sv ? 'Räkna-båda-molnen-knepet' : 'Solve-Both-Sides Trick',
        steps: sv
          ? [
              `Vänster sida: ${a1} + ${a2} = ${leftVal}. Höger sida: ${b1} + ${b2} = ${rightVal}.`,
              useThreeSigns
                ? `Krokodilgapet gapar alltid mot det STÖRSTA talet (${leftVal} ${ans} ${rightVal})!`
                : `Eftersom ${leftVal} och ${rightVal} är ${leftVal === rightVal ? 'exakt lika' : 'olika'} väljer vi ${ans}!`
            ]
          : [
              `Left side: ${a1} + ${a2} = ${leftVal}. Right side: ${b1} + ${b2} = ${rightVal}.`,
              useThreeSigns
                ? `The alligator mouth always opens toward the BIGGER number (${leftVal} ${ans} ${rightVal})!`
                : `Since ${leftVal} and ${rightVal} are ${leftVal === rightVal ? 'equal' : 'not equal'}, pick ${ans}!`
            ]
      }
    };
  }

  // --------------------------------------------------------------------------
  // WORLD 4: TEN-FRIENDS & FACT FAMILIES
  // --------------------------------------------------------------------------
  function genTenFriends(diff, lang) {
    const sv = lang === 'sv';
    if (diff <= 2 && Math.random() < 0.65) {
      const target = diff === 1 ? 10 : pick([10, 10, 20]);
      const known = target === 10 ? randInt(1, 9) : randInt(2, 18);
      const ans = target - known;
      const vis = target === 10
        ? Visuals.tenFrameHTML(known, 0, '🩷')
        : `<div style="font-size:2.2rem; font-weight:900;">${known} + <span style="color:#d97706;">❓</span> = 20</div>`;

      return {
        sig: `tf_${known}_${target}`,
        worldId: 'ten_friends',
        type: 'choice',
        visualHTML: vis,
        prompt: sv
          ? (target === 10 ? `Tiokompis! Vad fattas till 10? (${known} + ? = 10)` : `Tjugokompis! ${known} + ? = 20`)
          : `Number Bond to ${target}! ${known} + ? = ${target}`,
        speech: sv ? `Vad är kompisen till ${known} för att få ${target}?` : `${known} plus what equals ${target}?`,
        choices: numericChoices(ans, 1, target - 1),
        answer: ans,
        trick: {
          title: sv ? '10-fingrar-knepet' : '10-Frame & Finger Trick',
          steps: sv
            ? [
                target === 10
                  ? `Titta på tio-ramen: ${known} rutor har hjärtan, och det finns ${ans} tomma rutor kvar!`
                  : `Titta på entalet i ${known}: tiokompisen till ${known % 10 || 10} hjälper dig hela vägen till 20 → ${ans}!`,
                `${known} + ${ans} = ${target}!`
              ]
            : [
                target === 10
                  ? `Count the empty squares in the 10-frame: ${known} filled leaves ${ans} empty!`
                  : `Use your 10-friends to jump cleanly to 20: ${known} + ${ans} = ${target}!`
              ]
        }
      };
    }

    // Fact family triangle
    const a = randInt(3, diff * 4 + 2);
    const b = randInt(2, diff * 4 + 1);
    const sum = a + b;
    const askSub = Math.random() < 0.65;
    const ans = askSub ? b : sum;
    return {
      sig: `ff_${a}_${b}_${askSub}`,
      worldId: 'ten_friends',
      type: 'choice',
      visualHTML: `<div style="background:#fdf4ff; padding:12px 20px; border-radius:18px; border:2px solid var(--secondary); font-weight:900; font-size:1.5rem;">
        <div>💡 ${a} + ${b} = ${sum}</div>
        <div style="margin-top:6px; color:var(--primary);">${askSub ? `${sum} − ${a} = ❓` : `${b} + ${a} = ❓`}</div>
      </div>`,
      prompt: sv ? 'Talfamiljen hör ihop! Vad blir svaret på raden under?' : 'Fact Family! Use the top helper to solve the bottom line:',
      speech: sv
        ? (askSub ? `Om ${a} plus ${b} är ${sum}, vad är då ${sum} minus ${a}?` : `Vad är ${b} plus ${a}?`)
        : (askSub ? `If ${a} plus ${b} equals ${sum}, what is ${sum} minus ${a}?` : `What is ${b} plus ${a}?`),
      choices: numericChoices(ans, 1, sum + 4),
      answer: ans,
      trick: {
        title: sv ? 'Talfamiljs-knepet' : 'Fact Family Triangle Trick',
        steps: sv
          ? [
              `Talen ${a}, ${b} och ${sum} är en familj!`,
              askSub ? `Tar du bort ${a} från ${sum} blir den andra kompisen ${b} kvar!` : `Ordningen i plus spelar ingen roll: ${b} + ${a} är också ${sum}!`
            ]
          : [
              `${a}, ${b}, and ${sum} belong to the same fact family!`,
              askSub ? `Take ${a} away from ${sum} and the partner ${b} remains!` : `Swapping addends keeps the same sum: ${sum}!`
            ]
      }
    };
  }

  // --------------------------------------------------------------------------
  // WORLD 5: ADDITION, SUBTRACTION & STORIES
  // --------------------------------------------------------------------------
  function genAddSub(diff, lang) {
    const sv = lang === 'sv';
    const isAdd = Math.random() < 0.55;
    const item = pick(COUNTERS);

    if (isAdd) {
      const a = diff === 1 ? randInt(1, 5) : (diff === 2 ? randInt(5, 9) : randInt(7, 15));
      const b = diff === 1 ? randInt(1, 5) : (diff === 2 ? randInt(3, 8) : randInt(5, 12));
      const ans = a + b;
      const isStory = Math.random() < 0.5;
      const bridge10 = a < 10 && ans > 10;

      return {
        sig: `add_${a}_${b}_${isStory}`,
        worldId: 'add_sub',
        type: 'choice',
        visualHTML: `<div style="font-size:2.2rem; font-weight:900;">${a} ${item.icon} + ${b} ${item.icon} = ❓</div>`,
        prompt: isStory
          ? (sv ? `Du har ${a} ${item.sv} och hittar ${b} till. Hur många har du nu?` : `You have ${a} ${item.en} and find ${b} more. How many in total?`)
          : (sv ? `Räkna ut: ${a} + ${b}` : `Calculate: ${a} + ${b}`),
        speech: sv ? `Vad blir ${a} plus ${b}?` : `What is ${a} plus ${b}?`,
        choices: numericChoices(ans, 2, ans + 5),
        answer: ans,
        trick: {
          title: bridge10 ? (sv ? 'Mellanlanda-på-10-knepet!' : 'Make-10 Bridge Trick!') : (sv ? 'Börja-från-största-talet-knepet' : 'Count-On-From-Largest Trick'),
          steps: bridge10
            ? (sv
                ? [
                    `Fyll först upp från ${a} till 10: det behövs ${10 - a} (eftersom ${a} + ${10 - a} = 10).`,
                    `Av ${b} har du nu ${b - (10 - a)} kvar: 10 + ${b - (10 - a)} = ${ans}!`
                  ]
                : [
                    `First fill ${a} up to 10 using ${10 - a} (${a} + ${10 - a} = 10).`,
                    `Add what is left of ${b} (${b - (10 - a)}): 10 + ${b - (10 - a)} = ${ans}!`
                  ])
            : (sv
                ? [
                    `Börja på det största talet (${Math.max(a, b)}) och hoppa ${Math.min(a, b)} steg uppåt → ${ans}!`
                  ]
                : [
                    `Lock the bigger number (${Math.max(a, b)}) in your head and count up ${Math.min(a, b)} steps → ${ans}!`
                  ])
        }
      };
    }

    // Subtraction
    const total = diff === 1 ? randInt(4, 9) : (diff === 2 ? randInt(9, 16) : randInt(14, 24));
    const sub = randInt(1, Math.min(total - 1, diff * 4 + 2));
    const ans = total - sub;
    return {
      sig: `sub_${total}_${sub}`,
      worldId: 'add_sub',
      type: 'choice',
      visualHTML: `<div style="font-size:2.2rem; font-weight:900;">${total} ${item.icon} − ${sub} ${item.icon} = ❓</div>`,
      prompt: sv
        ? `Det fanns ${total} ${item.sv}, men ${sub} åts upp! Hur många finns kvar?`
        : `There were ${total} ${item.en}, and ${sub} were eaten! How many are left?`,
      speech: sv ? `Vad blir ${total} minus ${sub}?` : `What is ${total} minus ${sub}?`,
      choices: numericChoices(ans, 0, total),
      answer: ans,
      trick: {
        title: sv ? 'Hoppa-bakåt-eller-uppåt-knepet' : 'Subtract-in-Chunks Trick',
        steps: sv
          ? [
              total > 10 && ans < 10
                ? `Mellanlanda på 10! Ta först bort ${total - 10} så du landar på 10, och ta sedan bort ${sub - (total - 10)} till → ${ans}!`
                : `Räkna ${sub} steg bakåt från ${total} → du landar på ${ans}!`
            ]
          : [
              total > 10 && ans < 10
                ? `Bridge through 10! Subtract ${total - 10} to hit 10, then subtract the remaining ${sub - (total - 10)} → ${ans}!`
                : `Count ${sub} steps back from ${total} → ${ans}!`
            ]
      }
    };
  }

  // --------------------------------------------------------------------------
  // WORLD 6: BALANCE SCALE & EQUAL SIGN (=)
  // --------------------------------------------------------------------------
  function genBalanceEq(diff, lang) {
    const sv = lang === 'sv';
    const leftA = randInt(2, diff * 3 + 2);
    const leftB = randInt(1, diff * 3 + 1);
    const leftTotal = leftA + leftB;

    if (diff === 3 && Math.random() < 0.45) {
      // Subtraction balance: leftA + leftB = rightStart - ?
      const ans = randInt(1, 5);
      const rightStart = leftTotal + ans;
      return {
        sig: `bal_sub_${leftA}+${leftB}=${rightStart}-?`,
        worldId: 'balance_eq',
        type: 'choice',
        visualHTML: Visuals.balanceScaleSVG(`${leftA} + ${leftB}`, leftTotal, `${rightStart} − ?`, rightStart, true, lang),
        prompt: sv
          ? `Balansvåg! Vad ska stå istället för "?" i: ${leftA} + ${leftB} = ${rightStart} − ?`
          : `Balance Scale! Find "?" so both sides are equal: ${leftA} + ${leftB} = ${rightStart} − ?`,
        speech: sv
          ? `Vad ska stå istället för frågetecknet så båda sidor blir lika stora?`
          : `What replaces the question mark to balance the scale?`,
        choices: numericChoices(ans, 0, 12),
        answer: ans,
        trick: {
          title: sv ? 'Gungbräde-knepet (=)' : 'Seesaw Balance Trick (=)',
          steps: sv
            ? [
                `1. Räkna vänster vågskål först: ${leftA} + ${leftB} = ${leftTotal}.`,
                `2. Höger sida ska också bli ${leftTotal}: ${rightStart} − ? = ${leftTotal}.`,
                `3. Skillnaden mellan ${rightStart} och ${leftTotal} är ${ans}!`
              ]
            : [
                `1. Solve the left pan first: ${leftA} + ${leftB} = ${leftTotal}.`,
                `2. The right pan must also equal ${leftTotal}: ${rightStart} − ? = ${leftTotal}.`,
                `3. ${rightStart} − ${ans} = ${leftTotal}, so ? = ${ans}!`
              ]
        }
      };
    }

    const rightKnown = randInt(1, leftTotal - 1);
    const ans = leftTotal - rightKnown;
    const swapPos = Math.random() < 0.5;
    const rightExpr = swapPos ? `? + ${rightKnown}` : `${rightKnown} + ?`;

    return {
      sig: `bal_${leftA}+${leftB}=${rightExpr}`,
      worldId: 'balance_eq',
      type: 'choice',
      visualHTML: Visuals.balanceScaleSVG(`${leftA} + ${leftB}`, leftTotal, rightExpr, rightKnown, true, lang),
      prompt: sv
        ? `Gör vågen i balans! ${leftA} + ${leftB} = ${rightExpr}`
        : `Balance the scale! ${leftA} + ${leftB} = ${rightExpr}`,
      speech: sv
        ? `${leftA} plus ${leftB} är lika med ${rightKnown} plus vadå?`
        : `${leftA} plus ${leftB} equals ${rightKnown} plus what?`,
      choices: numericChoices(ans, 1, leftTotal + 3),
      answer: ans,
      trick: {
        title: sv ? 'Balansvåg-knepet i 3 enkla steg' : '3-Step Balance Scale Trick',
        visualHTML: Visuals.balanceScaleSVG(`${leftA} + ${leftB}`, leftTotal, `${rightKnown} + ${ans}`, leftTotal, false, lang),
        steps: sv
          ? [
              `Räkna den färdiga sidan först: ${leftA} + ${leftB} = ${leftTotal}.`,
              `Likhetstecknet (=) betyder att båda sidor måste väga ${leftTotal}!`,
              `Fyll upp från ${rightKnown} till ${leftTotal}: det saknas ${ans}!`
            ]
          : [
              `Calculate the complete side first: ${leftA} + ${leftB} = ${leftTotal}.`,
              `The equal sign (=) means both pans must weigh ${leftTotal}!`,
              `Count up from ${rightKnown} to ${leftTotal}: you need ${ans}!`
            ]
      }
    };
  }

  // --------------------------------------------------------------------------
  // WORLD 7: ODD, EVEN, DOUBLES & HALVES
  // --------------------------------------------------------------------------
  function genOddEvenDouble(diff, lang) {
    const sv = lang === 'sv';
    const mode = pick(['odd-even', 'double', 'half']);

    if (mode === 'odd-even') {
      const n = diff === 1 ? randInt(1, 10) : (diff === 2 ? randInt(5, 18) : randInt(11, 29));
      const isEven = n % 2 === 0;
      const evenLabel = sv ? 'Jämnt (alla har en par-kompis)' : 'Even (all in pairs)';
      const oddLabel = sv ? 'Udda (en blir ensam kvar)' : 'Odd (one left over)';
      const ans = isEven ? evenLabel : oddLabel;
      const showDots = Math.min(n, 16);
      let pairsHTML = '<div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">';
      for (let i = 0; i < Math.floor(showDots / 2); i++) {
        pairsHTML += `<span style="background:#dcfce7; padding:4px 8px; border-radius:10px; font-size:1.4rem;">🍒</span>`;
      }
      if (n % 2 === 1) {
        pairsHTML += `<span style="background:#ffe4e6; padding:4px 8px; border-radius:10px; font-size:1.4rem; border:2px dashed #f43f5e;">🍒</span>`;
      }
      pairsHTML += '</div>';

      return {
        sig: `oe_${n}`,
        worldId: 'odd_even_double',
        type: 'choice',
        visualHTML: `<div style="font-size:2.5rem; font-weight:900;">${n}</div>${n <= 15 ? pairsHTML : ''}`,
        prompt: sv ? `Är talet ${n} jämnt eller udda?` : `Is the number ${n} Even or Odd?`,
        speech: sv ? `Är talet ${n} jämnt eller udda?` : `Is the number ${n} even or odd?`,
        choices: [evenLabel, oddLabel],
        answer: ans,
        trick: {
          title: sv ? 'Kompis-par-knepet' : 'Pair-Buddy Trick',
          steps: sv
            ? [
                `Titta på sista siffran (entalet) i ${n}: det är ${n % 10}.`,
                isEven
                  ? `0, 2, 4, 6, 8 kan delas i jämna par → ${n} är JÄMNT!`
                  : `1, 3, 5, 7, 9 lämnar alltid 1 ensam kvar → ${n} är UDDA!`
              ]
            : [
                `Check the ones digit of ${n}: it is ${n % 10}.`,
                isEven
                  ? `Numbers ending in 0, 2, 4, 6, 8 pair up cleanly → ${n} is EVEN!`
                  : `Numbers ending in 1, 3, 5, 7, 9 leave 1 unpaired → ${n} is ODD!`
              ]
        }
      };
    }

    if (mode === 'double') {
      const n = diff === 1 ? randInt(1, 6) : (diff === 2 ? randInt(4, 10) : randInt(7, 15));
      const ans = n * 2;
      return {
        sig: `dbl_${n}`,
        worldId: 'odd_even_double',
        type: 'choice',
        visualHTML: `<div style="font-size:2.1rem; font-weight:900;">🪞 ${n} + ${n} = ❓</div>`,
        prompt: sv ? `Vad är DUBBELT så mycket som ${n}?` : `What is DOUBLE ${n}? (${n} + ${n})`,
        speech: sv ? `Vad är dubbelt så mycket som ${n}?` : `What is double ${n}?`,
        choices: numericChoices(ans, 2, ans + 6),
        answer: ans,
        trick: {
          title: sv ? 'Spegel-dubbel-knepet' : 'Mirror Double Trick',
          steps: sv
            ? [
                `"Dubbelt" betyder samma tal två gånger i en spegel: ${n} + ${n}.`,
                n > 10 ? `Dubbla tiotalet (20) + dubbla entalet (${(n - 10) * 2}) = ${ans}!` : `${n} + ${n} = ${ans}!`
              ]
            : [
                `"Double" means adding the number to itself: ${n} + ${n}.`,
                `${n} + ${n} = ${ans}!`
              ]
        }
      };
    }

    // Half
    const half = diff === 1 ? randInt(1, 5) : (diff === 2 ? randInt(3, 9) : randInt(6, 12));
    const whole = half * 2;
    return {
      sig: `hlf_${whole}`,
      worldId: 'odd_even_double',
      type: 'choice',
      visualHTML: `<div style="font-size:2rem; font-weight:900;">🍪 ${whole} ➔ 🧒 + 🧒</div>`,
      prompt: sv
        ? `Dela ${whole} kakor rättvist på två kompisar! Vad är HÄLFTEN av ${whole}?`
        : `Share ${whole} cookies equally between 2 friends! What is HALF of ${whole}?`,
      speech: sv ? `Vad är hälften av ${whole}?` : `What is half of ${whole}?`,
      choices: numericChoices(half, 1, whole),
      answer: half,
      trick: {
        title: sv ? 'Dela-lika-knepet' : 'Fair-Sharing Trick',
        steps: sv
          ? [
              `Tänk baklänges med dubbelt: vilket tal + sig självt blir ${whole}?`,
              `${half} + ${half} = ${whole}, alltså är hälften ${half}!`
            ]
          : [
              `Think of doubles in reverse: which number + itself makes ${whole}?`,
              `${half} + ${half} = ${whole}, so half is ${half}!`
            ]
      }
    };
  }

  // --------------------------------------------------------------------------
  // WORLD 8: ANALOG CLOCK (WHOLE, HALF, QUARTER & ROMAN)
  // --------------------------------------------------------------------------
  function genClockTime(diff, lang) {
    const sv = lang === 'sv';
    const hour = randInt(1, 12);
    const roman = diff >= 2 && Math.random() < 0.35;
    let mins = 0;
    if (diff === 1) mins = pick([0, 30]);
    else if (diff === 2) mins = roman ? 0 : pick([0, 30]);
    else mins = roman ? pick([0, 30]) : pick([0, 15, 30, 45]);

    function formatClockLabel(h, m) {
      const nextH = h === 12 ? 1 : h + 1;
      if (sv) {
        if (m === 0) return `klockan ${h}`;
        if (m === 30) return `halv ${nextH}`; // Crucial Swedish time rule! 7:30 = halv 8
        if (m === 15) return `kvart över ${h}`;
        return `kvart i ${nextH}`;
      } else {
        if (m === 0) return `${h} o'clock`;
        if (m === 30) return `half past ${h}`;
        if (m === 15) return `quarter past ${h}`;
        return `quarter to ${nextH}`;
      }
    }

    const ans = formatClockLabel(hour, mins);
    const wrongSet = new Set([ans]);
    // Include common distractor (e.g. halv 7 vs halv 8)
    const prevH = hour === 1 ? 12 : hour - 1;
    const nextH = hour === 12 ? 1 : hour + 1;
    wrongSet.add(formatClockLabel(prevH, mins));
    wrongSet.add(formatClockLabel(nextH, mins));
    wrongSet.add(formatClockLabel(hour, mins === 0 ? 30 : 0));
    while (wrongSet.size < 4) {
      wrongSet.add(formatClockLabel(randInt(1, 12), mins));
    }

    return {
      sig: `clk_${hour}_${mins}_${roman}_${lang}`,
      worldId: 'clock_time',
      type: 'choice',
      visualHTML: Visuals.clockSVG(hour, mins, roman, 178),
      prompt: sv
        ? (roman ? 'Romersk klocka! Hur mycket är klockan?' : 'Titta på visarna! Hur mycket är klockan?')
        : (roman ? 'Roman Numeral Clock! What time is it?' : 'Look at the hands! What time does the clock show?'),
      speech: sv ? 'Hur mycket är klockan på bilden?' : 'What time does the clock show?',
      choices: shuffle([...wrongSet].slice(0, 4)),
      answer: ans,
      trick: {
        title: sv ? 'Klock-knepet (Långa & Korta visaren)' : 'Clock-Hands Trick',
        steps: sv
          ? [
              mins === 0
                ? `Blå långa minutvisaren pekar rakt upp på 12 (hel timme), och röda korta pekar på ${hour} → ${ans}!`
                : mins === 30
                ? `Långa visaren pekar rakt ner på 6 (halv). Röda korta visaren är på väg från ${hour} MOT ${hour === 12 ? 1 : hour + 1} → ${ans}!`
                : `Kolla minutvisaren (3 = kvart över, 9 = kvart i) och vilken timme korta visaren är vid → ${ans}!`
            ]
          : [
              mins === 0
                ? `The long minute hand points to 12, and the short red hand points to ${hour} → ${ans}!`
                : mins === 30
                ? `The long hand points down to 6 (half past), and the short hand is halfway past ${hour} → ${ans}!`
                : `Check the blue minute hand (3 = quarter past, 9 = quarter to) → ${ans}!`
            ]
      }
    };
  }

  // --------------------------------------------------------------------------
  // WORLD 9: COINS, SHOPPING & CHANGE
  // --------------------------------------------------------------------------
  function genMoneyCoins(diff, lang) {
    const sv = lang === 'sv';
    const unit = sv ? 'kr' : 'coins';
    const mode = pick(['coin-pay', 'count-coins', 'change']);

    if (mode === 'coin-pay') {
      const target = diff === 1 ? randInt(3, 9) : (diff === 2 ? randInt(8, 16) : randInt(13, 24));
      // Build a guaranteed solvable wallet + extra distractors
      const wallet = [];
      let rem = target;
      while (rem > 0) {
        if (rem >= 10 && diff >= 2) { wallet.push(10); rem -= 10; }
        else if (rem >= 5) { wallet.push(5); rem -= 5; }
        else if (rem >= 2) { wallet.push(2); rem -= 2; }
        else { wallet.push(1); rem -= 1; }
      }
      wallet.push(pick([1, 2, 5]));
      if (diff >= 2) wallet.push(pick([2, 5, 10]));
      const coins = shuffle(wallet);
      const toy = pick(['🧸', '🎨', '🦖', '🪁', '🧁', '🚀']);

      return {
        sig: `pay_${target}_${coins.join('')}`,
        worldId: 'money_coins',
        type: 'coin-pay',
        target,
        coins,
        toy,
        unit,
        answer: target,
        prompt: sv
          ? `${toy} kostar ${target} kr! Tryck på mynten för att betala exakt ${target} kr.`
          : `${toy} costs ${target}! Tap coins to pay the exact price of ${target}.`,
        speech: sv ? `Välj mynt som blir exakt ${target} kronor.` : `Tap coins that add up to ${target}.`,
        trick: {
          title: sv ? 'Största-myntet-först-knepet' : 'Largest-Coin-First Trick',
          steps: sv
            ? [
                `Börja alltid med det största myntet som ryms i ${target} kr (t.ex. 10 kr eller 5 kr).`,
                `Lägg sedan på 2-kronor och 1-kronor tills summan visar exakt ${target} kr!`
              ]
            : [
                `Pick the largest coin that fits inside ${target} first (like 10 or 5).`,
                `Then top up with 2s and 1s until your selected sum hits ${target}!`
              ]
        }
      };
    }

    if (mode === 'count-coins') {
      const count = diff === 1 ? 3 : (diff === 2 ? 4 : 5);
      const pool = diff === 1 ? [1, 2, 5] : [1, 2, 5, 10];
      const coins = Array.from({ length: count }, () => pick(pool));
      const sortedDesc = [...coins].sort((a, b) => b - a);
      const ans = coins.reduce((s, v) => s + v, 0);
      return {
        sig: `cc_${sortedDesc.join('_')}`,
        worldId: 'money_coins',
        type: 'choice',
        visualHTML: `<div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">${coins.map((c) => Visuals.coinSVG(c, lang, 58)).join('')}</div>`,
        prompt: sv ? 'Hur mycket pengar ligger i spargrisen totalt?' : 'How much money is shown altogether?',
        speech: sv ? 'Räkna ihop hur många kronor mynten är värda tillsammans.' : 'Count the total value of the coins.',
        choices: numericChoices(ans, 2, ans + 6).map((v) => (sv ? `${v} kr` : `${v}`)),
        answer: sv ? `${ans} kr` : `${ans}`,
        trick: {
          title: sv ? 'Sortera-störst-först-knepet' : 'Sort-Biggest-First Trick',
          steps: sv
            ? [
                `Räkna största mynten först: ${sortedDesc.join(' + ')} = ${ans} kr!`
              ]
            : [
                `Add from largest coin to smallest: ${sortedDesc.join(' + ')} = ${ans}!`
              ]
        }
      };
    }

    // Change back
    const paid = diff === 1 ? 10 : 20;
    const price = paid === 10 ? randInt(3, 8) : randInt(11, 18);
    const ans = paid - price;
    return {
      sig: `chg_${paid}_${price}`,
      worldId: 'money_coins',
      type: 'choice',
      visualHTML: `<div style="display:flex; align-items:center; gap:12px; font-size:1.6rem; font-weight:900;">
        ${Visuals.coinSVG(paid === 20 ? 10 : 10, lang, 54)}
        ${paid === 20 ? Visuals.coinSVG(10, lang, 54) : ''}
        <span>− 🏷️ ${price} ${sv ? 'kr' : ''} = ❓</span>
      </div>`,
      prompt: sv
        ? `Du betalar med ${paid} kr för en glass som kostar ${price} kr. Hur mycket får du tillbaka?`
        : `You pay ${paid} for an ice cream that costs ${price}. How much change do you get back?`,
      speech: sv ? `Du har ${paid} kronor och handlar för ${price} kronor. Vad får du tillbaka?` : `What is ${paid} minus ${price}?`,
      choices: numericChoices(ans, 1, paid - 1).map((v) => (sv ? `${v} kr` : `${v}`)),
      answer: sv ? `${ans} kr` : `${ans}`,
      trick: {
        title: sv ? 'Räkna-upp-från-priset-knepet' : 'Count-Up-From-Price Trick',
        steps: sv
          ? [
              `Räkna upp från priset ${price} kr till ${paid} kr: ${paid} − ${price} = ${ans} kr tillbaka!`
            ]
          : [
              `Count up from ${price} to ${paid}: ${paid} − ${price} = ${ans} back!`
            ]
      }
    };
  }

  // --------------------------------------------------------------------------
  // WORLD 10: GEOMETRY, PATTERNS & MIRROR SYMMETRY
  // --------------------------------------------------------------------------
  function genGeometrySym(diff, lang) {
    const sv = lang === 'sv';
    const mode = pick(['symmetry', 'pattern', 'shapes']);

    if (mode === 'symmetry') {
      const rows = diff === 1 ? 3 : 4;
      const pattern = Array.from({ length: rows }, () => [0, 0, 0]);
      let painted = 0;
      const targetCells = diff === 1 ? 3 : (diff === 2 ? 4 : 5);
      while (painted < targetCells) {
        const r = randInt(0, rows - 1);
        const c = randInt(0, 2);
        if (!pattern[r][c]) {
          pattern[r][c] = 1;
          painted++;
        }
      }
      const color = pick(['#ec4899', '#8b5cf6', '#0ea5e9', '#10b981']);
      return {
        sig: `sym_${pattern.map((r) => r.join('')).join('_')}`,
        worldId: 'geometry_sym',
        type: 'symmetry',
        rows,
        pattern,
        color,
        answer: 'MIRROR_OK',
        prompt: sv
          ? 'Symmetri! Tryck på rutorna till höger om den röda spegellinjen så det blir en spegelbild.'
          : 'Mirror Symmetry! Tap the squares on the right of the red line to mirror the pattern.',
        speech: sv ? 'Måla spegelbilden på högra sidan om den röda linjen.' : 'Paint the mirror reflection on the right side.',
        trick: {
          title: sv ? 'Räkna-från-röda-spegeln-knepet' : 'Count-From-Center-Mirror Trick',
          steps: sv
            ? [
                'Titta rad för rad vid den röda linjen i mitten.',
                'En färgad ruta precis intill linjen till vänster ska målas precis intill linjen till höger!',
                'En ruta längst ut till vänster hamnar längst ut till höger!'
              ]
            : [
                'Go row by row starting from the red center mirror line.',
                'A colored square 1 step left of the red line mirrors to 1 step right of the red line!'
              ]
        }
      };
    }

    if (mode === 'pattern') {
      const sets = [
        ['🔴', '🟦'],
        ['⭐', '🌙'],
        ['🌸', '🍀'],
        ['🔺', '⭕', '🟩']
      ];
      const icons = diff === 1 ? pick(sets.slice(0, 3)) : pick(sets);
      let seq = [];
      let ans = '';
      if (icons.length === 2 && diff >= 2 && Math.random() < 0.5) {
        // AABB pattern
        seq = [icons[0], icons[0], icons[1], icons[1], icons[0]];
        ans = icons[0];
      } else if (icons.length === 3) {
        seq = [icons[0], icons[1], icons[2], icons[0], icons[1]];
        ans = icons[2];
      } else {
        seq = [icons[0], icons[1], icons[0], icons[1]];
        ans = icons[0];
      }
      const distractors = shuffle(['🔴', '🟦', '⭐', '🌙', '🌸', '🍀', '🔺', '⭕', '🟩'].filter((x) => x !== ans)).slice(0, 3);
      return {
        sig: `pat_${seq.join('')}`,
        worldId: 'geometry_sym',
        type: 'choice',
        visualHTML: `<div style="font-size:2.3rem; display:flex; gap:10px; align-items:center; flex-wrap:wrap; justify-content:center;">
          ${seq.map((s) => `<span>${s}</span>`).join('')}
          <span class="nl-node mystery">❓</span>
        </div>`,
        prompt: sv ? 'Mönster! Vilken figur ska komma härnäst?' : 'Pattern! Which symbol comes next?',
        speech: sv ? 'Vilken figur fortsätter mönstret?' : 'Which symbol continues the pattern?',
        choices: shuffle([ans, ...distractors]),
        answer: ans,
        trick: {
          title: sv ? 'Sjung-rytmen-knepet' : 'Say-the-Rhythm-Out-Loud Trick',
          steps: sv
            ? [`Läs mönstret högt i rytm: ${seq.join(' – ')} – nästa blir ${ans}!`]
            : [`Say the repeating unit out loud: ${seq.join(' – ')} – next is ${ans}!`]
        }
      };
    }

    // Shapes & corners
    const shapes = [
      { sv: 'Cirkel', en: 'Circle', corners: 0, svg: '<svg width="95" height="95"><circle cx="47" cy="47" r="38" fill="#fb7185" stroke="#be123c" stroke-width="4"/></svg>' },
      { sv: 'Triangel', en: 'Triangle', corners: 3, svg: '<svg width="95" height="95"><polygon points="47,10 86,82 8,82" fill="#fbbf24" stroke="#b45309" stroke-width="4"/></svg>' },
      { sv: 'Kvadrat', en: 'Square', corners: 4, svg: '<svg width="95" height="95"><rect x="14" y="14" width="66" height="66" fill="#38bdf8" stroke="#0369a1" stroke-width="4"/></svg>' },
      { sv: 'Rektangel', en: 'Rectangle', corners: 4, svg: '<svg width="125" height="85"><rect x="10" y="16" width="105" height="52" fill="#34d399" stroke="#047857" stroke-width="4"/></svg>' },
      { sv: 'Femhörning', en: 'Pentagon', corners: 5, svg: '<svg width="95" height="95"><polygon points="47,8 88,38 72,84 22,84 6,38" fill="#a78bfa" stroke="#6d28d9" stroke-width="4"/></svg>' }
    ];
    const pool = diff === 1 ? shapes.slice(0, 4) : shapes;
    const chosen = pick(pool);
    const askCorners = diff >= 2 && Math.random() < 0.45;

    if (askCorners) {
      return {
        sig: `shp_crn_${chosen.en}`,
        worldId: 'geometry_sym',
        type: 'choice',
        visualHTML: chosen.svg,
        prompt: sv ? `Hur många HÖRN har en ${chosen.sv.toLowerCase()}?` : `How many CORNERS (vertices) does a ${chosen.en.toLowerCase()} have?`,
        speech: sv ? `Hur många hörn har figuren?` : `How many corners does this shape have?`,
        choices: [0, 3, 4, 5],
        answer: chosen.corners,
        trick: {
          title: sv ? 'Peka-på-spetsarna-knepet' : 'Count-the-Points Trick',
          steps: sv
            ? [`En ${chosen.sv.toLowerCase()} har ${chosen.corners} spetsiga hörn!`]
            : [`A ${chosen.en.toLowerCase()} has ${chosen.corners} corners!`]
        }
      };
    }

    return {
      sig: `shp_id_${chosen.en}_${lang}`,
      worldId: 'geometry_sym',
      type: 'choice',
      visualHTML: chosen.svg,
      prompt: sv ? 'Vad heter den här geometriska formen?' : 'What is the name of this geometric shape?',
      speech: sv ? 'Vad heter formen?' : 'What is the name of this shape?',
      choices: shuffle(pool.slice(0, 4).includes(chosen) ? pool.slice(0, 4) : [chosen, ...pool.slice(0, 3)]).map((s) => (sv ? s.sv : s.en)),
      answer: sv ? chosen.sv : chosen.en,
      trick: {
        title: sv ? 'Räkna-sidorna-knepet' : 'Count-the-Sides Trick',
        steps: sv
          ? [`Formen har ${chosen.corners} hörn → det är en ${chosen.sv}!`]
          : [`Count its sides and corners (${chosen.corners}) → ${chosen.en}!`]
      }
    };
  }

  // --------------------------------------------------------------------------
  // WORLD 11: RULER MEASUREMENT
  // --------------------------------------------------------------------------
  function genRulerMeasure(diff, lang) {
    const sv = lang === 'sv';
    const obj = pick([
      { emoji: '✏️', sv: 'pennan', en: 'pencil' },
      { emoji: '🖍️', sv: 'kritan', en: 'crayon' },
      { emoji: '🐛', sv: 'larven', en: 'caterpillar' },
      { emoji: '🔑', sv: 'nyckeln', en: 'key' }
    ]);

    const shifted = diff >= 2 && Math.random() < 0.45;
    const startCm = shifted ? randInt(1, 3) : 0;
    const len = randInt(2, 10 - startCm);
    const endCm = startCm + len;

    return {
      sig: `rul_${startCm}_${endCm}_${obj.emoji}`,
      worldId: 'ruler_measure',
      type: 'choice',
      visualHTML: Visuals.rulerSVG(startCm, endCm, obj.emoji),
      prompt: sv
        ? `Hur många centimeter (cm) lång är ${obj.sv}?`
        : `How many centimeters (cm) long is the ${obj.en}?`,
      speech: sv ? `Hur många centimeter lång är ${obj.sv}?` : `How many centimeters long is the ${obj.en}?`,
      choices: numericChoices(len, 1, 10).map((v) => `${v} cm`),
      answer: `${len} cm`,
      trick: {
        title: shifted ? (sv ? 'Startar-inte-på-noll-knepet!' : 'Shifted-Start Ruler Trick!') : (sv ? 'Linjal-noll-knepet' : 'Zero-Mark Ruler Trick'),
        steps: shifted
          ? (sv
              ? [
                  `Obs! ${obj.emoji} startar vid ${startCm} cm (inte vid 0!) och slutar vid ${endCm} cm.`,
                  `Räkna stegen mellan ${startCm} och ${endCm}: ${endCm} − ${startCm} = ${len} cm!`
                ]
              : [
                  `Careful! The ${obj.en} starts at ${startCm} cm and ends at ${endCm} cm.`,
                  `Count the cm jumps: ${endCm} − ${startCm} = ${len} cm!`
                ])
          : (sv
              ? [
                  `Den vänstra kanten ligger precis vid 0.`,
                  `Följ den högra streckade linjen ner till linjalen: den pekar på ${len} cm!`
                ]
              : [
                  `The left end starts cleanly at 0.`,
                  `Read the number at the right dashed line: ${len} cm!`
                ])
      }
    };
  }

  // --------------------------------------------------------------------------
  // WORLD 12: POSITION & SPATIAL WORDS
  // --------------------------------------------------------------------------
  function genSpacePosition(diff, lang) {
    const sv = lang === 'sv';
    const positions = [
      { key: 'on', sv: 'på bänken', en: 'on the bench' },
      { key: 'under', sv: 'under bänken', en: 'under the bench' },
      { key: 'beside', sv: 'bredvid bänken', en: 'beside the bench' },
      { key: 'above', sv: 'över bänken', en: 'above the bench' },
      { key: 'infront', sv: 'framför bänken', en: 'in front of the bench' },
      { key: 'behind', sv: 'bakom bänken', en: 'behind the bench' },
      { key: 'between', sv: 'mellan träden', en: 'between the trees' }
    ];

    if (diff >= 2 && Math.random() < 0.4) {
      // Left / Right shelf puzzle
      const items = shuffle(['🚀', '🧸', '🦄', '🦖', '⚽']).slice(0, 3);
      const askRight = Math.random() < 0.5;
      const ans = askRight ? items[2] : items[0];
      return {
        sig: `lr_${items.join('')}_${askRight}`,
        worldId: 'space_position',
        type: 'choice',
        visualHTML: `<div style="display:flex; gap:18px; background:#fff; padding:14px 24px; border-radius:20px; border:3px solid var(--border-card); font-size:2.6rem;">
          <span>${items[0]}</span><span>${items[1]}</span><span>${items[2]}</span>
        </div>`,
        prompt: sv
          ? `Vilken sak ligger till ${askRight ? 'HÖGER' : 'VÄNSTER'} om ${items[1]}?`
          : `Which item is to the ${askRight ? 'RIGHT' : 'LEFT'} of ${items[1]}?`,
        speech: sv
          ? `Vilken sak ligger till ${askRight ? 'höger' : 'vänster'} om figuren i mitten?`
          : `Which item is to the ${askRight ? 'right' : 'left'} of the middle item?`,
        choices: shuffle([...items]),
        answer: ans,
        trick: {
          title: sv ? 'Vänster-och-höger-knepet' : 'Left-vs-Right Trick',
          steps: sv
            ? [`Vi läser från VÄNSTER (${items[0]}) till HÖGER (${items[2]}) → svaret är ${ans}!`]
            : [`Reading direction goes from LEFT (${items[0]}) to RIGHT (${items[2]}) → ${ans}!`]
        }
      };
    }

    const pool = diff === 1 ? positions.slice(0, 4) : positions;
    const chosen = pick(pool);
    const buddy = pick([
      { emoji: '⛄', sv: 'snögubben', en: 'snowman' },
      { emoji: '🐱', sv: 'katten', en: 'cat' },
      { emoji: '🧸', sv: 'nallen', en: 'teddy bear' }
    ]);
    const distractors = shuffle(pool.filter((p) => p.key !== chosen.key)).slice(0, 3);
    const opts = shuffle([chosen, ...distractors]).map((p) => (sv ? p.sv : p.en));

    return {
      sig: `pos_${chosen.key}_${buddy.emoji}`,
      worldId: 'space_position',
      type: 'choice',
      visualHTML: Visuals.positionSceneSVG(chosen.key, buddy.emoji),
      prompt: sv ? `Var är ${buddy.sv}?` : `Where is the ${buddy.en}?`,
      speech: sv ? `Var är ${buddy.sv} på bilden?` : `Where is the ${buddy.en}?`,
      choices: opts,
      answer: sv ? chosen.sv : chosen.en,
      trick: {
        title: sv ? 'Lägesords-knepet' : 'Spatial Clue Trick',
        steps: sv
          ? [`Titta noga på var ${buddy.sv} befinner sig i bilden → ${chosen.sv}!`]
          : [`Look closely at the ${buddy.en}'s position → ${chosen.en}!`]
      }
    };
  }

  const GENERATORS = {
    counting_line: genCountingLine,
    bubbles_ppw: genBubblesPPW,
    compare_order: genCompareOrder,
    ten_friends: genTenFriends,
    add_sub: genAddSub,
    balance_eq: genBalanceEq,
    odd_even_double: genOddEvenDouble,
    clock_time: genClockTime,
    money_coins: genMoneyCoins,
    geometry_sym: genGeometrySym,
    ruler_measure: genRulerMeasure,
    space_position: genSpacePosition
  };

  function generate(worldId, diff = 2, lang = 'sv') {
    const fn = GENERATORS[worldId] || genCountingLine;
    let q = null;
    for (let attempt = 0; attempt < 10; attempt++) {
      q = fn(diff, lang);
      if (!recentSignatures.includes(q.sig)) break;
    }
    recentSignatures.push(q.sig);
    if (recentSignatures.length > MAX_RECENT) recentSignatures.shift();
    return q;
  }

  return { generate };
})();
