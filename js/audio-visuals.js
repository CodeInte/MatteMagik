/* ==========================================================================
   MatteMagik – Offline Web Audio SFX, Bilingual Speech & SVG Visual Engine
   ========================================================================== */

window.SFX = (() => {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let ctx = null;
  let enabled = true;
  let musicEnabled = false;
  let musicTimer = null;
  let musicStep = 0;

  function ensureCtx() {
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, type = 'triangle', dur = 0.14, delay = 0, gainVal = 0.16) {
    if (!enabled) return;
    try {
      const c = ensureCtx();
      if (!c) return;
      const now = c.currentTime + delay;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + dur);
    } catch (e) {}
  }

  function startMusicLoop() {
    stopMusicLoop();
    if (!musicEnabled) return;
    const pentatonic = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0];
    musicTimer = setInterval(() => {
      if (!musicEnabled) return;
      try {
        const c = ensureCtx();
        if (!c || c.state !== 'running') return;
        const f = pentatonic[musicStep % pentatonic.length];
        musicStep++;
        const now = c.currentTime;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now);
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.45);
      } catch (e) {}
    }, 550);
  }

  function stopMusicLoop() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  return {
    setEnabled(val) { enabled = Boolean(val); },
    setMusic(val) {
      musicEnabled = Boolean(val);
      if (musicEnabled) startMusicLoop();
      else stopMusicLoop();
    },
    click() { tone(440, 'triangle', 0.07, 0, 0.11); },
    pop() { tone(540, 'sine', 0.09, 0, 0.13); },
    correct(streak = 1) {
      // Escalate pitch slightly with streak for addictive satisfaction!
      const boost = Math.min(streak - 1, 6) * 18;
      tone(523.25 + boost, 'triangle', 0.14, 0, 0.18);
      tone(659.25 + boost, 'triangle', 0.14, 0.08, 0.18);
      tone(783.99 + boost, 'triangle', 0.25, 0.16, 0.2);
    },
    retry() {
      tone(310, 'sine', 0.16, 0, 0.13);
      tone(250, 'sine', 0.22, 0.11, 0.13);
    },
    fanfare() {
      [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
        tone(n, 'triangle', 0.24, idx * 0.1, 0.2);
      });
    }
  };
})();

window.Speech = (() => {
  const synth = window.speechSynthesis || null;
  let autoRead = true;
  let preferredVoiceURI = '';

  function getVoicesForLang(lang) {
    if (!synth) return [];
    const all = synth.getVoices() || [];
    const prefix = lang === 'sv' ? 'sv' : 'en';
    return all.filter((v) => v.lang && v.lang.toLowerCase().startsWith(prefix));
  }

  return {
    setAutoRead(val) {
      autoRead = Boolean(val);
      if (!autoRead && synth) synth.cancel();
    },
    setVoiceURI(uri) { preferredVoiceURI = uri || ''; },
    getVoicesForLang,
    speak(text, lang = 'sv', force = false) {
      if (!synth || (!autoRead && !force) || !text) return;
      try {
        synth.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = lang === 'sv' ? 'sv-SE' : 'en-US';
        u.rate = 0.92;
        u.pitch = 1.08;
        const voices = getVoicesForLang(lang);
        let chosen = voices.find((v) => v.voiceURI === preferredVoiceURI) || null;
        if (!chosen && voices.length > 0) {
          const friendly = ['klara', 'alva', 'astrid', 'sara', 'samantha', 'aria', 'jenny', 'google'];
          chosen = voices.find((v) => friendly.some((f) => v.name.toLowerCase().includes(f))) || voices[0];
        }
        if (chosen) u.voice = chosen;
        synth.speak(u);
      } catch (e) {}
    }
  };
})();

window.Visuals = (() => {
  let confettiAnimId = null;

  function launchConfetti(count = 75) {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    if (confettiAnimId) cancelAnimationFrame(confettiAnimId);

    const colors = ['#ec4899', '#8b5cf6', '#f59e0b', '#10b981', '#0ea5e9', '#f43f5e'];
    const parts = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 160,
      r: 5 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 4.5,
      vy: 3.2 + Math.random() * 4.8,
      rot: Math.random() * 360
    }));

    let frame = 0;
    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      parts.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += 5;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 1.45);
        ctx.restore();
      });
      frame++;
      if (frame < 115) confettiAnimId = requestAnimationFrame(step);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    confettiAnimId = requestAnimationFrame(step);
  }

  function monsterSVG(variant = 0, size = 64) {
    const v = Math.abs(variant) % 4;
    if (v === 0) {
      return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
        <ellipse cx="50" cy="62" rx="27" ry="28" fill="#fb7185"/>
        <circle cx="50" cy="30" r="18" fill="#fb7185"/>
        <circle cx="50" cy="28" r="10" fill="#ffffff"/>
        <circle cx="50" cy="28" r="5" fill="#3b0764"/>
        <path d="M36 62 Q50 75 64 62" stroke="#ffffff" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path d="M24 56 Q10 42 18 32 M76 56 Q90 42 82 32" stroke="#fb7185" stroke-width="5" stroke-linecap="round" fill="none"/>
      </svg>`;
    }
    if (v === 1) {
      return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
        <rect x="26" y="24" width="48" height="54" rx="23" fill="#34d399"/>
        <circle cx="40" cy="24" r="10" fill="#ffffff"/><circle cx="60" cy="24" r="10" fill="#ffffff"/>
        <circle cx="41" cy="24" r="4.5" fill="#064e3b"/><circle cx="59" cy="24" r="4.5" fill="#064e3b"/>
        <path d="M37 50 Q50 61 63 50" stroke="#ffffff" stroke-width="5" stroke-linecap="round" fill="none"/>
      </svg>`;
    }
    if (v === 2) {
      return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="54" r="30" fill="#38bdf8"/>
        <circle cx="38" cy="46" r="7" fill="#ffffff"/><circle cx="62" cy="46" r="7" fill="#ffffff"/>
        <circle cx="39" cy="46" r="3.5" fill="#0f172a"/><circle cx="61" cy="46" r="3.5" fill="#0f172a"/>
        <path d="M36 62 Q50 74 64 62" stroke="#ffffff" stroke-width="5" stroke-linecap="round" fill="none"/>
        <polygon points="50,12 56,25 44,25" fill="#fbbf24"/>
      </svg>`;
    }
    return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="55" r="30" fill="#fbbf24"/>
      <circle cx="36" cy="20" r="7" fill="#ffffff" stroke="#f59e0b" stroke-width="3"/>
      <circle cx="64" cy="20" r="7" fill="#ffffff" stroke="#f59e0b" stroke-width="3"/>
      <circle cx="36" cy="20" r="3.5" fill="#451a03"/><circle cx="64" cy="20" r="3.5" fill="#451a03"/>
      <path d="M35 55 Q50 72 65 55 Z" fill="#ffffff"/>
    </svg>`;
  }

  function clockSVG(hour12, minutes = 0, roman = false, size = 175) {
    const romanMap = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    let nums = '';
    for (let i = 0; i < 12; i++) {
      const ang = (i * 30 - 90) * (Math.PI / 180);
      const x = 100 + 68 * Math.cos(ang);
      const y = 100 + 68 * Math.sin(ang);
      const lbl = roman ? romanMap[i] : (i === 0 ? '12' : String(i));
      nums += `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="${roman ? 12 : 15}" font-weight="900" fill="#1e1b4b">${lbl}</text>`;
    }
    const hNorm = hour12 % 12;
    const hourAngle = (hNorm + minutes / 60) * 30;
    const minAngle = minutes * 6;
    const shadeHalf = minutes === 30
      ? `<path d="M100,100 L100,16 A84,84 0 0,1 100,184 Z" fill="#bae6fd" opacity="0.5"/>`
      : '';

    return `<svg width="${size}" height="${size}" viewBox="0 0 200 200">
      <circle cx="100" cy="100" r="92" fill="#ffffff" stroke="#8b5cf6" stroke-width="9"/>
      <circle cx="100" cy="100" r="83" fill="none" stroke="#e9d5ff" stroke-width="3"/>
      ${shadeHalf}
      ${nums}
      <line x1="100" y1="100" x2="100" y2="52" stroke="#e11d48" stroke-width="8" stroke-linecap="round" transform="rotate(${hourAngle} 100 100)"/>
      <line x1="100" y1="100" x2="100" y2="26" stroke="#0284c7" stroke-width="5" stroke-linecap="round" transform="rotate(${minAngle} 100 100)"/>
      <circle cx="100" cy="100" r="7" fill="#1e1b4b"/>
    </svg>`;
  }

  function coinSVG(val, lang = 'sv', size = 56) {
    const isGold = val >= 5;
    const fill = isGold ? '#fbbf24' : '#e08e6d';
    const stroke = isGold ? '#b45309' : '#9a3412';
    const topLabel = lang === 'sv' ? 'KRONOR' : 'COIN';
    return `<svg width="${size}" height="${size}" viewBox="0 0 70 70" style="display:inline-block;">
      <circle cx="35" cy="35" r="31" fill="${fill}" stroke="${stroke}" stroke-width="4"/>
      <circle cx="35" cy="35" r="24" fill="none" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="3 2"/>
      <text x="35" y="19" text-anchor="middle" font-size="7.5" font-weight="900" fill="${stroke}">${topLabel}</text>
      <text x="35" y="46" text-anchor="middle" font-size="24" font-weight="900" fill="${stroke}">${val}</text>
    </svg>`;
  }

  function rulerSVG(startCm, endCm, emoji = '✏️') {
    const pxPerCm = 33;
    const x0 = 26;
    const objX = x0 + startCm * pxPerCm;
    const objW = (endCm - startCm) * pxPerCm;
    let ticks = '';
    for (let i = 0; i <= 10; i++) {
      const x = x0 + i * pxPerCm;
      ticks += `<line x1="${x}" y1="72" x2="${x}" y2="93" stroke="#1e3a8a" stroke-width="3"/>
        <text x="${x}" y="112" text-anchor="middle" font-size="14.5" font-weight="900" fill="#1e3a8a">${i}</text>`;
      if (i < 10) {
        ticks += `<line x1="${x + pxPerCm / 2}" y1="72" x2="${x + pxPerCm / 2}" y2="84" stroke="#3b82f6" stroke-width="2"/>`;
      }
    }
    return `<svg width="100%" style="max-width:400px;" viewBox="0 0 390 126">
      <rect x="${objX}" y="20" width="${objW}" height="32" rx="11" fill="#f472b6" stroke="#be185d" stroke-width="3"/>
      <text x="${objX + objW / 2}" y="42" text-anchor="middle" font-size="18">${emoji}</text>
      <line x1="${objX}" y1="16" x2="${objX}" y2="72" stroke="#ec4899" stroke-width="2.5" stroke-dasharray="4 3"/>
      <line x1="${objX + objW}" y1="16" x2="${objX + objW}" y2="72" stroke="#ec4899" stroke-width="2.5" stroke-dasharray="4 3"/>
      <rect x="8" y="72" width="374" height="46" rx="9" fill="#bae6fd" stroke="#0284c7" stroke-width="3"/>
      ${ticks}
    </svg>`;
  }

  function balanceScaleSVG(leftExpr, leftTotal, rightExpr, rightTotal, isMysteryRight = true, lang = 'sv') {
    const diff = isMysteryRight ? -4 : Math.max(-13, Math.min(13, (rightTotal - leftTotal) * 4));
    const balanced = !isMysteryRight && leftTotal === rightTotal;
    const statusText = isMysteryRight
      ? (lang === 'sv' ? '⚖️ Gör vågen lika tung!' : '⚖️ Balance both sides!')
      : (balanced
          ? (lang === 'sv' ? `⚖️ Balans! (${leftTotal} = ${rightTotal})` : `⚖️ Balanced! (${leftTotal} = ${rightTotal})`)
          : `⚖️ ${leftTotal} ≠ ${rightTotal}`);

    const drawDots = (cx, count, color) => {
      const c = Math.min(14, Math.max(0, count));
      let out = '';
      for (let i = 0; i < c; i++) {
        const row = Math.floor(i / 5);
        const col = i % 5;
        const rowCount = Math.min(5, c - row * 5);
        const x = cx - ((rowCount - 1) * 12) / 2 + col * 12;
        const y = 94 - row * 12;
        out += `<circle cx="${x}" cy="${y}" r="5.5" fill="${color}" stroke="#ffffff" stroke-width="1.3"/>`;
      }
      return out;
    };

    return `<svg width="100%" style="max-width:390px;" viewBox="0 0 390 155">
      <polygon points="166,146 224,146 204,78 186,78" fill="#8b5cf6" stroke="#6d28d9" stroke-width="3"/>
      <circle cx="195" cy="76" r="9" fill="#fbbf24" stroke="#b45309" stroke-width="3"/>
      <rect x="95" y="6" width="200" height="26" rx="13" fill="${balanced ? '#dcfce7' : '#fef3c7'}" stroke="${balanced ? '#10b981' : '#f59e0b'}" stroke-width="2"/>
      <text x="195" y="23" text-anchor="middle" font-size="12.5" font-weight="900" fill="#451a03">${statusText}</text>
      <g transform="rotate(${diff} 195 76)">
        <rect x="52" y="72" width="286" height="8" rx="4" fill="#ec4899"/>
        <line x1="78" y1="76" x2="78" y2="104" stroke="#6b21a8" stroke-width="3"/>
        <path d="M26,104 Q78,118 130,104 Z" fill="#f472b6" stroke="#be185d" stroke-width="2.5"/>
        ${drawDots(78, leftTotal, '#ec4899')}
        <text x="78" y="132" text-anchor="middle" font-size="14.5" font-weight="900" fill="#1e1b4b">${leftExpr}</text>

        <line x1="312" y1="76" x2="312" y2="104" stroke="#6b21a8" stroke-width="3"/>
        <path d="M260,104 Q312,118 364,104 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="2.5"/>
        ${drawDots(312, rightTotal, '#0284c7')}
        <text x="312" y="132" text-anchor="middle" font-size="14.5" font-weight="900" fill="#1e1b4b">${rightExpr}</text>
      </g>
    </svg>`;
  }

  function positionSceneSVG(posKey, charEmoji = '🧸') {
    // posKey: 'on', 'under', 'infront', 'behind', 'beside', 'above', 'between'
    const bench = `
      <g>
        <rect x="92" y="96" width="116" height="12" rx="4" fill="#16a34a" stroke="#14532d" stroke-width="2.5"/>
        <rect x="92" y="112" width="116" height="12" rx="4" fill="#16a34a" stroke="#14532d" stroke-width="2.5"/>
        <rect x="84" y="128" width="132" height="13" rx="5" fill="#22c55e" stroke="#14532d" stroke-width="2.5"/>
        <line x1="98" y1="141" x2="98" y2="172" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
        <line x1="202" y1="141" x2="202" y2="172" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
      </g>`;

    if (posKey === 'between') {
      return `<svg width="290" height="182" viewBox="0 0 300 185" style="background:#e0f2fe; border-radius:18px; border:3px solid #7dd3fc;">
        <rect x="0" y="164" width="300" height="21" fill="#ffffff"/>
        <text x="72" y="152" text-anchor="middle" font-size="48">🌲</text>
        <text x="150" y="152" text-anchor="middle" font-size="44">${charEmoji}</text>
        <text x="228" y="152" text-anchor="middle" font-size="48">🌲</text>
      </svg>`;
    }

    let body = '';
    if (posKey === 'behind') {
      body = `<text x="150" y="120" text-anchor="middle" font-size="44">${charEmoji}</text>` + bench;
    } else if (posKey === 'infront') {
      body = bench + `<text x="150" y="164" text-anchor="middle" font-size="46">${charEmoji}</text>`;
    } else if (posKey === 'on') {
      body = bench + `<text x="150" y="122" text-anchor="middle" font-size="42">${charEmoji}</text>`;
    } else if (posKey === 'under') {
      body = bench + `<text x="150" y="171" text-anchor="middle" font-size="34">${charEmoji}</text>`;
    } else if (posKey === 'beside') {
      body = bench + `<text x="252" y="158" text-anchor="middle" font-size="44">${charEmoji}</text>`;
    } else if (posKey === 'above') {
      body = bench + `<text x="150" y="54" text-anchor="middle" font-size="40">${charEmoji}</text>`;
    }

    return `<svg width="290" height="182" viewBox="0 0 300 185" style="background:#e0f2fe; border-radius:18px; border:3px solid #7dd3fc;">
      <rect x="0" y="164" width="300" height="21" fill="#ffffff"/>
      ${body}
    </svg>`;
  }

  function tenFrameHTML(filledA, filledB = 0, iconA = '🩷', iconB = '💙') {
    let cells = '';
    for (let i = 0; i < 10; i++) {
      let content = '';
      if (i < filledA) content = iconA;
      else if (i < filledA + filledB) content = iconB;
      cells += `<div class="tf-cell">${content}</div>`;
    }
    return `<div class="ten-frame">${cells}</div>`;
  }

  return {
    launchConfetti,
    monsterSVG,
    clockSVG,
    coinSVG,
    rulerSVG,
    balanceScaleSVG,
    positionSceneSVG,
    tenFrameHTML
  };
})();
