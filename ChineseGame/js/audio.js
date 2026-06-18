/*
 * audio.js — Mandarin pronunciation.
 *
 * Primary path: play real MP3 audio from an online TTS service through an
 * <audio> element. This uses the normal media pipeline (the same one that makes
 * the game's sound effects audible), so it works even on machines where the
 * browser's built-in speechSynthesis engine produces no sound.
 *
 * Fallback path: the Web Speech API (speechSynthesis), used only when the
 * network request fails (e.g. offline) so there's still a chance of audio.
 *
 * Exposes window.Audio2 with:
 *   speak(text, {rate, onstart, onend, onerror})
 *   speakRemote(text, opts) / speakLocal(text, opts)  – for the diagnostic panel
 *   unlock()             – call once from a user gesture
 *   hasVoice()           – is a local Mandarin voice available? (fallback only)
 *   voicesLoaded(), ready(cb), status()
 */
(function () {
  const synth = window.speechSynthesis;
  let zhVoice = null;
  let voicesLoaded = false;
  let unlocked = false;
  let lastMode = null; // "remote" | "local" | null — what actually played last
  const readyCallbacks = [];

  /* ---------------- local voice detection (fallback) ---------------- */
  const PREFERRED = [
    "Tingting", "Ting-Ting", "Mei-Jia", "Sinji", "Sin-ji", "Li-mu",
    "Google 普通话（中国大陆）", "Microsoft Huihui", "Microsoft Yaoyao", "Microsoft Kangkang",
  ];

  function allVoices() {
    return synth ? synth.getVoices() : [];
  }
  function pickVoice() {
    const voices = allVoices();
    if (!voices.length) return null;
    for (const name of PREFERRED) {
      const v = voices.find((x) => x.name === name);
      if (v) return v;
    }
    return (
      voices.find((x) => /zh[-_]?CN/i.test(x.lang)) ||
      voices.find((x) => /cmn/i.test(x.lang)) ||
      voices.find((x) => /^zh/i.test(x.lang)) ||
      voices.find((x) => /chinese|mandarin|普通话|国语/i.test(x.name)) ||
      null
    );
  }
  function loadVoices() {
    const v = pickVoice();
    if (v) zhVoice = v;
    if (allVoices().length) voicesLoaded = true;
    if (voicesLoaded) while (readyCallbacks.length) readyCallbacks.shift()();
  }
  if (synth) {
    loadVoices();
    if (synth.onvoiceschanged !== undefined) synth.onvoiceschanged = loadVoices;
    let tries = 0;
    const poll = setInterval(() => {
      loadVoices();
      if (zhVoice || tries++ > 20) clearInterval(poll);
    }, 250);
  }

  /* ---------------- remote TTS (primary) ----------------
     Google Translate's TTS endpoint serves short MP3 clips with no key.
     We try a couple of host/param variants for resilience, and an <audio>
     element plays them through the normal (working) media pipeline. */
  let currentAudio = null;

  const SOURCES = [
    (t) => "https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=zh-CN&q=" + encodeURIComponent(t),
    (t) => "https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=zh-CN&q=" + encodeURIComponent(t),
  ];

  function playUrl(url, opts) {
    return new Promise((resolve, reject) => {
      let a;
      try {
        if (currentAudio) { try { currentAudio.pause(); } catch (e) {} currentAudio = null; }
        a = new Audio();
        a.src = url;
        // NOTE: do NOT set crossOrigin — these TTS hosts don't send CORS headers,
        // and requiring CORS makes the <audio> load fail. Plain playback is fine.
        a.playbackRate = opts.rate && opts.rate < 0.9 ? 0.7 : 1; // "slower" button
        a.preload = "auto";
        currentAudio = a;
      } catch (e) { return reject(e); }

      let settled = false;
      const ok = () => { if (!settled) { settled = true; lastMode = "remote"; if (opts.onstart) opts.onstart(); resolve(); } };
      const fail = (why) => { if (!settled) { settled = true; reject(why || new Error("audio error")); } };

      a.addEventListener("playing", ok);
      a.addEventListener("ended", () => { if (opts.onend) opts.onend(); });
      a.addEventListener("error", () => fail(new Error("load error")));

      const p = a.play();
      if (p && p.then) p.then(ok).catch(fail);
      setTimeout(() => fail(new Error("timeout")), 5000);
    });
  }

  function speakRemote(text, opts) {
    opts = opts || {};
    const tryFrom = (i) => {
      if (i >= SOURCES.length) return Promise.reject(new Error("all TTS sources failed"));
      return playUrl(SOURCES[i](text), opts).catch(() => tryFrom(i + 1));
    };
    return tryFrom(0);
  }

  /* ---------------- local speechSynthesis (fallback) ---------------- */
  function buildUtterance(text, opts) {
    const u = new SpeechSynthesisUtterance(text);
    if (zhVoice) { u.voice = zhVoice; u.lang = zhVoice.lang || "zh-CN"; }
    else u.lang = "zh-CN";
    u.rate = (opts && opts.rate) || 0.9;
    u.pitch = 1;
    u.volume = 1;
    return u;
  }
  const aliveUtterances = [];
  function speakLocal(text, opts) {
    opts = opts || {};
    if (!synth) { if (opts.onerror) opts.onerror({ error: "unsupported" }); return; }
    if (!zhVoice) loadVoices();
    if (synth.speaking || synth.pending) { try { synth.cancel(); } catch (e) {} }
    try { synth.resume(); } catch (e) {}
    const u = buildUtterance(text, opts);
    aliveUtterances.push(u); // keep a reference (Chrome GC bug)
    const drop = () => { const i = aliveUtterances.indexOf(u); if (i >= 0) aliveUtterances.splice(i, 1); };
    u.onstart = () => { lastMode = "local"; if (opts.onstart) opts.onstart(); };
    u.onend = () => { drop(); if (opts.onend) opts.onend(); };
    u.onerror = (e) => { drop(); if (opts.onerror) opts.onerror(e); };
    synth.speak(u);
  }

  /* ---------------- public speak: remote first, local fallback ---------------- */
  function speak(text, opts) {
    opts = opts || {};
    speakRemote(text, opts).catch(() => speakLocal(text, opts));
  }

  function unlock() {
    if (unlocked) return;
    unlocked = true;
    try { if (synth) synth.resume(); } catch (e) {}
  }

  function status() {
    return {
      remote: true,
      lastMode,
      localSupported: !!synth,
      voicesLoaded,
      voiceName: zhVoice ? zhVoice.name : null,
      voiceLang: zhVoice ? zhVoice.lang : null,
      totalVoices: allVoices().length,
      unlocked,
    };
  }

  window.Audio2 = {
    speak,
    speakRemote,
    speakLocal,
    unlock,
    hasVoice: () => !!zhVoice,
    voicesLoaded: () => voicesLoaded,
    ready(cb) { if (voicesLoaded) cb(); else readyCallbacks.push(cb); },
    status,
  };
})();
