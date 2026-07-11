/*
 * ui.js — all DOM rendering. Controller logic lives in app.js, which calls
 * these render functions and passes callbacks for user actions.
 */
(function () {
  const root = () => document.getElementById("app");
  const APP_VERSION = "v21"; // shown in the footer so we can confirm the cache is fresh

  const BADGES = {
    "first-steps": { icon: "🐣", name: "First Steps", desc: "Answered your first question" },
    "flawless": { icon: "💎", name: "Flawless", desc: "Perfect lesson — no mistakes" },
    "on-fire": { icon: "🔥", name: "On Fire", desc: "5-answer combo streak" },
    "streak-3": { icon: "📅", name: "Consistent", desc: "3-day streak" },
    "streak-7": { icon: "🏅", name: "Dedicated", desc: "7-day streak" },
    "scholar": { icon: "🎓", name: "Scholar", desc: "Earned 500 XP" },
  };

  const HSK_COLORS = {
    1: "#58cc02", 2: "#1cb0f6", 3: "#ce82ff",
    4: "#ff9600", 5: "#ff4b4b", 6: "#2b2b6b",
  };

  // Power-ups: bought with coins in the shop, used during Arcade Rush.
  const POWERUPS = {
    time: { icon: "⏱️", name: "Extra Time", desc: "+5 seconds on the clock", price: 20 },
    fifty: { icon: "✂️", name: "50 / 50", desc: "Remove two wrong answers", price: 30 },
    skip: { icon: "⏭️", name: "Skip", desc: "Skip a question, no penalty", price: 40 },
    life: { icon: "❤️", name: "Extra Life", desc: "Gain a life in Arcade", price: 60 },
  };
  const POWERUP_ORDER = ["time", "fifty", "skip", "life"];

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }

  // Random encouragement shown on a correct answer (Chinese + gloss).
  const PRAISE = [
    { zh: "太棒了！", en: "Awesome!" },
    { zh: "好厉害！", en: "Amazing!" },
    { zh: "对了！", en: "Correct!" },
    { zh: "真聪明！", en: "So clever!" },
    { zh: "完美！", en: "Perfect!" },
    { zh: "加油！", en: "Keep going!" },
    { zh: "好极了！", en: "Excellent!" },
  ];
  const ENCOURAGE = [
    { zh: "没关系", en: "No worries" },
    { zh: "再试试", en: "Try again" },
    { zh: "慢慢来", en: "Take your time" },
    { zh: "别灰心", en: "Don't give up" },
  ];
  const rand = (a) => a[Math.floor(Math.random() * a.length)];

  // The mascot: a hand-drawn SVG panda whose expression follows its mood
  // (the emoji panda could never look sad). Sized via font-size on .panda.
  function pandaSvg(mood) {
    const mouth = mood === "cheer" || mood === "happy"
      ? `<path d="M25 42 Q32 51 39 42 Q32 46 25 42" fill="#3c3c3c"/>
         <circle cx="16.5" cy="38.5" r="3.4" fill="#ffb3b3" opacity=".85"/>
         <circle cx="47.5" cy="38.5" r="3.4" fill="#ffb3b3" opacity=".85"/>`
      : mood === "sad"
      ? `<path d="M26 46 Q32 41.5 38 46" fill="none" stroke="#3c3c3c" stroke-width="2.4" stroke-linecap="round"/>
         <ellipse cx="45.8" cy="37" rx="1.9" ry="3" fill="#8fd0f8"/>`
      : `<path d="M26 43 Q32 47.5 38 43" fill="none" stroke="#3c3c3c" stroke-width="2.4" stroke-linecap="round"/>`;
    const pupilY = mood === "sad" ? 28.4 : 26.8;
    return `<svg viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="14" cy="12" r="9" fill="#3c3c3c"/>
      <circle cx="50" cy="12" r="9" fill="#3c3c3c"/>
      <circle cx="14" cy="12" r="4" fill="#5c5c5c"/>
      <circle cx="50" cy="12" r="4" fill="#5c5c5c"/>
      <circle cx="32" cy="34" r="26" fill="#fff" stroke="#3c3c3c" stroke-width="2.5"/>
      <ellipse cx="21.5" cy="29" rx="6.5" ry="8.5" fill="#3c3c3c" transform="rotate(-14 21.5 29)"/>
      <ellipse cx="42.5" cy="29" rx="6.5" ry="8.5" fill="#3c3c3c" transform="rotate(14 42.5 29)"/>
      <circle cx="23" cy="27.5" r="2.6" fill="#fff"/>
      <circle cx="41" cy="27.5" r="2.6" fill="#fff"/>
      <circle cx="23.8" cy="${pupilY}" r="1.2" fill="#3c3c3c"/>
      <circle cx="41.8" cy="${pupilY}" r="1.2" fill="#3c3c3c"/>
      <ellipse cx="32" cy="37.5" rx="3.6" ry="2.6" fill="#3c3c3c"/>
      ${mouth}
    </svg>`;
  }
  function mascot(mood, bubble) {
    const b = bubble ? `<div class="bubble">${esc(bubble)}</div>` : "";
    return `<div class="mascot ${mood}">${b}<div class="panda">${pandaSvg(mood)}</div></div>`;
  }
  function setMascot(mood, bubble) {
    const m = root().querySelector(".mascot");
    if (!m) return;
    m.className = "mascot " + mood;
    m.innerHTML = (bubble ? `<div class="bubble">${esc(bubble)}</div>` : "") +
      `<div class="panda">${pandaSvg(mood)}</div>`;
  }

  /* ---------------- HOME ---------------- */
  function renderHome(ctx) {
    // clear any lingering full-screen overlay (pause / sound-check) on return
    document.querySelectorAll(".pause-overlay").forEach((o) => o.remove());
    const { level, intoLevel, levelSpan } = SRS.levelInfo();
    const st = SRS.get();
    const xpPct = Math.round((intoLevel / levelSpan) * 100);

    const levelCards = [1, 2, 3, 4, 5, 6].map((hsk) => {
      const pool = window.LESSON_DATA.filter((d) => d.type === "word" && d.hsk === hsk);
      const mastery = Math.round(SRS.masteryFor(pool) * 100);
      const color = HSK_COLORS[hsk];
      const sel = ctx.selectedHsk === hsk ? " selected" : "";
      return `
        <button class="hsk-card${sel}" data-hsk="${hsk}" style="--c:${color}">
          ${ring(mastery, color)}
          <div class="hsk-label">HSK ${hsk}</div>
          <div class="hsk-sub">${pool.length} words · ${mastery}%</div>
        </button>`;
    }).join("");

    const modeButtons = Object.entries(Game.MODES).map(([key, m]) => {
      const sel = ctx.selectedMode === key ? " selected" : "";
      return `
        <button class="mode-btn${sel}" data-mode="${key}">
          <span class="mode-icon">${m.icon}</span>
          <span class="mode-text"><b>${m.label}</b><small>${m.blurb}</small></span>
        </button>`;
    }).join("");

    const badgeShelf = Object.entries(BADGES).map(([id, b]) => {
      const earned = st.badges.includes(id);
      return `<div class="badge ${earned ? "earned" : "locked"}" title="${esc(b.name)} — ${esc(b.desc)}">
                <span>${earned ? b.icon : "🔒"}</span><small>${esc(b.name)}</small></div>`;
    }).join("");

    // Spoken Chinese now streams real audio from the internet, so a locally
    // installed voice is no longer required. (Diagnostics live in Sound check.)
    const audioWarn = "";

    root().innerHTML = `
      <div class="home">
        <header class="topbar">
          <div class="brand"><span class="logo">学</span> <b>学 Play</b></div>
          <div class="stats">
            <div class="stat" title="Day streak">🔥 <b>${st.streak}</b></div>
            <div class="stat" title="Coins">🪙 <b>${st.coins || 0}</b></div>
            <div class="stat level" title="Level">Lv ${level}</div>
          </div>
        </header>

        <div class="xpbar"><div class="xpbar-fill" style="width:${xpPct}%"></div>
          <span class="xpbar-text">${intoLevel} / ${levelSpan} XP to Lv ${level + 1}</span></div>

        ${audioWarn}

        <h2 class="section-title">Choose a level</h2>
        <div class="hsk-grid">${levelCards}</div>

        ${featuredIdiomCard()}
        ${readingCard(ctx)}

        <button class="arcade-cta" id="arcadeBtn">
          <span class="arcade-title">⚡ Arcade Rush</span>
          <span class="arcade-sub">Beat the clock · build combos · HSK ${ctx.selectedHsk}</span>
          <span class="arcade-hi">🏆 Best ${st.highScore || 0} &nbsp;·&nbsp; 🪙 ${st.coins || 0}</span>
        </button>

        ${missionsSection()}

        <details class="practice">
          <summary>🎯 Practice a specific skill</summary>
          <p class="hint practice-hint">Tap a skill to start</p>
          <div class="mode-list">${modeButtons}</div>
        </details>

        ${shopSection()}

        <h2 class="section-title">Badges</h2>
        <div class="badge-shelf">${badgeShelf}</div>

        <footer class="foot">
          <button class="foot-link" id="soundCheck">🔧 Sound check</button>
          <div class="foot-meta">学 Play ${APP_VERSION} · audio-first · spaced repetition</div>
        </footer>
      </div>`;

    root().querySelectorAll(".hsk-card").forEach((b) =>
      b.addEventListener("click", () => ctx.onSelectHsk(+b.dataset.hsk)));
    // Practice skills: a single tap selects the skill and starts it right away.
    root().querySelectorAll(".mode-btn").forEach((b) => {
      b.addEventListener("click", () => {
        ctx.selectedMode = b.dataset.mode;
        ctx.onStart();
      });
    });
    root().querySelector("#arcadeBtn").addEventListener("click", ctx.onArcade);
    root().querySelectorAll("[data-claim]").forEach((b) =>
      b.addEventListener("click", () => {
        const reward = Missions.claim(b.dataset.claim);
        if (reward > 0) {
          SFX.levelUp();
          confetti();
          setMascot("cheer", `+🪙${reward}!`);
        }
        renderHome(ctx); // refresh coins + mission state
      }));
    root().querySelectorAll("[data-buy]").forEach((b) =>
      b.addEventListener("click", () => {
        const id = b.dataset.buy;
        if (SRS.spendCoins(POWERUPS[id].price)) {
          SRS.grantPowerup(id);
          SFX.correct();
        } else {
          SFX.wrong();
        }
        const wasOpen = !!root().querySelector(".shop[open]");
        renderHome(ctx);
        if (wasOpen) { const sh = root().querySelector(".shop"); if (sh) sh.open = true; }
      }));
    // Sound check (incl. the voice test) now lives discreetly in the footer —
    // hidden from the main play surface, but still fully functional.
    const scBtn = root().querySelector("#soundCheck");
    if (scBtn) scBtn.addEventListener("click", () => { Audio2.unlock(); openSoundCheck(); });
    const idiomBtn = root().querySelector("#idiomBtn");
    if (idiomBtn) idiomBtn.addEventListener("click", ctx.onIdiomLesson);
    const readingBtn = root().querySelector("#readingBtn");
    if (readingBtn) readingBtn.addEventListener("click", ctx.onReading);
  }

  // Home card that opens the Reading section. Stories are matched to the HSK
  // level the user picked above, so the count follows the chosen level.
  function readingCard(ctx) {
    const all = window.READING_DATA || [];
    if (!all.length) return "";
    const n = all.filter((p) => p.level === ctx.selectedHsk).length;
    return `
      <button class="reading-cta" id="readingBtn">
        <span class="reading-emoji">📖</span>
        <span class="reading-cta-text">
          <b>📖 Reading</b>
          <span class="reading-zh">读一读小故事</span>
          <small>${n} short ${n === 1 ? "story" : "stories"} · HSK ${ctx.selectedHsk} · tap to read</small>
        </span>
        <span class="idiom-go">→</span>
      </button>`;
  }

  // Home card that opens the interactive "成语 of the Day" lesson.
  function featuredIdiomCard() {
    const it = window.FEATURED_IDIOM;
    if (!it) return "";
    return `
      <button class="idiom-cta" id="idiomBtn">
        <span class="idiom-emoji">${it.emoji || "📜"}</span>
        <span class="idiom-cta-text">
          <b>📜 成语 of the Day</b>
          <span class="idiom-zh">${esc(it.hanzi)}</span>
          <span class="idiom-py">${Pinyin.colorize(it.pinyin, it.toneNums)}</span>
          <small>${esc(it.en)} · tap to learn</small>
        </span>
        <span class="idiom-go">→</span>
      </button>`;
  }

  function shopSection() {
    const pu = SRS.getPowerups();
    const coins = SRS.get().coins || 0;
    const cards = POWERUP_ORDER.map((id) => {
      const p = POWERUPS[id];
      const owned = pu[id] || 0;
      const afford = coins >= p.price;
      return `
        <div class="shop-item">
          <div class="shop-icon">${p.icon}</div>
          <div class="shop-info">
            <div class="shop-name">${esc(p.name)} ${owned ? `<span class="owned">×${owned}</span>` : ""}</div>
            <div class="shop-desc">${esc(p.desc)}</div>
          </div>
          <button class="shop-buy" data-buy="${id}" ${afford ? "" : "disabled"}>🪙 ${p.price}</button>
        </div>`;
    }).join("");
    return `
      <details class="shop">
        <summary>🛒 Power-up Shop <span class="shop-coins">🪙 ${coins}</span></summary>
        <div class="shop-list">${cards}</div>
        <p class="shop-hint">Use power-ups during Arcade Rush.</p>
      </details>`;
  }

  function missionsSection() {
    const list = Missions.getToday();
    const cards = list.map((m) => {
      const pct = Math.round((m.progress / m.target) * 100);
      const right = m.claimed
        ? `<span class="m-done">✓ Claimed</span>`
        : m.complete
        ? `<button class="m-claim" data-claim="${m.id}">Claim 🪙${m.reward}</button>`
        : `<span class="m-reward">🪙${m.reward}</span>`;
      return `
        <div class="mission ${m.complete && !m.claimed ? "ready" : ""} ${m.claimed ? "claimed" : ""}">
          <div class="m-icon">${m.icon}</div>
          <div class="m-body">
            <div class="m-top"><span class="m-label">${esc(m.label)}</span>${right}</div>
            <div class="m-bar"><div class="m-bar-fill" style="width:${pct}%"></div>
              <span class="m-prog">${m.progress}/${m.target}</span></div>
          </div>
        </div>`;
    }).join("");
    const allDone = Missions.allClaimed();
    const heading = allDone
      ? `<h2 class="section-title">📋 Daily Missions <span class="all-done">all done! 🎉</span></h2>`
      : `<h2 class="section-title">📋 Daily Missions</h2>`;
    return `${heading}<div class="missions">${cards}</div>`;
  }

  function comboBanner(combo) {
    if (combo < 2) return "";
    const flames = "🔥".repeat(Math.min(combo, 6));
    const mult = combo >= 3 ? ` <span class="mult">${combo}× XP!</span>` : "";
    return `<div class="combo c${Math.min(combo, 6)}">${flames} <b>${combo} combo</b>${mult}</div>`;
  }

  function ring(pct, color) {
    const r = 26, c = 2 * Math.PI * r;
    const off = c * (1 - pct / 100);
    return `<svg class="ring" viewBox="0 0 64 64">
      <circle cx="32" cy="32" r="${r}" class="ring-bg"/>
      <circle cx="32" cy="32" r="${r}" stroke="${color}" stroke-dasharray="${c}"
        stroke-dashoffset="${off}" class="ring-fg"/>
      <text x="32" y="38" class="ring-pct">${pct}%</text></svg>`;
  }

  /* ---------------- LESSON ---------------- */
  function renderLesson(ctx) {
    const q = Game.current();
    const s = Game.getSession();
    const progress = Math.round((s.index / s.total) * 100);
    const hearts = "❤️".repeat(s.hearts) + "🤍".repeat(Math.max(0, 5 - s.hearts));

    root().innerHTML = `
      <div class="lesson">
        <div class="lesson-top">
          <button class="quit" id="quitBtn" title="Back home">✕</button>
          <div class="progress"><div class="progress-fill" style="width:${progress}%"></div></div>
          <div class="hearts">${hearts}</div>
        </div>
        <div class="combo-wrap" id="comboWrap">${comboBanner(s.combo)}</div>
        ${mascot(s.combo >= 3 ? "cheer" : "neutral", "")}
        <div class="qcard" id="qcard">${renderQuestionBody(q)}</div>
        <div class="feedback" id="feedback"></div>
      </div>`;

    root().querySelector("#quitBtn").addEventListener("click", ctx.onQuit);
    wireQuestion(q, ctx);

    // auto-play audio for listening / reading modes
    if (q.mode === "listen-match" || q.mode === "char-recognition" || q.mode === "phrase-idiom" || q.mode === "measure") {
      setTimeout(() => Audio2.speak(q.item.hanzi), 350);
    }
  }

  function renderQuestionBody(q) {
    const m = q.mode;

    if (m === "listen-match") {
      return `
        <div class="prompt audio-prompt">
          <button class="repeat-btn" data-play="${esc(q.item.hanzi)}">🔁 Repeat</button>
          <p class="hint">Listen and pick the meaning</p>
        </div>
        ${choiceGrid(q.choices, "meaning-zh")}
        ${hintBlock(q)}`;
    }

    if (m === "phrase-idiom") {
      return `
        <div class="prompt audio-prompt">
          <button class="bigplay" data-play="${esc(q.item.hanzi)}">🔊</button>
          <button class="slow" data-slow="${esc(q.item.hanzi)}">🐢 slower</button>
          <p class="hint">Listen and pick the meaning</p>
        </div>
        ${choiceGrid(q.choices, "meaning")}
        ${hintBlock(q)}`;
    }

    if (m === "char-recognition") {
      return `
        <div class="prompt char-prompt">
          <div class="bighanzi">${esc(q.item.hanzi)}</div>
          <button class="bigplay small" data-play="${esc(q.item.hanzi)}">🔊</button>
          <p class="hint">What does this mean?</p>
        </div>
        ${choiceGrid(q.choices, "meaning")}
        ${hintBlock(q)}`;
    }

    if (m === "measure") {
      return `
        <div class="prompt char-prompt">
          <div class="measure-q">
            <span class="mq-num">一</span>
            <span class="mq-blank">?</span>
            <span class="mq-noun">${esc(q.item.hanzi)}</span>
          </div>
          <div class="measure-en">${q.item.emoji ? q.item.emoji + " " : ""}${esc(q.item.en)}
            <button class="bigplay tiny" data-play="${esc(q.item.hanzi)}">🔊</button></div>
          <p class="hint">Which measure word (量词) fits?</p>
        </div>
        ${choiceGrid(q.choices, "measure")}
        ${hintBlock(q)}`;
    }

    if (m === "meaning-sound") {
      return `
        <div class="prompt">
          <div class="meaning-big">${q.item.emoji ? `<span class="em">${q.item.emoji}</span>` : ""}
            <span>${esc(q.item.en)}</span></div>
          <p class="hint">Tap each option to listen, then pick the right sound</p>
        </div>
        ${choiceGrid(q.choices, "sound")}
        <button class="cta check" id="checkBtn" disabled>Check</button>`;
    }

    if (m === "sentence") {
      const tiles = q.tiles.map((c, i) =>
        `<button class="sb-tile" data-i="${i}">${esc(c)}</button>`).join("");
      return `
        <div class="prompt">
          <div class="meaning-big">${q.item.emoji ? `<span class="em">${q.item.emoji}</span>` : ""}
            <span>${esc(q.item.en)}</span></div>
          <button class="slow" data-play="${esc(q.item.hanzi)}">🔊 hear it</button>
          <p class="hint">Tap the characters to build it in order</p>
        </div>
        <div class="sb-build" id="sbBuild"></div>
        <div class="sb-bank" id="sbBank">${tiles}</div>
        <button class="cta check" id="checkBtn" disabled>Check</button>`;
    }

    if (m === "match") {
      const items = q.items;
      const leftOrder = SRS.shuffle(items.map((_, i) => i));
      const rightOrder = SRS.shuffle(items.map((_, i) => i));
      const lt = (i) => `<button class="mt left" data-pair="${i}">
        <span class="mt-word"><span class="mt-hanzi">${esc(items[i].hanzi)}</span>
          <span class="mt-py">${Pinyin.colorize(items[i].pinyin, items[i].toneNums)}</span></span>
        <span class="mt-spk">🔊</span></button>`;
      const rt = (i) => `<button class="mt right" data-pair="${i}">
        ${items[i].emoji ? `<span class="c-emoji">${items[i].emoji}</span>` : ""}<span>${esc(items[i].en)}</span></button>`;
      return `
        <p class="hint center">Match all the pairs!</p>
        <div class="match-grid mini">
          <div class="match-col">${leftOrder.map(lt).join("")}</div>
          <div class="match-col">${rightOrder.map(rt).join("")}</div>
        </div>`;
    }
    return "";
  }

  function choiceGrid(choices, kind) {
    const tiles = choices.map((c, i) => {
      if (kind === "meaning") {
        return `<button class="choice" data-i="${i}">
          ${c.emoji ? `<span class="c-emoji">${c.emoji}</span>` : ""}
          <span class="c-text">${esc(c.label)}</span></button>`;
      }
      if (kind === "meaning-zh") {
        return `<button class="choice choice-zh" data-i="${i}">
          ${c.emoji ? `<span class="c-emoji">${c.emoji}</span>` : ""}
          <span class="c-zh">${esc(c.hanzi)}</span>
          <span class="c-text">${esc(c.label)}</span></button>`;
      }
      if (kind === "measure") {
        return `<button class="choice measure-choice" data-i="${i}">
          <span class="c-hanzi">${esc(c.label)}</span>
          <span class="c-py">${esc(c.pinyin)}</span></button>`;
      }
      if (kind === "sound") {
        return `<button class="choice sound-choice" data-i="${i}">
          <span class="c-emoji">🔊</span><span class="c-hanzi">${esc(c.hanzi)}</span></button>`;
      }
      return "";
    }).join("");
    return `<div class="choices ${kind}">${tiles}</div>`;
  }

  /* ---------- progressive hints ----------
     First tap reveals the Chinese characters, second tap the pinyin. Only
     offered on modes where the word is hidden (audio / recognition), and never
     where it would simply hand over the answer. */
  function hintStages(q) {
    const it = q.item;
    if (q.mode === "listen-match") {
      // characters already sit next to each choice, so the hint reveals pinyin
      return [{ tag: "拼音", html: Pinyin.colorize(it.pinyin, it.toneNums) }];
    }
    if (q.mode === "phrase-idiom") {
      return [
        { tag: "汉字", html: `<span class="hint-hz">${esc(it.hanzi)}</span>` },
        { tag: "拼音", html: Pinyin.colorize(it.pinyin, it.toneNums) },
      ];
    }
    if (q.mode === "char-recognition") {
      // characters are already on screen — go straight to pinyin
      return [{ tag: "拼音", html: Pinyin.colorize(it.pinyin, it.toneNums) }];
    }
    return [];
  }

  function hintBlock(q) {
    if (!hintStages(q).length) return "";
    return `
      <div class="hint-zone">
        <button class="hint-btn" id="hintBtn">💡 Hint</button>
        <div class="hint-reveal" id="hintReveal"></div>
      </div>`;
  }

  function wireHint(q) {
    const btn = root().querySelector("#hintBtn");
    if (!btn) return;
    const reveal = root().querySelector("#hintReveal");
    const stages = hintStages(q);
    let shown = 0;
    const labels = stages.length > 1
      ? ["💡 Show the word", "💡 Show pinyin"]
      : ["💡 Hint"];
    btn.textContent = labels[0];
    btn.addEventListener("click", () => {
      if (shown >= stages.length) return;
      const stage = stages[shown];
      SFX.tap();
      const row = document.createElement("div");
      row.className = "hint-row";
      row.innerHTML = `<small>${stage.tag}</small> ${stage.html}`;
      reveal.appendChild(row);
      shown += 1;
      if (shown >= stages.length) {
        btn.disabled = true;
        btn.textContent = "💡 No more hints";
      } else {
        btn.textContent = labels[shown] || "💡 Hint";
      }
    });
  }

  function wireQuestion(q, ctx) {
    // play buttons — pulse + speak
    root().querySelectorAll("[data-play]").forEach((b) =>
      b.addEventListener("click", () => { pulse(b); Audio2.speak(b.dataset.play); }));
    root().querySelectorAll("[data-slow]").forEach((b) =>
      b.addEventListener("click", () => Audio2.speak(b.dataset.slow, { rate: 0.55 })));
    wireHint(q);

    if (q.mode === "sentence") { wireSentence(q, ctx); return; }
    if (q.mode === "match") { wireArcadeMatch(q, ctx); return; }

    const tiles = root().querySelectorAll(".choice");

    if (q.mode === "meaning-sound") {
      // tap = play + select; Check confirms
      let selected = -1;
      const checkBtn = root().querySelector("#checkBtn");
      tiles.forEach((t, i) => {
        t.addEventListener("click", () => {
          SFX.tap();
          Audio2.speak(q.choices[i].hanzi);
          tiles.forEach((x) => x.classList.remove("selected"));
          t.classList.add("selected");
          selected = i;
          checkBtn.disabled = false;
        });
      });
      checkBtn.addEventListener("click", () => {
        if (selected < 0) return;
        ctx.onAnswer(q.choices[selected], tiles[selected], tiles);
      });
    } else {
      tiles.forEach((t, i) => {
        t.addEventListener("click", () => ctx.onAnswer(q.choices[i], t, tiles));
      });
    }
  }

  function wireSentence(q, ctx) {
    const bank = root().querySelector("#sbBank");
    const build = root().querySelector("#sbBuild");
    const checkBtn = root().querySelector("#checkBtn");
    const target = q.item.hanzi;
    const refresh = () => { checkBtn.disabled = build.children.length !== target.length; };

    bank.addEventListener("click", (e) => {
      const t = e.target.closest(".sb-tile");
      if (!t || t.parentElement !== bank) return;
      SFX.tap(); build.appendChild(t); refresh();
    });
    build.addEventListener("click", (e) => {
      const t = e.target.closest(".sb-tile");
      if (!t) return;
      SFX.tap(); bank.appendChild(t); refresh();
    });
    checkBtn.addEventListener("click", () => {
      const assembled = Array.from(build.children).map((b) => b.textContent).join("");
      ctx.onAnswer({ correct: assembled === target }, null, []);
    });
  }

  // Arcade Match-up challenge: clear all pairs to "answer correctly".
  function wireArcadeMatch(q, ctx) {
    const items = q.items;
    const leftTiles = Array.from(root().querySelectorAll(".mt.left"));
    const rightTiles = Array.from(root().querySelectorAll(".mt.right"));
    let selLeft = null, matched = 0;

    leftTiles.forEach((t) => t.addEventListener("click", () => {
      if (t.classList.contains("done")) return;
      leftTiles.forEach((x) => x.classList.remove("sel"));
      t.classList.add("sel");
      selLeft = +t.dataset.pair;
      SFX.tap();
      Audio2.speak(items[selLeft].hanzi);
    }));
    rightTiles.forEach((t) => t.addEventListener("click", () => {
      if (t.classList.contains("done")) return;
      if (selLeft === null) { shake(t); return; }
      const pair = +t.dataset.pair;
      const lt = leftTiles.find((x) => +x.dataset.pair === selLeft);
      if (pair === selLeft) {
        t.classList.add("done"); lt.classList.add("done"); lt.classList.remove("sel");
        pop(t); pop(lt);
        SFX.correct();
        matched += 1; selLeft = null;
        if (matched >= items.length) ctx.onAnswer({ correct: true }, null, []);
      } else {
        shake(t); if (lt) shake(lt);
        SFX.wrong();
      }
    }));
  }

  // tone number of a pinyin syllable from its diacritic (0 = neutral)
  function toneOf(syl) {
    const marks = { 1: "āēīōūǖ", 2: "áéíóúǘ", 3: "ǎěǐǒǔǚ", 4: "àèìòùǜ" };
    for (const t of [1, 2, 3, 4]) {
      for (const ch of marks[t]) if (syl.indexOf(ch) >= 0) return t;
    }
    return 0;
  }

  // Full "一 + measure word + noun" phrase for a measure item, e.g. 一辆车.
  // Applies 一 tone sandhi: yí before a 4th-tone measure word, else yì.
  function measurePhrase(it) {
    const mwTone = toneOf(it.mwPinyin);
    const yiTone = mwTone === 4 ? 2 : 4;
    const yiPy = yiTone === 2 ? "yí" : "yì";
    return {
      hanzi: "一" + it.mw + it.hanzi,
      pinyin: yiPy + " " + it.mwPinyin + " " + it.pinyin,
      toneNums: [yiTone, mwTone].concat(it.toneNums || []),
    };
  }

  // What to show/say when revealing an answer: measure items reveal the whole
  // phrase (一辆车); everything else reveals the word itself.
  function feedbackReveal(it) {
    if (it && it.mw) {
      const ph = measurePhrase(it);
      return { hanzi: ph.hanzi, pinyin: Pinyin.colorize(ph.pinyin, ph.toneNums), speak: ph.hanzi };
    }
    return { hanzi: it.hanzi, pinyin: Pinyin.colorize(it.pinyin, it.toneNums), speak: it.hanzi };
  }

  /* Show correct/incorrect feedback, reveal the item, offer Continue. */
  function showFeedback(result, chosenTile, allTiles, onContinue) {
    allTiles.forEach((t) => (t.style.pointerEvents = "none"));
    const correctIdx = result.correctIndex;
    allTiles.forEach((t, i) => {
      if (i === correctIdx) { t.classList.add("right"); pop(t); }
    });
    if (!result.correct && chosenTile) { chosenTile.classList.add("wrong"); shake(chosenTile); }

    const checkBtn = root().querySelector("#checkBtn");
    if (checkBtn) checkBtn.style.display = "none";

    // sound + mascot + screen juice
    if (result.correct) {
      SFX.correct();
      if (result.combo >= 2) SFX.combo(result.combo);
      const praise = rand(PRAISE);
      setMascot("cheer", praise.zh);
      if (result.combo >= 3) screenGlow();
      xpPop(result.combo >= 3 ? `+${10 + Math.min(result.combo - 1, 5) * 2} XP` : "+10 XP");
    } else {
      SFX.wrong();
      setMascot("sad", rand(ENCOURAGE).zh);
      flashHearts();
    }

    const it = result.item;
    const rev = feedbackReveal(it);
    const fb = root().querySelector("#feedback");
    fb.className = "feedback pop-in " + (result.correct ? "ok" : "bad");
    fb.innerHTML = `
      <div class="fb-row">
        <div class="fb-mark">${result.correct ? "✓" : "✗"}</div>
        <div class="fb-info">
          <div class="fb-hanzi">${esc(rev.hanzi)}
            <button class="replay" id="replayBtn">🔊</button></div>
          <div class="fb-pinyin">${rev.pinyin}</div>
          <div class="fb-en">${it.emoji ? it.emoji + " " : ""}${esc(it.en)}</div>
        </div>
      </div>
      <button class="cta continue" id="continueBtn">${result.gameOver ? "See results" : "Continue →"}</button>`;
    fb.querySelector("#replayBtn").addEventListener("click", () => Audio2.speak(rev.speak));
    fb.querySelector("#continueBtn").addEventListener("click", onContinue);
    Audio2.speak(rev.speak); // reinforce the sound on reveal
    fb.scrollIntoView({ behavior: "smooth", block: "end" });
  }

  /* ---------- micro-animations ---------- */
  function animateOnce(el, cls, ms) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth; // restart the animation
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), ms || 600);
  }
  const pop = (el) => animateOnce(el, "anim-pop", 400);
  const pulse = (el) => animateOnce(el, "anim-pulse", 300);
  const shake = (el) => animateOnce(el, "anim-shake", 450);

  function flashHearts() {
    animateOnce(root().querySelector(".hearts"), "anim-shake", 450);
  }
  function screenGlow() {
    const g = document.createElement("div");
    g.className = "screen-glow";
    document.body.appendChild(g);
    setTimeout(() => g.remove(), 700);
  }
  function xpPop(text) {
    const m = root().querySelector(".mascot");
    const host = m || root().querySelector(".qcard");
    if (!host) return;
    const p = document.createElement("div");
    p.className = "xp-pop";
    p.textContent = text;
    host.appendChild(p);
    setTimeout(() => p.remove(), 1100);
  }

  /* ---------------- ARCADE RUSH ---------------- */
  let arcTimer = null, arcStart = 0, arcLimit = 0, arcAnswered = false, arcCtx = null, arcPaused = false;

  function renderArcade(ctx) {
    const st = Arcade.getState();
    const q = st.current;
    const lives = "❤️".repeat(st.lives) + "🤍".repeat(Math.max(0, 3 - st.lives));
    const mult = Arcade.multiplier();
    const multBadge = mult > 1 ? `<span class="arc-mult">${mult}×</span>` : "";
    const comboTag = st.combo >= 2 ? `<span class="arc-combo">🔥 ${st.combo}</span>` : "";
    const qNum = Math.min(st.seen + 1, st.total);
    const qPct = Math.round((st.seen / st.total) * 100);

    root().innerHTML = `
      <div class="arcade ${q.isBoss ? "boss" : ""}">
        <div class="arc-hud">
          <div class="arc-ctrls">
            <button class="quit" id="quitBtn" title="Quit">✕</button>
            <button class="pause" id="pauseBtn" title="Pause">⏸️</button>
          </div>
          <div class="arc-score" id="arcScore">${st.score}<small>pts</small></div>
          <div class="arc-lives">${lives}</div>
        </div>
        <div class="arc-progress">
          <div class="arc-progress-fill" style="width:${qPct}%"></div>
          <span class="arc-progress-text">Question ${qNum} of ${st.total}</span>
        </div>
        <div class="arc-sub">
          <span class="arc-coins">🪙 ${st.coins}</span>
          ${multBadge}${comboTag}
        </div>
        <div class="arc-timer"><div class="arc-timer-fill" id="arcFill"></div></div>
        ${q.isBoss ? `<div class="boss-banner">👹 BOSS WORD · ×3 points!</div>` : ""}
        <div class="powerup-bar" id="powerupBar">${powerupBarHtml(q)}</div>
        ${mascot(st.combo >= 3 ? "cheer" : "neutral", "")}
        <div class="qcard ${q.isBoss ? "boss-card" : ""}" id="qcard">${renderQuestionBody(q)}</div>
        <div class="feedback" id="feedback"></div>
      </div>`;

    arcCtx = ctx;
    root().querySelector("#quitBtn").addEventListener("click", () => { stopArcTimer(); ctx.onQuit(); });
    root().querySelector("#pauseBtn").addEventListener("click", () => pauseArc(ctx));
    wireQuestion(q, { onAnswer: (choice, tile, tiles) => arcadeAnswer(ctx, choice, tile, tiles) });
    wirePowerups(q, ctx);
    startArcTimer(ctx, q.timeLimit);

    // Speak the item, except where that would give the answer away. The online
    // audio can take a moment to load, so once it actually starts, hand back the
    // time it cost — the countdown effectively begins when you hear the word.
    if (q.mode !== "sentence" && q.mode !== "match") {
      const t0 = Date.now();
      Audio2.speak(q.item.hanzi, {
        onstart: () => {
          const lost = Date.now() - t0;
          if (lost > 150 && !arcAnswered && !arcPaused) addArcTime(lost);
        },
      });
    }
  }

  function powerupBarHtml(q) {
    const pu = SRS.getPowerups();
    const buttons = POWERUP_ORDER.filter((id) => (pu[id] || 0) > 0).map((id) => {
      const p = POWERUPS[id];
      // 50/50 only makes sense when there are multiple-choice tiles
      const usable = !(id === "fifty" && (!q.choices || !q.choices.length));
      return `<button class="pu-btn" data-use="${id}" ${usable ? "" : "disabled"}
        title="${esc(p.name)} — ${esc(p.desc)}">${p.icon}<span class="pu-n">${pu[id]}</span></button>`;
    }).join("");
    return buttons || `<span class="pu-empty">No power-ups — buy some in the shop 🛒</span>`;
  }

  function wirePowerups(q, ctx) {
    root().querySelectorAll("[data-use]").forEach((b) =>
      b.addEventListener("click", () => usePowerup(b.dataset.use, q, ctx)));
  }

  function refreshPowerupBar(q) {
    const bar = root().querySelector("#powerupBar");
    if (!bar) return;
    bar.innerHTML = powerupBarHtml(q);
    wirePowerups(q, arcCtx);
  }

  function usePowerup(id, q, ctx) {
    if (arcAnswered) return; // not during feedback
    if (id === "fifty" && (!q.choices || !q.choices.length)) return;

    if (id === "skip") {
      if (!SRS.consumePowerup("skip")) return;
      SFX.tap();
      stopArcTimer();
      Arcade.skip();
      return advanceArcade(ctx);
    }
    if (id === "time") {
      if (!SRS.consumePowerup("time")) return;
      SFX.correct();
      addArcTime(5000);
    } else if (id === "fifty") {
      if (!useFifty(q)) return;
      if (!SRS.consumePowerup("fifty")) return;
      SFX.tap();
    } else if (id === "life") {
      if (!SRS.consumePowerup("life")) return;
      SFX.correct();
      Arcade.gainLife();
      const lifeEl = root().querySelector(".arc-lives");
      const st = Arcade.getState();
      if (lifeEl) lifeEl.textContent = "❤️".repeat(st.lives) + "🤍".repeat(Math.max(0, 3 - st.lives));
    }
    refreshPowerupBar(q);
  }

  function useFifty(q) {
    const tiles = Array.from(root().querySelectorAll(".choice"));
    const wrong = tiles.filter((t) => !q.choices[+t.dataset.i].correct && !t.classList.contains("eliminated"));
    if (!wrong.length) return false;
    SRS.shuffle(wrong).slice(0, 2).forEach((t) => {
      t.classList.add("eliminated");
      t.style.pointerEvents = "none";
    });
    return true;
  }

  function addArcTime(bonus) {
    arcLimit += bonus;
    const elapsed = Date.now() - arcStart;
    const fill = root().querySelector("#arcFill");
    if (fill) {
      fill.style.animation = "none";
      void fill.offsetWidth;
      fill.style.animation = `arctimer ${arcLimit}ms linear forwards`;
      fill.style.animationDelay = `-${elapsed}ms`;
    }
    clearTimeout(arcTimer);
    arcTimer = setTimeout(() => { if (!arcAnswered) onArcTimeout(arcCtx); }, Math.max(0, arcLimit - elapsed));
  }

  function startArcTimer(ctx, limit) {
    arcAnswered = false; arcPaused = false; arcLimit = limit; arcStart = Date.now();
    const fill = root().querySelector("#arcFill");
    if (fill) {
      fill.style.animation = "none";
      void fill.offsetWidth; // restart
      fill.style.animation = `arctimer ${limit}ms linear forwards`;
    }
    clearTimeout(arcTimer);
    arcTimer = setTimeout(() => { if (!arcAnswered) onArcTimeout(ctx); }, limit);
  }
  function stopArcTimer() {
    arcAnswered = true;
    clearTimeout(arcTimer);
    const fill = root().querySelector("#arcFill");
    if (fill) fill.style.animationPlayState = "paused";
  }
  function arcRatio() {
    return Math.max(0, 1 - (Date.now() - arcStart) / arcLimit);
  }

  function pauseArc(ctx) {
    if (arcAnswered || arcPaused) return; // nothing to pause during feedback
    arcPaused = true;
    const remaining = Math.max(0, arcLimit - (Date.now() - arcStart));
    clearTimeout(arcTimer);
    const fill = root().querySelector("#arcFill");
    if (fill) fill.style.animationPlayState = "paused";
    window.speechSynthesis && window.speechSynthesis.cancel();

    const overlay = document.createElement("div");
    overlay.className = "pause-overlay";
    overlay.innerHTML = `
      <div class="pause-card">
        <div class="pause-panda">${pandaSvg("neutral")}</div>
        <h2>Paused</h2>
        <p>休息一下 — take a breather</p>
        <button class="cta" id="resumeBtn">▶︎ Resume</button>
        <button class="cta ghost" id="quitFromPause">Quit to home</button>
      </div>`;
    document.body.appendChild(overlay);
    overlay.querySelector("#resumeBtn").addEventListener("click", () => resumeArc(remaining));
    overlay.querySelector("#quitFromPause").addEventListener("click", () => {
      arcPaused = false;
      removePauseOverlay();
      stopArcTimer();
      ctx.onQuit();
    });
  }

  function resumeArc(remaining) {
    arcPaused = false;
    removePauseOverlay();
    // shift the clock so only `remaining` ms are left, and resume the bar animation
    arcStart = Date.now() - (arcLimit - remaining);
    const fill = root().querySelector("#arcFill");
    if (fill) fill.style.animationPlayState = "running";
    clearTimeout(arcTimer);
    arcTimer = setTimeout(() => { if (!arcAnswered && !arcPaused) onArcTimeout(arcCtx); }, remaining);
  }

  function removePauseOverlay() {
    const o = document.querySelector(".pause-overlay");
    if (o) o.remove();
  }

  /* ---------- sound-check diagnostic ---------- */
  const diagAlive = []; // keep utterances alive (Chrome GC)

  function openSoundCheck() {
    const synth = window.speechSynthesis;
    const voices = synth ? synth.getVoices() : [];
    const zh = voices.filter((v) => /zh|cmn|chinese|mandarin|普通话|国语/i.test(v.lang + " " + v.name));
    const st = Audio2.status();
    const voiceRows = voices.length
      ? voices.map((v) => `<div class="${/zh|cmn/i.test(v.lang) ? "vz" : ""}">${esc(v.name)} — ${esc(v.lang)}${v.default ? " ·default" : ""}</div>`).join("")
      : "<div>(no voices reported)</div>";

    const overlay = document.createElement("div");
    overlay.className = "pause-overlay";
    overlay.innerHTML = `
      <div class="pause-card diag-card">
        <h2>🔧 Sound check</h2>
        <div class="diag-info">
          <div>Speech API: <b>${st.supported}</b> · voices: <b>${st.totalVoices}</b> · Chinese: <b>${zh.length}</b></div>
          <div>Detected voice: <b>${st.voiceName || "NONE"}</b> ${st.voiceLang ? "(" + st.voiceLang + ")" : ""}</div>
          <div>Tab focused: <b>${document.hasFocus()}</b></div>
        </div>
        <div class="diag-tests">
          <button class="cta" data-t="online">▶︎ Test 你好 (online audio)</button>
          <button class="cta ghost" data-t="en">▶︎ Test English (browser voice)</button>
          <button class="cta ghost" data-t="zhv">▶︎ Test 你好 (browser voice)</button>
        </div>
        <div class="diag-log" id="diagLog">Tap a test. You should HEAR each one.</div>
        <details class="diag-voices"><summary>All voices (${voices.length})</summary><div class="vlist">${voiceRows}</div></details>
        <button class="cta ghost" id="diagClose">Close</button>
      </div>`;
    document.body.appendChild(overlay);

    const logEl = overlay.querySelector("#diagLog");
    const lines = [];
    const log = (s) => {
      lines.unshift("• " + s);
      if (lines.length > 14) lines.pop();
      logEl.textContent = lines.join("\n");
    };

    function runTest(kind) {
      if (kind === "online") {
        log("online: requesting audio…");
        Audio2.speakRemote("你好", {
          onstart: () => log("online: ▶ PLAYING — hear it? ✅"),
          onend: () => log("online: ✓ finished"),
        }).catch((e) => log("online: ✗ FAILED (" + (e && e.message) + ") — offline/blocked?"));
        return;
      }
      if (!synth) { log("speechSynthesis missing!"); return; }
      try { synth.resume(); } catch (e) { /* ignore */ }
      let u;
      if (kind === "en") { u = new SpeechSynthesisUtterance("hello, testing one two three"); u.lang = "en-US"; }
      else { u = new SpeechSynthesisUtterance("你好"); if (zh[0]) u.voice = zh[0]; u.lang = (zh[0] && zh[0].lang) || "zh-CN"; }
      u.rate = 0.9; u.volume = 1; u.pitch = 1;
      diagAlive.push(u);
      const drop = () => { const i = diagAlive.indexOf(u); if (i >= 0) diagAlive.splice(i, 1); };
      u.onstart = () => log(kind + ": ▶ STARTED — hear it?");
      u.onend = () => { log(kind + ": ✓ ended"); drop(); };
      u.onerror = (e) => { log(kind + ": ✗ ERROR = " + ((e && e.error) || "?")); drop(); };
      log(kind + ": speak() · voice=" + (u.voice ? u.voice.name : "default"));
      synth.speak(u);
      setTimeout(() => log(kind + ": +400ms speaking=" + synth.speaking), 400);
    }

    overlay.querySelectorAll("[data-t]").forEach((b) =>
      b.addEventListener("click", () => runTest(b.dataset.t)));
    overlay.querySelector("#diagClose").addEventListener("click", () => overlay.remove());
  }

  function arcadeAnswer(ctx, choice, tile, tiles) {
    if (arcAnswered) return;
    const ratio = arcRatio();
    stopArcTimer();
    const correctIndex = Arcade.getState().current.choices.findIndex((c) => c.correct);
    const result = Arcade.answer(choice, ratio);
    result.correctIndex = correctIndex;
    showArcadeFeedback(ctx, result, tile, tiles);
  }
  function onArcTimeout(ctx) {
    if (arcAnswered) return;
    stopArcTimer();
    const correctIndex = Arcade.getState().current.choices.findIndex((c) => c.correct);
    const result = Arcade.timeout();
    result.correctIndex = correctIndex;
    result.timedOut = true;
    showArcadeFeedback(ctx, result, null, root().querySelectorAll(".choice"));
  }

  function showArcadeFeedback(ctx, result, chosenTile, allTiles) {
    allTiles.forEach((t) => (t.style.pointerEvents = "none"));
    allTiles.forEach((t, i) => { if (i === result.correctIndex) { t.classList.add("right"); pop(t); } });
    if (!result.correct && chosenTile) { chosenTile.classList.add("wrong"); shake(chosenTile); }

    const it = result.item;
    const rev = feedbackReveal(it);
    if (result.correct) {
      SFX.correct();
      if (result.combo >= 2) SFX.combo(result.combo);
      setMascot("cheer", result.isBoss ? "厉害!" : rand(PRAISE).zh);
      if (result.combo >= 3) screenGlow();
      floatPoints("+" + result.points);
      Audio2.speak(rev.speak);
      setTimeout(() => advanceArcade(ctx), 1000); // keep the rush going
    } else {
      SFX.wrong();
      setMascot("sad", rand(ENCOURAGE).zh);
      animateOnce(root().querySelector(".arc-lives"), "anim-shake", 450);
      const fb = root().querySelector("#feedback");
      fb.className = "feedback bad pop-in";
      fb.innerHTML = `
        <div class="fb-row">
          <div class="fb-mark">${result.timedOut ? "⏰" : "✗"}</div>
          <div class="fb-info">
            <div class="fb-hanzi">${esc(rev.hanzi)}
              <button class="replay" id="replayBtn">🔊</button></div>
            <div class="fb-pinyin">${rev.pinyin}</div>
            <div class="fb-en">${it.emoji ? it.emoji + " " : ""}${esc(it.en)}</div>
          </div>
        </div>
        <button class="cta continue" id="continueBtn">${result.done ? "See results" : "Continue →"}</button>`;
      fb.querySelector("#replayBtn").addEventListener("click", () => Audio2.speak(rev.speak));
      fb.querySelector("#continueBtn").addEventListener("click", () => advanceArcade(ctx));
      Audio2.speak(rev.speak);
      fb.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }

  function advanceArcade(ctx) {
    const st = Arcade.getState();
    if (st.lives <= 0 || st.seen >= st.total) return showArcadeResult(ctx);
    Arcade.nextQuestion();
    renderArcade(ctx);
  }

  function floatPoints(text) {
    const host = root().querySelector(".arc-score");
    if (!host) return;
    const p = document.createElement("div");
    p.className = "xp-pop arc-pts";
    p.textContent = text;
    host.appendChild(p);
    setTimeout(() => p.remove(), 1100);
  }

  function showArcadeResult(ctx) {
    const sum = Arcade.finish();
    const title = sum.newHighScore
      ? "🏆 New High Score!"
      : sum.clearedRound
      ? "Round complete! 🎉"
      : "Out of lives!";
    root().innerHTML = `
      <div class="result">
        ${mascot(sum.score > 0 ? "cheer" : "sad", sum.newHighScore ? "太厉害了!" : "再来一局!")}
        <h1 class="result-title">${title}</h1>
        <div class="bigscore">${sum.score}<small>points</small></div>
        <div class="result-stats">
          <div class="rstat"><b>🪙 ${sum.coins}</b><small>coins</small></div>
          <div class="rstat"><b>${sum.correctCount}</b><small>correct</small></div>
          <div class="rstat"><b>🔥 ${sum.maxCombo}</b><small>best combo</small></div>
          <div class="rstat"><b>🏆 ${sum.highScore}</b><small>best ever</small></div>
        </div>
        <div class="result-actions">
          <button class="cta" id="againBtn">⚡ Play again</button>
          <button class="cta ghost" id="homeBtn">Home</button>
        </div>
      </div>`;
    root().querySelector("#againBtn").addEventListener("click", ctx.onArcade);
    root().querySelector("#homeBtn").addEventListener("click", ctx.onHome);
    if (sum.score > 0) confetti();
    setTimeout(() => (sum.score > 0 ? SFX.win() : SFX.lose()), 200);
  }

  /* ---------------- MATCH-UP ---------------- */
  function renderMatch(ctx) {
    const hsk = ctx.selectedHsk;
    let pool = window.LESSON_DATA.filter((d) => d.type === "word" && d.hsk === hsk);
    if (pool.length < 5) pool = window.LESSON_DATA.filter((d) => d.type === "word");
    const items = SRS.shuffle(pool.slice()).slice(0, 5);
    const leftOrder = SRS.shuffle(items.map((_, i) => i));
    const rightOrder = SRS.shuffle(items.map((_, i) => i));
    const state = { matched: 0, combo: 0, maxCombo: 0, wrong: 0, total: items.length, selLeft: null };

    const leftTileHtml = (i) => {
      const it = items[i];
      return `<button class="mt left" data-pair="${i}">
        <span class="mt-word"><span class="mt-hanzi">${esc(it.hanzi)}</span>
          <span class="mt-py">${Pinyin.colorize(it.pinyin, it.toneNums)}</span></span>
        <span class="mt-spk">🔊</span></button>`;
    };
    const rightTileHtml = (i) => {
      const it = items[i];
      return `<button class="mt right" data-pair="${i}">
        ${it.emoji ? `<span class="c-emoji">${it.emoji}</span>` : ""}<span>${esc(it.en)}</span></button>`;
    };

    root().innerHTML = `
      <div class="lesson match-screen">
        <div class="lesson-top">
          <button class="quit" id="quitBtn" title="Back home">✕</button>
          <div class="progress"><div class="progress-fill" id="mProg" style="width:0%"></div></div>
          <div class="match-count" id="mCount">0/${items.length}</div>
        </div>
        ${mascot("neutral", "")}
        <p class="hint center">Tap a word, then tap its meaning</p>
        <div class="match-grid">
          <div class="match-col">${leftOrder.map(leftTileHtml).join("")}</div>
          <div class="match-col">${rightOrder.map(rightTileHtml).join("")}</div>
        </div>
      </div>`;

    root().querySelector("#quitBtn").addEventListener("click", ctx.onQuit);
    const leftTiles = Array.from(root().querySelectorAll(".mt.left"));
    const rightTiles = Array.from(root().querySelectorAll(".mt.right"));

    leftTiles.forEach((t) => t.addEventListener("click", () => {
      if (t.classList.contains("done")) return;
      leftTiles.forEach((x) => x.classList.remove("sel"));
      t.classList.add("sel");
      state.selLeft = +t.dataset.pair;
      SFX.tap();
      Audio2.speak(items[state.selLeft].hanzi);
    }));

    rightTiles.forEach((t) => t.addEventListener("click", () => {
      if (t.classList.contains("done")) return;
      if (state.selLeft === null) { shake(t); return; }
      const pair = +t.dataset.pair;
      const lt = leftTiles.find((x) => +x.dataset.pair === state.selLeft);
      if (pair === state.selLeft) {
        t.classList.add("done"); lt.classList.add("done"); lt.classList.remove("sel");
        pop(t); pop(lt);
        state.matched += 1; state.combo += 1;
        state.maxCombo = Math.max(state.maxCombo, state.combo);
        SFX.correct(); if (state.combo >= 2) SFX.combo(state.combo);
        SRS.record(items[pair].hanzi, true);
        Missions.record("correct", 1); Missions.record("combo", state.combo);
        setMascot("cheer", rand(PRAISE).zh);
        state.selLeft = null;
        root().querySelector("#mProg").style.width = Math.round(state.matched / state.total * 100) + "%";
        root().querySelector("#mCount").textContent = state.matched + "/" + state.total;
        if (state.matched >= state.total) setTimeout(finishMatch, 750);
      } else {
        shake(t); if (lt) shake(lt);
        state.wrong += 1; state.combo = 0;
        SRS.record(items[pair].hanzi, false);
        SFX.wrong(); setMascot("sad", rand(ENCOURAGE).zh);
      }
    }));

    function finishMatch() {
      const xpGained = state.total * 10;
      SRS.addXp(xpGained);
      SRS.addCoins(state.total * 2);
      Missions.record("games", 1);
      const streak = SRS.touchStreak();
      const summary = {
        correctCount: state.total, total: state.total + state.wrong, answered: state.total,
        xpGained, maxCombo: state.maxCombo, mistakes: [], streak, newBadges: [],
        gameOver: false, hearts: 5, leveledUp: false, newLevel: SRS.levelInfo().level,
      };
      UI.renderResult(summary, ctx);
    }
  }

  /* ---------------- RESULT ---------------- */
  function renderResult(summary, ctx) {
    const acc = summary.total ? Math.round((summary.correctCount / summary.total) * 100) : 0;
    const title = summary.gameOver ? "Out of hearts!" : (acc === 100 ? "Perfect! 🎉" : "Lesson complete!");

    const mood = summary.gameOver ? "sad" : "cheer";
    const bubble = summary.gameOver ? "再试试! Try again" : (acc === 100 ? "太棒了!" : "做得好! Well done");

    const levelHtml = summary.leveledUp
      ? `<div class="levelup">🎉 <b>Level ${summary.newLevel}!</b> 🎉</div>`
      : "";

    const badgeHtml = summary.newBadges.length
      ? `<div class="new-badges"><h3>New badge${summary.newBadges.length > 1 ? "s" : ""}!</h3>
          <div class="badge-row">${summary.newBadges.map((id) => {
            const b = BADGES[id];
            return `<div class="badge earned big"><span>${b.icon}</span><small>${esc(b.name)}</small></div>`;
          }).join("")}</div></div>`
      : "";

    const mistakeHtml = summary.mistakes.length
      ? `<details class="mistakes"><summary>Review ${summary.mistakes.length} missed</summary>
          ${summary.mistakes.map((it) => `
            <div class="mrow" data-play="${esc(it.hanzi)}">
              <span class="m-hanzi">${esc(it.hanzi)}</span>
              <span class="m-pinyin">${Pinyin.colorize(it.pinyin, it.toneNums)}</span>
              <span class="m-en">${esc(it.en)}</span>
              <span class="m-play">🔊</span>
            </div>`).join("")}</details>`
      : "";

    root().innerHTML = `
      <div class="result">
        ${mascot(mood, bubble)}
        <h1 class="result-title">${title}</h1>
        ${levelHtml}
        <div class="result-stats">
          <div class="rstat"><b>+${summary.xpGained}</b><small>XP</small></div>
          <div class="rstat"><b>${acc}%</b><small>accuracy</small></div>
          <div class="rstat"><b>🔥 ${summary.maxCombo}</b><small>best combo</small></div>
          <div class="rstat"><b>${summary.streak}</b><small>day streak</small></div>
        </div>
        ${badgeHtml}
        ${mistakeHtml}
        <div class="result-actions">
          <button class="cta" id="againBtn">Another lesson</button>
          <button class="cta ghost" id="homeBtn">Home</button>
        </div>
      </div>`;

    root().querySelectorAll(".mrow").forEach((r) =>
      r.addEventListener("click", () => Audio2.speak(r.dataset.play)));
    root().querySelector("#againBtn").addEventListener("click", ctx.onAgain);
    root().querySelector("#homeBtn").addEventListener("click", ctx.onHome);

    // celebration sounds & visuals
    if (summary.gameOver) {
      SFX.lose();
    } else if (acc >= 60) {
      confetti();
      if (summary.leveledUp) setTimeout(() => SFX.levelUp(), 650);
      else SFX.win();
    }
  }

  /* ---------------- 成语 of the Day (interactive mini-lesson) ---------------- */
  function renderIdiomLesson(ctx) {
    const it = window.FEATURED_IDIOM;
    if (!it) return renderHome(ctx);
    const chars = (it.chars && it.chars.length)
      ? it.chars
      : it.hanzi.split("").map((z) => ({ z, p: "", m: "" }));

    const charTiles = chars.map((c, i) => `
      <button class="idiom-char" data-ci="${i}">
        <span class="ic-z">${esc(c.z)}</span>
        ${c.p ? `<span class="ic-p">${esc(c.p)}</span>` : ""}
      </button>`).join("");

    root().innerHTML = `
      <div class="lesson idiom-lesson">
        <div class="lesson-top">
          <button class="quit" id="quitBtn" title="Back home">✕</button>
          <div class="il-tag">📜 成语 · idiom of the day</div>
        </div>
        ${mascot("happy", "学一个成语!")}
        <div class="qcard il-card">
          <div class="il-hanzi">${esc(it.hanzi)}</div>
          <div class="il-pinyin">${Pinyin.colorize(it.pinyin, it.toneNums)}</div>
          <button class="cta il-play" id="ilPlay">🔊 Hear the whole idiom</button>
          <p class="hint">Tap each character to hear it</p>
          <div class="idiom-chars">${charTiles}</div>
          <div class="il-charmean" id="ilCharMean">Tap a character above ☝️</div>
          <div class="il-meaning">means: <b>${esc(it.en)}</b></div>
          ${it.literal ? `<div class="il-literal">literally: ${esc(it.literal)}</div>` : ""}
          ${it.note ? `<div class="il-note">💡 ${esc(it.note)}</div>` : ""}
        </div>
        <div class="result-actions">
          <button class="cta" id="ilPractice">Practice idioms →</button>
          <button class="cta ghost" id="ilDone">Got it! 👍</button>
        </div>
      </div>`;

    root().querySelector("#quitBtn").addEventListener("click", ctx.onHome);
    root().querySelector("#ilDone").addEventListener("click", ctx.onHome);
    root().querySelector("#ilPlay").addEventListener("click", () => Audio2.speak(it.hanzi));
    root().querySelector("#ilPractice").addEventListener("click", () => {
      ctx.selectedMode = "phrase-idiom";
      ctx.onStart();
    });

    const meanEl = root().querySelector("#ilCharMean");
    root().querySelectorAll(".idiom-char").forEach((b) =>
      b.addEventListener("click", () => {
        const c = chars[+b.dataset.ci];
        SFX.tap();
        Audio2.speak(c.z);
        pop(b);
        root().querySelectorAll(".idiom-char").forEach((x) => x.classList.remove("sel"));
        b.classList.add("sel");
        if (meanEl) {
          meanEl.innerHTML = `<b>${esc(c.z)}</b>${c.p ? ` <span class="muted">${esc(c.p)}</span>` : ""}${c.m ? ` — ${esc(c.m)}` : ""}`;
        }
      }));

    setTimeout(() => Audio2.speak(it.hanzi), 350);
  }

  /* ---------------- Reading section ---------------- */
  let readStop = null; // when set, calling it cancels an in-progress "Read all"

  function stopRead() { if (readStop) readStop(); }

  function renderReadingList(ctx) {
    const all = window.READING_DATA || [];
    const hsk = ctx.selectedHsk;
    // keep each story's index into the global array so the reader opens the right one
    let entries = all.map((p, i) => ({ p, i })).filter((e) => e.p.level === hsk);
    if (!entries.length) entries = all.map((p, i) => ({ p, i }));

    const cards = entries.map(({ p, i }) => `
      <button class="read-item" data-i="${i}">
        <span class="read-item-emoji">${p.emoji || "📖"}</span>
        <span class="read-item-text">
          <span class="read-item-zh">${esc(p.title)}</span>
          <small>${esc(p.titleEn)} · HSK ${p.level} · ${p.lines.length} lines</small>
        </span>
        <span class="idiom-go">→</span>
      </button>`).join("");

    root().innerHTML = `
      <div class="lesson reading-screen">
        <div class="lesson-top">
          <button class="quit" id="quitBtn" title="Back home">✕</button>
          <div class="il-tag">📖 Reading · HSK ${hsk}</div>
        </div>
        ${mascot("happy", "读一读!")}
        <p class="hint center">HSK ${hsk} stories — pick one to read and hear</p>
        <div class="read-list">${cards}</div>
      </div>`;

    root().querySelector("#quitBtn").addEventListener("click", ctx.onHome);
    root().querySelectorAll(".read-item").forEach((b) =>
      b.addEventListener("click", () => renderReading(ctx, +b.dataset.i)));
  }

  function renderReading(ctx, idx) {
    const list = window.READING_DATA || [];
    const p = list[idx];
    if (!p) return renderReadingList(ctx);

    const lines = p.lines.map((ln, i) => `
      <div class="read-line" data-i="${i}" data-play="${esc(ln.hanzi)}">
        <div class="rl-hanzi">${esc(ln.hanzi)} <span class="rl-spk">🔊</span></div>
        <div class="rl-py">${esc(ln.pinyin)}</div>
        <div class="rl-en">${esc(ln.en)}</div>
      </div>`).join("");

    root().innerHTML = `
      <div class="lesson reading-view show-py">
        <div class="lesson-top">
          <button class="quit" id="backBtn" title="Back to stories">←</button>
          <div class="il-tag">${p.emoji} ${esc(p.title)} · ${esc(p.titleEn)}</div>
        </div>
        <div class="read-controls">
          <button class="read-toggle on" id="togglePy">拼音 Pinyin</button>
          <button class="read-toggle" id="toggleEn">A文 English</button>
          <button class="read-all" id="readAll">▶︎ Read all</button>
        </div>
        <div class="qcard read-card">${lines}</div>
        <div class="result-actions">
          <button class="cta ghost" id="readHome">Done 👍</button>
        </div>
      </div>`;

    const view = root().querySelector(".reading-view");
    root().querySelector("#backBtn").addEventListener("click", () => { stopRead(); renderReadingList(ctx); });
    root().querySelector("#readHome").addEventListener("click", () => { stopRead(); ctx.onHome(); });

    const togglePy = root().querySelector("#togglePy");
    const toggleEn = root().querySelector("#toggleEn");
    togglePy.addEventListener("click", () => {
      view.classList.toggle("show-py");
      togglePy.classList.toggle("on", view.classList.contains("show-py"));
    });
    toggleEn.addEventListener("click", () => {
      view.classList.toggle("show-en");
      toggleEn.classList.toggle("on", view.classList.contains("show-en"));
    });

    // tap any line to hear just that line
    const lineEls = Array.from(root().querySelectorAll(".read-line"));
    lineEls.forEach((el) => el.addEventListener("click", () => {
      stopRead();
      lineEls.forEach((x) => x.classList.remove("reading-now"));
      el.classList.add("reading-now");
      SFX.tap();
      Audio2.speak(el.dataset.play, { onend: () => el.classList.remove("reading-now") });
    }));

    // "Read all" — speak each line in sequence, highlighting as it goes
    const readAllBtn = root().querySelector("#readAll");
    readAllBtn.addEventListener("click", () => {
      if (readStop) { stopRead(); return; }
      readAllBtn.textContent = "⏹ Stop";
      let cancelled = false;
      readStop = () => {
        cancelled = true;
        lineEls.forEach((x) => x.classList.remove("reading-now"));
        readAllBtn.textContent = "▶︎ Read all";
        readStop = null;
        window.speechSynthesis && window.speechSynthesis.cancel();
      };
      const step = (i) => {
        if (cancelled) return;
        if (i >= lineEls.length) { if (readStop) readStop(); return; }
        lineEls.forEach((x) => x.classList.remove("reading-now"));
        const el = lineEls[i];
        el.classList.add("reading-now");
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        const advance = () => setTimeout(() => step(i + 1), 250);
        Audio2.speak(el.dataset.play, { onend: advance, onerror: advance });
      };
      step(0);
    });
  }

  /* ---------------- confetti ---------------- */
  function confetti() {
    const layer = document.createElement("div");
    layer.className = "confetti-layer";
    document.body.appendChild(layer);
    const colors = ["#58cc02", "#1cb0f6", "#ce82ff", "#ff9600", "#ff4b4b", "#ffd900"];
    for (let i = 0; i < 80; i++) {
      const p = document.createElement("i");
      p.style.left = Math.random() * 100 + "vw";
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = Math.random() * 0.6 + "s";
      p.style.animationDuration = 1.4 + Math.random() * 1.2 + "s";
      p.style.transform = `rotate(${Math.random() * 360}deg)`;
      layer.appendChild(p);
    }
    setTimeout(() => layer.remove(), 3200);
  }

  window.UI = { renderHome, renderLesson, showFeedback, renderResult, renderArcade, renderMatch, renderIdiomLesson, renderReadingList, BADGES };
})();
