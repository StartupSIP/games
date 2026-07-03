/*
 * app.js — controller. Owns navigation between Home → Lesson → Result and
 * connects UI events to Game/SRS logic.
 */
(function () {
  const ctx = {
    selectedHsk: 1,
    selectedMode: "listen-match",
    onSelectHsk(h) { ctx.selectedHsk = h; UI.renderHome(ctx); },
    onSelectMode(m) { ctx.selectedMode = m; UI.renderHome(ctx); },
    onStart: startLesson,
    onArcade: startArcade,
    onIdiomLesson: openIdiomLesson,
    onReading: openReading,
    onQuit: goHome,
    onAnswer: handleAnswer,
    onAgain: startLesson,
    onHome: goHome,
  };

  function startArcade() {
    window.speechSynthesis && window.speechSynthesis.cancel();
    Arcade.start({ hsk: ctx.selectedHsk });
    UI.renderArcade(ctx);
  }

  function openIdiomLesson() {
    window.speechSynthesis && window.speechSynthesis.cancel();
    UI.renderIdiomLesson(ctx);
  }

  function openReading() {
    window.speechSynthesis && window.speechSynthesis.cancel();
    UI.renderReadingList(ctx);
  }

  function goHome() {
    window.speechSynthesis && window.speechSynthesis.cancel();
    UI.renderHome(ctx);
  }

  function startLesson() {
    if (ctx.selectedMode === "match") {
      window.speechSynthesis && window.speechSynthesis.cancel();
      return UI.renderMatch(ctx);
    }
    const hsk = ctx.selectedMode === "phrase-idiom" ? "all" : ctx.selectedHsk;
    const session = Game.start({ mode: ctx.selectedMode, hsk });
    if (!session.questions.length) {
      alert("No items available for this combination yet.");
      return;
    }
    UI.renderLesson(ctx);
  }

  function handleAnswer(choice, tile, allTiles) {
    const q = Game.current();
    const correctIndex = q.choices.findIndex((c) => c.correct);
    const result = Game.answer(choice);
    result.correctIndex = correctIndex;

    UI.showFeedback(result, tile, allTiles, () => {
      if (result.gameOver) return showResult();
      const nextQ = Game.next();
      if (!nextQ) return showResult();
      UI.renderLesson(ctx);
    });
  }

  function showResult() {
    const summary = Game.finish();
    UI.renderResult(summary, ctx);
  }

  // The first real user gesture unlocks the speech + audio engines, which
  // browsers keep locked until the user interacts with the page.
  function unlockAudio() {
    Audio2.unlock();
    SFX.unlock();
    window.removeEventListener("pointerdown", unlockAudio);
    window.removeEventListener("keydown", unlockAudio);
  }

  // boot once voices have had a chance to load (so the audio warning is accurate)
  function boot() {
    window.addEventListener("pointerdown", unlockAudio);
    window.addEventListener("keydown", unlockAudio);
    Audio2.ready(() => UI.renderHome(ctx));
    // safety: render even if ready never fires
    setTimeout(() => {
      if (!document.querySelector(".home, .lesson, .result")) UI.renderHome(ctx);
    }, 1200);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
