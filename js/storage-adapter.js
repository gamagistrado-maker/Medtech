(function (global) {
  "use strict";

  const Cytogen = (global.Cytogen = global.Cytogen || {});

  const LEGACY_KEY_V1 = "cytogen3d_state_v1";
  const STORAGE_KEY_V2 = "cytogen3d_state_v2";
  const VALID_TABS = new Set(["reviewer", "mindmap", "explorer", "practice", "quiz"]);
  const VALID_RATINGS = new Set(["unseen", "needs-review", "good", "mastered"]);

  /**
   * @typedef {Object} StreakState
   * @property {number} currentStreak
   * @property {number} longestStreak
   * @property {string|null} lastCompletedDate
   * @property {string|null} lastActiveDate
   * @property {number} dailyGoal
   * @property {number} dailyProgress
   * @property {number} freezeCount
   * @property {string[]} completedHistory
   */

  /**
   * @typedef {Object} AppStateV2
   * @property {number} version
   * @property {'dark'|'light'} theme
   * @property {'reviewer'|'mindmap'|'explorer'|'practice'|'quiz'} activeTab
   * @property {boolean} splitCollapsed
   * @property {'companion'|'stage3d'} dockPane
   * @property {boolean} guideDismissed
   * @property {string} moduleFilter
   * @property {boolean} examTrapsOnly
   * @property {string} searchQuery
   * @property {string[]} reviewedIds
   * @property {string[]} weakSpotIds
   * @property {Object.<string, 'unseen'|'needs-review'|'good'|'mastered'>} cardRatings
   * @property {Object.<string, number>} cardLastReviewedAt
   * @property {string} reviewerDeckFilter
   * @property {number} reviewerIndex
   * @property {number} quizTotalAnswered
   * @property {number} quizTotalCorrect
   * @property {StreakState} streak
   */

  function createDefaultState() {
    return {
      version: 2,
      theme: "dark",
      activeTab: "reviewer",
      splitCollapsed: false,
      dockPane: "companion",
      guideDismissed: false,
      moduleFilter: "all",
      examTrapsOnly: false,
      searchQuery: "",
      reviewedIds: [],
      weakSpotIds: [],
      cardRatings: {},
      cardLastReviewedAt: {},
      reviewerDeckFilter: "smart",
      reviewerIndex: 0,
      quizTotalAnswered: 0,
      quizTotalCorrect: 0,
      streak: {
        currentStreak: 0,
        longestStreak: 0,
        lastCompletedDate: null,
        lastActiveDate: null,
        dailyGoal: 5,
        dailyProgress: 0,
        freezeCount: 1,
        completedHistory: []
      }
    };
  }

  function sanitizeStringArray(val) {
    if (!Array.isArray(val)) return [];
    const seen = new Set();
    const out = [];
    for (let i = 0; i < val.length; i++) {
      if (typeof val[i] === "string" && val[i] && !seen.has(val[i])) {
        seen.add(val[i]);
        out.push(val[i]);
      }
    }
    return out;
  }

  function sanitizeRatings(rawMap) {
    const out = {};
    if (!rawMap || typeof rawMap !== "object") return out;
    Object.keys(rawMap).forEach((k) => {
      if (VALID_RATINGS.has(rawMap[k])) out[k] = rawMap[k];
    });
    return out;
  }

  function sanitizeStreak(raw) {
    const def = createDefaultState().streak;
    if (!raw || typeof raw !== "object") return def;
    const isIso = (d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d);
    const goal = Number(raw.dailyGoal);
    return {
      currentStreak: Math.max(0, Math.floor(Number(raw.currentStreak) || 0)),
      longestStreak: Math.max(0, Math.floor(Number(raw.longestStreak) || 0)),
      lastCompletedDate: isIso(raw.lastCompletedDate) ? raw.lastCompletedDate : null,
      lastActiveDate: isIso(raw.lastActiveDate) ? raw.lastActiveDate : null,
      dailyGoal: [3, 5, 10].includes(goal) ? goal : 5,
      dailyProgress: Math.max(0, Math.floor(Number(raw.dailyProgress) || 0)),
      freezeCount: Math.max(0, Math.min(2, Number.isFinite(Number(raw.freezeCount)) ? Math.floor(Number(raw.freezeCount)) : 1)),
      completedHistory: sanitizeStringArray(raw.completedHistory).filter(isIso).slice(-14)
    };
  }

  function hydrateAndMigrate(rawObj) {
    const def = createDefaultState();
    if (!rawObj || typeof rawObj !== "object") return def;

    const migrated = Object.assign({}, def);
    migrated.theme = rawObj.theme === "light" ? "light" : "dark";
    migrated.activeTab = VALID_TABS.has(rawObj.activeTab) ? rawObj.activeTab : "reviewer";
    migrated.splitCollapsed = Boolean(rawObj.splitCollapsed !== undefined ? rawObj.splitCollapsed : rawObj.stageCollapsed);
    migrated.dockPane = rawObj.dockPane === "stage3d" ? "stage3d" : "companion";
    migrated.guideDismissed = Boolean(rawObj.guideDismissed);
    migrated.moduleFilter = typeof rawObj.moduleFilter === "string" ? rawObj.moduleFilter : "all";
    migrated.examTrapsOnly = Boolean(rawObj.examTrapsOnly);
    migrated.searchQuery = typeof rawObj.searchQuery === "string" ? rawObj.searchQuery : "";
    migrated.reviewedIds = sanitizeStringArray(rawObj.reviewedIds);
    migrated.weakSpotIds = sanitizeStringArray(rawObj.weakSpotIds);
    migrated.cardRatings = sanitizeRatings(rawObj.cardRatings);

    // Seed cardRatings from v1 reviewed/weak spots if empty
    if (Object.keys(migrated.cardRatings).length === 0) {
      migrated.reviewedIds.forEach((id) => {
        migrated.cardRatings[id] = "good";
      });
      migrated.weakSpotIds.forEach((id) => {
        migrated.cardRatings[id] = "needs-review";
      });
    }

    migrated.cardLastReviewedAt = rawObj.cardLastReviewedAt && typeof rawObj.cardLastReviewedAt === "object"
      ? Object.assign({}, rawObj.cardLastReviewedAt)
      : {};
    migrated.reviewerDeckFilter = typeof rawObj.reviewerDeckFilter === "string" ? rawObj.reviewerDeckFilter : "smart";
    migrated.reviewerIndex = Math.max(0, Math.floor(Number(rawObj.reviewerIndex) || 0));
    migrated.quizTotalAnswered = Math.max(0, Math.floor(Number(rawObj.quizTotalAnswered) || 0));
    migrated.quizTotalCorrect = Math.max(0, Math.floor(Number(rawObj.quizTotalCorrect) || 0));
    migrated.streak = sanitizeStreak(rawObj.streak);
    migrated.version = 2;
    return migrated;
  }

  /**
   * Decoupled persistence adapter supporting localStorage or memory fallback.
   * @param {Storage|null|undefined} storageBackend
   */
  function createStorageRepository(storageBackend) {
    let memoryBackup = null;
    const backend = storageBackend !== undefined
      ? storageBackend
      : (typeof global.localStorage !== "undefined" ? global.localStorage : null);

    function safeGet(key) {
      try {
        if (backend && typeof backend.getItem === "function") {
          return backend.getItem(key);
        }
      } catch (_err) {
        return memoryBackup ? memoryBackup[key] || null : null;
      }
      return memoryBackup ? memoryBackup[key] || null : null;
    }

    function safeSet(key, val) {
      try {
        if (backend && typeof backend.setItem === "function") {
          backend.setItem(key, val);
          return true;
        }
      } catch (_err) {
        // Fallback to in-memory store
      }
      memoryBackup = memoryBackup || {};
      memoryBackup[key] = val;
      return false;
    }

    function load() {
      const rawV2 = safeGet(STORAGE_KEY_V2);
      if (rawV2) {
        try {
          return hydrateAndMigrate(JSON.parse(rawV2));
        } catch (_err) {
          return createDefaultState();
        }
      }
      const rawV1 = safeGet(LEGACY_KEY_V1);
      if (rawV1) {
        try {
          const migrated = hydrateAndMigrate(JSON.parse(rawV1));
          save(migrated);
          return migrated;
        } catch (_err) {
          return createDefaultState();
        }
      }
      return createDefaultState();
    }

    function save(stateObj) {
      const clean = hydrateAndMigrate(stateObj);
      safeSet(STORAGE_KEY_V2, JSON.stringify(clean));
      return clean;
    }

    function reset() {
      const def = createDefaultState();
      save(def);
      return def;
    }

    return {
      load,
      save,
      reset,
      createDefaultState,
      hydrateAndMigrate
    };
  }

  Cytogen.Storage = {
    LEGACY_KEY_V1,
    STORAGE_KEY_V2,
    createDefaultState,
    createStorageRepository
  };
})(window);
