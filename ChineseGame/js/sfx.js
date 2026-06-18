/*
 * sfx.js — game sound effects synthesised with the Web Audio API.
 *
 * These don't depend on any installed voice, so the game always has audio
 * feedback even when Mandarin text-to-speech is unavailable. Call SFX.unlock()
 * from the first user gesture to satisfy the browser autoplay policy.
 */
(function () {
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null;
  let enabled = true;

  function ensure() {
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function unlock() {
    ensure();
  }

  // Play a single tone. type: oscillator type, t0 offset seconds.
  function tone(freq, start, dur, type, gain) {
    const c = ensure();
    if (!c) return;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || "sine";
    osc.frequency.value = freq;
    const t = c.currentTime + start;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain || 0.18, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function play(fn) {
    if (!enabled) return;
    try { fn(); } catch (e) { /* ignore */ }
  }

  const SFX = {
    unlock,
    setEnabled(v) { enabled = v; },
    isEnabled() { return enabled; },

    tap() {
      play(() => tone(440, 0, 0.06, "triangle", 0.08));
    },
    correct() {
      // bright rising major arpeggio
      play(() => {
        tone(659.25, 0.0, 0.12, "triangle", 0.16); // E5
        tone(783.99, 0.09, 0.12, "triangle", 0.16); // G5
        tone(1046.5, 0.18, 0.20, "triangle", 0.18); // C6
      });
    },
    wrong() {
      // soft descending "aw"
      play(() => {
        tone(311.13, 0.0, 0.16, "sawtooth", 0.12); // Eb4
        tone(233.08, 0.12, 0.22, "sawtooth", 0.12); // Bb3
      });
    },
    combo(n) {
      // pitch climbs with the combo count, capped
      const step = Math.min(n, 8);
      play(() => tone(523.25 * Math.pow(2, step / 12), 0, 0.12, "square", 0.12));
    },
    levelUp() {
      play(() => {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
          tone(f, i * 0.1, 0.22, "triangle", 0.18));
      });
    },
    win() {
      play(() => {
        const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
        notes.forEach((f, i) => tone(f, i * 0.12, 0.26, "triangle", 0.17));
      });
    },
    lose() {
      play(() => {
        tone(392, 0.0, 0.2, "sawtooth", 0.13);
        tone(311.13, 0.18, 0.2, "sawtooth", 0.13);
        tone(233.08, 0.36, 0.34, "sawtooth", 0.13);
      });
    },
  };

  window.SFX = SFX;
})();
