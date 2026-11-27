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

  function bootApp() {
    const Data = Cytogen.Data;
    const StorageRepo = Cytogen.Storage.createStorageRepository();
    const Streak = Cytogen.Streak;
    const Spaced = Cytogen.SpacedReview;

    let appState = StorageRepo.load();
    appState.streak = Streak.reconcileDayRollover(appState.streak);

    function saveState() {
      appState = StorageRepo.save(appState);
    }

    const stage3D = Cytogen.Stage3D.createStage3DController();
    const mindMap = Cytogen.MindMap.createMindMapController({
      getState: () => appState,
      onOpenInReviewer: (cardId) => {
        switchTab("reviewer");
        stepReviewer.openCardById(cardId);
      },
      onSync3D: (mode, step) => open3DAt(mode, step)
    });

    const stepReviewer = Cytogen.StepReviewer.createStepReviewerController({
      getState: () => appState,
      saveState,
      onSync3D: (mode, step) => open3DAt(mode, step),
      onRecordStep: (delta) => advanceStreak(delta),
      onAfterRate: () => {
        renderHUDMetrics();
        renderConceptCards();
        renderSidebarTopicTree();
        mindMap.render();
      }
    });

    function open3DAt(mode, step) {
      appState.splitCollapsed = false;
      appState.dockPane = "stage3d";
      const dock = document.getElementById("companionDock");
      if (dock) dock.classList.add("mobile-open");
      applyDockAndSplit();
      stage3D.set3DMode(mode, step);
      stage3D.handleResize();
      saveState();
    }

    function advanceStreak(stepsDelta) {
      const res = Streak.recordStudyActivity(appState.streak, stepsDelta);
      appState.streak = res.streak;
      saveState();
      renderMascotAndHeader();
    }

    function applyTheme() {
      const root = document.documentElement;
      if (root && typeof root.setAttribute === "function") {
        root.setAttribute("data-theme", appState.theme === "light" ? "light" : "dark");
      }
      const btn = document.getElementById("themeToggleBtn");
      if (btn) btn.textContent = appState.theme === "light" ? "Dark Lab" : "Daylight Lab";
    }

    function applyDockAndSplit() {
      const ws = document.getElementById("workspaceRoot");
      const splitBtn = document.getElementById("toggleSplitBtn");
      if (ws) ws.classList.toggle("split-collapsed", Boolean(appState.splitCollapsed));
      if (splitBtn) splitBtn.textContent = appState.splitCollapsed ? "Show Split Pane" : "Hide Split Pane";

      const is3D = appState.dockPane === "stage3d";
      const tabComp = document.getElementById("dockTabCompanionBtn");
      const tab3D = document.getElementById("dockTab3DBtn");
      const paneComp = document.getElementById("dockPaneCompanion");
      const pane3D = document.getElementById("dockPane3D");

      if (tabComp) tabComp.classList.toggle("active", !is3D);
      if (tab3D) tab3D.classList.toggle("active", is3D);
      if (paneComp) paneComp.classList.toggle("active", !is3D);
      if (pane3D) pane3D.classList.toggle("active", is3D);

      if (is3D) stage3D.handleResize();
    }

    function renderMascotAndHeader() {
      const mascotMount = document.getElementById("mascotMount");
      Cytogen.Mascot.renderMascotWidget(mascotMount, appState, {
        onChangeGoal: (goal) => {
          appState.streak = Streak.setDailyGoal(appState.streak, goal);
          saveState();
          renderMascotAndHeader();
        }
      });
      renderHUDMetrics();
    }

    function renderGuide() {
      const banner = document.getElementById("guideBannerMount");
      const modal = document.getElementById("tourModalBackdrop");
      Cytogen.GuideTour.renderGuideBanner(banner, appState, {
        onDismiss: () => {
          appState.guideDismissed = true;
          saveState();
          renderGuide();
        },
        onOpenModal: (startIdx) => {
          Cytogen.GuideTour.renderTourModal(modal, startIdx, {
            onFinish: () => switchTab("reviewer")
          });
        },
        onNavigate: (tab) => switchTab(tab)
      });
    }

    function renderSidebarTopicTree() {
      const treeEl = document.getElementById("sidebarTopicTree");
      if (!treeEl) return;
      const deck = Spaced.buildReviewDeck(
        Data.STUDY_CARDS,
        appState.cardRatings,
        appState.weakSpotIds,
        appState.reviewerDeckFilter || "smart"
      );
      const currentCard = deck[Math.max(0, Math.min(appState.reviewerIndex, deck.length - 1))];
      const currentId = currentCard ? currentCard.id : "";

      treeEl.innerHTML = Data.MODULES_META.map((mod) => {
        const modCards = Data.STUDY_CARDS.filter((c) => c.module === mod.id);
        return `
          <div style="margin-bottom:6px;">
            <div class="field-label" style="margin-bottom:4px; color:${mod.color};">${escapeHtml(mod.label)}</div>
            <div style="display:flex; flex-direction:column; gap:4px;">
              ${modCards.map((c) => {
                const r = (appState.cardRatings && appState.cardRatings[c.id]) || "unseen";
                return `
                  <button class="sidebar-tree-btn ${c.id === currentId ? "active" : ""}" data-sidecard="${c.id}" type="button">
                    <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(c.title)}</span>
                    <span class="gene-pill">${r === "mastered" ? "✓" : r === "needs-review" ? "!" : "·"}</span>
                  </button>
                `;
              }).join("")}
            </div>
          </div>
        `;
      }).join("");

      treeEl.querySelectorAll("[data-sidecard]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-sidecard");
          switchTab("reviewer");
          stepReviewer.openCardById(id);
          renderSidebarTopicTree();
        });
      });
    }

    function renderHUDMetrics() {
      const reviewedPill = document.getElementById("reviewedPill");
      if (reviewedPill) {
        reviewedPill.innerHTML = `Reviewed: <strong>${appState.reviewedIds.length} / ${Data.STUDY_CARDS.length}</strong>`;
      }

      const scorePill = document.getElementById("scorePill");
      if (scorePill) {
        const pct = appState.quizTotalAnswered > 0
          ? Math.round((appState.quizTotalCorrect / appState.quizTotalAnswered) * 100) + "%"
          : "--";
        scorePill.innerHTML = `Quiz: <strong>${pct}</strong>`;
      }

      const weakCount = appState.weakSpotIds.length;
      const weakVal = document.getElementById("weakCountVal");
      if (weakVal) weakVal.textContent = String(weakCount);

      const weakHeaderBtn = document.getElementById("weakHeaderBtn");
      if (weakHeaderBtn) weakHeaderBtn.classList.toggle("has-weak", weakCount > 0);

      const weakFilterChip = document.getElementById("weakFilterChip");
      if (weakFilterChip) weakFilterChip.textContent = `Weak-Spot Review (${weakCount})`;

      const streakPill = document.getElementById("streakHeaderPill");
      if (streakPill) {
        const s = appState.streak;
        const goalMet = s.dailyProgress >= s.dailyGoal;
        streakPill.classList.toggle("goal-met", goalMet);
        streakPill.innerHTML = `🔥 <strong>${s.currentStreak}d</strong> &middot; ${s.dailyProgress}/${s.dailyGoal}`;
      }
    }

    /* =========================================================
       CONCEPT EXPLORER
       ========================================================= */
    function getFilteredCards() {
      const q = (appState.searchQuery || "").trim().toLowerCase();
      return Data.STUDY_CARDS.filter((card) => {
        if (appState.moduleFilter === "weak") {
          if (!appState.weakSpotIds.includes(card.id)) return false;
        } else if (appState.moduleFilter !== "all" && card.module !== appState.moduleFilter) {
          return false;
        }
        if (appState.examTrapsOnly && !card.examTrap) return false;
        if (!q) return true;
        const haystack = [card.title, card.summary, card.moduleLabel, card.examTrap]
          .concat(card.bullets)
          .concat(card.genes)
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      });
    }

    function toggleWeakSpot(conceptId, forceState) {
      const idx = appState.weakSpotIds.indexOf(conceptId);
      if (forceState === true) {
        if (idx < 0) appState.weakSpotIds.push(conceptId);
      } else if (forceState === false) {
        if (idx >= 0) appState.weakSpotIds.splice(idx, 1);
      } else {
        if (idx >= 0) appState.weakSpotIds.splice(idx, 1);
        else appState.weakSpotIds.push(conceptId);
      }
      saveState();
      renderHUDMetrics();
    }

    function renderConceptCards() {
      const grid = document.getElementById("cardsGrid");
      if (!grid) return;

      document.querySelectorAll("#moduleFilterChips .filter-chip").forEach((chip) => {
        chip.classList.toggle("active", chip.getAttribute("data-module") === appState.moduleFilter);
      });
      const trapBtn = document.getElementById("examTrapFilterBtn");
      if (trapBtn) trapBtn.classList.toggle("active", Boolean(appState.examTrapsOnly));

      const cards = getFilteredCards();
      if (cards.length === 0) {
        grid.innerHTML = `<div class="glass-panel empty-state" style="grid-column:1/-1;">
          ${appState.moduleFilter === "weak"
            ? "No weak spots flagged right now. Missed quiz questions or 'Needs Review' recall cards appear here."
            : "No study cards match the current search or filter criteria."}
        </div>`;
        return;
      }

      grid.innerHTML = cards.map((card) => {
        const isReviewed = appState.reviewedIds.includes(card.id);
        const isWeak = appState.weakSpotIds.includes(card.id);
        const rating = (appState.cardRatings && appState.cardRatings[card.id]) || "unseen";
        const modClass = card.module === "lab" ? "lab" : card.module === "rdna" ? "rdna" : card.module === "txtl" ? "txtl" : "";
        return `
          <article class="glass-panel concept-card ${isReviewed ? "is-reviewed" : ""} ${isWeak ? "is-weak" : ""}" data-cardid="${card.id}">
            <div class="card-meta">
              <span class="module-tag ${modClass}">${escapeHtml(card.moduleLabel)}</span>
              <div class="card-badges">
                ${rating === "mastered" ? '<span class="badge-mastered">Mastered</span>' : ""}
                ${card.examTrap ? '<span class="badge-trap">Exam Trap</span>' : ""}
                ${isWeak ? '<span class="badge-weak">Weak Spot</span>' : ""}
              </div>
            </div>
            <h3 class="card-title">${escapeHtml(card.title)}</h3>
            <p class="card-summary">${escapeHtml(card.summary)}</p>
            <ul class="card-bullets">
              ${card.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
            </ul>
            <div class="gene-row">
              ${card.genes.map((g) => `<span class="gene-pill">${escapeHtml(g)}</span>`).join("")}
            </div>
            ${card.examTrap ? `<div class="trap-box"><strong>Watch Out:</strong> ${escapeHtml(card.examTrap)}</div>` : ""}
            <div class="card-actions">
              <div class="control-group">
                <button class="btn-ghost" data-action="view3d" data-id="${card.id}" type="button">View in 3D</button>
                <button class="btn-ghost" data-action="recall" data-id="${card.id}" type="button">Recall Step</button>
              </div>
              <div class="control-group">
                <button class="btn-ghost ${isWeak ? "active" : ""}" data-action="toggleweak" data-id="${card.id}" type="button">${isWeak ? "Weak Spot" : "Flag Weak"}</button>
                <button class="btn-ghost ${isReviewed ? "active" : ""}" data-action="togglereview" data-id="${card.id}" type="button">${isReviewed ? "Reviewed ✓" : "Mark Read"}</button>
              </div>
            </div>
          </article>
        `;
      }).join("");

      grid.querySelectorAll("button[data-action]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-id");
          const action = btn.getAttribute("data-action");
          const card = Data.STUDY_CARDS.find((c) => c.id === id);
          if (!card) return;
          if (action === "view3d") {
            open3DAt(card.stage.mode, card.stage.step);
          } else if (action === "recall") {
            switchTab("reviewer");
            stepReviewer.openCardById(card.id);
          } else if (action === "togglereview") {
            const idx = appState.reviewedIds.indexOf(id);
            if (idx >= 0) appState.reviewedIds.splice(idx, 1);
            else {
              appState.reviewedIds.push(id);
              advanceStreak(1);
            }
            saveState();
            renderHUDMetrics();
            renderConceptCards();
          } else if (action === "toggleweak") {
            toggleWeakSpot(id);
            renderConceptCards();
            stepReviewer.render();
          }
        });
      });
    }

    /* =========================================================
       PRACTICE LAB: TRANSCRIPTION & CODON BUILDER
       ========================================================= */
    function complementDNAToCoding(b) {
      return b === "A" ? "T" : b === "T" ? "A" : b === "C" ? "G" : b === "G" ? "C" : "?";
    }

    function transcribeBase(b) {
      return b === "A" ? "U" : b === "T" ? "A" : b === "C" ? "G" : b === "G" ? "C" : "?";
    }

    function anticodonFromCodon(codon) {
      return codon.split("").map((b) => (b === "A" ? "U" : b === "U" ? "A" : b === "C" ? "G" : b === "G" ? "C" : "?")).join("");
    }

    function groupTriplets(seq) {
      const out = [];
      for (let i = 0; i < seq.length; i += 3) out.push(seq.slice(i, i + 3));
      return out.join(" ");
    }

    function transcribeAndTranslate(rawInput) {
      const stripped = String(rawInput || "").toUpperCase().replace(/3'|5'|->|→|-|\s+/g, "");
      const invalidChars = stripped.replace(/[ATCG]/g, "");
      const cleanTemplate = stripped.replace(/[^ATCG]/g, "");
      const codingStr = cleanTemplate.split("").map(complementDNAToCoding).join("");
      const mrnaStr = cleanTemplate.split("").map(transcribeBase).join("");

      const codons = [];
      let terminated = false;
      for (let i = 0; i + 2 < mrnaStr.length; i += 3) {
        const triplet = mrnaStr.slice(i, i + 3);
        const isStop = Data.STOP_CODONS.has(triplet);
        const isStart = triplet === "AUG" && !terminated;
        const aa = Data.CODON_TABLE[triplet] || "Unknown";
        const anticodon = isStop ? null : anticodonFromCodon(triplet);
        const preTerminated = terminated;
        if (isStop) terminated = true;
        codons.push({ index: codons.length + 1, codon: triplet, anticodon, aminoAcid: aa, isStart, isStop, untranslated: preTerminated });
      }
      return { cleanTemplate, codingStr, mrnaStr, codons, remainder: mrnaStr.length % 3, invalidChars };
    }

    function renderTranscriptionLab(seqText) {
      const inputEl = document.getElementById("templateSeqInput");
      const raw = typeof seqText === "string" ? seqText : (inputEl ? inputEl.value : "3'-TAC GGA CTT ACT-5'");
      const res = transcribeAndTranslate(raw);

      const warnBox = document.getElementById("seqWarningBox");
      if (warnBox) {
        const warnings = [];
        if (res.invalidChars.length > 0) warnings.push(`Ignored non-DNA characters (${escapeHtml(res.invalidChars)}). DNA template uses A, T, C, G.`);
        if (res.cleanTemplate.length === 0) warnings.push("Enter at least 3 DNA template nucleotides (A, T, C, G) to form a codon.");
        else if (res.remainder !== 0) warnings.push(`Incomplete trailing triplet (${res.remainder} extra base${res.remainder > 1 ? "s" : ""}): non-multiples of 3 demonstrate a frameshift reading-frame disruption.`);
        warnBox.style.display = warnings.length > 0 ? "block" : "none";
        warnBox.innerHTML = warnings.join(" ");
      }

      const strandOut = document.getElementById("strandOutput");
      if (strandOut) {
        strandOut.innerHTML = `
          <div class="strand-line">
            <span class="strand-label">DNA Template (3'&rarr;5')</span>
            <span class="strand-seq template">3'-${escapeHtml(groupTriplets(res.cleanTemplate) || "---")}-5'</span>
          </div>
          <div class="strand-line">
            <span class="strand-label">DNA Coding (5'&rarr;3')</span>
            <span class="strand-seq coding">5'-${escapeHtml(groupTriplets(res.codingStr) || "---")}-3'</span>
          </div>
          <div class="strand-line">
            <span class="strand-label">mRNA Transcript (5'&rarr;3')</span>
            <span class="strand-seq mrna">5'-${escapeHtml(groupTriplets(res.mrnaStr) || "---")}-3'</span>
          </div>
        `;
      }

      const codonGrid = document.getElementById("codonGrid");
      if (codonGrid) {
        if (res.codons.length === 0) {
          codonGrid.innerHTML = '<div class="empty-state">No complete triplet codons yet.</div>';
        } else {
          codonGrid.innerHTML = res.codons.map((c) => {
            const cls = ["codon-card", c.isStart ? "is-start" : "", c.isStop ? "is-stop" : "", c.untranslated ? "is-untranslated" : ""].filter(Boolean).join(" ");
            let note = "Elongation sense codon (A-site entry)";
            if (c.untranslated) note = "Downstream of stop codon (untranslated)";
            else if (c.isStart) note = "Initiator codon (P-site start)";
            else if (c.isStop) note = "Release signal — no amino acid";
            return `
              <div class="${cls}">
                <div class="codon-idx">
                  <span>Codon #${c.index}</span>
                  <span>${c.isStart ? "START" : c.isStop ? "STOP" : c.untranslated ? "POST-STOP" : "SENSE"}</span>
                </div>
                <div class="codon-triplet">5'-${escapeHtml(c.codon)}-3'</div>
                <div class="codon-anticodon">${c.anticodon ? `tRNA Anticodon: 3'-${escapeHtml(c.anticodon)}-5'` : "No tRNA anticodon (Stop)"}</div>
                <div class="codon-aa">${escapeHtml(c.aminoAcid)}</div>
                <div class="codon-note">${escapeHtml(note)}</div>
              </div>
            `;
          }).join("");
        }
      }
    }

    /* =========================================================
       PRACTICE LAB: MENDELIAN CROSS CALCULATOR
       ========================================================= */
    const CROSS_MODES = {
      AR: {
        title: "Autosomal Recessive",
        alleles: ["AA", "Aa", "aa"],
        defaultP1: "Aa",
        defaultP2: "Aa",
        conditions: [
          { id: "CFTR", label: "Cystic fibrosis (CFTR)" },
          { id: "HBB", label: "Sickle cell disease (HBB)" },
          { id: "PAH", label: "PAH single-gene autosomal recessive" },
          { id: "TYR", label: "TYR single-gene autosomal recessive" }
        ]
      },
      AD: {
        title: "Autosomal Dominant",
        alleles: ["HH", "Hh", "hh"],
        defaultP1: "Hh",
        defaultP2: "hh",
        conditions: [
          { id: "HTT", label: "Huntington disease (HTT)" },
          { id: "FGFR3", label: "Achondroplasia (FGFR3)" }
        ]
      }
    };

    let crossMode = "AR";

    function normalizeGenotype(a1, a2) {
      return [a1, a2].sort((x, y) => {
        const xu = x === x.toUpperCase();
        const yu = y === y.toUpperCase();
        if (xu === yu) return x.localeCompare(y);
        return xu ? -1 : 1;
      }).join("");
    }

    function computeCrossOutcomes(mode, p1, p2) {
      const g1 = [p1[0], p1[1]];
      const g2 = [p2[0], p2[1]];
      const cells = [];
      const counts = {};
      for (let r = 0; r < 2; r++) {
        const row = [];
        for (let c = 0; c < 2; c++) {
          const geno = normalizeGenotype(g1[r], g2[c]);
          const status = mode === "AR"
            ? (geno === "aa" ? "affected" : geno === "Aa" ? "carrier" : "unaffected")
            : (geno.includes("H") ? "affected" : "unaffected");
          row.push({ geno, status });
          counts[geno] = (counts[geno] || 0) + 1;
        }
        cells.push(row);
      }
      return { g1, g2, cells, counts };
    }

    function populateCrossSelectors() {
      const cfg = CROSS_MODES[crossMode];
      const condSel = document.getElementById("crossConditionSelect");
      const p1Sel = document.getElementById("parent1Select");
      const p2Sel = document.getElementById("parent2Select");
      if (condSel) condSel.innerHTML = cfg.conditions.map((c) => `<option value="${c.id}">${escapeHtml(c.label)}</option>`).join("");
      if (p1Sel) p1Sel.innerHTML = cfg.alleles.map((g) => `<option value="${g}" ${g === cfg.defaultP1 ? "selected" : ""}>${g}</option>`).join("");
      if (p2Sel) p2Sel.innerHTML = cfg.alleles.map((g) => `<option value="${g}" ${g === cfg.defaultP2 ? "selected" : ""}>${g}</option>`).join("");
      renderCrossOutput();
    }

    function renderCrossOutput() {
      const p1 = (document.getElementById("parent1Select") || {}).value || CROSS_MODES[crossMode].defaultP1;
      const p2 = (document.getElementById("parent2Select") || {}).value || CROSS_MODES[crossMode].defaultP2;
      const { g1, g2, cells, counts } = computeCrossOutcomes(crossMode, p1, p2);

      const punnettEl = document.getElementById("punnettContainer");
      if (punnettEl) {
        punnettEl.innerHTML = `
          <table class="punnett-table" aria-label="Punnett Square">
            <thead><tr><th>${escapeHtml(p1)} &times; ${escapeHtml(p2)}</th><th>${escapeHtml(g2[0])}</th><th>${escapeHtml(g2[1])}</th></tr></thead>
            <tbody>
              <tr><th>${escapeHtml(g1[0])}</th><td class="punnett-cell ${cells[0][0].status}">${escapeHtml(cells[0][0].geno)}</td><td class="punnett-cell ${cells[0][1].status}">${escapeHtml(cells[0][1].geno)}</td></tr>
              <tr><th>${escapeHtml(g1[1])}</th><td class="punnett-cell ${cells[1][0].status}">${escapeHtml(cells[1][0].geno)}</td><td class="punnett-cell ${cells[1][1].status}">${escapeHtml(cells[1][1].geno)}</td></tr>
            </tbody>
          </table>
        `;
      }

      const breakdownEl = document.getElementById("crossBreakdown");
      if (breakdownEl) {
        let rows;
        if (crossMode === "AR") {
          rows = [
            { label: "Affected (aa)", pct: ((counts.aa || 0) / 4) * 100, frac: `${counts.aa || 0}/4`, color: "var(--rose)" },
            { label: "Carrier (Aa — unaffected carrier)", pct: ((counts.Aa || 0) / 4) * 100, frac: `${counts.Aa || 0}/4`, color: "var(--amber)" },
            { label: "Unaffected Non-Carrier (AA)", pct: ((counts.AA || 0) / 4) * 100, frac: `${counts.AA || 0}/4`, color: "var(--teal)" }
          ];
        } else {
          const affCount = (counts.HH || 0) + (counts.Hh || 0);
          const unaffCount = counts.hh || 0;
          rows = [
            { label: "Affected (HH / Hh)", pct: (affCount / 4) * 100, frac: `${affCount}/4`, color: "var(--rose)" },
            { label: "Unaffected (hh)", pct: (unaffCount / 4) * 100, frac: `${unaffCount}/4`, color: "var(--teal)" }
          ];
        }
        breakdownEl.innerHTML = rows.map((r) => `
          <div class="breakdown-item">
            <div class="breakdown-top"><span>${escapeHtml(r.label)}</span><span class="mono">${r.pct}% (${r.frac})</span></div>
            <div class="bar-track"><div class="bar-fill" style="width:${r.pct}%; background:${r.color};"></div></div>
          </div>
        `).join("");
      }
    }

    /* =========================================================
       BATCH QUIZ ENGINE (5 QUESTIONS AT A TIME)
       ========================================================= */
    let currentBatch = [];
    let batchAnswers = {};
    let batchSubmitted = false;

    function shuffleArray(arr) {
      const copy = arr.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = copy[i];
        copy[i] = copy[j];
        copy[j] = tmp;
      }
      return copy;
    }

    function dealQuizBatch(filterVal) {
      const filterSelect = document.getElementById("quizTopicFilter");
      const topic = filterVal || (filterSelect ? filterSelect.value : "all");
      if (filterSelect && filterVal) filterSelect.value = filterVal;

      let pool = Data.QUIZ_BANK.slice();
      if (topic === "weak") {
        pool = Data.QUIZ_BANK.filter((q) => appState.weakSpotIds.includes(q.conceptId));
      } else if (topic === "traps") {
        pool = Data.QUIZ_BANK.filter((q) => q.isTrap);
      } else if (topic !== "all") {
        pool = Data.QUIZ_BANK.filter((q) => q.module === topic);
      }

      let selected = [];
      if (topic === "all") {
        const typesOrder = ["mcq", "sequence", "probability", "lab-scenario", "short-answer"];
        const usedIds = new Set();
        typesOrder.forEach((t) => {
          const candidates = shuffleArray(pool.filter((q) => q.type === t && !usedIds.has(q.id)));
          if (candidates.length > 0) {
            selected.push(candidates[0]);
            usedIds.add(candidates[0].id);
          }
        });
        if (selected.length < 5) {
          selected = selected.concat(shuffleArray(pool.filter((q) => !usedIds.has(q.id))).slice(0, 5 - selected.length));
        }
        selected = shuffleArray(selected).slice(0, 5);
      } else {
        selected = shuffleArray(pool).slice(0, 5);
      }

      currentBatch = selected;
      batchAnswers = {};
      batchSubmitted = false;
      renderQuizBatch();
    }

    function evaluateQuestion(q, userVal) {
      if (q.options) return (typeof userVal === "number" ? userVal : -1) === q.correctIndex;
      const text = String(userVal || "").trim();
      if (!text) return false;
      if (typeof q.validator === "function") return q.validator(text);
      return (q.acceptedAnswers || []).some((ans) => ans.toLowerCase() === text.toLowerCase());
    }

    function renderQuizBatch() {
      const mount = document.getElementById("quizQuestionsMount");
      const summaryMount = document.getElementById("batchSummaryMount");
      const submitBtn = document.getElementById("submitBatchBtn");
      if (!mount) return;
      if (summaryMount && !batchSubmitted) summaryMount.innerHTML = "";

      if (currentBatch.length === 0) {
        mount.innerHTML = `<div class="glass-panel empty-state">No questions match this filter (Weak-Spot Review has 0 flagged concepts right now). Switch to "All Modules" or flag weak spots to practice.</div>`;
        if (submitBtn) submitBtn.disabled = true;
        return;
      }

      if (submitBtn) submitBtn.disabled = batchSubmitted;

      mount.innerHTML = currentBatch.map((q, idx) => {
        const uAns = batchAnswers[q.id];
        const isCorrect = batchSubmitted ? evaluateQuestion(q, uAns) : null;
        const cardState = batchSubmitted ? (isCorrect ? "correct" : "incorrect") : "";

        const bodyHtml = q.options
          ? `<div class="q-options">` + q.options.map((opt, optIdx) => {
              let optCls = "q-option";
              if (batchSubmitted) {
                if (optIdx === q.correctIndex) optCls += " opt-correct";
                else if (uAns === optIdx) optCls += " opt-wrong";
              } else if (uAns === optIdx) optCls += " selected";
              return `
                <label class="${optCls}" data-qid="${q.id}" data-opt="${optIdx}">
                  <input type="radio" name="q_${q.id}" value="${optIdx}" ${uAns === optIdx ? "checked" : ""} ${batchSubmitted ? "disabled" : ""} />
                  <span>${escapeHtml(opt)}</span>
                </label>
              `;
            }).join("") + `</div>`
          : `<input class="text-input mono" data-textqid="${q.id}" type="text" value="${escapeHtml(uAns || "")}" placeholder="Type your answer..." ${batchSubmitted ? "disabled" : ""} />`;

        let feedbackHtml = "";
        if (batchSubmitted) {
          const cardRef = Data.STUDY_CARDS.find((c) => c.id === q.conceptId);
          feedbackHtml = `
            <div class="q-feedback">
              <div><strong>${isCorrect ? "Correct ✓" : "Missed ✗"}</strong> &middot; Expected: <span class="mono">${escapeHtml(q.correctDisplay)}</span></div>
              <div>${escapeHtml(q.explanation)}</div>
              ${q.examTrap ? `<div class="trap-box"><strong>Exam Trap:</strong> ${escapeHtml(q.examTrap)}</div>` : ""}
              <div class="control-group">
                <button class="btn-ghost" data-jumpconcept="${q.conceptId}" type="button">Practice in Step Reviewer: ${escapeHtml(cardRef ? cardRef.title : q.conceptId)}</button>
              </div>
            </div>
          `;
        }

        return `
          <div class="glass-panel quiz-q-card ${cardState}">
            <div class="quiz-q-head">
              <span class="q-type-badge">Q${idx + 1} / ${currentBatch.length} &middot; ${escapeHtml(q.typeLabel)}</span>
              ${q.isTrap ? '<span class="badge-trap">Common Exam Trap</span>' : ""}
            </div>
            <div class="q-prompt">${escapeHtml(q.prompt)}</div>
            ${bodyHtml}
            ${feedbackHtml}
          </div>
        `;
      }).join("");

      mount.querySelectorAll("input[type='radio']").forEach((radio) => {
        radio.addEventListener("change", () => {
          const name = radio.name.replace("q_", "");
          batchAnswers[name] = Number(radio.value);
          mount.querySelectorAll(`label[data-qid="${name}"]`).forEach((lbl) => {
            lbl.classList.toggle("selected", Number(lbl.getAttribute("data-opt")) === batchAnswers[name]);
          });
        });
      });

      mount.querySelectorAll("input[data-textqid]").forEach((inp) => {
        inp.addEventListener("input", () => {
          batchAnswers[inp.getAttribute("data-textqid")] = inp.value;
        });
      });

      mount.querySelectorAll("button[data-jumpconcept]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const cid = btn.getAttribute("data-jumpconcept");
          switchTab("reviewer");
          stepReviewer.openCardById(cid);
        });
      });
    }

    function submitQuizBatch() {
      if (batchSubmitted || currentBatch.length === 0) return;
      batchSubmitted = true;

      let score = 0;
      const newlyMissed = [];
      currentBatch.forEach((q) => {
        if (evaluateQuestion(q, batchAnswers[q.id])) {
          score += 1;
        } else {
          toggleWeakSpot(q.conceptId, true);
          Spaced.applyCardRating(appState, q.conceptId, "needs-review");
          newlyMissed.push(q.conceptId);
        }
      });

      appState.quizTotalAnswered += currentBatch.length;
      appState.quizTotalCorrect += score;
      advanceStreak(2); // Completing a 5Q batch earns +2 daily progress steps
      saveState();
      renderHUDMetrics();
      renderConceptCards();
      stepReviewer.render();
      mindMap.render();
      renderQuizBatch();

      const summaryMount = document.getElementById("batchSummaryMount");
      if (summaryMount) {
        const pct = Math.round((score / currentBatch.length) * 100);
        summaryMount.innerHTML = `
          <div class="glass-panel batch-summary">
            <div class="lab-header">
              <div>
                <h3 class="lab-title">Batch Results: ${score} / ${currentBatch.length} (${pct}%)</h3>
                <p class="lab-desc">${newlyMissed.length > 0 ? `${newlyMissed.length} missed item(s) added to Weak-Spot Review (+2 daily streak steps earned).` : "Clean sweep — +2 daily streak steps earned!"}</p>
              </div>
              <div class="control-group">
                ${appState.weakSpotIds.length > 0 ? '<button class="btn-amber" id="openWeakCardsBtn" type="button">Review Weak Spots</button>' : ""}
                <button class="btn-primary" id="nextBatchQuickBtn" type="button">Next 5 Questions</button>
              </div>
            </div>
          </div>
        `;
        const openWeakBtn = document.getElementById("openWeakCardsBtn");
        if (openWeakBtn) {
          openWeakBtn.addEventListener("click", () => {
            appState.reviewerDeckFilter = "weak";
            appState.reviewerIndex = 0;
            switchTab("reviewer");
            stepReviewer.render();
          });
        }
        const nextQuickBtn = document.getElementById("nextBatchQuickBtn");
        if (nextQuickBtn) nextQuickBtn.addEventListener("click", () => dealQuizBatch());
      }
    }

    /* =========================================================
       NAVIGATION & GLOBAL WIRING
       ========================================================= */
    function switchTab(tabName) {
      appState.activeTab = tabName;
      saveState();
      document.querySelectorAll("[data-tab]").forEach((b) => {
        b.classList.toggle("active", b.getAttribute("data-tab") === tabName);
      });
      document.querySelectorAll(".section-view").forEach((v) => {
        v.classList.toggle("active", v.id === "view-" + tabName);
      });
      if (tabName === "mindmap") mindMap.render();
      if (tabName === "reviewer") stepReviewer.render();
    }

    function bindGlobalEvents() {
      document.querySelectorAll("[data-tab]").forEach((btn) => {
        btn.addEventListener("click", () => switchTab(btn.getAttribute("data-tab")));
      });

      const themeBtn = document.getElementById("themeToggleBtn");
      if (themeBtn) {
        themeBtn.addEventListener("click", () => {
          appState.theme = appState.theme === "light" ? "dark" : "light";
          applyTheme();
          saveState();
        });
      }

      const guideHeaderBtn = document.getElementById("openGuideHeaderBtn");
      if (guideHeaderBtn) {
        guideHeaderBtn.addEventListener("click", () => {
          appState.guideDismissed = false;
          saveState();
          renderGuide();
          const modal = document.getElementById("tourModalBackdrop");
          Cytogen.GuideTour.renderTourModal(modal, 0, { onFinish: () => switchTab("reviewer") });
        });
      }

      const streakHeaderPill = document.getElementById("streakHeaderPill");
      if (streakHeaderPill) {
        streakHeaderPill.addEventListener("click", () => {
          appState.splitCollapsed = false;
          appState.dockPane = "companion";
          const dock = document.getElementById("companionDock");
          if (dock) dock.classList.add("mobile-open");
          applyDockAndSplit();
          saveState();
        });
      }

      const weakHeaderBtn = document.getElementById("weakHeaderBtn");
      if (weakHeaderBtn) {
        weakHeaderBtn.addEventListener("click", () => {
          appState.moduleFilter = "weak";
          switchTab("explorer");
          renderConceptCards();
        });
      }

      const toggleSplitBtn = document.getElementById("toggleSplitBtn");
      if (toggleSplitBtn) {
        toggleSplitBtn.addEventListener("click", () => {
          appState.splitCollapsed = !appState.splitCollapsed;
          applyDockAndSplit();
          saveState();
        });
      }

      const dockTabComp = document.getElementById("dockTabCompanionBtn");
      const dockTab3D = document.getElementById("dockTab3DBtn");
      if (dockTabComp) dockTabComp.addEventListener("click", () => { appState.dockPane = "companion"; applyDockAndSplit(); saveState(); });
      if (dockTab3D) dockTab3D.addEventListener("click", () => { appState.dockPane = "stage3d"; applyDockAndSplit(); saveState(); });

      const mobileCompanionBtn = document.getElementById("mobileCompanionBtn");
      const mobileStageBtn = document.getElementById("mobileStageBtn");
      const dockEl = document.getElementById("companionDock");
      if (mobileCompanionBtn && dockEl) {
        mobileCompanionBtn.addEventListener("click", () => {
          const opening = !(dockEl.classList.contains("mobile-open") && appState.dockPane === "companion");
          dockEl.classList.toggle("mobile-open", opening);
          appState.dockPane = "companion";
          applyDockAndSplit();
        });
      }
      if (mobileStageBtn && dockEl) {
        mobileStageBtn.addEventListener("click", () => {
          const opening = !(dockEl.classList.contains("mobile-open") && appState.dockPane === "stage3d");
          dockEl.classList.toggle("mobile-open", opening);
          appState.dockPane = "stage3d";
          applyDockAndSplit();
        });
      }

      const searchEl = document.getElementById("conceptSearchInput");
      if (searchEl) {
        searchEl.value = appState.searchQuery || "";
        searchEl.addEventListener("input", () => {
          appState.searchQuery = searchEl.value;
          renderConceptCards();
        });
      }

      const trapFilterBtn = document.getElementById("examTrapFilterBtn");
      if (trapFilterBtn) {
        trapFilterBtn.addEventListener("click", () => {
          appState.examTrapsOnly = !appState.examTrapsOnly;
          renderConceptCards();
        });
      }

      document.querySelectorAll("#moduleFilterChips .filter-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
          appState.moduleFilter = chip.getAttribute("data-module");
          renderConceptCards();
        });
      });

      document.querySelectorAll("[data-seqpreset]").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll("[data-seqpreset]").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          const seq = "3'-" + btn.getAttribute("data-seqpreset") + "-5'";
          const inp = document.getElementById("templateSeqInput");
          if (inp) inp.value = seq;
          renderTranscriptionLab(seq);
        });
      });

      const runTranscribeBtn = document.getElementById("runTranscribeBtn");
      const seqInputEl = document.getElementById("templateSeqInput");
      if (runTranscribeBtn) runTranscribeBtn.addEventListener("click", () => { renderTranscriptionLab(); advanceStreak(1); });
      if (seqInputEl) seqInputEl.addEventListener("input", () => renderTranscriptionLab());

      const syncSeqBtn = document.getElementById("syncSeqTo3DBtn");
      if (syncSeqBtn) syncSeqBtn.addEventListener("click", () => open3DAt("tx-tl", 3));

      const modeARBtn = document.getElementById("modeARBtn");
      const modeADBtn = document.getElementById("modeADBtn");
      if (modeARBtn) {
        modeARBtn.addEventListener("click", () => {
          crossMode = "AR";
          modeARBtn.classList.add("active");
          if (modeADBtn) modeADBtn.classList.remove("active");
          populateCrossSelectors();
        });
      }
      if (modeADBtn) {
        modeADBtn.addEventListener("click", () => {
          crossMode = "AD";
          modeADBtn.classList.add("active");
          if (modeARBtn) modeARBtn.classList.remove("active");
          populateCrossSelectors();
        });
      }

      ["crossConditionSelect", "parent1Select", "parent2Select"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener("change", renderCrossOutput);
      });

      const resetCrossBtn = document.getElementById("resetClassicCrossBtn");
      if (resetCrossBtn) resetCrossBtn.addEventListener("click", () => populateCrossSelectors());

      const newBatchBtn = document.getElementById("newBatchBtn");
      if (newBatchBtn) newBatchBtn.addEventListener("click", () => dealQuizBatch());

      const quizFilterEl = document.getElementById("quizTopicFilter");
      if (quizFilterEl) quizFilterEl.addEventListener("change", () => dealQuizBatch());

      const submitBatchBtn = document.getElementById("submitBatchBtn");
      if (submitBatchBtn) submitBatchBtn.addEventListener("click", submitQuizBatch);

      const clearWeakBtn = document.getElementById("clearWeakSpotsBtn");
      if (clearWeakBtn) {
        clearWeakBtn.addEventListener("click", () => {
          appState.weakSpotIds = [];
          saveState();
          renderHUDMetrics();
          renderConceptCards();
          stepReviewer.render();
          if ((document.getElementById("quizTopicFilter") || {}).value === "weak") dealQuizBatch("weak");
        });
      }

      mindMap.bindToolbar();
      global.addEventListener("keydown", (e) => stepReviewer.handleKeydown(e));
    }

    // Initial render
    applyTheme();
    applyDockAndSplit();
    switchTab(appState.activeTab || "reviewer");
    bindGlobalEvents();
    renderGuide();
    renderMascotAndHeader();
    renderSidebarTopicTree();
    renderConceptCards();
    renderTranscriptionLab("3'-TAC GGA CTT ACT-5'");
    populateCrossSelectors();
    dealQuizBatch("all");
    stepReviewer.render();
    mindMap.render();
    stage3D.init();

    // Expose clean test hook preserving backward-compatible symbols + new module controllers
    global.__CYTOGEN_APP__ = {
      STUDY_CARDS: Data.STUDY_CARDS,
      QUIZ_BANK: Data.QUIZ_BANK,
      transcribeAndTranslate,
      computeCrossOutcomes,
      set3DMode: (m, s) => stage3D.set3DMode(m, s),
      dealQuizBatch,
      submitQuizBatch,
      evaluateQuestion,
      getState: () => appState,
      setBatchAnswer: (qid, val) => { batchAnswers[qid] = val; },
      getCurrentBatch: () => currentBatch,
      stepReviewer,
      mindMap,
      switchTab,
      advanceStreak
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootApp);
  } else {
    bootApp();
  }
})(window);
