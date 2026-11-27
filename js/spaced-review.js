(function (global) {
  "use strict";

  const Cytogen = (global.Cytogen = global.Cytogen || {});

  const PRIORITY_WEIGHT = {
    "needs-review": 0,
    unseen: 1,
    good: 2,
    mastered: 3
  };

  /**
   * Builds an ordered review deck based on filter and spaced-review priority.
   * @param {import('./data').StudyCard[]} cards
   * @param {Object.<string, string>} cardRatings
   * @param {string[]} weakSpotIds
   * @param {string} deckFilter 'smart'|'weak'|'disorders'|'lab'|'rdna'|'txtl'
   */
  function buildReviewDeck(cards, cardRatings, weakSpotIds, deckFilter) {
    const ratings = cardRatings || {};
    const weakSet = new Set(weakSpotIds || []);

    let filtered = cards.slice();
    if (deckFilter === "weak") {
      filtered = cards.filter((c) => weakSet.has(c.id) || ratings[c.id] === "needs-review");
    } else if (deckFilter && deckFilter !== "smart" && deckFilter !== "all") {
      filtered = cards.filter((c) => c.module === deckFilter);
    }

    if (deckFilter === "smart" || deckFilter === "weak") {
      filtered.sort((a, b) => {
        const aWeak = weakSet.has(a.id) ? 0 : 1;
        const bWeak = weakSet.has(b.id) ? 0 : 1;
        if (aWeak !== bWeak) return aWeak - bWeak;

        const rA = PRIORITY_WEIGHT[ratings[a.id] || "unseen"];
        const rB = PRIORITY_WEIGHT[ratings[b.id] || "unseen"];
        if (rA !== rB) return rA - rB;
        return 0;
      });
    }

    return filtered;
  }

  /**
   * Applies a self-rating ('needs-review' | 'good' | 'mastered') to state.
   * @param {import('./storage-adapter').AppStateV2} state
   * @param {string} cardId
   * @param {'needs-review'|'good'|'mastered'} rating
   */
  function applyCardRating(state, cardId, rating) {
    if (!cardId) return state;
    state.cardRatings = state.cardRatings || {};
    state.cardRatings[cardId] = rating;
    state.cardLastReviewedAt = state.cardLastReviewedAt || {};
    state.cardLastReviewedAt[cardId] = Date.now();

    if (!state.reviewedIds.includes(cardId)) {
      state.reviewedIds.push(cardId);
    }

    const weakIdx = state.weakSpotIds.indexOf(cardId);
    if (rating === "needs-review") {
      if (weakIdx < 0) state.weakSpotIds.push(cardId);
    } else if (rating === "mastered") {
      if (weakIdx >= 0) state.weakSpotIds.splice(weakIdx, 1);
    }
    return state;
  }

  function getDeckStats(cards, cardRatings) {
    const ratings = cardRatings || {};
    const counts = { unseen: 0, "needs-review": 0, good: 0, mastered: 0 };
    cards.forEach((c) => {
      const r = ratings[c.id] || "unseen";
      counts[r] = (counts[r] || 0) + 1;
    });
    return counts;
  }

  function estimateRemainingMinutes(remainingSteps) {
    if (remainingSteps <= 0) return "Done";
    const mins = Math.max(1, Math.ceil((remainingSteps * 25) / 60));
    return `~${mins} min left`;
  }

  Cytogen.SpacedReview = {
    buildReviewDeck,
    applyCardRating,
    getDeckStats,
    estimateRemainingMinutes
  };
})(window);
