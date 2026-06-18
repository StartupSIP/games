/*
 * pinyin.js — render pinyin with per-syllable tone colours.
 *
 * Tone colours follow the common Pleco/Hanping convention:
 *   1 = red, 2 = green, 3 = blue, 4 = purple, 0/neutral = grey
 */
(function () {
  const TONE_CLASS = {
    1: "tone1",
    2: "tone2",
    3: "tone3",
    4: "tone4",
    0: "tone0",
  };

  const TONE_NAME = {
    1: "1st tone — high & flat (ˉ)",
    2: "2nd tone — rising (ˊ)",
    3: "3rd tone — dipping (ˇ)",
    4: "4th tone — falling (ˋ)",
    0: "neutral tone",
  };

  /* Returns an HTML string: each space-separated syllable wrapped in a
     coloured <span> matching its tone number. */
  function colorize(pinyin, toneNums) {
    const syllables = String(pinyin).trim().split(/\s+/);
    return syllables
      .map((syl, i) => {
        const tone = toneNums && toneNums[i] != null ? toneNums[i] : 0;
        const cls = TONE_CLASS[tone] || "tone0";
        return `<span class="py ${cls}">${escapeHtml(syl)}</span>`;
      })
      .join(" ");
  }

  function toneName(n) {
    return TONE_NAME[n] || TONE_NAME[0];
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }

  window.Pinyin = { colorize, toneName, TONE_CLASS };
})();
