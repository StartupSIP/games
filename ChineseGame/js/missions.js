/*
 * missions.js — daily missions.
 *
 * Three goals are chosen each day (deterministically from the date, so they're
 * stable across reloads) and reset at midnight. Gameplay calls Missions.record()
 * to push progress; the player claims coin/XP rewards when a goal is complete.
 *
 * Mission progress is stored in its own localStorage key; rewards are paid out
 * through SRS (coins + XP) so they show up in the normal totals.
 */
(function () {
  const KEY = "xueplay.missions.v2"; // v2: easier targets tuned for 10-Q rounds

  // kind: "count" accumulates; "max" keeps the best single value seen.
  // Targets are tuned for the 10-question Arcade rounds: a combo can't exceed
  // ~10 in a single round, and bosses/tone questions only appear a few times,
  // so goals are reachable in one or two short sessions.
  const POOL = [
    { id: "correct10", icon: "✅", label: "Answer 10 correctly", metric: "correct", target: 10, reward: 30, kind: "count" },
    { id: "correct20", icon: "💪", label: "Answer 20 correctly", metric: "correct", target: 20, reward: 50, kind: "count" },
    { id: "combo5", icon: "🔥", label: "Hit a 5 combo", metric: "combo", target: 5, reward: 30, kind: "max" },
    { id: "combo7", icon: "⚡", label: "Hit a 7 combo", metric: "combo", target: 7, reward: 45, kind: "max" },
    { id: "points1000", icon: "🏆", label: "Score 1000 in one Rush", metric: "points_game", target: 1000, reward: 30, kind: "max" },
    { id: "points2000", icon: "🚀", label: "Score 2000 in one Rush", metric: "points_game", target: 2000, reward: 50, kind: "max" },
    { id: "boss2", icon: "👹", label: "Beat 2 boss words", metric: "boss", target: 2, reward: 40, kind: "count" },
    { id: "measure5", icon: "🧮", label: "Nail 5 measure words", metric: "measure", target: 5, reward: 35, kind: "count" },
    { id: "games2", icon: "🎮", label: "Play 2 games", metric: "games", target: 2, reward: 25, kind: "count" },
  ];
  const BY_ID = {};
  POOL.forEach((m) => (BY_ID[m.id] = m));

  function todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  /* deterministic per-day RNG so the same 3 missions show all day */
  function hashStr(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
    return h;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pickForDay(date) {
    const rng = mulberry32(hashStr(date));
    const pool = POOL.slice();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const chosen = [];
    const usedMetric = new Set();
    for (const m of pool) {
      if (usedMetric.has(m.metric)) continue;
      usedMetric.add(m.metric);
      chosen.push({ id: m.id, progress: 0, claimed: false });
      if (chosen.length === 3) break;
    }
    return chosen;
  }

  function load() {
    let data = null;
    try { data = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* ignore */ }
    if (!data || data.date !== todayStr()) {
      data = { date: todayStr(), list: pickForDay(todayStr()) };
      save(data);
    }
    return data;
  }
  function save(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* ignore */ }
  }

  let state = load();

  function ensureToday() {
    if (state.date !== todayStr()) {
      state = { date: todayStr(), list: pickForDay(todayStr()) };
      save(state);
    }
  }

  function record(metric, value) {
    ensureToday();
    let changed = false;
    for (const entry of state.list) {
      const tpl = BY_ID[entry.id];
      if (!tpl || tpl.metric !== metric || entry.claimed) continue;
      if (tpl.kind === "max") entry.progress = Math.max(entry.progress, value);
      else entry.progress += value;
      if (entry.progress > tpl.target) entry.progress = tpl.target;
      changed = true;
    }
    if (changed) save(state);
  }

  function getToday() {
    ensureToday();
    return state.list.map((entry) => {
      const tpl = BY_ID[entry.id];
      return {
        id: entry.id, icon: tpl.icon, label: tpl.label, target: tpl.target,
        reward: tpl.reward, progress: Math.min(entry.progress, tpl.target),
        claimed: entry.claimed, complete: entry.progress >= tpl.target,
      };
    });
  }

  // Pay out a completed, unclaimed mission. Returns reward coins (0 if N/A).
  function claim(id) {
    ensureToday();
    const entry = state.list.find((e) => e.id === id);
    const tpl = entry && BY_ID[entry.id];
    if (!entry || !tpl || entry.claimed || entry.progress < tpl.target) return 0;
    entry.claimed = true;
    save(state);
    SRS.addCoins(tpl.reward);
    SRS.addXp(Math.round(tpl.reward / 2));
    return tpl.reward;
  }

  function allClaimed() {
    return getToday().every((m) => m.claimed);
  }

  window.Missions = { record, getToday, claim, allClaimed };
})();
