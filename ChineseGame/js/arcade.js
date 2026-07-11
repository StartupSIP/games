/*
 * arcade.js — "Arcade Rush": one fast, continuous, timed game.
 *
 * Unlike the practice lessons (game.js), there is no fixed question count and
 * no menu of exercise types — question styles are mixed automatically. You play
 * against a per-word countdown for speed bonuses and a growing score multiplier,
 * collect coins, and face a "boss word" every few correct answers. Three lives;
 * a wrong answer or a timeout costs one.
 */
(function () {
  const DATA = window.LESSON_DATA;

  // single-tap word modes, so the timer stays fair and fast.
  const WORD_MODES = ["listen-match", "char-recognition"];
  const BOSS_MODE = "phrase-idiom";

  const WORD_TIME = 8000;   // ms
  const BOSS_TIME = 12000;  // ms
  const SENTENCE_TIME = 18000; // multi-tap, needs longer
  const MATCH_TIME = 20000;    // matching a small board
  const MATCH_PAIRS = 3;       // pairs per arcade match challenge
  const START_LIVES = 3;
  const BOSS_EVERY = 3;     // a 成语/phrase boss after this many correct answers (more chengyu!)
  const ROUND_LENGTH = 10;  // a round is this many questions (then you win the round)
  const BASE = 100;

  let s = null;
  let wordPool = [];
  let bossPool = [];
  let sentencePool = [];
  let measurePool = [];

  function start(opts) {
    const hsk = opts && opts.hsk ? opts.hsk : "all";
    wordPool = DATA.filter((d) => d.type === "word" && (hsk === "all" || d.hsk === hsk));
    if (wordPool.length < 4) wordPool = DATA.filter((d) => d.type === "word"); // safety
    // Boss rounds favour 成语 (idioms); fall back to phrases only if too few.
    const idioms = DATA.filter((d) => d.type === "idiom");
    bossPool = idioms.length >= 4
      ? idioms
      : DATA.filter((d) => d.type === "phrase" || d.type === "idiom");
    sentencePool = DATA.filter((d) => d.hanzi.length >= 2 && (hsk === "all" || d.hsk === hsk));
    if (sentencePool.length < 1) sentencePool = DATA.filter((d) => d.hanzi.length >= 2);
    const md = window.MEASURE_DATA || [];
    measurePool = md.filter((d) => hsk === "all" || d.hsk === hsk);
    if (measurePool.length < 4) measurePool = md;

    s = {
      hsk,
      total: ROUND_LENGTH,
      score: 0,
      coins: 0,
      lives: START_LIVES,
      combo: 0,
      maxCombo: 0,
      correctCount: 0,
      seen: 0,
      xpGained: 0,
      sinceBoss: 0,
      recent: [],
      current: null,
    };
    nextQuestion();
    return s;
  }

  function multiplier() {
    return 1 + Math.min(Math.floor(s.combo / 3), 4); // 1× … 5×
  }

  function pickItem(pool) {
    const fresh = pool.filter((d) => !s.recent.includes(d.hanzi));
    const arr = fresh.length >= 4 ? fresh : pool;
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function nextQuestion() {
    const isBoss = s.sinceBoss >= BOSS_EVERY && bossPool.length >= 4;
    let q;
    if (isBoss) {
      const item = pickItem(bossPool);
      q = Game.buildQuestion(item, bossPool, BOSS_MODE);
      q.isBoss = true;
      q.timeLimit = BOSS_TIME;
      s.sinceBoss = 0;
    } else {
      const roll = Math.random();
      if (roll < 0.2 && wordPool.length >= MATCH_PAIRS + 1) {
        // Match-up challenge: a small board you must clear
        const items = SRS.shuffle(wordPool.slice()).slice(0, MATCH_PAIRS);
        q = { mode: "match", items, item: items[0], choices: [], isBoss: false, timeLimit: MATCH_TIME };
      } else if (roll < 0.4 && sentencePool.length >= 1) {
        // Sentence builder: arrange the characters
        const item = pickItem(sentencePool);
        q = Game.buildQuestion(item, sentencePool, "sentence");
        q.isBoss = false;
        q.timeLimit = SENTENCE_TIME;
      } else if (roll < 0.6 && measurePool.length >= 4) {
        // Measure-word challenge: pick the right classifier
        const item = pickItem(measurePool);
        q = Game.buildQuestion(item, measurePool, "measure");
        q.isBoss = false;
        q.timeLimit = WORD_TIME;
      } else {
        const item = pickItem(wordPool);
        const mode = WORD_MODES[Math.floor(Math.random() * WORD_MODES.length)];
        q = Game.buildQuestion(item, wordPool, mode);
        q.isBoss = false;
        q.timeLimit = WORD_TIME;
      }
    }
    s.recent.push(q.item.hanzi);
    if (s.recent.length > 6) s.recent.shift();
    s.current = q;
    return q;
  }

  // timeLeftRatio: 0..1 of the timer remaining when answered (0 for a timeout)
  function answer(choice, timeLeftRatio) {
    const q = s.current;
    const correct = !!(choice && choice.correct);
    s.seen += 1;
    SRS.record(q.item.hanzi, correct);

    let points = 0, coins = 0;
    if (correct) {
      s.combo += 1;
      s.maxCombo = Math.max(s.maxCombo, s.combo);
      s.correctCount += 1;
      s.sinceBoss += 1;
      const speed = Math.round(Math.max(0, timeLeftRatio) * 80);
      points = Math.round((BASE + speed) * multiplier());
      if (q.isBoss) points *= 3;
      coins = q.isBoss ? 10 : 2;
      s.score += points;
      s.coins += coins;
      s.xpGained += q.isBoss ? 15 : 5;
      Missions.record("correct", 1);
      Missions.record("combo", s.combo);
      if (q.isBoss) Missions.record("boss", 1);
      if (q.mode === "measure") Missions.record("measure", 1);
    } else {
      s.combo = 0;
      s.lives -= 1;
    }

    return {
      correct,
      isBoss: q.isBoss,
      points,
      coins,
      combo: s.combo,
      multiplier: multiplier(),
      score: s.score,
      lives: s.lives,
      coinsTotal: s.coins,
      item: q.item,
      gameOver: s.lives <= 0,                       // ran out of lives
      roundComplete: s.lives > 0 && s.seen >= s.total, // finished the round alive
      done: s.lives <= 0 || s.seen >= s.total,
    };
  }

  function timeout() {
    return answer(null, 0);
  }

  // Skip power-up: burn this question slot, no score, no life lost.
  function skip() {
    s.seen += 1;
    s.combo = 0;
    return { done: s.lives <= 0 || s.seen >= s.total };
  }

  // Extra-life power-up: gain a life (capped).
  function gainLife() {
    s.lives = Math.min(s.lives + 1, 5);
    return s.lives;
  }

  function finish() {
    SRS.addXp(s.xpGained);
    SRS.addCoins(s.coins);
    Missions.record("points_game", s.score);
    Missions.record("games", 1);
    const newHigh = SRS.recordHighScore(s.score);
    const streak = SRS.touchStreak();
    return {
      score: s.score,
      coins: s.coins,
      correctCount: s.correctCount,
      seen: s.seen,
      total: s.total,
      clearedRound: s.lives > 0, // survived the whole round
      maxCombo: s.maxCombo,
      xpGained: s.xpGained,
      newHighScore: newHigh,
      highScore: SRS.get().highScore,
      streak,
    };
  }

  function getState() {
    return s;
  }

  window.Arcade = { start, nextQuestion, answer, timeout, skip, gainLife, finish, getState, multiplier };
})();
