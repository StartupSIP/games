# 学 Play — a visual, gamified way to learn Chinese

An audio-first, offline web game for learning Mandarin by **HSK level**. Every word and
phrase is spoken aloud, so you train your ear and spoken recognition on every card.

## How to play

**Just open `index.html` in your browser** (double-click it, or right-click → Open With → Chrome/Safari).
No install, no server, no internet required.

1. Pick an **HSK level** (1–6).
2. Hit **⚡ Arcade Rush** — the main game. Or open **Practice a specific skill** for focused drills.
3. Listen, choose fast, build combos, and keep your lives.
4. Come back daily to grow your **streak**, bank **coins**, and earn **badges**.

Your progress (XP, coins, high score, streak, what you've learned) is saved automatically in the browser.

## ⚡ Arcade Rush (the main game)

One fast, continuous game — no menu of exercise types, just play:

- A **countdown timer** on every word; answer faster for a bigger **speed bonus**.
- A **score multiplier** that climbs as you build a combo (up to 5×).
- **Coins** for every correct answer, saved between sessions.
- **Boss words** every few answers — a phrase or idiom worth **3× points**.
- **3 lives**: a wrong answer or a timeout costs one. Beat your **high score**.
- A round is **10 questions** with a progress bar — clear it alive, or aim for the high score.
- Tap **⏸️** any time to pause — the countdown freezes until you resume.

Question styles are mixed in automatically — listening, reading, tones, phrases, plus
occasional **Match-up** and **Sentence Builder** challenges (these get a longer timer).
Practice lessons are **5 questions** each.

### 🛒 Power-up shop

Spend the coins you earn on power-ups, then use them during Arcade Rush:

- **⏱️ Extra Time** — +5 seconds on the current question's clock
- **✂️ 50 / 50** — removes two wrong answers
- **⏭️ Skip** — skip a question with no penalty
- **❤️ Extra Life** — gain a life

Buy them from the **🛒 Power-up Shop** on the home screen; a bar of your power-ups appears
during Arcade Rush. (Your inventory is saved between sessions.)

## 📋 Daily Missions

Three fresh goals appear each day (e.g. *Answer 15 correctly*, *Hit an 8 combo*,
*Score 2000 in one Rush*). Progress fills as you play — in Arcade **or** practice — and you
**claim coin + XP rewards** when a goal is done. They reset at midnight.

## Practice modes (optional, focused drills)

| Mode | What you do |
|------|-------------|
| **Listen & Match** | Hear a word, pick its meaning |
| **Meaning → Sound** | See a meaning, tap options to listen, pick the matching sound |
| **Tone Trainer** | Hear a word, identify its tone pattern (great for pronunciation) |
| **Read & Hear** | See the characters (and hear them), pick the meaning |
| **Phrases & Idioms** | Everyday spoken phrases and classic chengyu (idioms) |
| **Match-up** | Tap to pair each spoken word with its meaning (not multiple-choice) |
| **Sentence Builder** | Arrange scrambled characters into the correct order |

Pinyin is shown with **tone colours**: <span>1 red · 2 green · 3 blue · 4 purple · neutral grey</span>.

## Audio

There are **two kinds of sound**:

- **Game sound effects** (correct/wrong chimes, combo, level-up) are synthesised in the browser
  and always work — no setup needed, no internet.
- **Spoken Chinese words** stream real Mandarin audio from an online text-to-speech service and
  play through the normal audio pipeline. This works even on machines where the browser's built-in
  speech engine is silent. **It needs an internet connection.** If you're offline, the app falls
  back to the browser's built-in voice (if one is installed).

On the home screen, press **🔊 Test voice** to hear "你好". If you hear nothing, press
**🔧 Sound check** — it tests the online audio and the browser voice separately and shows a live
log so you can see exactly what works.

### Offline fallback: enabling a Mandarin voice

The offline fallback uses your operating system's built-in voice. Most Macs already include the
**Tingting** Mandarin voice. To add one:

- **macOS:** System Settings → Accessibility → Spoken Content → System Voice → Manage Voices →
  add a **Chinese (China)** voice (e.g. *Tingting*). Then reload the page.
- **Windows:** Settings → Time & Language → Language → add **Chinese (Simplified)**, which
  installs its speech voice.
- **Chrome** generally has the widest voice support; try it if Safari has no zh voice.

## Adding your own vocabulary

All content lives in [`js/data/content.js`](js/data/content.js). Append entries like:

```js
{ hanzi: "苹果", pinyin: "píng guǒ", toneNums: [2, 3], en: "apple",
  emoji: "🍎", hsk: 2, type: "word", theme: "food & drink" },
```

- `pinyin` syllables are **space-separated** (used to colour each syllable by tone).
- `toneNums` is one number per syllable: `1–4` for tones, `0` for neutral.
- `type` is `"word"`, `"phrase"`, or `"idiom"`.

## Files

```
index.html            app shell
css/styles.css        theme & animations
js/data/content.js    the vocabulary (HSK 1–6 words, phrases, idioms)
js/audio.js           Mandarin text-to-speech
js/pinyin.js          tone-coloured pinyin
js/srs.js             spaced repetition + saved progress
js/game.js            lesson/session logic & question generation
js/ui.js              screen rendering & confetti
js/app.js             navigation/controller
```

## Notes & roadmap

- Content is a **curated sample** across all six HSK levels plus phrases and idioms — not the
  full HSK lists. Extend it via `content.js` as above.
- Spoken focus is **listen-and-recognize**. Microphone pronunciation scoring is a possible
  future addition.
- Being a static site, it can later be hosted anywhere (GitHub Pages, Netlify) as-is.
