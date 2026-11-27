(function (global) {
  "use strict";

  const Cytogen = (global.Cytogen = global.Cytogen || {});

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function createStepReviewerController(options) {
    const Data = Cytogen.Data;
    const Spaced = Cytogen.SpacedReview;

    const revState = {
      revealed: false,
      showHint: false,
      touchStartX: 0,
      touchStartY: 0
    };

    function getDeck() {
      const st = options.getState();
      return Spaced.buildReviewDeck(
        Data.STUDY_CARDS,
        st.cardRatings,
        st.weakSpotIds,
        st.reviewerDeckFilter || "smart"
      );
    }

    function openCardById(cardId) {
      const st = options.getState();
      let deck = getDeck();
      let idx = deck.findIndex((c) => c.id === cardId);
      if (idx < 0) {
        st.reviewerDeckFilter = "smart";
        deck = getDeck();
        idx = deck.findIndex((c) => c.id === cardId);
      }
      st.reviewerIndex = Math.max(0, idx);
      revState.revealed = false;
      revState.showHint = false;
      options.saveState();
      render();
    }

    function stepBy(delta) {
      const st = options.getState();
      const deck = getDeck();
      if (deck.length === 0) return;
      st.reviewerIndex = (st.reviewerIndex + delta + deck.length) % deck.length;
      revState.revealed = false;
      revState.showHint = false;
      options.saveState();
      render();
    }

    function rateCurrent(rating) {
      const st = options.getState();
      const deck = getDeck();
      if (deck.length === 0) return;
      const idx = Math.max(0, Math.min(st.reviewerIndex, deck.length - 1));
      const card = deck[idx];

      Spaced.applyCardRating(st, card.id, rating);
      if (typeof options.onRecordStep === "function") {
        options.onRecordStep(1);
      }
      revState.revealed = false;
      revState.showHint = false;

      // Advance cleanly to next card
      const updatedDeck = getDeck();
      if (updatedDeck.length > 0) {
        st.reviewerIndex = (idx + 1) % updatedDeck.length;
      } else {
        st.reviewerIndex = 0;
      }
      options.saveState();
      render();
      if (typeof options.onAfterRate === "function") options.onAfterRate(card, rating);
    }

    function render() {
      const mount = document.getElementById("stepReviewerMount");
      if (!mount) return;
      const st = options.getState();
      const deck = getDeck();
      const stats = Spaced.getDeckStats(Data.STUDY_CARDS, st.cardRatings);

      if (deck.length === 0) {
        mount.innerHTML = `
          <div class="glass-panel reviewer-header-card">
            <div class="reviewer-top-row">
              <h2 class="lab-title">Step-by-Step Active Recall Reviewer</h2>
              <select class="select-input" id="revDeckSelect" style="width:auto; min-width:210px;">
                <option value="smart" ${st.reviewerDeckFilter === "smart" ? "selected" : ""}>Smart Priority Queue (All 27)</option>
                <option value="weak" ${st.reviewerDeckFilter === "weak" ? "selected" : ""}>Needs Review / Weak Spots</option>
                <option value="disorders" ${st.reviewerDeckFilter === "disorders" ? "selected" : ""}>Genetic Disorders</option>
                <option value="lab" ${st.reviewerDeckFilter === "lab" ? "selected" : ""}>Lab Diagnostics</option>
                <option value="rdna" ${st.reviewerDeckFilter === "rdna" ? "selected" : ""}>Genetic Eng &amp; rDNA</option>
                <option value="txtl" ${st.reviewerDeckFilter === "txtl" ? "selected" : ""}>Transcription &amp; Translation</option>
              </select>
            </div>
            <div class="empty-state">
              Zero cards currently flagged for Needs Review / Weak Spots! Switch back to <strong>Smart Priority Queue</strong> to review all topics.
            </div>
          </div>
        `;
        bindDeckSelector();
        return;
      }

      const idx = Math.max(0, Math.min(st.reviewerIndex, deck.length - 1));
      st.reviewerIndex = idx;
      const card = deck[idx];
      const pct = Math.round(((idx + 1) / deck.length) * 100);
      const timeEst = Spaced.estimateRemainingMinutes(deck.length - idx);
      const rating = (st.cardRatings && st.cardRatings[card.id]) || "unseen";

      mount.innerHTML = `
        <div class="glass-panel reviewer-header-card">
          <div class="reviewer-top-row">
            <div>
              <h2 class="lab-title">Step-by-Step Active Recall</h2>
              <div class="reviewer-progress-meta">
                <strong class="mono">Step ${idx + 1} of ${deck.length}</strong>
                <span>&middot;</span>
                <span>${escapeHtml(timeEst)}</span>
                <span>&middot;</span>
                <span>Mastered: <strong>${stats.mastered}</strong> &middot; Needs Review: <strong>${stats["needs-review"]}</strong></span>
              </div>
            </div>
            <select class="select-input" id="revDeckSelect" style="width:auto; min-width:215px;" aria-label="Reviewer topic deck">
              <option value="smart" ${st.reviewerDeckFilter === "smart" ? "selected" : ""}>Smart Priority Queue (27)</option>
              <option value="weak" ${st.reviewerDeckFilter === "weak" ? "selected" : ""}>Needs Review / Weak Spots</option>
              <option value="disorders" ${st.reviewerDeckFilter === "disorders" ? "selected" : ""}>Genetic Disorders (8)</option>
              <option value="lab" ${st.reviewerDeckFilter === "lab" ? "selected" : ""}>Lab Diagnostics (5)</option>
              <option value="rdna" ${st.reviewerDeckFilter === "rdna" ? "selected" : ""}>Genetic Eng &amp; rDNA (6)</option>
              <option value="txtl" ${st.reviewerDeckFilter === "txtl" ? "selected" : ""}>Transcription &amp; Translation (8)</option>
            </select>
          </div>
          <div class="bar-track" aria-label="Session progress ${pct}%">
            <div class="bar-fill" style="width:${pct}%"></div>
          </div>
        </div>

        <article class="glass-panel recall-card" id="activeRecallCard">
          <div class="card-meta">
            <span class="module-tag">${escapeHtml(card.moduleLabel)}</span>
            <div class="card-badges">
              <span class="gene-pill">${escapeHtml(rating.toUpperCase())}</span>
              ${card.examTrap ? '<span class="badge-trap">Exam Trap</span>' : ""}
            </div>
          </div>

          <h3 class="card-title">${escapeHtml(card.title)}</h3>

          <div class="recall-prompt-box">
            <span class="strand-label">Active Recall Prompt</span>
            <div class="recall-prompt-text">${escapeHtml(card.recallPrompt)}</div>
            ${revState.showHint ? `<div class="recall-hint-box"><strong>Hint:</strong> ${escapeHtml(card.recallHint)}</div>` : ""}
          </div>

          <div class="control-group">
            ${!revState.revealed ? `<button class="btn-primary" id="revRevealBtn" type="button">Reveal Answer (Space)</button>` : ""}
            <button class="btn-ghost" id="revHintBtn" type="button">${revState.showHint ? "Hide Hint" : "Show Hint"}</button>
            <button class="btn-ghost" id="revSync3DBtn" type="button">Sync 3D Stage</button>
          </div>

          ${revState.revealed ? `
            <div class="recall-answer-panel">
              <p class="card-summary">${escapeHtml(card.summary)}</p>
              <ul class="card-bullets">
                ${card.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
              </ul>
              <div class="gene-row">
                ${card.genes.map((g) => `<span class="gene-pill">${escapeHtml(g)}</span>`).join("")}
              </div>
              ${card.examTrap ? `<div class="trap-box"><strong>Watch Out:</strong> ${escapeHtml(card.examTrap)}</div>` : ""}
              <div>
                <div class="field-label" style="margin-bottom:6px;">Rate your recall to guide priority review &amp; advance your daily streak:</div>
                <div class="rating-grid">
                  <button class="rate-btn rate-again" data-rate="needs-review" type="button">1 &middot; Needs Review</button>
                  <button class="rate-btn rate-good" data-rate="good" type="button">2 &middot; Good</button>
                  <button class="rate-btn rate-mastered" data-rate="mastered" type="button">3 &middot; Mastered</button>
                </div>
              </div>
            </div>
          ` : ""}

          <div class="reviewer-nav-row">
            <div class="control-group">
              <button class="btn-ghost" id="revPrevBtn" type="button">&lsaquo; Prev Step</button>
              <button class="btn-ghost" id="revNextBtn" type="button">Next Step &rsaquo;</button>
            </div>
            <span class="kbd-hint">Shortcuts: Space reveal &middot; &larr;/&rarr; navigate &middot; 1/2/3 rate</span>
          </div>
        </article>
      `;

      bindDeckSelector();

      const revealBtn = mount.querySelector("#revRevealBtn");
      if (revealBtn) {
        revealBtn.addEventListener("click", () => {
          revState.revealed = true;
          render();
        });
      }

      const hintBtn = mount.querySelector("#revHintBtn");
      if (hintBtn) {
        hintBtn.addEventListener("click", () => {
          revState.showHint = !revState.showHint;
          render();
        });
      }

      const syncBtn = mount.querySelector("#revSync3DBtn");
      if (syncBtn) {
        syncBtn.addEventListener("click", () => {
          if (typeof options.onSync3D === "function") options.onSync3D(card.stage.mode, card.stage.step);
        });
      }

      const prevBtn = mount.querySelector("#revPrevBtn");
      const nextBtn = mount.querySelector("#revNextBtn");
      if (prevBtn) prevBtn.addEventListener("click", () => stepBy(-1));
      if (nextBtn) nextBtn.addEventListener("click", () => stepBy(1));

      mount.querySelectorAll("[data-rate]").forEach((btn) => {
        btn.addEventListener("click", () => rateCurrent(btn.getAttribute("data-rate")));
      });

      const cardEl = mount.querySelector("#activeRecallCard");
      if (cardEl) {
        cardEl.addEventListener("touchstart", (e) => {
          if (e.touches && e.touches[0]) {
            revState.touchStartX = e.touches[0].clientX;
            revState.touchStartY = e.touches[0].clientY;
          }
        }, { passive: true });
        cardEl.addEventListener("touchend", (e) => {
          if (!e.changedTouches || !e.changedTouches[0]) return;
          const dx = e.changedTouches[0].clientX - revState.touchStartX;
          const dy = e.changedTouches[0].clientY - revState.touchStartY;
          if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            stepBy(dx < 0 ? 1 : -1);
          }
        }, { passive: true });
      }
    }

    function bindDeckSelector() {
      const sel = document.getElementById("revDeckSelect");
      if (sel) {
        sel.addEventListener("change", () => {
          const st = options.getState();
          st.reviewerDeckFilter = sel.value;
          st.reviewerIndex = 0;
          revState.revealed = false;
          revState.showHint = false;
          options.saveState();
          render();
        });
      }
    }

    function handleKeydown(e) {
      const st = options.getState();
      if (st.activeTab !== "reviewer") return;
      const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.code === "Space" || e.key === " ") {
        if (!revState.revealed) {
          if (typeof e.preventDefault === "function") e.preventDefault();
          revState.revealed = true;
          render();
        }
      } else if (e.key === "ArrowRight") {
        stepBy(1);
      } else if (e.key === "ArrowLeft") {
        stepBy(-1);
      } else if (revState.revealed && (e.key === "1" || e.key === "2" || e.key === "3")) {
        const map = { "1": "needs-review", "2": "good", "3": "mastered" };
        rateCurrent(map[e.key]);
      }
    }

    return {
      render,
      openCardById,
      stepBy,
      rateCurrent,
      handleKeydown,
      reveal: () => { revState.revealed = true; render(); },
      isRevealed: () => revState.revealed
    };
  }

  Cytogen.StepReviewer = {
    createStepReviewerController
  };
})(window);
