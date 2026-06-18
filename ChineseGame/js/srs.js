/*
 * srs.js — lightweight spaced-repetition + all persistent progress.
 *
 * Everything lives under one localStorage key. We use a Leitner-style box
 * system: each item has a box 0..5. Correct → box up (longer interval),
 * wrong → back to box 1 (review soon). Due date = lastSeen + interval(box).
 *
 * State shape:
 * {
 *   xp, streak, lastPlayed (yyyy-mm-dd), badges: [],
 *   items: { [hanzi]: { box, due (ms epoch), seen, correct } }
 * }
 */
(function () {
  const KEY = "xueplay.v1";

  // Box → interval in days. Box 0 means brand new (always due).
  const INTERVALS = [0, 1, 2, 4, 8, 16];
  const DAY = 24 * 60 * 60 * 1000;

  function todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return migrate(JSON.parse(raw));
    } catch (e) {
      /* ignore corrupt storage */
    }
    return { xp: 0, streak: 0, lastPlayed: null, badges: [], items: {}, coins: 0, highScore: 0,
      powerups: { time: 0, fifty: 0, skip: 0, life: 0 } };
  }

  function migrate(s) {
    s.items = s.items || {};
    s.badges = s.badges || [];
    s.xp = s.xp || 0;
    s.streak = s.streak || 0;
    s.coins = s.coins || 0;
    s.highScore = s.highScore || 0;
    s.powerups = Object.assign({ time: 0, fifty: 0, skip: 0, life: 0 }, s.powerups || {});
    return s;
  }

  let state = load();

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      /* storage may be full / disabled — fail silently */
    }
  }

  /* ---- progress per item ---- */
  function record(hanzi, correct) {
    const now = Date.now();
    const it = state.items[hanzi] || { box: 0, due: 0, seen: 0, correct: 0 };
    it.seen += 1;
    if (correct) {
      it.correct += 1;
      it.box = Math.min(it.box + 1, INTERVALS.length - 1);
    } else {
      it.box = 1; // relearn soon
    }
    it.due = now + INTERVALS[it.box] * DAY;
    state.items[hanzi] = it;
    save();
  }

  function isDue(hanzi) {
    const it = state.items[hanzi];
    if (!it) return true; // never seen
    return it.due <= Date.now();
  }

  function isLearned(hanzi) {
    const it = state.items[hanzi];
    return !!it && it.box >= 3;
  }

  function masteryFor(items) {
    // fraction of the supplied items that are "learned"
    if (!items.length) return 0;
    const learned = items.filter((x) => isLearned(x.hanzi)).length;
    return learned / items.length;
  }

  /* Build a lesson queue from a pool: due/new items first, then the rest. */
  function buildQueue(pool, size) {
    const due = [];
    const fresh = [];
    const later = [];
    for (const item of pool) {
      const it = state.items[item.hanzi];
      if (!it) fresh.push(item);
      else if (it.due <= Date.now()) due.push(item);
      else later.push(item);
    }
    shuffle(due);
    shuffle(fresh);
    shuffle(later);
    // prioritise things needing review, mix in new material
    const ordered = [...due, ...fresh, ...later];
    return ordered.slice(0, size);
  }

  /* ---- XP / streak / badges ---- */
  function addXp(n) {
    state.xp += n;
    save();
  }

  function levelInfo() {
    // Each level needs progressively more XP: level n needs 100*n cumulative.
    const xp = state.xp;
    let level = 1;
    let needed = 100;
    let acc = 0;
    while (xp >= acc + needed) {
      acc += needed;
      level += 1;
      needed = 100 * level;
    }
    return { level, intoLevel: xp - acc, levelSpan: needed };
  }

  function touchStreak() {
    const today = todayStr();
    if (state.lastPlayed === today) return state.streak;
    const yesterday = new Date(Date.now() - DAY).toISOString().slice(0, 10);
    if (state.lastPlayed === yesterday) state.streak += 1;
    else state.streak = 1;
    state.lastPlayed = today;
    save();
    return state.streak;
  }

  function awardBadge(id) {
    if (!state.badges.includes(id)) {
      state.badges.push(id);
      save();
      return true;
    }
    return false;
  }

  function addCoins(n) {
    state.coins = (state.coins || 0) + n;
    save();
    return state.coins;
  }

  // Deduct coins if affordable. Returns true on success.
  function spendCoins(n) {
    if ((state.coins || 0) < n) return false;
    state.coins -= n;
    save();
    return true;
  }

  function getPowerups() {
    return state.powerups;
  }
  function grantPowerup(id, n) {
    state.powerups[id] = (state.powerups[id] || 0) + (n || 1);
    save();
  }
  // Use one if available. Returns true if consumed.
  function consumePowerup(id) {
    if ((state.powerups[id] || 0) <= 0) return false;
    state.powerups[id] -= 1;
    save();
    return true;
  }

  // Returns true if this is a new high score.
  function recordHighScore(score) {
    if (score > (state.highScore || 0)) {
      state.highScore = score;
      save();
      return true;
    }
    return false;
  }

  function get() {
    return state;
  }

  function reset() {
    state = { xp: 0, streak: 0, lastPlayed: null, badges: [], items: {}, coins: 0, highScore: 0,
      powerups: { time: 0, fifty: 0, skip: 0, life: 0 } };
    save();
  }

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  window.SRS = {
    record, isDue, isLearned, masteryFor, buildQueue,
    addXp, levelInfo, touchStreak, awardBadge,
    addCoins, spendCoins, recordHighScore,
    getPowerups, grantPowerup, consumePowerup,
    get, reset, shuffle,
  };
})();
