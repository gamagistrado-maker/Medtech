(function (global) {
  "use strict";

  const Cytogen = (global.Cytogen = global.Cytogen || {});

  function renderCytoSVG(mood) {
    const isHappy = mood === "completed" || mood === "milestone";
    const isCheer = mood === "in-progress";
    const isCozy = mood === "fresh-start";
    const mouthPath = isHappy
      ? "M38 56 Q50 66 62 56"
      : isCheer
        ? "M41 56 Q50 63 59 56"
        : isCozy
          ? "M43 58 Q50 61 57 58"
          : "M42 57 Q50 62 58 57";

    return `
      <svg class="cyto-mascot" data-mood="${mood}" viewBox="0 0 100 100" role="img" aria-label="Cyto the study cell mascot (${mood})">
        <defs>
          <radialGradient id="cytoGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#67e8f9" />
            <stop offset="55%" stop-color="#2dd4bf" />
            <stop offset="100%" stop-color="#0284c7" />
          </radialGradient>
        </defs>
        <g class="cyto-sparkles" fill="#fbbf24">
          <path d="M16 24 L18 19 L20 24 L25 26 L20 28 L18 33 L16 28 L11 26 Z" />
          <path d="M82 22 L84 18 L86 22 L90 24 L86 26 L84 30 L82 26 L78 24 Z" />
          <circle cx="85" cy="70" r="3" />
          <circle cx="15" cy="68" r="2.5" />
        </g>
        <g class="cyto-body-group">
          <!-- Double-helix sprout antenna -->
          <path d="M50 24 C46 16, 54 12, 49 6" fill="none" stroke="#34d399" stroke-width="3" stroke-linecap="round" />
          <ellipse cx="43" cy="11" rx="6" ry="3.5" transform="rotate(-24 43 11)" fill="#34d399" />
          <ellipse cx="57" cy="14" rx="6" ry="3.5" transform="rotate(24 57 14)" fill="#2dd4bf" />
          <!-- Chubby cell membrane -->
          <circle cx="50" cy="54" r="30" fill="url(#cytoGrad)" stroke="#e0f2fe" stroke-opacity="0.45" stroke-width="2" />
          <!-- Subtle nucleus ring -->
          <circle cx="50" cy="56" r="21" fill="rgba(15, 23, 42, 0.14)" stroke="rgba(255,255,255,0.22)" stroke-width="1.2" stroke-dasharray="4 3" />
          <!-- Expressive eyes -->
          ${isHappy
            ? `<path d="M35 49 Q39 44 43 49" fill="none" stroke="#090d16" stroke-width="3" stroke-linecap="round" />
               <path d="M57 49 Q61 44 65 49" fill="none" stroke="#090d16" stroke-width="3" stroke-linecap="round" />`
            : `<g class="cyto-eye">
                 <circle cx="39" cy="49" r="4" fill="#090d16" />
                 <circle cx="37.8" cy="47.6" r="1.4" fill="#ffffff" />
                 <circle cx="61" cy="49" r="4" fill="#090d16" />
                 <circle cx="59.8" cy="47.6" r="1.4" fill="#ffffff" />
               </g>`}
          <!-- Rosy cheeks -->
          <ellipse cx="32" cy="56" rx="4.2" ry="2.4" fill="#fb7185" opacity="0.55" />
          <ellipse cx="68" cy="56" rx="4.2" ry="2.4" fill="#fb7185" opacity="0.55" />
          <!-- Smile -->
          <path d="${mouthPath}" fill="none" stroke="#090d16" stroke-width="2.8" stroke-linecap="round" />
        </g>
      </svg>
    `;
  }

  function renderMascotWidget(container, state, handlers) {
    if (!container || !Cytogen.Streak) return;
    const Streak = Cytogen.Streak;
    const streak = Streak.reconcileDayRollover(state.streak);
    state.streak = streak;

    const pres = Streak.getMascotPresentation(streak);
    const pct = Math.min(100, Math.round((streak.dailyProgress / Math.max(1, streak.dailyGoal)) * 100));
    const weekStrip = Streak.getLast7DaysStrip(streak);

    container.innerHTML = `
      <div class="glass-panel mascot-card">
        <div class="mascot-hero">
          <div class="cyto-svg-wrap">${renderCytoSVG(pres.mood)}</div>
          <div style="flex:1; min-width:0;">
            <span class="mascot-status-badge">${escapeHtml(pres.badge)}</span>
            <div class="mascot-speech">${escapeHtml(pres.message)}</div>
          </div>
        </div>

        <div class="streak-stats-row">
          <div class="streak-stat-box">
            <div class="streak-stat-val mono">${streak.currentStreak}d</div>
            <div class="streak-stat-lbl">Current Streak</div>
          </div>
          <div class="streak-stat-box">
            <div class="streak-stat-val mono">${streak.longestStreak}d</div>
            <div class="streak-stat-lbl">Best Streak</div>
          </div>
          <div class="streak-stat-box">
            <div class="streak-stat-val mono">${streak.freezeCount}</div>
            <div class="streak-stat-lbl">Streak Freeze</div>
          </div>
        </div>

        <div class="daily-goal-bar-wrap">
          <div class="daily-goal-top">
            <span>Daily Review Goal</span>
            <strong class="mono">${streak.dailyProgress} / ${streak.dailyGoal} steps</strong>
          </div>
          <div class="bar-track" aria-label="Daily review progress ${pct}%">
            <div class="bar-fill" style="width:${pct}%"></div>
          </div>
        </div>

        <div class="daily-goal-top">
          <span>Goal target:</span>
          <div class="goal-chips">
            ${[3, 5, 10].map((g) => `
              <button class="goal-chip ${streak.dailyGoal === g ? "active" : ""}" data-goal="${g}" type="button">${g}/day</button>
            `).join("")}
          </div>
        </div>

        <div class="week-strip" aria-label="Last 7 days streak history">
          ${weekStrip.map((d) => `
            <div class="week-day ${d.done ? "done" : ""} ${d.isToday ? "today" : ""}" title="${d.date}">
              <div>${d.label}</div>
              <div>${d.done ? "★" : "·"}</div>
            </div>
          `).join("")}
        </div>
      </div>
    `;

    container.querySelectorAll("[data-goal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (handlers && typeof handlers.onChangeGoal === "function") {
          handlers.onChangeGoal(Number(btn.getAttribute("data-goal")));
        }
      });
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  Cytogen.Mascot = {
    renderCytoSVG,
    renderMascotWidget
  };
})(window);
