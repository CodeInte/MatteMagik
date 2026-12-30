/* ==========================================================================
   MatteMagik – Main Application Controller, Gamification & Parent Analytics
   ========================================================================== */

window.App = (() => {
  const STORAGE_KEY = 'mattemagik_unified_v1';

  function todayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function createInitialState() {
    const skillStats = {};
    WORLDS.forEach((w) => {
      skillStats[w.id] = {
        attempts: 0,
        firstTryCorrect: 0,
        totalTimeMs: 0,
        hintsUsed: 0,
        bestStars: 0,
        lastPlayedAt: null
      };
    });
    return {
      settings: {
        lang: 'sv',
        theme: 'unicorn',
        difficulty: 2,
        childName: '',
        sfx: true,
        music: false,
        autoVoice: true,
        voiceURI: '',
        roundLength: 8,
        showHelpers: true
      },
      player: {
        stars: 0,
        xp: 0,
        currentStreak: 0,
        bestStreak: 0,
        totalSolved: 0,
        totalPracticeSec: 0,
        unlockedStickers: []
      },
      daily: {
        date: todayStr(),
        solvedToday: 0,
        maxStreakToday: 0,
        worldsToday: [],
        rewardedQuests: []
      },
      skillStats,
      dailyActivity: {},
      sessions: [],
      mistakes: []
    };
  }

  let state = createInitialState();

  // Active round runtime state
  let session = {
    active: false,
    mode: 'world', // 'world' | 'smart' | 'blitz' | 'weakness'
    worldId: 'counting_line',
    title: '',
    totalQuestions: 8,
    index: 0,
    firstTryCorrectCount: 0,
    hadPerfectRound: true,
    startedAtMs: 0,
    questionStartedAtMs: 0,
    firstAttemptOnCurrent: true,
    hintUsedOnCurrent: false,
    currentQ: null,
    lockInput: false,
    trickStepIdx: 0,
    lastSessionRecordId: null
  };

  let deferredInstallPrompt = null;
  let adultGateExpected = 56;

  // Toolbox sandbox local state
  let toolState = {
    frameFilled: 7,
    scaleLA: 4,
    scaleLB: 3,
    scaleRA: 2,
    scaleRB: 5,
    clockH: 7,
    clockM: 30,
    clockRoman: false
  };

  // --------------------------------------------------------------------------
  // PERSISTENCE & TRANSLATION HELPERS
  // --------------------------------------------------------------------------
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const fresh = createInitialState();
        state = {
          ...fresh,
          ...parsed,
          settings: { ...fresh.settings, ...(parsed.settings || {}) },
          player: { ...fresh.player, ...(parsed.player || {}) },
          daily: { ...fresh.daily, ...(parsed.daily || {}) },
          skillStats: { ...fresh.skillStats, ...(parsed.skillStats || {}) }
        };
        WORLDS.forEach((w) => {
          if (!state.skillStats[w.id]) {
            state.skillStats[w.id] = fresh.skillStats[w.id];
          }
        });
      }
    } catch (e) {}

    // Roll daily quests if new date
    if (state.daily.date !== todayStr()) {
      state.daily = {
        date: todayStr(),
        solvedToday: 0,
        maxStreakToday: 0,
        worldsToday: [],
        rewardedQuests: []
      };
      saveState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function t(key) {
    const dict = I18N[state.settings.lang] || I18N.sv;
    return dict[key] !== undefined ? dict[key] : key;
  }

  function applyTranslations() {
    document.documentElement.lang = state.settings.lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = t(key);
      if (typeof val === 'string') el.textContent = val;
    });

    const langBtn = document.getElementById('lang-toggle-btn');
    if (langBtn) {
      langBtn.textContent = state.settings.lang === 'sv' ? '🇸🇪 SV' : '🇬🇧 EN';
    }

    const heroName = state.settings.childName.trim() || t('defaultHeroName');
    const heroGreetingEl = document.getElementById('hero-greeting');
    if (heroGreetingEl) heroGreetingEl.textContent = t('heroGreeting')(heroName);
    const heroSubEl = document.getElementById('hero-subtitle');
    if (heroSubEl) heroSubEl.textContent = t('heroSubtitle');

    updateHUD();
  }

  // --------------------------------------------------------------------------
  // THEME, AMBIENT DECOR & HUD
  // --------------------------------------------------------------------------
  function applyTheme() {
    const theme = state.settings.theme || 'unicorn';
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('[data-theme-btn]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-theme-btn') === theme);
    });

    const themeIcons = {
      unicorn: ['🦄', '✨', '🌈', '💖', '⭐'],
      space: ['🚀', '🪐', '🌟', '🛸', '☄️'],
      ocean: ['🐬', '🫧', '🐚', '🐠', '🌊'],
      safari: ['🦁', '🌴', '🦒', '🦋', '☀️']
    };
    const icons = themeIcons[theme] || themeIcons.unicorn;
    document.getElementById('brand-emoji').textContent = icons[0];

    const decor = document.getElementById('bg-decor');
    if (decor) {
      const spots = [
        { top: '8%', left: '5%', delay: '0s' },
        { top: '16%', right: '7%', delay: '1.5s' },
        { top: '56%', left: '4%', delay: '3s' },
        { top: '74%', right: '6%', delay: '2.2s' },
        { bottom: '8%', left: '18%', delay: '4s' }
      ];
      decor.innerHTML = spots
        .map((s, idx) => {
          const pos = Object.entries(s)
            .filter(([k]) => k !== 'delay')
            .map(([k, v]) => `${k}:${v};`)
            .join('');
          return `<div class="bg-float-icon" style="${pos}animation-delay:${s.delay};">${icons[idx % icons.length]}</div>`;
        })
        .join('');
    }
  }

  function getPlayerLevelInfo() {
    const xp = state.player.xp || 0;
    const lvl = Math.floor(xp / 100) + 1;
    const titles = t('rankTitles');
    const title = titles[Math.min(lvl - 1, titles.length - 1)];
    return { lvl, title };
  }

  function updateHUD() {
    document.getElementById('hud-stars').textContent = state.player.stars;
    document.getElementById('hud-streak').textContent = state.player.currentStreak;
    const { lvl, title } = getPlayerLevelInfo();
    document.getElementById('hud-level-text').textContent = t('levelLabel')(lvl, title);
    document.getElementById('hud-stickers-label').textContent = `${state.player.unlockedStickers.length}/${STICKERS.length}`;

    document.querySelectorAll('#difficulty-group .seg-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.getAttribute('data-diff')) === state.settings.difficulty);
    });
  }

  // --------------------------------------------------------------------------
  // VIEW SWITCHING & HOME RENDERING
  // --------------------------------------------------------------------------
  function switchView(viewId) {
    document.querySelectorAll('.view-section').forEach((el) => el.classList.remove('active'));
    const target = document.getElementById(viewId);
    if (target) target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderDailyQuests() {
    const d = state.daily;
    const quests = [
      { id: 'q10', done: d.solvedToday >= 10, label: t('quest1')(d.solvedToday, 10), reward: 15 },
      { id: 's5', done: d.maxStreakToday >= 5, label: t('quest2')(d.maxStreakToday, 5), reward: 15 },
      { id: 'w2', done: d.worldsToday.length >= 2, label: t('quest3')(d.worldsToday.length, 2), reward: 20 }
    ];

    let newlyRewarded = false;
    quests.forEach((q) => {
      if (q.done && !d.rewardedQuests.includes(q.id)) {
        d.rewardedQuests.push(q.id);
        state.player.stars += q.reward;
        state.player.xp += q.reward * 2;
        newlyRewarded = true;
      }
    });
    if (quests.every((q) => q.done)) {
      unlockSticker('ach_quests');
    }
    if (newlyRewarded) {
      saveState();
      updateHUD();
    }

    const listEl = document.getElementById('daily-quests-list');
    if (listEl) {
      listEl.innerHTML = quests
        .map(
          (q) => `<div class="quest-chip ${q.done ? 'done' : ''}">
            <span>${q.done ? '✅' : '⏳'}</span>
            <span>${q.label}</span>
            <strong>+${q.reward}⭐</strong>
          </div>`
        )
        .join('');
    }
  }

  function renderHome() {
    document.getElementById('hero-mascot').innerHTML = Visuals.monsterSVG(state.player.stars, 88);
    renderDailyQuests();

    const lang = state.settings.lang;
    const grid = document.getElementById('worlds-grid');
    grid.innerHTML = '';

    WORLDS.forEach((w) => {
      const st = state.skillStats[w.id];
      const acc = st.attempts > 0 ? Math.round((st.firstTryCorrect / st.attempts) * 100) : null;
      const starsStr = '⭐'.repeat(st.bestStars) + '☆'.repeat(3 - st.bestStars);

      let cardStatus = '';
      let statusBadge = t('notStartedBadge');
      if (st.attempts >= 3 && acc >= 80) {
        cardStatus = 'mastered';
        statusBadge = `${t('masteredBadge')} (${acc}%)`;
      } else if (st.attempts >= 2 && acc < 75) {
        cardStatus = 'needs-practice';
        statusBadge = `${t('needsPracticeBadge')} (${acc}%)`;
      } else if (st.attempts > 0) {
        statusBadge = `${t('developingBadge')} (${acc}%)`;
      }

      const card = document.createElement('div');
      card.className = `world-card ${cardStatus}`;
      card.onclick = () => startWorld(w.id);
      card.innerHTML = `
        <div>
          <div class="world-head">
            <span class="world-badge">#${w.code} • ${statusBadge}</span>
            <span class="world-icon">${w.icon}</span>
          </div>
          <div class="world-title">${w[lang].title}</div>
          <p class="world-desc">${w[lang].desc}</p>
        </div>
        <div class="world-foot">
          <span>${starsStr}</span>
          <span style="color:var(--primary);">${t('playBtn')}</span>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  function showHome() {
    SFX.click();
    session.active = false;
    updateHUD();
    renderHome();
    switchView('view-home');
  }

  // --------------------------------------------------------------------------
  // ADAPTIVE QUESTION ROUTING & GAMEPLAY LOOP
  // --------------------------------------------------------------------------
  function pickAdaptiveWorldId(weaknessOnly = false) {
    const weights = WORLDS.map((w) => {
      const st = state.skillStats[w.id];
      if (st.attempts === 0) return { id: w.id, weight: weaknessOnly ? 3 : 5 };
      const acc = st.firstTryCorrect / st.attempts;
      const hintRate = st.hintsUsed / st.attempts;
      if (acc < 0.7 || hintRate > 0.45) return { id: w.id, weight: 9 };
      if (acc < 0.85) return { id: w.id, weight: weaknessOnly ? 5 : 4 };
      return { id: w.id, weight: weaknessOnly ? 1 : 2 };
    });
    const totalW = weights.reduce((s, x) => s + x.weight, 0);
    let r = Math.random() * totalW;
    for (const item of weights) {
      r -= item.weight;
      if (r <= 0) return item.id;
    }
    return WORLDS[0].id;
  }

  function beginSession(mode, worldId, count, title) {
    SFX.pop();
    session = {
      active: true,
      mode,
      worldId,
      title,
      totalQuestions: count,
      index: 0,
      firstTryCorrectCount: 0,
      hadPerfectRound: true,
      startedAtMs: Date.now(),
      questionStartedAtMs: Date.now(),
      firstAttemptOnCurrent: true,
      hintUsedOnCurrent: false,
      currentQ: null,
      lockInput: false,
      trickStepIdx: 0,
      lastSessionRecordId: null
    };
    document.getElementById('stage-world-title').textContent = title;
    switchView('view-game');
    nextQuestion();
  }

  function startWorld(worldId) {
    const w = WORLDS.find((x) => x.id === worldId) || WORLDS[0];
    const title = `${w.icon} ${w[state.settings.lang].title}`;
    beginSession('world', worldId, state.settings.roundLength, title);
  }

  function startSmartMix() {
    beginSession('smart', null, state.settings.roundLength, t('smartMixTitle'));
  }

  function startDailyBlitz() {
    beginSession('blitz', null, 5, t('dailyBlitzTitle'));
  }

  function startWeaknessPractice() {
    beginSession('weakness', null, state.settings.roundLength, t('weaknessMixTitle'));
  }

  function replayLastSession() {
    if (session.mode === 'world' && session.worldId) startWorld(session.worldId);
    else if (session.mode === 'blitz') startDailyBlitz();
    else if (session.mode === 'weakness') startWeaknessPractice();
    else startSmartMix();
  }

  function quitSessionToHome() {
    showHome();
  }

  function nextQuestion() {
    let targetWorldId = session.worldId;
    if (session.mode === 'smart') targetWorldId = pickAdaptiveWorldId(false);
    else if (session.mode === 'weakness') targetWorldId = pickAdaptiveWorldId(true);
    else if (session.mode === 'blitz') targetWorldId = WORLDS[Math.floor(Math.random() * WORLDS.length)].id;

    session.currentQ = QuestionEngine.generate(targetWorldId, state.settings.difficulty, state.settings.lang);
    session.questionStartedAtMs = Date.now();
    session.firstAttemptOnCurrent = true;
    session.hintUsedOnCurrent = false;
    session.lockInput = false;

    closeTrickDrawer(true);
    renderCurrentQuestion();
    Speech.speak(session.currentQ.speech || session.currentQ.prompt, state.settings.lang, false);
  }

  function renderCurrentQuestion() {
    const q = session.currentQ;
    const total = session.totalQuestions;
    document.getElementById('stage-step-text').textContent = `${session.index + 1} / ${total}`;
    document.getElementById('stage-progress-fill').style.width = `${(session.index / total) * 100}%`;
    document.getElementById('stage-mascot').innerHTML = Visuals.monsterSVG(session.index + q.prompt.length, 58);
    document.getElementById('question-prompt-text').textContent = q.prompt;

    const fb = document.getElementById('feedback-banner');
    fb.className = 'feedback-banner';
    fb.textContent = '';

    const arena = document.getElementById('question-arena');
    const controls = document.getElementById('answer-controls');
    arena.innerHTML = '';
    controls.innerHTML = '';

    // 1. Standard choice
    if (q.type === 'choice') {
      if (q.visualHTML) arena.innerHTML = q.visualHTML;
      renderChoiceButtons(q.choices, (val, btn) => evaluateAnswer(val === q.answer, val, btn));
    }

    // 2. Tap-to-count
    else if (q.type === 'count-tap') {
      const wrap = document.createElement('div');
      wrap.className = 'countable-wrap';
      let tappedCounter = 0;
      for (let i = 0; i < q.count; i++) {
        const item = document.createElement('div');
        item.className = 'countable-item';
        item.textContent = q.itemIcon;
        item.onclick = () => {
          SFX.pop();
          if (item.classList.contains('tapped')) {
            item.classList.remove('tapped');
            item.removeAttribute('data-num');
          } else {
            tappedCounter++;
            item.classList.add('tapped');
            item.setAttribute('data-num', tappedCounter);
          }
        };
        wrap.appendChild(item);
      }
      arena.appendChild(wrap);
      const tip = document.createElement('div');
      tip.style.cssText = 'font-size:0.86rem; font-weight:800; color:var(--text-muted);';
      tip.textContent = t('tapToCountTip');
      arena.appendChild(tip);

      renderChoiceButtons(q.choices, (val, btn) => evaluateAnswer(val === q.answer, val, btn));
    }

    // 3. Number line
    else if (q.type === 'number-line') {
      const nl = document.createElement('div');
      nl.className = 'number-line';
      q.nodes.forEach((n, idx) => {
        const node = document.createElement('div');
        node.className = `nl-node ${idx === q.missingIndex ? 'mystery' : ''}`;
        node.id = idx === q.missingIndex ? 'nl-mystery-node' : '';
        node.textContent = idx === q.missingIndex ? '⭐' : n;
        nl.appendChild(node);
      });
      arena.appendChild(nl);

      renderChoiceButtons(q.choices, (val, btn) => {
        if (val === q.answer) {
          const myst = document.getElementById('nl-mystery-node');
          if (myst) myst.textContent = val;
        }
        evaluateAnswer(val === q.answer, val, btn);
      });
    }

    // 4. Part-Part-Whole Bubbles
    else if (q.type === 'bubbles') {
      const eq = document.createElement('div');
      eq.className = 'bubbles-equation';

      q.parts.forEach((pVal, idx) => {
        const isMissing = idx === q.missingIdx;
        const bub = document.createElement('div');
        bub.className = `math-bubble ${isMissing ? 'mystery' : ''}`;
        if (isMissing) {
          bub.id = 'mystery-bubble-el';
          bub.innerHTML = `<span class="bubble-num" style="color:#d97706;">?</span>`;
        } else {
          const dots = state.settings.showHelpers && pVal <= 12
            ? `<div class="bubble-dots">${q.counterIcon.repeat(pVal)}</div>`
            : '';
          bub.innerHTML = `<span class="bubble-num">${pVal}</span>${dots}`;
        }
        eq.appendChild(bub);

        if (idx < q.parts.length - 1) {
          const plus = document.createElement('span');
          plus.style.cssText = 'font-size:1.8rem; font-weight:900; color:var(--secondary);';
          plus.textContent = '+';
          eq.appendChild(plus);
        }
      });

      const eqSign = document.createElement('span');
      eqSign.style.cssText = 'font-size:1.8rem; font-weight:900; color:var(--primary);';
      eqSign.textContent = '=';
      eq.appendChild(eqSign);

      const wholeBub = document.createElement('div');
      wholeBub.className = 'math-bubble whole';
      const wholeDots = state.settings.showHelpers && q.whole <= 12
        ? `<div class="bubble-dots">${q.counterIcon.repeat(q.whole)}</div>`
        : '';
      wholeBub.innerHTML = `<span class="bubble-num">${q.whole}</span>${wholeDots}`;
      eq.appendChild(wholeBub);

      arena.appendChild(eq);
      renderChoiceButtons(q.choices, (val, btn) => {
        if (val === q.answer) {
          const mb = document.getElementById('mystery-bubble-el');
          if (mb) mb.innerHTML = `<span class="bubble-num" style="color:#059669;">${val}</span>`;
        }
        evaluateAnswer(val === q.answer, val, btn);
      }, true);
    }

    // 5. Order numbers smallest to largest
    else if (q.type === 'order') {
      const sorted = [...q.numbers].sort((a, b) => a - b);
      let picked = [];

      const slots = document.createElement('div');
      slots.style.cssText = 'display:flex; gap:10px; flex-wrap:wrap; justify-content:center; min-height:58px; align-items:center;';
      const updateSlots = () => {
        if (picked.length === 0) {
          slots.innerHTML = `<span style="color:var(--text-muted); font-weight:800;">${t('orderTapInstruction')}</span>`;
        } else {
          slots.innerHTML = picked
            .map((n) => `<span style="background:var(--primary); color:#fff; font-size:1.5rem; font-weight:900; padding:8px 16px; border-radius:14px;">${n}</span>`)
            .join('');
        }
      };
      updateSlots();
      arena.appendChild(slots);

      const grid = document.createElement('div');
      grid.className = 'choices-grid keypad-mode';
      q.numbers.forEach((num) => {
        const btn = document.createElement('button');
        btn.className = 'choice-btn';
        btn.textContent = num;
        btn.onclick = () => {
          if (session.lockInput || btn.disabled) return;
          const expected = sorted[picked.length];
          if (num === expected) {
            SFX.pop();
            picked.push(num);
            btn.disabled = true;
            btn.style.opacity = '0.32';
            updateSlots();
            if (picked.length === sorted.length) {
              evaluateAnswer(true, picked.join(','), btn);
            }
          } else {
            evaluateAnswer(false, `${num} (ur ordning)`, btn);
          }
        };
        grid.appendChild(btn);
      });
      controls.appendChild(grid);
    }

    // 6. Coin payment wallet
    else if (q.type === 'coin-pay') {
      const selected = new Set();
      const statusBox = document.createElement('div');
      statusBox.style.cssText = 'font-size:1.45rem; font-weight:900;';
      const renderSum = () => {
        let sum = 0;
        selected.forEach((idx) => (sum += q.coins[idx]));
        statusBox.innerHTML = `${q.toy} <strong>${q.target} ${q.unit}</strong> &nbsp;|&nbsp; <span style="color:var(--primary);">${sum} ${q.unit}</span>`;
        return sum;
      };
      renderSum();
      arena.appendChild(statusBox);

      const coinsGrid = document.createElement('div');
      coinsGrid.style.cssText = 'display:flex; gap:10px; flex-wrap:wrap; justify-content:center;';
      q.coins.forEach((val, idx) => {
        const btn = document.createElement('button');
        btn.className = 'choice-btn';
        btn.style.padding = '8px 12px';
        btn.innerHTML = Visuals.coinSVG(val, state.settings.lang, 54);
        btn.onclick = () => {
          if (session.lockInput) return;
          SFX.pop();
          if (selected.has(idx)) {
            selected.delete(idx);
            btn.classList.remove('selected');
          } else {
            selected.add(idx);
            btn.classList.add('selected');
          }
          renderSum();
        };
        coinsGrid.appendChild(btn);
      });
      arena.appendChild(coinsGrid);

      const payBtn = document.createElement('button');
      payBtn.className = 'btn-kid btn-mint';
      payBtn.style.cssText = 'width:100%; min-height:60px; font-size:1.2rem;';
      payBtn.textContent = t('payNowBtn');
      payBtn.onclick = () => {
        const sum = renderSum();
        evaluateAnswer(sum === q.target, `${sum} ${q.unit}`, payBtn);
      };
      controls.appendChild(payBtn);
    }

    // 7. Interactive Symmetry Grid
    else if (q.type === 'symmetry') {
      const userGrid = Array.from({ length: q.rows }, () => [0, 0, 0]);
      const gridEl = document.createElement('div');
      gridEl.className = 'sym-grid';

      for (let r = 0; r < q.rows; r++) {
        for (let c = 0; c < 6; c++) {
          const cell = document.createElement('div');
          cell.className = `sym-cell ${c === 2 ? 'mirror-divider' : ''}`;
          if (c < 3) {
            if (q.pattern[r][c] === 1) cell.style.background = q.color;
            cell.style.cursor = 'default';
          } else {
            const rc = c - 3;
            cell.onclick = () => {
              if (session.lockInput) return;
              SFX.pop();
              userGrid[r][rc] = userGrid[r][rc] ? 0 : 1;
              cell.style.background = userGrid[r][rc] ? q.color : '#ffffff';
            };
          }
          gridEl.appendChild(cell);
        }
      }
      arena.appendChild(gridEl);

      const checkBtn = document.createElement('button');
      checkBtn.className = 'btn-kid btn-mint';
      checkBtn.style.cssText = 'width:100%; min-height:60px; font-size:1.15rem;';
      checkBtn.textContent = t('checkSymmetryBtn');
      checkBtn.onclick = () => {
        let ok = true;
        for (let r = 0; r < q.rows; r++) {
          if (
            userGrid[r][0] !== q.pattern[r][2] ||
            userGrid[r][1] !== q.pattern[r][1] ||
            userGrid[r][2] !== q.pattern[r][0]
          ) {
            ok = false;
          }
        }
        evaluateAnswer(ok, ok ? 'MIRROR_OK' : 'Spegelfel / Mismatch', checkBtn);
      };
      controls.appendChild(checkBtn);
    }
  }

  function renderChoiceButtons(choices, onSelect, keypadStyle = false) {
    const controls = document.getElementById('answer-controls');
    const grid = document.createElement('div');
    grid.className = `choices-grid ${keypadStyle || choices.length > 4 ? 'keypad-mode' : ''}`;
    choices.forEach((choice) => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.textContent = choice;
      btn.onclick = () => onSelect(choice, btn);
      grid.appendChild(btn);
    });
    controls.appendChild(grid);
  }

  // --------------------------------------------------------------------------
  // ANSWER EVALUATION, STREAKS, ANALYTICS LOGGING & REWARDS
  // --------------------------------------------------------------------------
  function evaluateAnswer(isCorrect, givenValue, btnEl) {
    if (session.lockInput) return;
    const q = session.currentQ;
    const st = state.skillStats[q.worldId];

    if (isCorrect) {
      session.lockInput = true;
      const elapsedMs = Math.min(60000, Math.max(400, Date.now() - session.questionStartedAtMs));

      // Record per-skill statistics
      st.attempts += 1;
      st.totalTimeMs += elapsedMs;
      st.lastPlayedAt = new Date().toISOString();
      if (session.hintUsedOnCurrent) st.hintsUsed += 1;
      if (session.firstAttemptOnCurrent) {
        st.firstTryCorrect += 1;
        session.firstTryCorrectCount += 1;
      }

      // Streaks & rewards
      if (session.firstAttemptOnCurrent) {
        state.player.currentStreak += 1;
      }
      if (state.player.currentStreak > state.player.bestStreak) {
        state.player.bestStreak = state.player.currentStreak;
      }
      if (state.player.currentStreak > state.daily.maxStreakToday) {
        state.daily.maxStreakToday = state.player.currentStreak;
      }

      const streak = state.player.currentStreak;
      let earnedStars = session.firstAttemptOnCurrent ? 2 : 1;
      let streakBonus = 0;
      if (session.firstAttemptOnCurrent && streak > 0 && streak % 5 === 0) {
        streakBonus = 5;
        Visuals.launchConfetti(45);
      } else if (session.firstAttemptOnCurrent && streak === 3) {
        streakBonus = 2;
      }

      state.player.stars += earnedStars + streakBonus;
      state.player.xp += (earnedStars + streakBonus) * 5;
      state.player.totalSolved += 1;

      // Daily tracking
      state.daily.solvedToday += 1;
      if (!state.daily.worldsToday.includes(q.worldId)) {
        state.daily.worldsToday.push(q.worldId);
      }
      const dayKey = todayStr();
      if (!state.dailyActivity[dayKey]) {
        state.dailyActivity[dayKey] = { solved: 0, correctFirst: 0, seconds: 0 };
      }
      state.dailyActivity[dayKey].solved += 1;
      if (session.firstAttemptOnCurrent) state.dailyActivity[dayKey].correctFirst += 1;
      state.dailyActivity[dayKey].seconds += Math.round(elapsedMs / 1000);

      // Milestone trophies
      if (state.player.bestStreak >= 5) unlockSticker('ach_streak5');
      if (state.player.bestStreak >= 10) unlockSticker('ach_streak10');
      if (state.player.totalSolved >= 25) unlockSticker('ach_solved25');
      if (state.player.totalSolved >= 100) unlockSticker('ach_solved100');

      saveState();
      updateHUD();

      SFX.correct(streak);
      if (btnEl) btnEl.classList.add('correct-anim');

      const praises = t('praises');
      const praiseText = streakBonus > 0
        ? t('streakBonusMsg')(streak, streakBonus)
        : praises[Math.floor(Math.random() * praises.length)];
      showFeedback(true, praiseText);

      setTimeout(() => {
        session.index += 1;
        if (session.index < session.totalQuestions) {
          nextQuestion();
        } else {
          finishSession();
        }
      }, 1050);
    } else {
      // Wrong attempt
      if (session.firstAttemptOnCurrent) {
        session.firstAttemptOnCurrent = false;
        session.hadPerfectRound = false;
        state.player.currentStreak = 0;

        // Log diagnostic mistake for parent analysis
        state.mistakes.unshift({
          timestamp: new Date().toISOString(),
          worldId: q.worldId,
          prompt: q.prompt,
          givenAnswer: String(givenValue),
          correctAnswer: String(q.answer)
        });
        if (state.mistakes.length > 40) state.mistakes.pop();
        saveState();
        updateHUD();
      }

      SFX.retry();
      if (btnEl) {
        btnEl.classList.add('wrong-anim');
        setTimeout(() => btnEl.classList.remove('wrong-anim'), 360);
      }
      showFeedback(false, t('gentleRetryMsg'));

      const drawer = document.getElementById('trick-drawer');
      if (!drawer.classList.contains('open')) {
        openTrickDrawer();
      } else {
        revealNextTrickStep(true);
      }
    }
  }

  function showFeedback(ok, msg) {
    const fb = document.getElementById('feedback-banner');
    fb.className = `feedback-banner ${ok ? 'ok' : 'retry'}`;
    fb.textContent = msg;
  }

  function unlockSticker(stickerId) {
    if (!state.player.unlockedStickers.includes(stickerId)) {
      state.player.unlockedStickers.push(stickerId);
      return true;
    }
    return false;
  }

  function finishSession() {
    session.active = false;
    SFX.fanfare();
    Visuals.launchConfetti(90);

    const durationSec = Math.max(1, Math.round((Date.now() - session.startedAtMs) / 1000));
    state.player.totalPracticeSec += durationSec;

    const ratio = session.firstTryCorrectCount / session.totalQuestions;
    const earnedRoundStars = ratio >= 0.9 ? 3 : ratio >= 0.65 ? 2 : 1;

    let newlyUnlockedStickerObj = null;
    if (session.mode === 'world' && session.worldId) {
      const w = WORLDS.find((x) => x.id === session.worldId);
      const st = state.skillStats[session.worldId];
      st.bestStars = Math.max(st.bestStars || 0, earnedRoundStars);
      if (w && unlockSticker(w.stickerId)) {
        newlyUnlockedStickerObj = STICKERS.find((s) => s.id === w.stickerId);
      }
    }

    if (session.hadPerfectRound) {
      unlockSticker('ach_perfect');
    }

    const playedWorldsCount = WORLDS.filter((w) => state.skillStats[w.id].attempts > 0).length;
    if (playedWorldsCount >= 6) unlockSticker('ach_explorer');
    if (playedWorldsCount >= 12) unlockSticker('ach_master');

    const recId = `ses_${Date.now()}`;
    session.lastSessionRecordId = recId;
    state.sessions.unshift({
      id: recId,
      timestamp: new Date().toISOString(),
      mode: session.mode,
      title: session.title,
      worldId: session.worldId,
      difficulty: state.settings.difficulty,
      total: session.totalQuestions,
      firstTryCorrect: session.firstTryCorrectCount,
      durationSec,
      reflection: 'confident'
    });
    if (state.sessions.length > 60) state.sessions.pop();

    saveState();
    updateHUD();

    document.getElementById('stage-progress-fill').style.width = '100%';
    document.getElementById('complete-heading').textContent = t('completeGreat');
    document.getElementById('complete-summary').textContent = t('completeSummary')(
      session.firstTryCorrectCount,
      session.totalQuestions,
      durationSec
    );
    document.getElementById('complete-stars-row').textContent =
      '⭐'.repeat(earnedRoundStars) + '☆'.repeat(3 - earnedRoundStars);

    const unlockBanner = document.getElementById('complete-sticker-unlock');
    if (newlyUnlockedStickerObj) {
      unlockBanner.style.display = 'block';
      document.getElementById('complete-sticker-emoji').textContent = newlyUnlockedStickerObj.emoji;
      document.getElementById('complete-sticker-name').textContent = newlyUnlockedStickerObj[state.settings.lang];
    } else {
      unlockBanner.style.display = 'none';
    }

    document.querySelectorAll('.reflect-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-ref') === 'confident');
    });

    switchView('view-complete');
  }

  function setSessionReflection(refVal, btnEl) {
    SFX.pop();
    document.querySelectorAll('.reflect-btn').forEach((b) => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');
    const rec = state.sessions.find((s) => s.id === session.lastSessionRecordId);
    if (rec) {
      rec.reflection = refVal;
      saveState();
    }
  }

  // --------------------------------------------------------------------------
  // STEP-BY-STEP VISUAL TRICK DRAWER
  // --------------------------------------------------------------------------
  function openTrickDrawer() {
    if (!session.currentQ) return;
    SFX.pop();
    session.hintUsedOnCurrent = true;
    const trick = session.currentQ.trick;
    document.getElementById('trick-title-text').textContent = `💡 ${trick.title}`;
    document.getElementById('trick-visual-slot').innerHTML = trick.visualHTML || '';

    const stepsSlot = document.getElementById('trick-steps-slot');
    stepsSlot.innerHTML = '';
    session.trickStepIdx = 0;

    document.getElementById('trick-drawer').classList.add('open');
    revealNextTrickStep(true);
  }

  function revealNextTrickStep(silent = false) {
    if (!session.currentQ) return;
    if (!silent) SFX.pop();
    const steps = session.currentQ.trick.steps || [];
    const slot = document.getElementById('trick-steps-slot');

    if (session.trickStepIdx < steps.length) {
      const div = document.createElement('div');
      div.className = 'trick-step';
      div.innerHTML = `<span class="step-num">${session.trickStepIdx + 1}</span><span>${steps[session.trickStepIdx]}</span>`;
      slot.appendChild(div);
      session.trickStepIdx += 1;
    }

    const nextBtn = document.getElementById('next-trick-btn');
    nextBtn.style.display = session.trickStepIdx < steps.length ? 'inline-flex' : 'none';
  }

  function closeTrickDrawer(silent = false) {
    if (!silent) SFX.click();
    const drawer = document.getElementById('trick-drawer');
    if (drawer) drawer.classList.remove('open');
  }

  // --------------------------------------------------------------------------
  // PARENT ANALYTICS & DIAGNOSTICS DASHBOARD
  // --------------------------------------------------------------------------
  function showParentDashboard() {
    SFX.click();
    session.active = false;
    renderParentDashboard();
    switchView('view-parent');
  }

  function renderParentDashboard() {
    const lang = state.settings.lang;
    const heroName = state.settings.childName.trim() || t('defaultHeroName');
    document.getElementById('parent-profile-subtitle').textContent =
      lang === 'sv'
        ? `Spelare: ${heroName} • All data sparas tryggt lokalt på enheten`
        : `Player: ${heroName} • All statistics stored privately on this device`;

    // Aggregate totals
    let totalAttempts = 0;
    let totalFirstCorrect = 0;
    let totalTimeMs = 0;
    WORLDS.forEach((w) => {
      const st = state.skillStats[w.id];
      totalAttempts += st.attempts;
      totalFirstCorrect += st.firstTryCorrect;
      totalTimeMs += st.totalTimeMs;
    });

    const overallAcc = totalAttempts > 0 ? `${Math.round((totalFirstCorrect / totalAttempts) * 100)}%` : '—';
    const avgSec = totalAttempts > 0 ? `${(totalTimeMs / totalAttempts / 1000).toFixed(1)}s` : '—';
    const mins = Math.max(0, Math.round(state.player.totalPracticeSec / 60));

    const kpis = [
      { label: t('kpiSolved'), val: totalAttempts },
      { label: t('kpiAccuracy'), val: overallAcc },
      { label: t('kpiAvgSpeed'), val: avgSec },
      { label: t('kpiBestStreak'), val: `🔥 ${state.player.bestStreak}` },
      { label: t('kpiPracticeTime'), val: `${mins} min` },
      { label: t('kpiSessions'), val: state.sessions.length }
    ];
    document.getElementById('parent-kpi-grid').innerHTML = kpis
      .map(
        (k) => `<div class="kpi-card">
          <div class="kpi-label">${k.label}</div>
          <div class="kpi-value">${k.val}</div>
        </div>`
      )
      .join('');

    // Strengths & Areas for Improvement
    const analyzed = WORLDS.map((w) => {
      const st = state.skillStats[w.id];
      const acc = st.attempts > 0 ? (st.firstTryCorrect / st.attempts) * 100 : null;
      const avgT = st.attempts > 0 ? st.totalTimeMs / st.attempts / 1000 : null;
      const hintRate = st.attempts > 0 ? st.hintsUsed / st.attempts : 0;
      return { world: w, st, acc, avgT, hintRate };
    });

    const strengths = analyzed
      .filter((x) => x.st.attempts >= 3 && x.acc >= 80)
      .sort((a, b) => b.acc - a.acc);

    const improvements = analyzed
      .filter((x) => x.st.attempts >= 2 && (x.acc < 80 || x.hintRate > 0.4 || x.avgT > 16))
      .sort((a, b) => a.acc - b.acc);

    const strEl = document.getElementById('parent-strengths-list');
    if (strengths.length === 0) {
      strEl.innerHTML = `<p style="color:var(--text-muted); font-weight:700;">${t('noDataYet')}</p>`;
    } else {
      strEl.innerHTML = strengths
        .slice(0, 4)
        .map(
          (x) => `<div class="insight-item strength">
            <strong>${x.world.icon} ${x.world[lang].title}</strong> — <strong>${Math.round(x.acc)}%</strong> (${x.st.firstTryCorrect}/${x.st.attempts})
            <div style="font-size:0.82rem; color:#047857; margin-top:2px;">Snittid / Avg: ${x.avgT.toFixed(1)}s</div>
          </div>`
        )
        .join('');
    }

    const impEl = document.getElementById('parent-improvements-list');
    if (improvements.length === 0) {
      const unplayed = analyzed.filter((x) => x.st.attempts === 0).slice(0, 2);
      impEl.innerHTML = unplayed.length
        ? unplayed
            .map(
              (x) => `<div class="insight-item improve">
                <strong>${x.world.icon} ${x.world[lang].title}</strong> (${t('notStartedBadge')})
                <div style="font-size:0.84rem; margin-top:4px;">💡 ${x.world[lang].parentTip}</div>
              </div>`
            )
            .join('')
        : `<p style="color:#047857; font-weight:800;">🌟 All practiced areas are above 80% accuracy!</p>`;
    } else {
      impEl.innerHTML = improvements
        .slice(0, 4)
        .map(
          (x) => `<div class="insight-item improve">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <strong>${x.world.icon} ${x.world[lang].title} — ${Math.round(x.acc)}%</strong>
              <button class="btn-kid btn-gold" style="min-height:30px; padding:3px 10px; font-size:0.78rem;" onclick="App.startWorld('${x.world.id}')">${t('practiceBtn')}</button>
            </div>
            <div style="font-size:0.84rem; margin-top:4px; color:#78350f;">💡 ${x.world[lang].parentTip}</div>
          </div>`
        )
        .join('');
    }

    // 7-Day Activity Bar Chart
    const weekEl = document.getElementById('parent-week-chart');
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const label = d.toLocaleDateString(lang === 'sv' ? 'sv-SE' : 'en-US', { weekday: 'short' }).slice(0, 3);
      const solved = state.dailyActivity[key] ? state.dailyActivity[key].solved : 0;
      days.push({ label, solved });
    }
    const maxDaySolved = Math.max(10, ...days.map((d) => d.solved));
    weekEl.innerHTML = days
      .map((d) => {
        const pct = Math.max(6, Math.round((d.solved / maxDaySolved) * 85));
        return `<div class="day-col">
          <span style="font-size:0.75rem; font-weight:900;">${d.solved}</span>
          <div class="day-bar" style="height:${pct}px;"></div>
          <span style="font-size:0.75rem; color:var(--text-muted); font-weight:800;">${d.label}</span>
        </div>`;
      })
      .join('');

    // Skill Breakdown Matrix
    const tbody = document.getElementById('parent-skills-tbody');
    tbody.innerHTML = analyzed
      .map((x) => {
        const accRound = x.acc !== null ? Math.round(x.acc) : 0;
        const barColor = x.acc === null ? '#cbd5e1' : accRound >= 80 ? '#10b981' : accRound >= 60 ? '#f59e0b' : '#f43f5e';
        const statusLabel =
          x.st.attempts === 0
            ? t('notStartedBadge')
            : accRound >= 80
            ? t('masteredBadge')
            : accRound >= 65
            ? t('developingBadge')
            : t('needsPracticeBadge');

        return `<tr>
          <td><strong>${x.world.icon} ${x.world[lang].title}</strong></td>
          <td>${x.st.attempts}</td>
          <td>
            <div class="acc-bar-track"><div class="acc-bar-fill" style="width:${accRound}%; background:${barColor};"></div></div>
            <strong>${x.acc !== null ? `${accRound}%` : '—'}</strong>
          </td>
          <td>${x.avgT !== null ? `${x.avgT.toFixed(1)}s` : '—'}</td>
          <td>${x.st.hintsUsed}</td>
          <td><strong>${statusLabel}</strong></td>
          <td>
            <button class="btn-kid btn-soft" style="min-height:32px; padding:4px 10px; font-size:0.8rem;" onclick="App.startWorld('${x.world.id}')">
              ${t('practiceBtn')}
            </button>
          </td>
        </tr>`;
      })
      .join('');

    // Mistakes Log
    const misEl = document.getElementById('parent-mistakes-list');
    if (state.mistakes.length === 0) {
      misEl.innerHTML = `<p style="color:var(--text-muted); font-weight:700;">${t('noMistakesYet')}</p>`;
    } else {
      misEl.innerHTML = state.mistakes
        .slice(0, 20)
        .map((m) => {
          const w = WORLDS.find((x) => x.id === m.worldId);
          const timeStr = new Date(m.timestamp).toLocaleString(lang === 'sv' ? 'sv-SE' : 'en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          });
          return `<div style="border-bottom:1px solid #e2e8f0; padding:8px 4px; font-size:0.88rem;">
            <div style="display:flex; justify-content:space-between; color:var(--text-muted); font-size:0.78rem;">
              <span>${w ? `${w.icon} ${w[lang].title}` : m.worldId}</span>
              <span>${timeStr}</span>
            </div>
            <div style="font-weight:800; margin:2px 0;">${m.prompt}</div>
            <div>
              <span style="color:#be123c; font-weight:800;">❌ ${t('yourAnswer')}: ${m.givenAnswer}</span> &nbsp;•&nbsp;
              <span style="color:#047857; font-weight:800;">✅ ${t('correctWas')}: ${m.correctAnswer}</span>
            </div>
          </div>`;
        })
        .join('');
    }

    // Recent Sessions Log
    const sesEl = document.getElementById('parent-sessions-list');
    if (state.sessions.length === 0) {
      sesEl.innerHTML = `<p style="color:var(--text-muted); font-weight:700;">${t('noDataYet')}</p>`;
    } else {
      const refIcons = { unsure: '🤔', good: '😊', confident: '🤩' };
      sesEl.innerHTML = state.sessions
        .slice(0, 20)
        .map((s) => {
          const pct = Math.round((s.firstTryCorrect / s.total) * 100);
          const dt = new Date(s.timestamp).toLocaleString(lang === 'sv' ? 'sv-SE' : 'en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          });
          return `<div style="border-bottom:1px solid #e2e8f0; padding:8px 4px; font-size:0.88rem; display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <div>
              <strong>${s.title}</strong>
              <div style="font-size:0.78rem; color:var(--text-muted);">${dt} • ${s.durationSec}s</div>
            </div>
            <div style="text-align:right; font-weight:900;">
              <span>${s.firstTryCorrect}/${s.total} (${pct}%)</span>
              <span title="Self-reflection" style="font-size:1.2rem; margin-left:6px;">${refIcons[s.reflection] || '🤩'}</span>
            </div>
          </div>`;
        })
        .join('');
    }
  }

  function exportJSON() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    triggerDownload(blob, `mattemagik-stats-${todayStr()}.json`);
  }

  function exportCSV() {
    const lang = state.settings.lang;
    const rows = [['Skill_ID', 'Skill_Name', 'Attempts', 'First_Try_Correct', 'Accuracy_Pct', 'Avg_Seconds', 'Hints_Used']];
    WORLDS.forEach((w) => {
      const st = state.skillStats[w.id];
      const acc = st.attempts > 0 ? Math.round((st.firstTryCorrect / st.attempts) * 100) : 0;
      const avgS = st.attempts > 0 ? (st.totalTimeMs / st.attempts / 1000).toFixed(2) : '0';
      rows.push([w.id, `"${w[lang].title}"`, st.attempts, st.firstTryCorrect, acc, avgS, st.hintsUsed]);
    });
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    triggerDownload(blob, `mattemagik-skills-${todayStr()}.csv`);
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function requestResetStats() {
    const a = Math.floor(Math.random() * 4) + 6; // 6..9
    const b = Math.floor(Math.random() * 4) + 6; // 6..9
    adultGateExpected = a * b;
    document.getElementById('adult-gate-question').textContent = `${a} × ${b} = ?`;
    document.getElementById('adult-gate-input').value = '';
    document.getElementById('adult-gate-modal').classList.add('open');
  }

  function confirmResetStats() {
    const val = Number(document.getElementById('adult-gate-input').value);
    if (val === adultGateExpected) {
      const keepSettings = { ...state.settings };
      state = createInitialState();
      state.settings = keepSettings;
      saveState();
      closeModal('adult-gate-modal');
      updateHUD();
      renderParentDashboard();
    } else {
      SFX.retry();
      document.getElementById('adult-gate-input').value = '';
    }
  }

  // --------------------------------------------------------------------------
  // INTERACTIVE MATH TOOLBOX, STICKERS & SETTINGS MODALS
  // --------------------------------------------------------------------------
  function openToolbox() {
    SFX.pop();
    switchTool('frames');
    document.getElementById('toolbox-modal').classList.add('open');
  }

  function switchTool(toolKey) {
    SFX.click();
    document.querySelectorAll('#toolbox-tabs .seg-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-tool') === toolKey);
    });
    const box = document.getElementById('toolbox-content');
    const sv = state.settings.lang === 'sv';

    if (toolKey === 'frames') {
      const n = toolState.frameFilled;
      const comp = 10 - n;
      let cells = '';
      for (let i = 0; i < 10; i++) {
        const filled = i < n;
        cells += `<button class="tf-cell" style="cursor:pointer; border-color:${filled ? 'var(--primary)' : '#cbd5e1'};"
          onclick="App.setToolFrame(${i + 1 === n ? i : i + 1})">${filled ? '🩷' : '💙'}</button>`;
      }
      box.innerHTML = `
        <div style="text-align:center;">
          <p style="font-weight:800; margin-top:0;">${sv ? 'Tryck i rutorna för att utforska Tiokompisar!' : 'Tap squares to explore Number Bonds to 10!'}</p>
          <div class="ten-frame" style="margin:0 auto;">${cells}</div>
          <div style="font-size:1.8rem; font-weight:900; margin-top:12px;">
            <span style="color:#ec4899;">${n} 🩷</span> + <span style="color:#0284c7;">${comp} 💙</span> = 10
          </div>
        </div>`;
    } else if (toolKey === 'scale') {
      const lSum = toolState.scaleLA + toolState.scaleLB;
      const rSum = toolState.scaleRA + toolState.scaleRB;
      box.innerHTML = `
        <div style="text-align:center;">
          ${Visuals.balanceScaleSVG(`${toolState.scaleLA} + ${toolState.scaleLB}`, lSum, `${toolState.scaleRA} + ${toolState.scaleRB}`, rSum, false, state.settings.lang)}
          <div style="display:flex; justify-content:space-around; flex-wrap:wrap; gap:12px; margin-top:10px;">
            <div style="background:var(--surface-soft); padding:10px 14px; border-radius:14px;">
              <strong>${sv ? 'Vänster skål' : 'Left Pan'} (${lSum})</strong>
              <div style="display:flex; gap:6px; margin-top:6px; justify-content:center;">
                <button class="btn-kid btn-soft" onclick="App.adjScale('scaleLA', -1)">−</button>
                <span style="font-weight:900; padding:8px;">${toolState.scaleLA}</span>
                <button class="btn-kid btn-soft" onclick="App.adjScale('scaleLA', 1)">+</button>
                <span style="padding:8px; font-weight:900;">+</span>
                <button class="btn-kid btn-soft" onclick="App.adjScale('scaleLB', -1)">−</button>
                <span style="font-weight:900; padding:8px;">${toolState.scaleLB}</span>
                <button class="btn-kid btn-soft" onclick="App.adjScale('scaleLB', 1)">+</button>
              </div>
            </div>
            <div style="background:var(--surface-soft); padding:10px 14px; border-radius:14px;">
              <strong>${sv ? 'Höger skål' : 'Right Pan'} (${rSum})</strong>
              <div style="display:flex; gap:6px; margin-top:6px; justify-content:center;">
                <button class="btn-kid btn-soft" onclick="App.adjScale('scaleRA', -1)">−</button>
                <span style="font-weight:900; padding:8px;">${toolState.scaleRA}</span>
                <button class="btn-kid btn-soft" onclick="App.adjScale('scaleRA', 1)">+</button>
                <span style="padding:8px; font-weight:900;">+</span>
                <button class="btn-kid btn-soft" onclick="App.adjScale('scaleRB', -1)">−</button>
                <span style="font-weight:900; padding:8px;">${toolState.scaleRB}</span>
                <button class="btn-kid btn-soft" onclick="App.adjScale('scaleRB', 1)">+</button>
              </div>
            </div>
          </div>
        </div>`;
    } else if (toolKey === 'clock') {
      const h = toolState.clockH;
      const m = toolState.clockM;
      const nextH = h === 12 ? 1 : h + 1;
      const svLabel = m === 0 ? `Klockan ${h}` : m === 30 ? `Halv ${nextH} (${h}:30)` : m === 15 ? `Kvart över ${h}` : `Kvart i ${nextH}`;
      const enLabel = m === 0 ? `${h} o'clock` : m === 30 ? `Half past ${h} (${h}:30)` : m === 15 ? `Quarter past ${h}` : `Quarter to ${nextH}`;
      box.innerHTML = `
        <div style="text-align:center;">
          ${Visuals.clockSVG(h, m, toolState.clockRoman, 175)}
          <div style="font-size:1.4rem; font-weight:900; margin:8px 0;">${sv ? svLabel : enLabel}</div>
          <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
            <button class="btn-kid btn-soft" onclick="App.stepClock(-30)">−30 min</button>
            <button class="btn-kid btn-primary" onclick="App.stepClock(15)">+15 min</button>
            <button class="btn-kid btn-mint" onclick="App.stepClock(30)">+30 min</button>
            <button class="btn-kid btn-sky" onclick="App.stepClock(60)">+1 h</button>
            <button class="btn-kid btn-gold" onclick="App.toggleClockRoman()">I • V • X</button>
          </div>
        </div>`;
    } else {
      let cards = '';
      for (let i = 1; i <= 12; i++) {
        const even = i % 2 === 0;
        cards += `<div style="background:${even ? '#dcfce7' : '#ffe4e6'}; border:2px solid ${even ? '#10b981' : '#f43f5e'}; border-radius:14px; padding:8px; text-align:center;">
          <div style="font-size:1.35rem; font-weight:900;">${i}</div>
          <div style="font-size:0.8rem; font-weight:800;">${even ? (sv ? 'Jämnt' : 'Even') : (sv ? 'Udda' : 'Odd')}</div>
        </div>`;
      }
      box.innerHTML = `<div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(82px, 1fr)); gap:8px;">${cards}</div>`;
    }
  }

  function setToolFrame(val) {
    toolState.frameFilled = Math.max(0, Math.min(10, val));
    switchTool('frames');
  }

  function adjScale(field, delta) {
    toolState[field] = Math.max(0, Math.min(10, toolState[field] + delta));
    switchTool('scale');
  }

  function stepClock(deltaMin) {
    let total = (toolState.clockH % 12) * 60 + toolState.clockM + deltaMin;
    if (total < 0) total += 720;
    total %= 720;
    const h = Math.floor(total / 60);
    toolState.clockH = h === 0 ? 12 : h;
    toolState.clockM = total % 60;
    switchTool('clock');
  }

  function toggleClockRoman() {
    toolState.clockRoman = !toolState.clockRoman;
    switchTool('clock');
  }

  function openStickers() {
    SFX.pop();
    const lang = state.settings.lang;
    const grid = document.getElementById('stickers-grid');
    grid.innerHTML = STICKERS.map((s) => {
      const unlocked = state.player.unlockedStickers.includes(s.id);
      return `<div class="sticker-card ${unlocked ? '' : 'locked'}">
        <div style="font-size:2.5rem;">${unlocked ? s.emoji : '🔒'}</div>
        <div style="font-weight:900; font-size:0.88rem; margin-top:4px;">${s[lang]}</div>
      </div>`;
    }).join('');
    document.getElementById('stickers-modal').classList.add('open');
  }

  function openSettings() {
    SFX.pop();
    document.getElementById('setting-child-name').value = state.settings.childName || '';
    document.getElementById('setting-sfx-toggle').checked = state.settings.sfx;
    document.getElementById('setting-music-toggle').checked = state.settings.music;
    document.getElementById('setting-voice-toggle').checked = state.settings.autoVoice;
    document.getElementById('setting-round-length').value = String(state.settings.roundLength);
    populateVoicesDropdown();
    document.getElementById('settings-modal').classList.add('open');
  }

  function populateVoicesDropdown() {
    const sel = document.getElementById('setting-voice-select');
    if (!sel) return;
    const voices = Speech.getVoicesForLang(state.settings.lang);
    sel.innerHTML = '';
    if (voices.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = state.settings.lang === 'sv' ? 'Systemets svenska röst' : 'System English Voice';
      sel.appendChild(opt);
      return;
    }
    voices.forEach((v) => {
      const opt = document.createElement('option');
      opt.value = v.voiceURI;
      opt.textContent = `${v.name} (${v.lang})`;
      if (v.voiceURI === state.settings.voiceURI) opt.selected = true;
      sel.appendChild(opt);
    });
  }

  function closeModal(id) {
    SFX.click();
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
  }

  function closeModalOnBackdrop(e, id) {
    if (e.target.id === id) closeModal(id);
  }

  // --------------------------------------------------------------------------
  // SETTINGS & GLOBAL CONTROLS
  // --------------------------------------------------------------------------
  function toggleLanguage() {
    SFX.pop();
    state.settings.lang = state.settings.lang === 'sv' ? 'en' : 'sv';
    saveState();
    applyTranslations();
    if (session.active) {
      // Regenerate question in the newly selected language seamlessly
      nextQuestion();
    } else if (document.getElementById('view-parent').classList.contains('active')) {
      renderParentDashboard();
    } else {
      renderHome();
    }
  }

  function setDifficulty(diff) {
    SFX.pop();
    state.settings.difficulty = Number(diff);
    saveState();
    updateHUD();
  }

  function setTheme(theme) {
    SFX.pop();
    state.settings.theme = theme;
    saveState();
    applyTheme();
  }

  function toggleVisualHelpers() {
    SFX.pop();
    state.settings.showHelpers = !state.settings.showHelpers;
    saveState();
    if (session.active && session.currentQ) renderCurrentQuestion();
  }

  function speakCurrentQuestion() {
    if (session.currentQ) {
      Speech.speak(session.currentQ.speech || session.currentQ.prompt, state.settings.lang, true);
    }
  }

  function saveChildName() {
    state.settings.childName = document.getElementById('setting-child-name').value.trim();
    saveState();
    applyTranslations();
    SFX.correct(1);
  }

  function toggleSfx(val) {
    state.settings.sfx = Boolean(val);
    SFX.setEnabled(val);
    saveState();
  }

  function toggleMusic(val) {
    state.settings.music = Boolean(val);
    SFX.setMusic(val);
    saveState();
  }

  function toggleAutoVoice(val) {
    state.settings.autoVoice = Boolean(val);
    Speech.setAutoRead(val);
    saveState();
  }

  function onVoiceChange(uri) {
    state.settings.voiceURI = uri;
    Speech.setVoiceURI(uri);
    saveState();
  }

  function testSpeech() {
    Speech.speak(t('testSpeechSample'), state.settings.lang, true);
  }

  function setRoundLength(val) {
    state.settings.roundLength = Number(val) || 8;
    saveState();
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  // --------------------------------------------------------------------------
  // PWA INSTALLATION & OFFLINE SERVICE WORKER
  // --------------------------------------------------------------------------
  function initPWA() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      const btn = document.getElementById('install-pwa-btn');
      if (btn) btn.style.display = 'inline-flex';
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      const btn = document.getElementById('install-pwa-btn');
      if (btn) btn.style.display = 'none';
    });
  }

  async function installPWA() {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice.catch(() => {});
    deferredInstallPrompt = null;
    document.getElementById('install-pwa-btn').style.display = 'none';
  }

  function init() {
    loadState();
    SFX.setEnabled(state.settings.sfx);
    SFX.setMusic(state.settings.music);
    Speech.setAutoRead(state.settings.autoVoice);
    Speech.setVoiceURI(state.settings.voiceURI);

    if (window.speechSynthesis && speechSynthesis.onvoiceschanged !== undefined) {
      speechSynthesis.onvoiceschanged = populateVoicesDropdown;
    }

    applyTheme();
    applyTranslations();
    renderHome();
    initPWA();
  }

  window.addEventListener('DOMContentLoaded', init);

  return {
    showHome,
    startWorld,
    startSmartMix,
    startDailyBlitz,
    startWeaknessPractice,
    replayLastSession,
    quitSessionToHome,
    openTrickDrawer,
    revealNextTrickStep,
    closeTrickDrawer,
    setSessionReflection,
    showParentDashboard,
    exportCSV,
    exportJSON,
    requestResetStats,
    confirmResetStats,
    openToolbox,
    switchTool,
    setToolFrame,
    adjScale,
    stepClock,
    toggleClockRoman,
    openStickers,
    openSettings,
    closeModal,
    closeModalOnBackdrop,
    toggleLanguage,
    setDifficulty,
    setTheme,
    toggleVisualHelpers,
    speakCurrentQuestion,
    saveChildName,
    toggleSfx,
    toggleMusic,
    toggleAutoVoice,
    onVoiceChange,
    testSpeech,
    setRoundLength,
    toggleFullscreen,
    installPWA
  };
})();
