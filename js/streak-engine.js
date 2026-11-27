(function (global) {
  "use strict";

  const Cytogen = (global.Cytogen = global.Cytogen || {});

  /**
   * Formats a Date as local calendar YYYY-MM-DD (never UTC shifted).
   * @param {Date} [dateObj]
   * @returns {string}
   */
  function getLocalDateKey(dateObj) {
    const d = dateObj instanceof Date ? dateObj : new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  /**
   * Computes exact integer calendar day difference (b - a) independent of DST.
   * @param {string} isoA YYYY-MM-DD
   * @param {string} isoB YYYY-MM-DD
   * @returns {number}
   */
  function diffCalendarDays(isoA, isoB) {
    if (!isoA || !isoB) return NaN;
    const partsA = isoA.split("-").map(Number);
    const partsB = isoB.split("-").map(Number);
    if (partsA.length !== 3 || partsB.length !== 3) return NaN;
    const utcA = Date.UTC(partsA[0], partsA[1] - 1, partsA[2]);
    const utcB = Date.UTC(partsB[0], partsB[1] - 1, partsB[2]);
    return Math.round((utcB - utcA) / 86400000);
  }

  function addCalendarDays(isoDate, deltaDays) {
    const parts = isoDate.split("-").map(Number);
    const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + deltaDays));
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, "0");
    const day = String(d.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  /**
   * Reconciles streak state when a new local calendar day starts.
   * @param {import('./storage-adapter').StreakState} streakState
   * @param {string} [todayKey]
   */
  function reconcileDayRollover(streakState, todayKey) {
    const today = todayKey || getLocalDateKey();
    const next = Object.assign({}, streakState, {
      completedHistory: Array.isArray(streakState.completedHistory) ? streakState.completedHistory.slice() : []
    });

    if (next.lastActiveDate !== today) {
      next.dailyProgress = 0;
      next.lastActiveDate = today;
    }

    if (next.lastCompletedDate && next.currentStreak > 0) {
      const gap = diffCalendarDays(next.lastCompletedDate, today);
      if (gap === 2 && next.freezeCount > 0) {
        // Missed exactly 1 full day, gently preserved by 1 streak freeze
        next.freezeCount -= 1;
        next.lastCompletedDate = addCalendarDays(today, -1);
      } else if (gap >= 2) {
        next.currentStreak = 0;
      }
    }
    return next;
  }

  /**
   * Records review steps completed today and increments daily streak once per day when goal is met.
   * @param {import('./storage-adapter').StreakState} streakState
   * @param {number} [stepsDelta=1]
   * @param {string} [todayKey]
   */
  function recordStudyActivity(streakState, stepsDelta, todayKey) {
    const today = todayKey || getLocalDateKey();
    const delta = Math.max(1, Math.floor(Number(stepsDelta) || 1));
    const next = reconcileDayRollover(streakState, today);

    next.dailyProgress += delta;
    next.lastActiveDate = today;

    const goalReachedToday = next.dailyProgress >= next.dailyGoal;
    const alreadyCompletedToday = next.lastCompletedDate === today;

    let justCompletedGoal = false;
    if (goalReachedToday && !alreadyCompletedToday) {
      if (next.lastCompletedDate) {
        const gap = diffCalendarDays(next.lastCompletedDate, today);
        next.currentStreak = gap === 1 ? next.currentStreak + 1 : 1;
      } else {
        next.currentStreak = 1;
      }
      next.lastCompletedDate = today;
      if (next.currentStreak > next.longestStreak) {
        next.longestStreak = next.currentStreak;
      }
      if (!next.completedHistory.includes(today)) {
        next.completedHistory.push(today);
        if (next.completedHistory.length > 14) {
          next.completedHistory = next.completedHistory.slice(-14);
        }
      }
      // Earn 1 freeze every 7-day milestone (max 2)
      if (next.currentStreak > 0 && next.currentStreak % 7 === 0 && next.freezeCount < 2) {
        next.freezeCount += 1;
      }
      justCompletedGoal = true;
    }

    return { streak: next, justCompletedGoal };
  }

  function setDailyGoal(streakState, newGoal, todayKey) {
    const goal = [3, 5, 10].includes(Number(newGoal)) ? Number(newGoal) : 5;
    const next = reconcileDayRollover(streakState, todayKey);
    next.dailyGoal = goal;
    // Check if lowering goal immediately meets today's target
    if (next.dailyProgress >= next.dailyGoal && next.lastCompletedDate !== next.lastActiveDate) {
      return recordStudyActivity(next, 0, todayKey).streak;
    }
    return next;
  }

  /**
   * Computes Cyto mascot mood & encouraging copy from streak state.
   * @param {import('./storage-adapter').StreakState} streakState
   * @param {string} [todayKey]
   */
  function getMascotPresentation(streakState, todayKey) {
    const today = todayKey || getLocalDateKey();
    const s = reconcileDayRollover(streakState, today);
    const remaining = Math.max(0, s.dailyGoal - s.dailyProgress);

    if (s.lastCompletedDate === today && s.dailyProgress >= s.dailyGoal) {
      if (s.currentStreak >= 3) {
        return {
          mood: "milestone",
          badge: `${s.currentStreak}-Day Streak!`,
          message: `${s.currentStreak}-day streak! Keep glowing, MedTech scholar!`
        };
      }
      return {
        mood: "completed",
        badge: "Daily Goal Met!",
        message: "Daily check-in complete! Cyto is sparkling proud of you."
      };
    }

    if (s.dailyProgress > 0) {
      return {
        mood: "in-progress",
        badge: `${s.dailyProgress}/${s.dailyGoal} Today`,
        message: `Nice momentum! Just ${remaining} more step${remaining === 1 ? "" : "s"} to lock in today's streak.`
      };
    }

    if (s.currentStreak === 0 && s.longestStreak > 0) {
      return {
        mood: "fresh-start",
        badge: "Cozy Fresh Start",
        message: "Welcome back! No pressure—one quick active-recall card starts a fresh streak today."
      };
    }

    return {
      mood: "idle",
      badge: "Ready to Review",
      message: "Ready for today's brain boost? Reveal a card or finish a quiz batch!"
    };
  }

  function getLast7DaysStrip(streakState, todayKey) {
    const today = todayKey || getLocalDateKey();
    const historySet = new Set(streakState.completedHistory || []);
    const dayLabels = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
    const out = [];
    for (let offset = -6; offset <= 0; offset++) {
      const dateStr = addCalendarDays(today, offset);
      const parts = dateStr.split("-").map(Number);
      const dt = new Date(parts[0], parts[1] - 1, parts[2]);
      out.push({
        date: dateStr,
        label: dayLabels[dt.getDay()],
        done: historySet.has(dateStr),
        isToday: offset === 0
      });
    }
    return out;
  }

  Cytogen.Streak = {
    getLocalDateKey,
    diffCalendarDays,
    addCalendarDays,
    reconcileDayRollover,
    recordStudyActivity,
    setDailyGoal,
    getMascotPresentation,
    getLast7DaysStrip
  };
})(window);
