// js/storage.js — Penyimpanan progres lokal otomatis (localStorage)

import { LEVELS, CAVE_FLOORS } from './levels.js';

const SAVE_KEY = 'kage_whistle_save_v4';

export function createDefaultProgress() {
  return {
    levels: LEVELS.map((_, i) => ({
      unlocked: i === 0,
      stars: 0,
      bestScore: 0,
      bestTime: null
    })),
    caveFloors: CAVE_FLOORS.map((_, i) => ({
      unlocked: i === 0,
      cleared: false,
      everCleared: false
    })),
    valleyBestHeight: 0,
    settings: {
      master: 1.0,
      bgm: 0.85,
      sfx: 1.0
    }
  };
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY) || localStorage.getItem('kage_whistle_save_v2');
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.levels)) return createDefaultProgress();

    const def = createDefaultProgress();
    const mergedLevels = def.levels.map((base, idx) => {
      const saved = parsed.levels[idx];
      return saved ? { ...base, ...saved } : base;
    });
    mergedLevels[0].unlocked = true;

    // Mode Cave selalu mulai dari Floor 1, tetapi menyimpan status apakah floor pernah diselesaikan
    const mergedCave = def.caveFloors.map((base, idx) => {
      const saved = Array.isArray(parsed.caveFloors) ? parsed.caveFloors[idx] : null;
      return {
        unlocked: idx === 0,
        cleared: false,
        everCleared: Boolean(saved && (saved.everCleared || saved.cleared))
      };
    });

    const valleyBestHeight = typeof parsed.valleyBestHeight === 'number' && Number.isFinite(parsed.valleyBestHeight)
      ? Math.max(0, Math.floor(parsed.valleyBestHeight))
      : 0;

    return {
      levels: mergedLevels,
      caveFloors: mergedCave,
      valleyBestHeight,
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
