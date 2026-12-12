// js/game.js — Logika Permainan: Survival (6 Level Pagi/Siang) & Endless Night Adventure

import {
  WORLD_H,
  GROUND_Y,
  LEVELS,
  CAVE_FLOORS,
  ADVENTURE_CONFIG,
  VALLEY_CONFIG,
  getValleyZone,
  REALM_BOSSES,
  generateAdventureChunk,
  createFireflies,
  createGrassBlades,
  createMorningFog
} from './levels.js';
import { saveProgress, getActiveProfile } from './storage.js';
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
    // Mode Realm (v6.0)
    realmBossIdx: 0,
    realmBoss: null,
    realmPlatforms: [],
    realmPlayerShots: [],
    realmBossShots: [],
    realmBeams: [],
    realmRotBeams: [],
    realmMirrors: [],
    realmParryOrbs: [],
    realmShootCd: 0,
    realmParryCd: 4.0,
    realmShake: 0,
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
      bestHeight: getActiveProfile(progress).valleyBestHeight || 0,
      zoneName: getValleyZone(0).name
    });
  }


  function loadRealmBoss(bossIdx) {
    const cfg = REALM_BOSSES[bossIdx] || REALM_BOSSES[0];
    state.playType = 'realm';
    state.realmBossIdx = cfg.index;
    state.worldConfig = cfg;
    state.worldW = 1440;
    state.levelElapsed = 0;
    state.lives = cfg.playerLives || 5;
    state.invulnTimer = 0;
    state.realmShake = 0;
    state.realmShootCd = 0;
    state.realmParryCd = 4.2;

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
    state.valleyPlatforms = [];

    state.player = {
      x: 200,
      y: GROUND_Y - 22,
      vx: 0,
      vy: 0,
      r: 19,
      facing: 1,
      trail: []
    };

    // Unique platform layout per boss!
    if (cfg.id === 'helios') {
      // 3 stepped marble slabs across the Dawn Temple bridge
      state.realmPlatforms = [
        { x: 120, y: 495, baseY: 495, w: 175, h: 18, style: 'marble', moveAmp: 0, moveSpeed: 0, phase: 0 },
        { x: 405, y: 380, baseY: 380, w: 185, h: 18, style: 'marble', moveAmp: 0, moveSpeed: 0, phase: 0 },
        { x: 695, y: 495, baseY: 495, w: 175, h: 18, style: 'marble', moveAmp: 0, moveSpeed: 0, phase: 0 }
      ];
    } else if (cfg.id === 'apollo') {
      // 2 vertically gliding golden prism sky-platforms
      state.realmPlatforms = [
        { x: 185, y: 420, baseY: 420, w: 175, h: 16, style: 'prism', moveAmp: 95, moveSpeed: 1.35, phase: 0 },
        { x: 540, y: 390, baseY: 390, w: 175, h: 16, style: 'prism', moveAmp: 105, moveSpeed: 1.45, phase: Math.PI }
      ];
    } else {
      // Luminous: 3 narrow asymmetric void-crystal shards
      state.realmPlatforms = [
        { x: 135, y: 495, baseY: 495, w: 130, h: 14, style: 'shard', moveAmp: 0, moveSpeed: 0, phase: 0 },
        { x: 455, y: 295, baseY: 295, w: 135, h: 14, style: 'shard', moveAmp: 22, moveSpeed: 1.6, phase: 0.7 },
        { x: 740, y: 435, baseY: 435, w: 130, h: 14, style: 'shard', moveAmp: 26, moveSpeed: 1.8, phase: 2.1 }
      ];
    }

    state.realmBoss = {
      id: cfg.id,
      x: 1170,
      baseX: 1170,
      y: cfg.id === 'helios' ? 440 : 320,
      baseY: cfg.id === 'helios' ? 440 : 320,
      r: cfg.id === 'luminous' ? 74 : (cfg.id === 'apollo' ? 62 : 66),
      hp: cfg.maxHp,
      maxHp: cfg.maxHp,
      phase: 1,
      hitFlash: 0,
      shotTimer: 1.1,
      beamTimer: 3.6,
      specialTimer: 2.8,
      spiralAngle: 0,
      // Helios Chariot Dash state
      dashState: 'idle', // 'idle' | 'warn' | 'charge' | 'return'
      dashTimer: 5.2,
      dashY: 540,
      // Apollo wave pillar sequence
      waveCount: 0,
      waveStepTimer: 0,
      bowDraw: 0
    };

    state.realmPlayerShots = [];
    state.realmBossShots = [];
    state.realmBeams = [];
    state.realmRotBeams = [];
    state.realmMirrors = [];
    state.realmParryOrbs = [];

    setFacing(1);
    cam.x = 0;
    callbacks.onRealmLoaded?.({
      boss: cfg,
      lives: state.lives,
      hp: cfg.maxHp,
      maxHp: cfg.maxHp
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
    getActiveProfile(progress).caveFloors[idx].cleared = true;
    getActiveProfile(progress).caveFloors[idx].everCleared = true;
    if (idx + 1 < CAVE_FLOORS.length) {
      getActiveProfile(progress).caveFloors[idx + 1].unlocked = true;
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

    const lvSave = getActiveProfile(progress).levels[state.levelIdx];
    const isNewBest = finalScore > lvSave.bestScore || lvSave.bestTime === null || state.levelElapsed < lvSave.bestTime;
    if (earnedStars > lvSave.stars) lvSave.stars = earnedStars;
    if (finalScore > lvSave.bestScore) lvSave.bestScore = finalScore;
    if (lvSave.bestTime === null || state.levelElapsed < lvSave.bestTime) {
      lvSave.bestTime = Math.round(state.levelElapsed);
    }
    if (state.levelIdx + 1 < LEVELS.length) {
      getActiveProfile(progress).levels[state.levelIdx + 1].unlocked = true;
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
    const isRealm = Boolean(cfg.isRealm);

    // Backsound aktif di Homescreen, Lobby, Guide, dan Playing (hening hanya saat Paused)
    const soundActive = state.mode !== 'paused';
    const soundTheme = (state.mode === 'home' || state.mode === 'loading')
      ? 'morning'
      : cfg.timeOfDay;
    audioEngine.updateAmbience(soundActive, soundTheme);

    if (state.mode === 'paused') return;

    state.time += dt;
    const activeZone = audioEngine.updateAudioAnalysis();

    if (!isNight && !isCave && !isValley && !isRealm) {
      state.sunAngle = cfg.sunBaseAngle + Math.sin(state.time * cfg.sunSwingSpeed) * cfg.sunSwingAmp;
    }


    // === MODE REALM (CUPHEAD-STYLE BOSS FIGHT) UPDATE ===
    if (isRealm) {
      const boss = state.realmBoss;
      // Animate moving platforms (Apollo prism lifts & Luminous floating shards)
      for (const pl of state.realmPlatforms) {
        pl.prevY = pl.y;
        if (pl.moveAmp > 0) {
          pl.y = pl.baseY + Math.sin(state.time * pl.moveSpeed + pl.phase) * pl.moveAmp;
        }
      }

      if (boss) {
        if (boss.hitFlash > 0) boss.hitFlash = Math.max(0, boss.hitFlash - dt);
        if (boss.bowDraw > 0) boss.bowDraw = Math.max(0, boss.bowDraw - dt * 2.2);
        if (boss.dashState === 'idle') {
          if (boss.id === 'helios') {
            boss.x += (boss.baseX - boss.x) * Math.min(1, dt * 4);
            boss.y = boss.baseY + Math.sin(state.time * (boss.phase === 2 ? 2.0 : 1.3)) * 105;
          } else if (boss.id === 'apollo') {
            boss.x = boss.baseX + Math.sin(state.time * 0.9) * 38;
            boss.y = boss.baseY + Math.sin(state.time * (boss.phase === 2 ? 2.2 : 1.5)) * 135;
          } else {
            boss.x = boss.baseX + Math.cos(state.time * 1.1) * 45;
            boss.y = boss.baseY + Math.sin(state.time * (boss.phase === 2 ? 2.4 : 1.5)) * 125;
          }
        }
      }
      if (state.realmShake > 0) state.realmShake = Math.max(0, state.realmShake - dt * 2.5);
      if (state.mode !== 'playing' || !boss) return;

      state.levelElapsed += dt;
      if (state.invulnTimer > 0) state.invulnTimer = Math.max(0, state.invulnTimer - dt);

      // Player movement
      const p = state.player;
      let moveX = 0;
      let lift = false;
      if (activeZone === 'glide') {
        moveX = p.facing * 1.0;
      } else if (activeZone === 'lift') {
        moveX = p.facing * 0.85;
        lift = true;
      }

      p.vx += (moveX * 315 - p.vx) * Math.min(1, dt * 11);
      if (lift) {
        p.vy += (-335 - p.vy) * Math.min(1, dt * 9);
      } else {
        p.vy += 420 * dt;
        if (p.vy > 365) p.vy = 365;
      }

      const prevBottom = p.y + p.r;
      p.x = Math.max(p.r + 18, Math.min(970, p.x + p.vx * dt));
      p.y = Math.max(p.r + 54, Math.min(GROUND_Y - p.r, p.y + p.vy * dt));

      // One-way arena platforms (with vertical ride on Apollo's moving prisms)
      if (p.vy >= 0 && !lift) {
        for (const pl of state.realmPlatforms) {
          if (prevBottom <= pl.y + 16 && p.y + p.r >= pl.y && p.x + p.r * 0.6 >= pl.x && p.x - p.r * 0.6 <= pl.x + pl.w) {
            p.y = pl.y - p.r;
            p.vy = 0;
          }
        }
      }

      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 14) p.trail.shift();

      // Auto-aim Shadow Echo Shots while whistling!
      state.realmShootCd = Math.max(0, state.realmShootCd - dt);
      if ((activeZone === 'glide' || activeZone === 'lift') && state.realmShootCd <= 0) {
        state.realmShootCd = 0.21;
        const ang = Math.atan2(boss.y - p.y, boss.x - p.x);
        state.realmPlayerShots.push({
          x: p.x + Math.cos(ang) * (p.r + 6),
          y: p.y + Math.sin(ang) * (p.r + 6),
          vx: Math.cos(ang) * 820,
          vy: Math.sin(ang) * 820,
          r: 7,
          dmg: 2.6,
          isBurst: false
        });
        audioEngine.sfxShoot();
      }

      // Parry Super Gema Orbs spawn every ~6.5s
      state.realmParryCd -= dt;
      if (state.realmParryCd <= 0 && state.realmParryOrbs.length < 1) {
        state.realmParryCd = 6.5;
        state.realmParryOrbs.push({
          x: 150 + Math.random() * 560,
          y: 165 + Math.random() * 340,
          life: 7.5,
          phase: Math.random() * Math.PI * 2
        });
      }
      for (let i = state.realmParryOrbs.length - 1; i >= 0; i--) {
        const orb = state.realmParryOrbs[i];
        orb.life -= dt;
        orb.y += Math.sin(state.time * 2.8 + orb.phase) * 28 * dt;
        if (Math.hypot(p.x - orb.x, p.y - orb.y) < p.r + 22) {
          state.realmParryOrbs.splice(i, 1);
          const ang = Math.atan2(boss.y - orb.y, boss.x - orb.x);
          state.realmPlayerShots.push({
            x: orb.x,
            y: orb.y,
            vx: Math.cos(ang) * 980,
            vy: Math.sin(ang) * 980,
            r: 15,
            dmg: 14,
            isBurst: true
          });
          state.lives += 1;
          callbacks.onLivesUpdate?.(state.lives);
          audioEngine.sfxLife();
          spawnParticles(orb.x, orb.y, '#f472b6', 16);
          spawnParticles(p.x, p.y, '#4ade80', 12);
        } else if (orb.life <= 0) {
          state.realmParryOrbs.splice(i, 1);
        }
      }

      // Update Player Shots & Boss Hit Detection
      for (let i = state.realmPlayerShots.length - 1; i >= 0; i--) {
        const s = state.realmPlayerShots[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (Math.hypot(s.x - boss.x, s.y - boss.y) < boss.r + s.r) {
          boss.hp = Math.max(0, boss.hp - s.dmg);
          boss.hitFlash = 0.09;
          if (s.isBurst) state.realmShake = 0.45;
          audioEngine.sfxBossHit();
          spawnParticles(s.x, s.y, s.isBurst ? '#f472b6' : '#38bdf8', s.isBurst ? 18 : 5);
          state.realmPlayerShots.splice(i, 1);

          if (boss.phase === 1 && boss.hp <= boss.maxHp * 0.5 && boss.hp > 0) {
            boss.phase = 2;
            state.realmShake = 0.78;
            audioEngine.sfxBossBeam();
            spawnParticles(boss.x, boss.y, cfg.accent || '#fbbf24', 36);
          }

          callbacks.onRealmBossHpUpdate?.(boss.hp, boss.maxHp, boss.phase);

          if (boss.hp <= 0) {
            progress.normal.realmBosses[state.realmBossIdx].cleared = true;
            saveProgress(progress);
            audioEngine.sfxWin();
            spawnParticles(boss.x, boss.y, '#fde047', 45);
            callbacks.onRealmVictory?.({
              boss: cfg,
              elapsed: state.levelElapsed,
              livesLeft: state.lives
            });
            return;
          }
          continue;
        }
        if (s.x < -50 || s.x > 1540 || s.y < -50 || s.y > WORLD_H + 50) {
          state.realmPlayerShots.splice(i, 1);
        }
      }

      // Helper to hurt player in Realm
      const hurtRealmPlayer = () => {
        if (state.invulnTimer > 0) return false;
        state.lives = Math.max(0, state.lives - 1);
        state.invulnTimer = 1.45;
        state.realmShake = 0.65;
        audioEngine.sfxHurt();
        spawnParticles(p.x, p.y, '#fb7185', 18);
        callbacks.onLivesUpdate?.(state.lives);
        if (state.lives <= 0) {
          audioEngine.sfxFail();
          callbacks.onRealmDefeat?.({ boss: cfg, hpLeft: Math.ceil((boss.hp / boss.maxHp) * 100) });
          return true;
        }
        return false;
      };

      const p2 = boss.phase === 2;
      boss.shotTimer -= dt;
      boss.beamTimer -= dt;
      boss.specialTimer -= dt;

      // ================================================================
      // BOSS 1: HELIOS (EASY) — Chariot Charge + Bouncing Flame Wheels + Dawn Meteor Arc
      // ================================================================
      if (boss.id === 'helios') {
        // 1. Chariot Charge Dash state machine
        if (boss.dashState === 'idle') {
          boss.dashTimer -= dt;
          if (boss.dashTimer <= 0) {
            boss.dashState = 'warn';
            boss.dashTimer = 1.1;
            boss.dashY = Math.random() < 0.55 ? GROUND_Y - 72 : 340;
          }
        } else if (boss.dashState === 'warn') {
          boss.y += (boss.dashY - boss.y) * Math.min(1, dt * 7);
          boss.dashTimer -= dt;
          if (boss.dashTimer <= 0) {
            boss.dashState = 'charge';
            state.realmShake = 0.4;
            audioEngine.sfxBossBeam();
          }
        } else if (boss.dashState === 'charge') {
          boss.x -= (p2 ? 780 : 620) * dt;
          if (Math.random() < 0.6) spawnParticles(boss.x + 40, boss.y + 18, '#fbbf24', 1);
          if (Math.hypot(p.x - boss.x, p.y - boss.y) < p.r + boss.r - 12) {
            if (hurtRealmPlayer()) return;
          }
          if (boss.x < -140) {
            boss.x = 1560;
            boss.dashState = 'return';
          }
        } else if (boss.dashState === 'return') {
          boss.x += (boss.baseX - boss.x) * Math.min(1, dt * 5.5);
          if (Math.abs(boss.x - boss.baseX) < 12) {
            boss.x = boss.baseX;
            boss.dashState = 'idle';
            boss.dashTimer = p2 ? 5.2 : 6.8;
          }
        }

        // 2. Bouncing Solar Chariot Wheels along the marble floor
        if (boss.dashState === 'idle' && boss.shotTimer <= 0) {
          boss.shotTimer = p2 ? 1.55 : 1.95;
          state.realmBossShots.push({
            x: boss.x - boss.r * 0.7,
            y: boss.y + 20,
            vx: -(p2 ? 320 : 265),
            vy: -120,
            r: 18,
            kind: 'wheel',
            life: 6.5
          });
        }

        // 3. Phase 2: Parabolic Dawn Meteor Arc
        if (p2 && boss.dashState === 'idle' && boss.specialTimer <= 0) {
          boss.specialTimer = 3.6;
          for (let k = 0; k < 4; k++) {
            state.realmBossShots.push({
              x: boss.x - 20,
              y: boss.y - 30,
              vx: -(180 + k * 135),
              vy: -(320 + k * 35),
              r: 13,
              kind: 'meteor',
              life: 6.0
            });
          }
        }
      }

      // ================================================================
      // BOSS 2: APOLLO (NORMAL) — Ricochet Prism Arrows + Wave Light Pillars + Mirror Crystals
      // ================================================================
      else if (boss.id === 'apollo') {
        // 1. Ricochet Prism Arrows (bounce off ceiling/floor once!)
        if (boss.shotTimer <= 0) {
          boss.shotTimer = p2 ? 1.25 : 1.55;
          boss.bowDraw = 1.0;
          const baseAng = Math.atan2(p.y - boss.y, p.x - boss.x);
          const offsets = p2 ? [-0.28, 0, 0.28] : [-0.22, 0.22];
          for (const off of offsets) {
            state.realmBossShots.push({
              x: boss.x - boss.r * 0.85,
              y: boss.y,
              vx: Math.cos(baseAng + off) * (p2 ? 415 : 360),
              vy: Math.sin(baseAng + off) * (p2 ? 415 : 360),
              r: 11,
              kind: 'ricochet',
              bounces: 1,
              life: 6.0
            });
          }
        }

        // 2. Sweeping Musical Golden Light-Pillar Wave (left-to-right sequential columns)
        if (boss.beamTimer <= 0 && boss.waveCount === 0) {
          boss.waveCount = p2 ? 5 : 4;
          boss.waveStepTimer = 0;
          boss.beamTimer = p2 ? 5.2 : 6.4;
        }
        if (boss.waveCount > 0) {
          boss.waveStepTimer -= dt;
          if (boss.waveStepTimer <= 0) {
            const idx = (p2 ? 5 : 4) - boss.waveCount;
            const colX = 140 + idx * (p2 ? 195 : 230);
            state.realmBeams.push({ axis: 'v', pos: colX, thickness: 46, status: 'warn', timer: 0.9 });
            boss.waveCount--;
            boss.waveStepTimer = 0.36;
          }
        }

        // 3. Phase 2: Floating Golden Mirror Crystals firing + / x bursts
        if (p2 && boss.specialTimer <= 0 && state.realmMirrors.length < 2) {
          boss.specialTimer = 4.2;
          state.realmMirrors.push({
            x: 340 + Math.random() * 440,
            y: 170 + Math.random() * 260,
            timer: 1.15,
            fired: false,
            fade: 0.5,
            diag: Math.random() < 0.5
          });
        }
      }

      // ================================================================
      // BOSS 3: LUMINOUS (HARD) — Rotating Eclipse Laser + Detonating Homing Mines + Supernova Spiral
      // ================================================================
      else {
        // 1. Rotating Sweeping Eclipse Laser anchored at Luminous's core!
        if (boss.beamTimer <= 0 && state.realmRotBeams.length === 0) {
          boss.beamTimer = p2 ? 4.8 : 5.8;
          const dir = Math.random() < 0.5 ? 1 : -1;
          state.realmRotBeams.push({
            angle: dir > 0 ? Math.PI - 0.62 : Math.PI + 0.62,
            sweepSpeed: dir * (p2 ? 0.64 : 0.48),
            status: 'warn',
            timer: 1.05,
            thickness: 34
          });
        }

        // 2. Gravity Homing Solar Mines (curve toward player, then detonate into 4-way sparks!)
        if (boss.shotTimer <= 0) {
          boss.shotTimer = p2 ? 1.45 : 1.75;
          state.realmBossShots.push({
            x: boss.x - boss.r * 0.9,
            y: boss.y + (Math.random() - 0.5) * 140,
            vx: -230,
            vy: (Math.random() - 0.5) * 90,
            r: 14,
            kind: 'mine',
            life: 2.35
          });
          // Quick aimed crimson shard
          const a = Math.atan2(p.y - boss.y, p.x - boss.x);
          state.realmBossShots.push({
            x: boss.x - boss.r * 0.8,
            y: boss.y,
            vx: Math.cos(a) * (p2 ? 420 : 365),
            vy: Math.sin(a) * (p2 ? 420 : 365),
            r: 10,
            kind: 'arrow',
            life: 5.0
          });
        }

        // 3. Phase 2: Supernova Counter-Rotating Spiral
        if (p2 && boss.specialTimer <= 0) {
          boss.specialTimer = 0.44;
          boss.spiralAngle += 0.54;
          for (let k = 0; k < 2; k++) {
            const a = boss.spiralAngle + k * Math.PI;
            state.realmBossShots.push({
              x: boss.x,
              y: boss.y,
              vx: Math.cos(a) * 285,
              vy: Math.sin(a) * 285,
              r: 11,
              kind: 'orb',
              life: 5.5
            });
          }
        }
      }

      // Update Apollo Mirror Crystals
      for (let i = state.realmMirrors.length - 1; i >= 0; i--) {
        const mr = state.realmMirrors[i];
        if (!mr.fired) {
          mr.timer -= dt;
          if (mr.timer <= 0) {
            mr.fired = true;
            audioEngine.sfxShoot();
            const base = mr.diag ? Math.PI * 0.25 : 0;
            for (let k = 0; k < 4; k++) {
              const a = base + (k * Math.PI) / 2;
              state.realmBossShots.push({
                x: mr.x,
                y: mr.y,
                vx: Math.cos(a) * 310,
                vy: Math.sin(a) * 310,
                r: 10,
                kind: 'arrow',
                life: 4.5
              });
            }
            spawnParticles(mr.x, mr.y, '#fed7aa', 12);
          }
        } else {
          mr.fade -= dt;
          if (mr.fade <= 0) state.realmMirrors.splice(i, 1);
        }
      }

      // Update Luminous Rotating Eclipse Laser Beams
      for (let i = state.realmRotBeams.length - 1; i >= 0; i--) {
        const rb = state.realmRotBeams[i];
        rb.timer -= dt;
        if (rb.status === 'warn' && rb.timer <= 0) {
          rb.status = 'fire';
          rb.timer = 1.65;
          state.realmShake = 0.4;
          audioEngine.sfxBossBeam();
        } else if (rb.status === 'fire') {
          rb.angle += rb.sweepSpeed * dt;
          // Distance from player to laser ray starting at (boss.x, boss.y)
          const dx = p.x - boss.x;
          const dy = p.y - boss.y;
          const dirX = Math.cos(rb.angle);
          const dirY = Math.sin(rb.angle);
          const proj = dx * dirX + dy * dirY;
          if (proj > 0) {
            const perp = Math.abs(dx * (-dirY) + dy * dirX);
            if (perp < rb.thickness * 0.42 + p.r - 4) {
              if (hurtRealmPlayer()) return;
            }
          }
          if (rb.timer <= 0) state.realmRotBeams.splice(i, 1);
        }
      }

      // Update Straight Boss Beams (Apollo Wave Pillars)
      for (let i = state.realmBeams.length - 1; i >= 0; i--) {
        const bm = state.realmBeams[i];
        bm.timer -= dt;
        if (bm.status === 'warn' && bm.timer <= 0) {
          bm.status = 'fire';
          bm.timer = 0.56;
          state.realmShake = 0.28;
          audioEngine.sfxBossBeam();
        } else if (bm.status === 'fire') {
          const hitBeam = bm.axis === 'h'
            ? Math.abs(p.y - bm.pos) < bm.thickness * 0.44 + p.r - 4
            : Math.abs(p.x - bm.pos) < bm.thickness * 0.44 + p.r - 4;
          if (hitBeam && hurtRealmPlayer()) return;
          if (bm.timer <= 0) state.realmBeams.splice(i, 1);
        }
      }

      // Update Boss Projectiles (wheel, meteor, ricochet, mine, arrow, orb)
      for (let i = state.realmBossShots.length - 1; i >= 0; i--) {
        const bp = state.realmBossShots[i];
        bp.life -= dt;

        if (bp.kind === 'wheel') {
          bp.vy += 680 * dt;
          bp.x += bp.vx * dt;
          bp.y += bp.vy * dt;
          if (bp.y + bp.r >= GROUND_Y) {
            bp.y = GROUND_Y - bp.r;
            bp.vy = -410;
            spawnParticles(bp.x, GROUND_Y - 2, '#fbbf24', 5);
          }
        } else if (bp.kind === 'meteor') {
          bp.vy += 520 * dt;
          bp.x += bp.vx * dt;
          bp.y += bp.vy * dt;
        } else if (bp.kind === 'ricochet') {
          bp.x += bp.vx * dt;
          bp.y += bp.vy * dt;
          if (bp.bounces > 0 && (bp.y - bp.r <= 52 || bp.y + bp.r >= GROUND_Y)) {
            bp.vy = -bp.vy;
            bp.y = Math.max(52 + bp.r, Math.min(GROUND_Y - bp.r, bp.y));
            bp.bounces--;
            spawnParticles(bp.x, bp.y, '#fde047', 6);
          }
        } else if (bp.kind === 'mine') {
          const ang = Math.atan2(p.y - bp.y, p.x - bp.x);
          bp.vx += (Math.cos(ang) * 245 - bp.vx) * Math.min(1, dt * 2.1);
          bp.vy += (Math.sin(ang) * 245 - bp.vy) * Math.min(1, dt * 2.1);
          bp.x += bp.vx * dt;
          bp.y += bp.vy * dt;
          if (bp.life <= 0) {
            // Detonate into 4-way crimson mini-sparks!
            for (let k = 0; k < 4; k++) {
              const a = Math.PI * 0.25 + (k * Math.PI) / 2;
              state.realmBossShots.push({
                x: bp.x,
                y: bp.y,
                vx: Math.cos(a) * 270,
                vy: Math.sin(a) * 270,
                r: 8,
                kind: 'orb',
                life: 3.0
              });
            }
            spawnParticles(bp.x, bp.y, '#fb7185', 10);
            state.realmBossShots.splice(i, 1);
            continue;
          }
        } else {
          bp.x += bp.vx * dt;
          bp.y += bp.vy * dt;
        }

        if (Math.hypot(p.x - bp.x, p.y - bp.y) < p.r + bp.r - 4) {
          state.realmBossShots.splice(i, 1);
          if (hurtRealmPlayer()) return;
          continue;
        }
        if (bp.life <= 0 || bp.x < -80 || bp.x > 1560 || bp.y < -80 || bp.y > WORLD_H + 80) {
          state.realmBossShots.splice(i, 1);
        }
      }

      // Particles
      for (let i = state.particles.length - 1; i >= 0; i--) {
        const pt = state.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) state.particles.splice(i, 1);
      }
      return;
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
      const displayBest = Math.max(getActiveProfile(progress).valleyBestHeight || 0, state.valleyMaxHeight);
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
        const isNewBest = state.valleyMaxHeight > (getActiveProfile(progress).valleyBestHeight || 0);
        if (isNewBest) {
          getActiveProfile(progress).valleyBestHeight = state.valleyMaxHeight;
          saveProgress(progress);
          audioEngine.sfxWin();
        } else {
          audioEngine.sfxFail();
        }
        callbacks.onValleyGameOver?.({
          height: state.valleyMaxHeight,
          bestHeight: getActiveProfile(progress).valleyBestHeight || state.valleyMaxHeight,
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
    if (state.worldConfig.isRealm) {
      cam.scale = Math.min(canvas.width / 1440, usableH / WORLD_H);
      cam.viewW = canvas.width / cam.scale;
      cam.viewH = usableH / cam.scale;
      cam.offsetY = (usableH - WORLD_H * cam.scale) * 0.5;
      cam.x = -(cam.viewW - 1440) * 0.5;
    } else if (state.worldConfig.isValley) {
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
    loadRealmBoss,
    resize,
    render,
    startLoop
  };
}
