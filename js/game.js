// js/game.js — Logika Permainan: Survival (6 Level Pagi/Siang) & Endless Night Adventure

import {
  WORLD_H,
  GROUND_Y,
  LEVELS,
  CAVE_FLOORS,
  ADVENTURE_CONFIG,
  VALLEY_CONFIG,
  getValleyZone,
  generateAdventureChunk,
  createFireflies,
  createGrassBlades,
  createMorningFog
} from './levels.js';
import { saveProgress } from './storage.js';
import { renderWorld } from './renderer.js';

export function formatTime(sec) {
  if (sec === null || sec === undefined || Number.isNaN(sec)) return '--:--';
  const total = Math.max(0, Math.floor(sec));
  const m = String(Math.floor(total / 60)).padStart(2, '0');
  const s = String(total % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function createGameEngine({ canvas, ctx, audioEngine, progress, callbacks }) {
  const cam = {
    scale: 1,
    x: 0,
    offsetY: 0,
    viewW: 1440,
    viewH: WORLD_H
  };

  const state = {
    mode: 'home', // 'home' | 'loading' | 'level_select' | 'level_guide' | 'playing' | 'paused' | 'level_clear' | 'gameover' | 'victory'
    playType: 'survival', // 'survival' | 'adventure'
    levelIdx: 0,
    worldW: 1440,
    worldConfig: LEVELS[0],
    levelScore: 0,
    levelElapsed: 0,
    energy: 100,
    shadowSource: 'pohon',
    sunAngle: -0.20,
    player: { x: 105, y: 616, vx: 0, vy: 0, r: 19, facing: 1, trail: [] },
    trees: [],
    clouds: [],
    rocks: [],
    orbs: [],
    portal: null,
    fireflies: [],
    grass: [],
    fogBands: [],
    particles: [],
    // Mode Cave (v4.1)
    caveFloorIndex: 0,
    lives: 3,
    invulnTimer: 0,
    lastSafePos: { x: 110, y: GROUND_Y - 24 },
    pitfalls: [],
    movingPlatforms: [],
    updrafts: [],
    bats: [],
    stalactites: [],
    crystals: [],
    extraLives: [],
    caveDust: [],
    // Mode Valley (v5.0)
    valleyCamY: 0,
    valleyMaxHeight: 0,
    valleyPlatforms: [],
    valleyHighestPlatY: GROUND_Y,
    valleySnow: [],
    valleyLiftFuel: 1.0,
    valleyLaneLeft: 0,
    valleyLaneW: 540,
    chunkCache: new Map(),
    lastChunkSpanKey: '',
    lastTime: 0,
    rafId: null,
    time: 0
  };

  function spawnParticles(x, y, color, count = 6) {
    for (let i = 0; i < count; i++) {
      state.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 95,
        vy: (Math.random() - 0.5) * 95,
        life: 0.4 + Math.random() * 0.4,
        maxLife: 0.8,
        r: 2 + Math.random() * 3,
        color
      });
    }
  }

  function setFacing(dir) {
    state.player.facing = dir >= 0 ? 1 : -1;
    callbacks.onFacingChange?.(state.player.facing);
  }

  function syncEndlessChunks() {
    const cw = ADVENTURE_CONFIG.chunkW;
    const minIdx = Math.floor((cam.x - cw) / cw);
    const maxIdx = Math.ceil((cam.x + cam.viewW + cw) / cw);
    const key = `${minIdx}:${maxIdx}`;
    if (key === state.lastChunkSpanKey) return;
    state.lastChunkSpanKey = key;

    const trees = [];
    const rocks = [];
    for (let idx = minIdx; idx <= maxIdx; idx++) {
      if (!state.chunkCache.has(idx)) {
        state.chunkCache.set(idx, generateAdventureChunk(idx));
      }
      const ch = state.chunkCache.get(idx);
      trees.push(...ch.trees);
      rocks.push(...ch.rocks);
    }
    state.trees = trees;
    state.rocks = rocks;
  }

  function loadSurvivalLevel(idx) {
    const tpl = LEVELS[idx];
    state.playType = 'survival';
    state.levelIdx = idx;
    state.worldConfig = tpl;
    state.worldW = tpl.worldW;
    state.levelScore = 0;
    state.levelElapsed = 0;
    state.energy = 100;
    state.shadowSource = 'pohon';
    state.sunAngle = tpl.sunBaseAngle;
    state.player = { x: tpl.start.x, y: tpl.start.y, vx: 0, vy: 0, r: 19, facing: 1, trail: [] };
    state.portal = { ...tpl.portal };
    state.trees = tpl.trees.map(t => ({ ...t }));
    state.clouds = tpl.clouds.map(c => ({ ...c }));
    state.rocks = tpl.rocks.map(r => ({ ...r }));
    state.orbs = tpl.orbs.map(o => ({ x: o.x, y: o.y, collected: false }));
    state.fireflies = createFireflies(tpl.worldW);
    state.grass = createGrassBlades(tpl.worldW);
    state.fogBands = tpl.timeOfDay === 'morning' ? createMorningFog(tpl.worldW) : [];
    state.particles = [];
    state.chunkCache.clear();
    state.lastChunkSpanKey = '';

    setFacing(1);
    cam.x = 0;
    callbacks.onWorldLoaded?.({
      playType: 'survival',
      levelIdx: idx,
      totalLevels: LEVELS.length,
      name: tpl.name,
      zoneLabel: tpl.zoneLabel,
      totalOrbs: state.orbs.length
    });
    callbacks.onEnergyUpdate?.(100, false);
  }

  function loadAdventureWorld() {
    const tpl = ADVENTURE_CONFIG;
    state.playType = 'adventure';
    state.worldConfig = tpl;
    state.worldW = 999999;
    state.levelScore = 0;
    state.levelElapsed = 0;
    state.energy = 100;
    state.shadowSource = 'malam';
    state.sunAngle = 0;
    state.player = { x: tpl.start.x, y: tpl.start.y, vx: 0, vy: 0, r: 19, facing: 1, trail: [] };
    state.portal = null;
    state.orbs = [];
    state.fogBands = [];
    state.particles = [];
    state.chunkCache.clear();
    state.lastChunkSpanKey = '';

    // Clouds drift relative to camera span in endless mode
    state.clouds = [
      { x: 180, y: 110, rx: 120, ry: 30, speed: 18 },
      { x: 760, y: 142, rx: 136, ry: 34, speed: 14 },
      { x: 1340, y: 108, rx: 124, ry: 32, speed: 20 }
    ];

    setFacing(1);
    cam.x = 0;
    syncEndlessChunks();
    callbacks.onWorldLoaded?.({
      playType: 'adventure',
      levelIdx: 0,
      totalLevels: LEVELS.length,
      name: tpl.name,
      zoneLabel: 'Malam',
      totalOrbs: 0
    });
    callbacks.onEnergyUpdate?.(100, true);
  }

  function isOverPitfall(px) {
    for (const pit of state.pitfalls) {
      if (px > pit.x + 8 && px < pit.x + pit.w - 8) return true;
    }
    return false;
  }

  function loadCaveFloor(idx, initialLives = 3) {
    const floor = CAVE_FLOORS[idx] || CAVE_FLOORS[0];
    state.playType = 'cave';
    state.caveFloorIndex = idx;
    state.worldConfig = floor;
    state.worldW = floor.worldW;
    state.levelElapsed = 0;
    state.lives = Math.max(1, initialLives);
    state.invulnTimer = 0;
    state.lastSafePos = { x: 110, y: GROUND_Y - 24 };
    state.shadowSource = 'gua';
    state.player = { x: 110, y: GROUND_Y - 24, r: 22, vx: 0, vy: 0, facing: 1, trail: [] };

    state.trees = [];
    state.clouds = [];
    state.orbs = [];
    state.shrines = [];
    state.fogBands = [];
    state.fireflies = [];
    state.grass = [];
    state.particles = [];

    state.rocks = floor.rocks.map(r => ({ ...r }));
    state.pitfalls = floor.pitfalls.map(p => ({ ...p }));
    state.movingPlatforms = floor.movingPlatforms.map(mp => ({
      ...mp,
      curX: mp.x,
      curY: mp.y,
      prevX: mp.x,
      prevY: mp.y
    }));
    state.updrafts = floor.updrafts.map(u => ({ ...u }));
    state.bats = floor.bats.map(b => ({ ...b, curX: b.x, curY: b.y }));
    state.stalactites = floor.stalactites.map(s => ({
      ...s,
      curY: s.y,
      status: 'idle',
      timer: 0
    }));
    state.crystals = floor.crystals.map(c => ({ ...c }));
    state.portal = { ...floor.portal };

    // Random extra lives: tiap kandidat spot punya peluang acak (~58%) untuk memunculkan nyawa tambahan (+1)
    state.extraLives = [];
    const spots = floor.extraLifeSpots || [];
    for (const sp of spots) {
      if (Math.random() < 0.58) {
        state.extraLives.push({ x: sp.x, y: sp.y, collected: false, phase: Math.random() * Math.PI * 2 });
      }
    }

    // Subterranean cave dust motes
    state.caveDust = [];
    const dustCount = Math.round(floor.worldW / 65);
    for (let i = 0; i < dustCount; i++) {
      state.caveDust.push({
        x: Math.random() * floor.worldW,
        y: 80 + Math.random() * (GROUND_Y - 110),
        r: 1.0 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
        vy: 6 + Math.random() * 10
      });
    }

    cam.x = 0;
    callbacks.onCaveLoaded?.(idx, floor, state.lives);
  }


  function createValleySnow() {
    const flakes = [];
    for (let i = 0; i < 95; i++) {
      flakes.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.2 + Math.random() * 2.6,
        speed: 0.9 + Math.random() * 1.9,
        sway: 0.7 + Math.random() * 1.4,
        drift: 0.4 + Math.random() * 1.0,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.35 + Math.random() * 0.55
      });
    }
    return flakes;
  }

  const VALLEY_LANE_W = 540;

  function getValleyLaneBounds() {
    const viewW = Math.max(VALLEY_LANE_W, cam.viewW || VALLEY_LANE_W);
    const left = (viewW - VALLEY_LANE_W) * 0.5;
    state.valleyLaneLeft = left;
    state.valleyLaneW = VALLEY_LANE_W;
    return { left, right: left + VALLEY_LANE_W, width: VALLEY_LANE_W };
  }

  function generateValleyPlatformsUpTo(targetMinY) {
    const lane = getValleyLaneBounds();
    const margin = 24;
    const usableW = lane.width - margin * 2;
    const mPerPx = VALLEY_CONFIG.metersPerPx;

    while (state.valleyHighestPlatY > targetMinY) {
      const curMeters = Math.max(0, (GROUND_Y - state.valleyHighestPlatY) * mPerPx);
      const gapExtra = curMeters > 1050 ? 46 : (curMeters > 600 ? 40 : (curMeters > 250 ? 34 : 26));
      const gap = 90 + Math.random() * gapExtra;
      const nextY = state.valleyHighestPlatY - gap;
      const baseW = curMeters >= 1050 ? 50 : (curMeters >= 600 ? 56 : (curMeters >= 250 ? 64 : 72));
      const pw = baseW + Math.random() * 16;
      const px = lane.left + margin + Math.random() * Math.max(10, usableW - pw);

      let type = 'snow';
      const roll = Math.random();
      const inSky = curMeters >= 1050;
      const springChance = inSky ? 0.11 : 0.13;
      const cloudChance = inSky ? Math.min(0.46, 0.32 + ((curMeters - 1050) / 1400) * 0.14) : 0;
      const movingChance = curMeters >= 180
        ? Math.min(0.46, 0.20 + ((curMeters - 180) / 1200) * 0.26)
        : 0;

      if (roll < springChance) {
        type = 'spring';
      } else if (inSky && roll < springChance + cloudChance) {
        type = 'cloud';
      } else if (roll < springChance + cloudChance + movingChance) {
        type = 'moving';
      }

      const isMoving = type === 'moving' || (type === 'cloud' && curMeters >= 1450 && Math.random() < 0.38);
      const maxRange = Math.min(108, Math.max(36, (usableW - pw) * 0.38));
      const minCenterX = lane.left + margin + maxRange;
      const maxCenterX = lane.right - margin - pw - maxRange;
      const centerX = Math.max(minCenterX, Math.min(maxCenterX, px));
      const altBoost = Math.min(2.6, (curMeters / 1200) * 2.15);
      const moveSpeed = isMoving ? (1.25 + altBoost + Math.random() * 0.75) : 0;

      state.valleyPlatforms.push({
        x: isMoving ? centerX : px,
        curX: isMoving ? centerX : px,
        y: nextY,
        w: pw,
        h: 18,
        type,
        isMoving,
        used: false,
        fadeTimer: 0,
        range: isMoving ? maxRange : 0,
        speed: moveSpeed,
        phase: Math.random() * Math.PI * 2
      });
      state.valleyHighestPlatY = nextY;
    }

    // Prune platforms far below camera
    const pruneY = state.valleyCamY + WORLD_H + 260;
    if (state.valleyPlatforms.length > 140) {
      state.valleyPlatforms = state.valleyPlatforms.filter(pl => pl.y <= pruneY);
    }
  }

  function loadValleyWorld() {
    const lane = getValleyLaneBounds();
    const laneCenter = lane.left + lane.width * 0.5;
    state.playType = 'valley';
    state.worldConfig = VALLEY_CONFIG;
    state.worldW = Math.max(VALLEY_LANE_W, cam.viewW || VALLEY_LANE_W);
    state.levelElapsed = 0;
    state.valleyCamY = 0;
    state.valleyMaxHeight = 0;
    state.valleyLiftFuel = 1.0;
    state.shadowSource = 'valley';

    state.trees = [];
    state.clouds = [];
    state.rocks = [];
    state.orbs = [];
    state.portal = null;
    state.fireflies = [];
    state.grass = [];
    state.fogBands = [];
    state.particles = [];
    state.pitfalls = [];
    state.movingPlatforms = [];
    state.updrafts = [];
    state.bats = [];
    state.stalactites = [];
    state.crystals = [];
    state.extraLives = [];

    state.player = {
      x: laneCenter,
      y: GROUND_Y - 22,
      vx: 0,
      vy: -540,
      r: 19,
      facing: 1,
      trail: []
    };

    state.valleySnow = createValleySnow();
    state.valleyPlatforms = [];
    state.valleyHighestPlatY = GROUND_Y - 12;

    // Guaranteed starter snow ledges right above the chasm floor
    const starterOffsets = [
      { dx: 0, dy: 96, w: 94 },
      { dx: -115, dy: 194, w: 84 },
      { dx: 115, dy: 292, w: 80 }
    ];
    for (const s of starterOffsets) {
      const px = Math.max(lane.left + 20, Math.min(lane.right - s.w - 20, laneCenter + s.dx - s.w * 0.5));
      const py = GROUND_Y - s.dy;
      state.valleyPlatforms.push({
        x: px,
        curX: px,
        y: py,
        w: s.w,
        h: 18,
        type: 'snow',
        range: 0,
        speed: 0,
        phase: 0
      });
      state.valleyHighestPlatY = py;
    }
    generateValleyPlatformsUpTo(-WORLD_H * 1.6);

    setFacing(1);
    cam.x = 0;
    callbacks.onValleyLoaded?.({
      bestHeight: progress.valleyBestHeight || 0,
      zoneName: getValleyZone(0).name
    });
  }

  function damageCavePlayer(respawnAtSafe) {
    state.lives = Math.max(0, state.lives - 1);
    state.invulnTimer = 1.65;
    audioEngine.sfxHurt();
    spawnParticles(state.player.x, state.player.y, '#fb7185', 16);
    callbacks.onLivesUpdate?.(state.lives);

    if (state.lives <= 0) {
      audioEngine.sfxFail();
      callbacks.onCaveGameOver?.(state.caveFloorIndex);
      return;
    }

    if (respawnAtSafe) {
      state.player.x = state.lastSafePos.x;
      state.player.y = state.lastSafePos.y;
      state.player.vx = 0;
      state.player.vy = 0;
      state.player.trail = [];
    }
  }

  function handleCaveFloorComplete() {
    const idx = state.caveFloorIndex;
    progress.caveFloors[idx].cleared = true;
    progress.caveFloors[idx].everCleared = true;
    if (idx + 1 < CAVE_FLOORS.length) {
      progress.caveFloors[idx + 1].unlocked = true;
    }
    saveProgress(progress);
    audioEngine.sfxWin();
    callbacks.onCaveFloorComplete?.({
      floorIndex: idx,
      livesLeft: state.lives,
      hasNextFloor: idx + 1 < CAVE_FLOORS.length
    });
  }

  function isUnderShadowCaster(px, py, cx, cy, rx, ry) {
    if (py < cy - ry * 0.2) return false;
    const dy = py - cy;
    const slope = Math.tan(state.sunAngle);
    const projectedCenterX = cx + dy * slope;
    return Math.abs(px - projectedCenterX) <= rx * 0.92;
  }

  function getShadowSource(px, py) {
    for (const t of state.trees) {
      if (isUnderShadowCaster(px, py, t.x, t.canopyY, t.rx, t.ry)) return 'pohon';
    }
    for (const c of state.clouds) {
      if (isUnderShadowCaster(px, py, c.x, c.y, c.rx, c.ry)) return 'awan';
    }
    return 'none';
  }

  function circleRectOverlap(cx, cy, r, rect) {
    const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy < r * r;
  }

  function handleSurvivalComplete() {
    const tpl = LEVELS[state.levelIdx];
    const orbsCollected = state.orbs.filter(o => o.collected).length;
    const allOrbs = orbsCollected === state.orbs.length;
    const fastClear = state.levelElapsed <= tpl.parTime;

    const earnedStars = 1 + (allOrbs ? 1 : 0) + (fastClear ? 1 : 0);
    const timeBonus = fastClear ? Math.round((tpl.parTime - state.levelElapsed) * 5) : 0;
    const finalScore = state.levelScore + 250 + timeBonus;
    state.levelScore = finalScore;

    const lvSave = progress.levels[state.levelIdx];
    const isNewBest = finalScore > lvSave.bestScore || lvSave.bestTime === null || state.levelElapsed < lvSave.bestTime;
    if (earnedStars > lvSave.stars) lvSave.stars = earnedStars;
    if (finalScore > lvSave.bestScore) lvSave.bestScore = finalScore;
    if (lvSave.bestTime === null || state.levelElapsed < lvSave.bestTime) {
      lvSave.bestTime = Math.round(state.levelElapsed);
    }
    if (state.levelIdx + 1 < LEVELS.length) {
      progress.levels[state.levelIdx + 1].unlocked = true;
    }
    saveProgress(progress);

    audioEngine.sfxWin();
    spawnParticles(state.portal.x, state.portal.y, '#34d399', 26);

    const meta = {
      stars: earnedStars,
      allOrbs,
      fastClear,
      orbsCollected,
      totalOrbs: state.orbs.length,
      elapsed: state.levelElapsed,
      parTime: tpl.parTime,
      finalScore,
      isNewBest
    };

    callbacks.onSurvivalComplete?.(state.levelIdx < LEVELS.length - 1 ? 'level_clear' : 'victory', meta);
  }

  function update(dt) {
    const cfg = state.worldConfig;
    const isNight = Boolean(cfg.isNight);
    const isEndless = Boolean(cfg.isEndless);
    const isCave = Boolean(cfg.isCave);
    const isValley = Boolean(cfg.isValley);

    // Backsound aktif di Homescreen, Lobby, Guide, dan Playing (hening hanya saat Paused)
    const soundActive = state.mode !== 'paused';
    const soundTheme = (state.mode === 'home' || state.mode === 'loading')
      ? 'morning'
      : cfg.timeOfDay;
    audioEngine.updateAmbience(soundActive, soundTheme);

    if (state.mode === 'paused') return;

    state.time += dt;
    const activeZone = audioEngine.updateAudioAnalysis();

    if (!isNight && !isCave && !isValley) {
      state.sunAngle = cfg.sunBaseAngle + Math.sin(state.time * cfg.sunSwingSpeed) * cfg.sunSwingAmp;
    }

    // === MODE VALLEY (SKY JUMP) UPDATE ===
    if (isValley) {
      for (const pl of state.valleyPlatforms) {
        if (pl.isMoving || pl.type === 'moving') {
          pl.curX = pl.x + Math.sin(state.time * pl.speed + pl.phase) * pl.range;
        }
        if (pl.used && pl.fadeTimer > 0) {
          pl.fadeTimer = Math.max(0, pl.fadeTimer - dt);
        }
      }

      if (state.mode !== 'playing') {
        if (state.mode === 'level_select') {
          // Gentle scenic camera drift in Lobby when Valley was last played
          state.valleyCamY = Math.min(0, state.valleyCamY - 14 * dt);
          generateValleyPlatformsUpTo(state.valleyCamY - WORLD_H);
        }
        return;
      }

      state.levelElapsed += dt;
      const p = state.player;
      const lane = getValleyLaneBounds();

      let moveX = 0;
      let lift = false;
      if (activeZone === 'glide') {
        moveX = p.facing * 1.0;
      } else if (activeZone === 'lift') {
        moveX = p.facing * 0.85;
        lift = true;
      }

      const speedX = lift ? 290 : 335;
      p.vx += (moveX * speedX - p.vx) * Math.min(1, dt * 11);

      if (lift && state.valleyLiftFuel > 0) {
        state.valleyLiftFuel = Math.max(0, state.valleyLiftFuel - dt * 0.95);
        p.vy += (-430 - p.vy) * Math.min(1, dt * 9);
        if (Math.random() < 0.35) spawnParticles(p.x, p.y + p.r, '#67e8f9', 1);
      } else {
        p.vy += 860 * dt;
        if (p.vy > 640) p.vy = 640;
      }

      p.x += p.vx * dt;
      // Seamless horizontal wrap strictly within the 540px Valley lane (fair on mobile & desktop)
      if (p.x < lane.left - p.r) p.x = lane.right + p.r;
      else if (p.x > lane.right + p.r) p.x = lane.left - p.r;

      const prevBottom = p.y + p.r;
      p.y += p.vy * dt;

      // Safe chasm floor bounce while near bottom (below 18m)
      if (state.valleyMaxHeight < 18 && p.y + p.r >= GROUND_Y) {
        p.y = GROUND_Y - p.r;
        p.vy = -605;
        state.valleyLiftFuel = 1.0;
        audioEngine.sfxBounce(false);
        spawnParticles(p.x, GROUND_Y - 2, '#e0f2fe', 7);
      }

      // Platform landing auto-bounce (only while falling)
      if (p.vy >= 0) {
        for (const pl of state.valleyPlatforms) {
          if (pl.used) continue;
          const px = pl.curX !== undefined ? pl.curX : pl.x;
          if (
            prevBottom <= pl.y + 18 &&
            p.y + p.r >= pl.y &&
            p.x + p.r * 0.58 >= px &&
            p.x - p.r * 0.58 <= px + pl.w
          ) {
            const isSpring = pl.type === 'spring';
            const isCloud = pl.type === 'cloud';
            p.y = pl.y - p.r;
            p.vy = isSpring ? -860 : -605;
            state.valleyLiftFuel = 1.0;
            audioEngine.sfxBounce(isSpring);
            if (isCloud) {
              pl.used = true;
              pl.fadeTimer = 0.28;
              spawnParticles(px + pl.w * 0.5, pl.y + 6, '#e0f2fe', 14);
            } else {
              spawnParticles(p.x, pl.y, isSpring ? '#67e8f9' : '#f0f9ff', isSpring ? 14 : 7);
            }
            break;
          }
        }
      }

      // Camera moves strictly upward following player's highest climb
      const targetCamY = Math.min(0, p.y - cam.viewH * 0.44);
      if (targetCamY < state.valleyCamY) {
        state.valleyCamY += (targetCamY - state.valleyCamY) * Math.min(1, dt * 8.5);
      }
      generateValleyPlatformsUpTo(state.valleyCamY - WORLD_H * 1.5);

      const curM = Math.max(0, Math.floor((GROUND_Y - p.r - p.y) * cfg.metersPerPx));
      if (curM > state.valleyMaxHeight) {
        state.valleyMaxHeight = curM;
      }
      const zone = getValleyZone(state.valleyMaxHeight);
      const displayBest = Math.max(progress.valleyBestHeight || 0, state.valleyMaxHeight);
      callbacks.onValleyHeightUpdate?.(state.valleyMaxHeight, zone.name, displayBest);

      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 14) p.trail.shift();

      for (let i = state.particles.length - 1; i >= 0; i--) {
        const pt = state.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) state.particles.splice(i, 1);
      }

      // Fell below the climbed viewport -> Run ends
      if (state.valleyMaxHeight >= 15 && p.y - p.r > state.valleyCamY + cam.viewH + 34) {
        const isNewBest = state.valleyMaxHeight > (progress.valleyBestHeight || 0);
        if (isNewBest) {
          progress.valleyBestHeight = state.valleyMaxHeight;
          saveProgress(progress);
          audioEngine.sfxWin();
        } else {
          audioEngine.sfxFail();
        }
        callbacks.onValleyGameOver?.({
          height: state.valleyMaxHeight,
          bestHeight: progress.valleyBestHeight || state.valleyMaxHeight,
          zoneName: getValleyZone(state.valleyMaxHeight).name,
          isNewBest
        });
      }
      return;
    }

    // Drifting morning fog
    if (state.fogBands.length > 0) {
      for (const fg of state.fogBands) {
        fg.x += fg.speed * dt;
        if (fg.x - fg.rx > state.worldW + 100) fg.x = -fg.rx - 100;
      }
    }

    // Drifting clouds (wrap around camera span in Endless Adventure, or worldW in Survival)
    for (const c of state.clouds) {
      c.x += c.speed * dt;
      if (isEndless) {
        const rightBound = cam.x + cam.viewW + 260;
        const leftBound = cam.x - 260;
        if (c.x - c.rx > rightBound) c.x = leftBound - c.rx;
        else if (c.x + c.rx < leftBound - 120) c.x = rightBound + c.rx;
      } else {
        if (c.x - c.rx > state.worldW + 120) c.x = -c.rx - 120;
      }
    }

    // Smooth Horizontal Camera Follow
    if (isEndless) {
      if (state.mode === 'level_select') {
        cam.x += 26 * dt;
      } else {
        const lookAhead = state.player.facing * Math.min(95, cam.viewW * 0.16);
        const target = state.player.x + lookAhead - cam.viewW * 0.45;
        cam.x += (target - cam.x) * Math.min(1, dt * 6.5);
      }
      syncEndlessChunks();
    } else {
      const maxCamX = Math.max(0, state.worldW - cam.viewW);
      if (maxCamX > 0) {
        if (state.mode === 'home' || state.mode === 'loading' || state.mode === 'level_select') {
          const target = (Math.sin(state.time * 0.16) * 0.5 + 0.5) * maxCamX;
          cam.x += (target - cam.x) * Math.min(1, dt * 2.5);
        } else {
          const lookAhead = state.player.facing * Math.min(90, cam.viewW * 0.15);
          const target = Math.max(0, Math.min(maxCamX, state.player.x + lookAhead - cam.viewW * 0.45));
          cam.x += (target - cam.x) * Math.min(1, dt * 6.5);
        }
      } else {
        cam.x = 0;
      }
    }

    if (state.mode !== 'playing') return;

    state.levelElapsed += dt;
    callbacks.onTimerUpdate?.(formatTime(state.levelElapsed));

    // Pergerakan karakter murni dari siulan searah pandangan
    const p = state.player;
    let moveX = 0;
    let lift = false;
    if (activeZone === 'glide') {
      moveX = p.facing * 1.0;
    } else if (activeZone === 'lift') {
      moveX = p.facing * 0.78;
      lift = true;
    }

    if (isCave && state.invulnTimer > 0) {
      state.invulnTimer = Math.max(0, state.invulnTimer - dt);
    }

    // Update Cave moving platforms, bats, stalactites before player step
    if (isCave) {
      for (const mp of state.movingPlatforms) {
        mp.prevX = mp.curX;
        mp.prevY = mp.curY;
        const offset = Math.sin(state.time * mp.speed + mp.phase) * mp.range;
        if (mp.axis === 'x') mp.curX = mp.x + offset;
        else mp.curY = mp.y + offset;
      }
      for (const b of state.bats) {
        b.curX = b.x + Math.sin(state.time * b.speed + b.phase) * b.rangeX;
        b.curY = b.y + Math.cos(state.time * (b.speed * 1.45) + b.phase) * b.rangeY;
      }
      for (const st of state.stalactites) {
        if (st.status === 'idle') {
          if (Math.abs(p.x - (st.x + st.w * 0.5)) < st.triggerDist && p.y > st.y) {
            st.status = 'shake';
            st.timer = 0.52;
          }
        } else if (st.status === 'shake') {
          st.timer -= dt;
          if (st.timer <= 0) {
            st.status = 'fall';
          }
        } else if (st.status === 'fall') {
          st.curY += st.dropSpeed * dt;
          if (st.curY + st.h >= GROUND_Y + 20) {
            spawnParticles(st.x + st.w * 0.5, GROUND_Y - 4, '#94a3b8', 8);
            st.status = 'done';
          }
        }
      }
    }

    const speedX = isNight ? 280 : (isCave ? 260 : 255);
    p.vx += (moveX * speedX - p.vx) * Math.min(1, dt * 10);

    // Cave updraft assistance
    let inUpdraft = false;
    if (isCave) {
      for (const u of state.updrafts) {
        if (p.x + p.r > u.x && p.x - p.r < u.x + u.w && p.y + p.r > u.y && p.y - p.r < u.y + u.h) {
          inUpdraft = true;
          p.vy -= u.force * dt;
          if (p.vy < -280) p.vy = -280;
          if (Math.random() < 0.3) spawnParticles(p.x + (Math.random() - 0.5) * 24, p.y + p.r, '#5eead4', 1);
        }
      }
    }

    if (lift) {
      p.vy += (-285 - p.vy) * Math.min(1, dt * 8);
    } else if (!inUpdraft) {
      p.vy += 345 * dt;
      if (p.vy > (isCave ? 330 : 250)) p.vy = isCave ? 330 : 250;
    }

    p.x += p.vx * dt;
    if (!isEndless) {
      p.x = Math.max(p.r + 12, Math.min(state.worldW - p.r - 12, p.x));
    }
    for (const rock of state.rocks) {
      if (circleRectOverlap(p.x, p.y, p.r, rock)) {
        if (p.vx > 0) p.x = rock.x - p.r - 0.5;
        else if (p.vx < 0) p.x = rock.x + rock.w + p.r + 0.5;
        p.vx = 0;
      }
    }

    const prevBottom = p.y + p.r;
    p.y += p.vy * dt;
    const minY = isCave ? p.r + 58 : p.r + 24;
    if (isCave && isOverPitfall(p.x)) {
      p.y = Math.max(minY, p.y);
    } else {
      p.y = Math.max(minY, Math.min(GROUND_Y - p.r, p.y));
    }

    for (const rock of state.rocks) {
      if (circleRectOverlap(p.x, p.y, p.r, rock)) {
        if (p.vy > 0) p.y = rock.y - p.r - 0.5;
        else if (p.vy < 0) p.y = rock.y + rock.h + p.r + 0.5;
        p.vy = 0;
      }
    }

    // Moving stone platforms (Mode Cave)
    let onMovingPlatform = false;
    if (isCave) {
      for (const mp of state.movingPlatforms) {
        const rect = { x: mp.curX, y: mp.curY, w: mp.w, h: mp.h };
        if (circleRectOverlap(p.x, p.y, p.r, rect)) {
          if (p.vy >= 0 && prevBottom <= mp.curY + 14) {
            p.y = mp.curY - p.r - 0.5;
            p.vy = 0;
            p.x += (mp.curX - mp.prevX);
            p.y += (mp.curY - mp.prevY);
            onMovingPlatform = true;
          } else if (p.vy < 0 && p.y > mp.curY + mp.h * 0.5) {
            p.y = mp.curY + mp.h + p.r + 0.5;
            p.vy = 0;
          }
        }
      }
    }

    p.trail.push({ x: p.x, y: p.y });
    if (p.trail.length > 16) p.trail.shift();

    // === MODE CAVE LOGIC ===
    if (isCave) {
      callbacks.onShadowStatus?.('gua');

      // Record safe checkpoint on solid ground away from pitfalls & crystals
      if (!isOverPitfall(p.x) && p.y >= GROUND_Y - p.r - 3 && !onMovingPlatform) {
        let nearHazard = false;
        for (const cr of state.crystals) {
          if (!cr.ceiling && Math.abs(p.x - (cr.x + cr.w * 0.5)) < cr.w + 26) nearHazard = true;
        }
        if (!nearHazard) {
          state.lastSafePos = { x: p.x, y: GROUND_Y - p.r - 4 };
        }
      }

      // Fell into a chasm
      if (p.y > WORLD_H + 34) {
        damageCavePlayer(true);
        return;
      }

      // Extra life random pickups (can exceed 3 lives!)
      for (const heart of state.extraLives) {
        if (!heart.collected) {
          const hy = heart.y + Math.sin(state.time * 3.2 + heart.phase) * 7;
          if (Math.hypot(p.x - heart.x, p.y - hy) < p.r + 18) {
            heart.collected = true;
            state.lives += 1;
            audioEngine.sfxLife();
            spawnParticles(heart.x, hy, '#fb7185', 16);
            callbacks.onLivesUpdate?.(state.lives);
          }
        }
      }

      // Hazard collisions (bats, falling stalactites, spiky crystals)
      if (state.invulnTimer <= 0) {
        let hit = false;
        for (const b of state.bats) {
          if (Math.hypot(p.x - b.curX, p.y - b.curY) < p.r + b.r - 5) {
            hit = true;
            break;
          }
        }
        if (!hit) {
          for (const st of state.stalactites) {
            if (st.status === 'fall' || st.status === 'shake') {
              if (circleRectOverlap(p.x, p.y, p.r - 4, { x: st.x + 4, y: st.curY + 6, w: st.w - 8, h: st.h - 10 })) {
                hit = true;
                break;
              }
            }
          }
        }
        if (!hit) {
          for (const cr of state.crystals) {
            if (circleRectOverlap(p.x, p.y, p.r - 4, { x: cr.x + 6, y: cr.y + 6, w: cr.w - 12, h: cr.h - 10 })) {
              hit = true;
              break;
            }
          }
        }
        if (hit) {
          damageCavePlayer(false);
          if (state.lives <= 0) return;
        }
      }

      // Reached Cave Exit Gate
      if (state.portal && Math.hypot(p.x - state.portal.x, p.y - state.portal.y) < p.r + state.portal.r) {
        handleCaveFloorComplete();
        return;
      }
    } else if (!isNight) {
      const source = getShadowSource(p.x, p.y);
      state.shadowSource = source;
      const drain = cfg.drainRate || 22;
      if (source === 'none') {
        state.energy -= drain * dt;
        if (Math.random() < 0.35) spawnParticles(p.x, p.y, '#fde047', 1);
      } else if (source === 'awan') {
        state.energy = Math.min(100, state.energy + 20 * dt);
      } else {
        state.energy = Math.min(100, state.energy + 24 * dt);
      }
      callbacks.onShadowStatus?.(source);
      callbacks.onEnergyUpdate?.(state.energy, false);

      if (state.energy <= 0) {
        state.energy = 0;
        callbacks.onEnergyUpdate?.(0, false);
        audioEngine.sfxFail();
        callbacks.onGameOver?.();
        return;
      }

      for (const orb of state.orbs) {
        if (!orb.collected && Math.hypot(p.x - orb.x, p.y - orb.y) < p.r + 16) {
          orb.collected = true;
          state.levelScore += 100;
          const collectedCount = state.orbs.filter(o => o.collected).length;
          audioEngine.sfxOrb();
          spawnParticles(orb.x, orb.y, '#7dd3fc', 14);
          callbacks.onOrbCollected?.(collectedCount, state.orbs.length, state.levelScore);
        }
      }

      if (state.portal && Math.hypot(p.x - state.portal.x, p.y - state.portal.y) < p.r + state.portal.r) {
        handleSurvivalComplete();
        return;
      }
    } else {
      callbacks.onShadowStatus?.('malam');
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
  }

  function resize(rect, isTouch) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(320, Math.floor(rect.width * dpr));
    canvas.height = Math.max(240, Math.floor(rect.height * dpr));
    const bottomReserve = isTouch ? Math.min(Math.round(86 * dpr), Math.round(canvas.height * 0.16)) : 0;
    const usableH = Math.max(200, canvas.height - bottomReserve);
    if (state.worldConfig.isValley) {
      const prevLeft = state.valleyLaneLeft || 0;
      cam.scale = Math.min(usableH / WORLD_H, canvas.width / VALLEY_LANE_W);
      cam.viewW = canvas.width / cam.scale;
      cam.viewH = usableH / cam.scale;
      cam.offsetY = usableH - WORLD_H * cam.scale;
      cam.x = 0;
      state.worldW = cam.viewW;
      const lane = getValleyLaneBounds();
      const dx = lane.left - prevLeft;
      if (Math.abs(dx) > 0.5) {
        state.player.x += dx;
        for (const tr of state.player.trail) tr.x += dx;
        for (const pl of state.valleyPlatforms) {
          pl.x += dx;
          if (pl.curX !== undefined) pl.curX += dx;
        }
        for (const pt of state.particles) pt.x += dx;
      }
      state.player.x = Math.max(lane.left - state.player.r, Math.min(lane.right + state.player.r, state.player.x));
      generateValleyPlatformsUpTo(state.valleyCamY - WORLD_H);
    } else {
      cam.scale = Math.max(canvas.width / 1440, usableH / WORLD_H);
      cam.viewW = canvas.width / cam.scale;
      cam.viewH = usableH / cam.scale;
      cam.offsetY = usableH - WORLD_H * cam.scale;
      if (state.worldConfig.isEndless) {
        syncEndlessChunks();
      } else {
        const maxCamX = Math.max(0, state.worldW - cam.viewW);
        cam.x = Math.max(0, Math.min(maxCamX, state.player.x - cam.viewW * 0.45));
      }
    }
    render();
  }

  function render() {
    renderWorld(ctx, canvas, state, cam, audioEngine.state.activeZone);
  }

  function startLoop() {
    if (state.rafId) cancelAnimationFrame(state.rafId);
    state.lastTime = performance.now();
    const tick = (ts) => {
      const dt = Math.min(0.05, (ts - state.lastTime) / 1000 || 0.016);
      state.lastTime = ts;
      update(dt);
      render();
      state.rafId = requestAnimationFrame(tick);
    };
    state.rafId = requestAnimationFrame(tick);
  }

  return {
    state,
    cam,
    setFacing,
    loadSurvivalLevel,
    loadAdventureWorld,
    loadCaveFloor,
    loadValleyWorld,
    resize,
    render,
    startLoop
  };
}
