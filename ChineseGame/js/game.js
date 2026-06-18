/*
 * game.js — session state + per-mode question generation.
 *
 * A "session" is one lesson: a queue of questions, hearts, combo, scoring.
 * Game.start(opts) creates a session; Game.answer(choice) scores it.
 * Rendering lives in ui.js — this file is pure logic.
 */
(function () {
  const DATA = window.LESSON_DATA;

  const MODES = {
    "listen-match": {
      label: "Listen & Match",
      icon: "👂",
      blurb: "Hear it, pick the meaning",
    },
    "meaning-sound": {
      label: "Meaning → Sound",
      icon: "🔊",
      blurb: "See the meaning, find the spoken word",
    },
    "tone-trainer": {
      label: "Tone Trainer",
      icon: "🎚️",
      blurb: "Hear it, name the tones",
    },
    "char-recognition": {
      label: "Read & Hear",
      icon: "🀄",
      blurb: "See the characters, pick the meaning",
    },
    "phrase-idiom": {
      label: "Phrases & Idioms",
      icon: "💬",
      blurb: "Everyday phrases and chengyu",
    },
    "match": {
      label: "Match-up",
      icon: "🔗",
      blurb: "Pair each word with its meaning",
    },
    "sentence": {
      label: "Sentence Builder",
      icon: "🧩",
      blurb: "Arrange the characters in order",
    },
  };

  const QUESTIONS_PER_LESSON = 5;
  const START_HEARTS = 5;

  let session = null;

  /* ---------- pool selection ---------- */
  function poolFor(mode, hsk) {
    let pool = DATA;
    if (mode === "phrase-idiom") {
      pool = DATA.filter((d) => d.type === "phrase" || d.type === "idiom");
    } else if (mode === "sentence") {
      pool = DATA.filter((d) => d.hanzi.length >= 2); // need at least 2 characters to arrange
    } else {
      pool = DATA.filter((d) => d.type === "word");
    }
    if (hsk && hsk !== "all") {
      pool = pool.filter((d) => d.hsk === hsk);
    }
    return pool;
  }

  /* ---------- question builders ---------- */
  function pickDistractors(item, pool, n, keyFn) {
    const wantKey = keyFn(item);
    const others = SRS.shuffle(
      pool.filter((d) => d.hanzi !== item.hanzi && keyFn(d) !== wantKey)
    );
    return others.slice(0, n);
  }

  function tonePattern(toneNums) {
    return toneNums.map((t) => (t === 0 ? "•" : t)).join("-");
  }

  function makeTonePatternChoices(item, pool) {
    const correct = tonePattern(item.toneNums);
    const seen = new Set([correct]);
    const out = [{ label: correct, correct: true }];
    // distractors: real patterns of the same length from the pool
    const sameLen = SRS.shuffle(
      pool.filter((d) => d.toneNums.length === item.toneNums.length)
    );
    for (const d of sameLen) {
      const p = tonePattern(d.toneNums);
      if (!seen.has(p)) {
        seen.add(p);
        out.push({ label: p, correct: false });
      }
      if (out.length >= 4) break;
    }
    // if not enough, synthesise random patterns
    while (out.length < 4) {
      const len = item.toneNums.length;
      const p = Array.from({ length: len }, () => 1 + Math.floor(Math.random() * 4)).join("-");
      if (!seen.has(p)) {
        seen.add(p);
        out.push({ label: p, correct: false });
      }
    }
    return SRS.shuffle(out);
  }

  function buildQuestion(item, pool, mode) {
    if (mode === "sentence") {
      // tiles are the individual characters, shuffled out of order
      const tiles = SRS.shuffle(item.hanzi.split(""));
      return { mode, item, choices: [], answer: item.hanzi, tiles };
    }

    if (mode === "tone-trainer") {
      return {
        mode,
        item,
        choices: makeTonePatternChoices(item, pool),
      };
    }

    // meaning-based choices (english) for listen-match / char-recognition / phrase-idiom
    if (mode === "listen-match" || mode === "char-recognition" || mode === "phrase-idiom") {
      const distractors = pickDistractors(item, pool, 3, (d) => d.en);
      const choices = SRS.shuffle([
        { label: item.en, emoji: item.emoji, hanzi: item.hanzi, pinyin: item.pinyin, toneNums: item.toneNums, correct: true },
        ...distractors.map((d) => ({
          label: d.en, emoji: d.emoji, hanzi: d.hanzi, pinyin: d.pinyin, toneNums: d.toneNums, correct: false,
        })),
      ]);
      return { mode, item, choices };
    }

    // meaning-sound: choices are spoken words (audio buttons). Pick the one that
    // sounds like the target meaning shown in the prompt.
    if (mode === "meaning-sound") {
      const distractors = pickDistractors(item, pool, 3, (d) => d.hanzi);
      const choices = SRS.shuffle([
        { hanzi: item.hanzi, pinyin: item.pinyin, toneNums: item.toneNums, correct: true },
        ...distractors.map((d) => ({
          hanzi: d.hanzi, pinyin: d.pinyin, toneNums: d.toneNums, correct: false,
        })),
      ]);
      return { mode, item, choices };
    }

    throw new Error("Unknown mode: " + mode);
  }

  /* ---------- session lifecycle ---------- */
  function start(opts) {
    const mode = opts.mode;
    const hsk = opts.hsk;
    const pool = poolFor(mode, hsk);
    const items = SRS.buildQueue(pool, QUESTIONS_PER_LESSON);
    const questions = items.map((it) => buildQuestion(it, pool, mode));

    session = {
      mode,
      hsk,
      questions,
      index: 0,
      hearts: START_HEARTS,
      combo: 0,
      maxCombo: 0,
      correctCount: 0,
      xpGained: 0,
      mistakes: [],
      total: questions.length,
    };
    return session;
  }

  function current() {
    if (!session || session.index >= session.questions.length) return null;
    return session.questions[session.index];
  }

  /* Score the current question. Returns a result descriptor. */
  function answer(choice) {
    const q = current();
    if (!q) return null;
    const correct = !!choice.correct;

    SRS.record(q.item.hanzi, correct);

    if (correct) {
      session.combo += 1;
      session.maxCombo = Math.max(session.maxCombo, session.combo);
      session.correctCount += 1;
      // base 10 XP + combo bonus (capped)
      const bonus = Math.min(session.combo - 1, 5) * 2;
      const gained = 10 + bonus;
      session.xpGained += gained;
      Missions.record("correct", 1);
      Missions.record("combo", session.combo);
      if (q.mode === "tone-trainer") Missions.record("tone", 1);
    } else {
      session.combo = 0;
      session.hearts -= 1;
      session.mistakes.push(q.item);
    }

    return {
      correct,
      hearts: session.hearts,
      combo: session.combo,
      item: q.item,
      gameOver: session.hearts <= 0,
    };
  }

  function next() {
    if (!session) return null;
    session.index += 1;
    return current();
  }

  function finish() {
    if (!session) return null;
    const levelBefore = SRS.levelInfo().level;
    SRS.addXp(session.xpGained);
    const levelAfter = SRS.levelInfo().level;
    const streak = SRS.touchStreak();
    Missions.record("games", 1);
    const newBadges = checkBadges(session);
    const summary = {
      leveledUp: levelAfter > levelBefore,
      newLevel: levelAfter,
      correctCount: session.correctCount,
      total: session.total,
      answered: session.index,
      xpGained: session.xpGained,
      maxCombo: session.maxCombo,
      mistakes: session.mistakes.slice(),
      streak,
      newBadges,
      gameOver: session.hearts <= 0,
      hearts: session.hearts,
    };
    return summary;
  }

  function checkBadges(s) {
    const awarded = [];
    const tryAward = (id) => {
      if (SRS.awardBadge(id)) awarded.push(id);
    };
    if (s.correctCount >= 1) tryAward("first-steps");
    if (s.total > 0 && s.correctCount === s.total) tryAward("flawless");
    if (s.maxCombo >= 5) tryAward("on-fire");
    const st = SRS.get();
    if (st.streak >= 3) tryAward("streak-3");
    if (st.streak >= 7) tryAward("streak-7");
    if (st.xp >= 500) tryAward("scholar");
    return awarded;
  }

  function getSession() {
    return session;
  }

  window.Game = {
    MODES,
    start, current, answer, next, finish,
    poolFor, getSession, tonePattern, buildQuestion,
    QUESTIONS_PER_LESSON,
  };
})();
