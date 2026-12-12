// js/storage.js — Penyimpanan progres lokal terpisah (Mode Normal vs Baby Mode)

import { LEVELS, CAVE_FLOORS } from './levels.js';

const SAVE_KEY = 'kage_whistle_save_v4';

export function createEmptyProfile(includeRealm = true) {
  const profile = {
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
    valleyBestHeight: 0
  };
  if (includeRealm) {
    profile.realmBosses = [
      { cleared: false },
      { cleared: false },
      { cleared: false }
    ];
  }
  return profile;
}

export function createDefaultProgress() {
  return {
    normal: createEmptyProfile(true),
    baby: createEmptyProfile(false),
    settings: {
      master: 1.0,
      bgm: 0.85,
      sfx: 1.0,
      babyMode: false
    }
  };
}

function mergeProfile(rawProfile, includeRealm) {
  const def = createEmptyProfile(includeRealm);
  if (!rawProfile || typeof rawProfile !== 'object') return def;

  const mergedLevels = def.levels.map((base, idx) => {
    const saved = Array.isArray(rawProfile.levels) ? rawProfile.levels[idx] : null;
    return saved ? { ...base, ...saved } : base;
  });
  mergedLevels[0].unlocked = true;

  const mergedCave = def.caveFloors.map((base, idx) => {
    const saved = Array.isArray(rawProfile.caveFloors) ? rawProfile.caveFloors[idx] : null;
    return {
      unlocked: idx === 0,
      cleared: false,
      everCleared: Boolean(saved && (saved.everCleared || saved.cleared))
    };
  });

  const valleyBestHeight = typeof rawProfile.valleyBestHeight === 'number' && Number.isFinite(rawProfile.valleyBestHeight)
    ? Math.max(0, Math.floor(rawProfile.valleyBestHeight))
    : 0;

  const out = {
    levels: mergedLevels,
    caveFloors: mergedCave,
    valleyBestHeight
  };

  if (includeRealm) {
    out.realmBosses = def.realmBosses.map((base, idx) => {
      const saved = Array.isArray(rawProfile.realmBosses) ? rawProfile.realmBosses[idx] : null;
      return { cleared: Boolean(saved && saved.cleared) };
    });
  }

  return out;
}

export function getActiveProfile(progress) {
  return progress.settings && progress.settings.babyMode ? progress.baby : progress.normal;
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY) || localStorage.getItem('kage_whistle_save_v2');
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return createDefaultProgress();

    const def = createDefaultProgress();
    // Migrasi otomatis dari format v4/v5 (flat levels/caveFloors/valleyBestHeight) ke progress.normal
    const rawNormal = parsed.normal && typeof parsed.normal === 'object'
      ? parsed.normal
      : (Array.isArray(parsed.levels) ? parsed : null);

    return {
      normal: mergeProfile(rawNormal, true),
      baby: mergeProfile(parsed.baby, false),
      settings: {
        ...def.settings,
        ...(parsed.settings || {}),
        babyMode: Boolean(parsed.settings && parsed.settings.babyMode)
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
