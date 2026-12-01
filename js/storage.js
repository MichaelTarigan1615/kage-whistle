// js/storage.js — Penyimpanan progres lokal otomatis (localStorage)

import { LEVELS } from './levels.js';

const SAVE_KEY = 'kage_whistle_save_v2';

export function createDefaultProgress() {
  return {
    hasSeenTutorial: false,
    levels: LEVELS.map((_, i) => ({
      unlocked: i === 0,
      stars: 0,
      bestScore: 0,
      bestTime: null
    })),
    adventure: {
      bestOrbs: 0,
      shrinesLit: 0
    },
    settings: {
      master: 1.0,
      bgm: 0.8,
      sfx: 1.0
    }
  };
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.levels)) return createDefaultProgress();

    // Migrate cleanly if level count expanded
    const def = createDefaultProgress();
    const mergedLevels = def.levels.map((base, idx) => {
      const saved = parsed.levels[idx];
      return saved ? { ...base, ...saved } : base;
    });
    mergedLevels[0].unlocked = true;

    return {
      hasSeenTutorial: Boolean(parsed.hasSeenTutorial),
      levels: mergedLevels,
      adventure: {
        ...def.adventure,
        ...(parsed.adventure || {})
      },
      settings: {
        ...def.settings,
        ...(parsed.settings || {})
      }
    };
  } catch (err) {
    return createDefaultProgress();
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch (err) {
    // Abaikan jika browser membatasi localStorage
  }
}
