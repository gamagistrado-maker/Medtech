(function (global) {
  "use strict";

  const Cytogen = (global.Cytogen = global.Cytogen || {});

  const TOUR_STEPS = [
    {
      title: "1. Explore the Interactive Mind Map",
      body: "Start in Mind Map view (or Outline List on phones) to see how Genetic Disorders, Lab Diagnostics, Genetic Engineering/rDNA, and Transcription & Translation connect. Tap any node to preview it or jump directly to that review step."
    },
    {
      title: "2. Practice Active Recall Step-by-Step",
      body: "In Step Reviewer, read the recall prompt first before tapping 'Reveal Answer' (or pressing Space). Rate yourself as Needs Review, Good, or Mastered so priority cards resurface automatically."
    },
    {
      title: "3. Lock In Your Daily Streak with Cyto",
      body: "Each active-recall card rated, Practice Lab drill checked, or 5-question Quiz batch submitted advances your daily goal. Complete your daily target to grow Cyto's local calendar streak!"
    }
  ];

  function renderGuideBanner(container, state, handlers) {
    if (!container) return;
    container.classList.toggle("is-hidden", Boolean(state.guideDismissed));
    if (state.guideDismissed) {
      container.innerHTML = "";
      return;
    }

    container.innerHTML = `
      <div class="guide-banner-top">
        <div>
          <div class="guide-title">How to Review Cytogenetics (3-Step Guided Flow)</div>
          <div class="brand-sub">Follow this study loop to retain pathways, lab tests, and exam traps without passive cramming.</div>
        </div>
        <div class="control-group">
          <button class="btn-secondary" id="openTourModalBtn" type="button">Quick Tour</button>
          <button class="btn-secondary" id="dismissGuideBtn" type="button" aria-label="Dismiss review guide">Dismiss</button>
        </div>
      </div>
      <div class="guide-steps">
        <button class="guide-step-pill" data-guidetab="mindmap" type="button">
          <span class="guide-step-num">1</span>
          <span style="flex:1;"><strong>Explore Mind Map</strong><br><span class="brand-sub">Zoom, expand branches &amp; pick a topic</span></span>
          <span>&rsaquo;</span>
        </button>
        <button class="guide-step-pill" data-guidetab="reviewer" type="button">
          <span class="guide-step-num">2</span>
          <span style="flex:1;"><strong>Step-by-Step Recall</strong><br><span class="brand-sub">Prompt &rarr; Reveal &rarr; Rate mastery</span></span>
          <span>&rsaquo;</span>
        </button>
        <button class="guide-step-pill" data-guidetab="quiz" type="button">
          <span class="guide-step-num">3</span>
          <span style="flex:1;"><strong>Streak Check-in &amp; 5Q Quiz</strong><br><span class="brand-sub">Grow Cyto's daily streak &amp; catch traps</span></span>
          <span>&rsaquo;</span>
        </button>
      </div>
    `;

    const dismissBtn = container.querySelector("#dismissGuideBtn");
    if (dismissBtn) {
      dismissBtn.addEventListener("click", () => {
        if (handlers && typeof handlers.onDismiss === "function") handlers.onDismiss();
      });
    }

    const modalBtn = container.querySelector("#openTourModalBtn");
    if (modalBtn) {
      modalBtn.addEventListener("click", () => {
        if (handlers && typeof handlers.onOpenModal === "function") handlers.onOpenModal(0);
      });
    }

    container.querySelectorAll("[data-guidetab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (handlers && typeof handlers.onNavigate === "function") {
          handlers.onNavigate(btn.getAttribute("data-guidetab"));
        }
      });
    });
  }

  function renderTourModal(modalEl, stepIdx, handlers) {
    if (!modalEl) return;
    const idx = Math.max(0, Math.min(stepIdx, TOUR_STEPS.length - 1));
    const step = TOUR_STEPS[idx];
    modalEl.classList.add("open");
    modalEl.innerHTML = `
      <div class="glass-panel modal-card" role="dialog" aria-modal="true" aria-labelledby="tourModalTitle">
        <div class="modal-header">
          <span class="module-tag">Study Guide &middot; Step ${idx + 1} of ${TOUR_STEPS.length}</span>
          <button class="btn-secondary" id="closeTourModalBtn" type="button">Close</button>
        </div>
        <div class="modal-body">
          <h3 class="lab-title" id="tourModalTitle">${step.title}</h3>
          <p class="card-summary">${step.body}</p>
          <div class="reviewer-nav-row">
            <button class="btn-secondary" id="tourPrevBtn" type="button" ${idx === 0 ? "disabled" : ""}>&lsaquo; Back</button>
            <div class="control-group">
              ${idx < TOUR_STEPS.length - 1
                ? `<button class="btn-primary" id="tourNextBtn" type="button">Next &rsaquo;</button>`
                : `<button class="btn-primary" id="tourDoneBtn" type="button">Start Reviewing</button>`}
            </div>
          </div>
        </div>
      </div>
    `;

    const closeBtn = modalEl.querySelector("#closeTourModalBtn");
    const prevBtn = modalEl.querySelector("#tourPrevBtn");
    const nextBtn = modalEl.querySelector("#tourNextBtn");
    const doneBtn = modalEl.querySelector("#tourDoneBtn");

    if (closeBtn) closeBtn.addEventListener("click", () => modalEl.classList.remove("open"));
    if (prevBtn) prevBtn.addEventListener("click", () => renderTourModal(modalEl, idx - 1, handlers));
    if (nextBtn) nextBtn.addEventListener("click", () => renderTourModal(modalEl, idx + 1, handlers));
    if (doneBtn) {
      doneBtn.addEventListener("click", () => {
        modalEl.classList.remove("open");
        if (handlers && typeof handlers.onFinish === "function") handlers.onFinish();
      });
    }
  }

  Cytogen.GuideTour = {
    TOUR_STEPS,
    renderGuideBanner,
    renderTourModal
  };
})(window);
