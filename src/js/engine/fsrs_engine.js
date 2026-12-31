// Phase 4 (v10.0): FSRS-lite (Free Spaced Repetition Scheduler) + Daily 5-Minute Micro-Drill Builder

const DAY_MS = 86400000;

/**
 * Computes retrievability R(t, S) in [0, 1] using FSRS power-law forgetting curve:
 * R(t, S) = (1 + t / (9 * S))^-1
 */
export function computeRetrievability(elapsedDays, stabilityDays) {
  const s = Math.max(0.2, Number(stabilityDays) || 1);
  const t = Math.max(0, Number(elapsedDays) || 0);
  return 1 / (1 + t / (9 * s));
}

/**
 * Normalizes legacy v7-v9 Leitner card ({ box, nextReview, lapses }) to FSRS card state.
 */
export function normalizeFsrsCard(raw, now = Date.now()) {
  if (!raw || typeof raw !== 'object') {
    return {
      stability: 1.0,
      difficulty: 5.0,
      reps: 0,
      lapses: 0,
      box: 1,
      lastSeen: now,
      nextReview: now
    };
  }
  if (Number.isFinite(raw.stability) && raw.stability > 0 && Number.isFinite(raw.difficulty) && raw.difficulty > 0) {
    const reps = Number.isFinite(raw.reps) && raw.reps >= 0 ? Math.floor(raw.reps) : 0;
    const lapses = Number.isFinite(raw.lapses) && raw.lapses >= 0 ? Math.floor(raw.lapses) : 0;
    const box = Number.isFinite(raw.box) ? Math.max(1, Math.min(5, Math.floor(raw.box))) : 1;
    const lastSeen = Number.isFinite(raw.lastSeen) ? raw.lastSeen : now;
    const nextReview = Number.isFinite(raw.nextReview) ? raw.nextReview : now;
    return {
      ...raw,
      stability: Math.max(0.2, Math.min(180, raw.stability)),
      difficulty: Math.max(1.0, Math.min(10.0, raw.difficulty)),
      reps,
      lapses,
      box,
      lastSeen,
      nextReview
    };
  }
  const rawBox = Number(raw.box);
  const box = Number.isFinite(rawBox) ? Math.max(1, Math.min(5, Math.floor(rawBox))) : 1;
  const lapses = Number.isFinite(Number(raw.lapses)) && Number(raw.lapses) >= 0 ? Math.floor(Number(raw.lapses)) : 0;
  const boxStability = [null, 1.0, 2.5, 6.0, 14.0, 30.0][box] || 1.0; // 1-indexed by Leitner box (1..5)
  return {
    stability: boxStability,
    difficulty: Math.max(2, Math.min(9, 6 - box * 0.5 + lapses * 0.4)),
    reps: Math.max(0, box - 1),
    lapses,
    box,
    lastSeen: Number.isFinite(raw.lastSeen) ? raw.lastSeen : now,
    nextReview: Number.isFinite(raw.nextReview) ? raw.nextReview : now
  };
}

/**
 * Schedules next FSRS review given rating: 1 = Again (wrong), 2 = Hard, 3 = Good (correct), 4 = Easy.
 */
export function scheduleFsrsCard(prevRaw, rating = 3, now = Date.now()) {
  const card = normalizeFsrsCard(prevRaw, now);
  const elapsedDays = Math.max(0, (now - (card.lastSeen || now)) / DAY_MS);
  const r = computeRetrievability(elapsedDays, card.stability);

  let nextStability = card.stability;
  let nextDifficulty = card.difficulty;
  let nextLapses = card.lapses;
  let nextReps = card.reps + 1;
  let nextBox = card.box || 1;

  if (rating <= 1) {
    // Lapse / Again
    nextLapses += 1;
    nextDifficulty = Math.min(10, +(card.difficulty + 0.85).toFixed(2));
    nextStability = Math.max(0.4, +(card.stability * 0.35).toFixed(2));
    nextBox = 1;
  } else {
    const gradeMult = rating === 2 ? 0.85 : rating === 4 ? 1.45 : 1.15;
    const diffFactor = Math.max(0.4, (11 - card.difficulty) / 6);
    const spacingBoost = 1 + (1 - r) * 0.9;
    if (card.reps === 0) {
      nextStability = rating === 4 ? 4.0 : rating === 2 ? 1.2 : 2.0;
    } else if (elapsedDays < 0.5) {
      // Same-day review: cap short-term growth so repeated clicks cannot inflate stability exponentially
      const shortTermBoost = Math.min(0.15, (1 - r) * 0.5 + 0.05 * gradeMult);
      nextStability = +(card.stability * (1 + shortTermBoost)).toFixed(2);
    } else {
      const elapsedRatio = Math.min(1, elapsedDays / Math.max(1, card.stability));
      nextStability = +(card.stability * (1 + diffFactor * gradeMult * spacingBoost * Math.max(0.25, elapsedRatio))).toFixed(2);
    }
    nextStability = Math.min(180, Math.max(1.0, nextStability));
    nextDifficulty = Math.max(1.5, Math.min(9.5, +(card.difficulty + (3 - rating) * 0.35).toFixed(2)));
    nextBox = nextStability >= 28 ? 5 : nextStability >= 12 ? 4 : nextStability >= 5 ? 3 : 2;
  }

  // Optimal interval for 90% target retention: t = 9 * S * (1/0.9 - 1) = S
  const intervalDays = rating <= 1 ? 0.25 : Math.max(1, Math.round(nextStability));

  return {
    stability: nextStability,
    difficulty: nextDifficulty,
    reps: nextReps,
    lapses: nextLapses,
    box: nextBox,
    intervalDays,
    lastSeen: now,
    nextReview: now + intervalDays * DAY_MS
  };
}

/**
 * Computes aggregate FSRS memory retention statistics across all studied cards.
 */
export function computeFsrsSummary(srsCards = {}, now = Date.now()) {
  const entries = Object.values(srsCards || {}).filter(Boolean);
  if (!entries.length) {
    return { totalTracked: 0, dueCount: 0, avgRetentionPct: 100, masteredCount: 0 };
  }
  let dueCount = 0;
  let masteredCount = 0;
  let retSum = 0;
  for (const raw of entries) {
    const c = normalizeFsrsCard(raw, now);
    const elapsed = Math.max(0, (now - (c.lastSeen || now)) / DAY_MS);
    const r = computeRetrievability(elapsed, c.stability);
    retSum += r;
    if ((c.nextReview || 0) <= now || c.box <= 1) dueCount += 1;
    if (c.stability >= 14) masteredCount += 1;
  }
  return {
    totalTracked: entries.length,
    dueCount,
    avgRetentionPct: Math.round((retSum / entries.length) * 100),
    masteredCount
  };
}

/**
 * Builds a crisp Daily 5-Minute Micro-Drill (prioritizing overdue/low-retention FSRS cards + fresh questions).
 */
export function buildDailyMicroDrill(allQuestions = [], srsCards = {}, count = 5, now = Date.now()) {
  const due = [];
  const fresh = [];
  for (const q of allQuestions) {
    const raw = srsCards?.[q.id];
    if (raw) {
      const c = normalizeFsrsCard(raw, now);
      const elapsed = Math.max(0, (now - (c.lastSeen || now)) / DAY_MS);
      const r = computeRetrievability(elapsed, c.stability);
      if ((c.nextReview || 0) <= now || r < 0.88) {
        due.push({ q, priority: r });
      }
    } else {
      fresh.push(q);
    }
  }
  due.sort((a, b) => a.priority - b.priority);
  const picked = due.slice(0, Math.min(3, count)).map((x) => x.q);
  const remaining = count - picked.length;
  if (remaining > 0) {
    const pool = fresh.length >= remaining ? fresh : allQuestions.filter((q) => !picked.includes(q));
    const shuffled = pool.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    picked.push(...shuffled.slice(0, remaining));
  }
  return picked.slice(0, count);
}
