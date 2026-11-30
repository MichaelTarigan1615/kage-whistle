// js/game.js — Logika Inti Permainan, Fisika, Bayangan Dinamis, Mode Tantangan (5 Level) & Mode Adventure (Malam)

import {
  WORLD_H,
  GROUND_Y,
  LEVELS,
  ADVENTURE_WORLD,
  createFireflies,
  createGrassBlades,
  createNightStars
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
    mode: 'home', // 'home' | 'loading' | 'level_select' | 'tutorial' | 'playing' | 'paused' | 'level_clear' | 'gameover' | 'victory'
    playType: 'challenge', // 'challenge' | 'adventure'
    pendingPlayType: 'challenge',
    pendingLevelIdx: 0,
    levelIdx: 0,
    worldW: 1440,
    worldConfig: LEVELS[0],
    levelScore: 0,
    levelElapsed: 0,
    energy: 100,
    shadowSource: 'pohon',
    sunAngle: -0.18,
    player: { x: 105, y: 616, vx: 0, vy: 0, r: 19, facing: 1, trail: [] },
    trees: [],
    clouds: [],
    rocks: [],
    orbs: [],
    shrines: [],
    portal: null,
    fireflies: [],
    grass: [],
    stars: [],
    particles: [],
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

  function loadChallengeLevel(idx) {
    const tpl = LEVELS[idx];
    state.playType = 'challenge';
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
    state.shrines = [];
    state.fireflies = createFireflies(tpl.worldW);
    state.grass = createGrassBlades(tpl.worldW);
    state.stars = [];
    state.particles = [];

    setFacing(1);
    cam.x = 0;
    callbacks.onWorldLoaded?.({
      playType: 'challenge',
      levelIdx: idx,
      totalLevels: LEVELS.length,
      name: tpl.name,
      totalOrbs: state.orbs.length,
      totalShrines: 0
    });
    callbacks.onEnergyUpdate?.(100, false);
  }

  function loadAdventureWorld() {
    const tpl = ADVENTURE_WORLD;
    state.playType = 'adventure';
    state.worldConfig = tpl;
    state.worldW = tpl.worldW;
    state.levelScore = 0;
    state.levelElapsed = 0;
    state.energy = 100;
    state.shadowSource = 'malam';
    state.sunAngle = 0;
    state.player = { x: tpl.start.x, y: tpl.start.y, vx: 0, vy: 0, r: 19, facing: 1, trail: [] };
    state.portal = null;
    state.trees = tpl.trees.map(t => ({ ...t }));
    state.clouds = tpl.clouds.map(c => ({ ...c }));
    state.rocks = tpl.rocks.map(r => ({ ...r }));
    state.orbs = tpl.orbs.map(o => ({ x: o.x, y: o.y, collected: false }));
    state.shrines = tpl.shrines.map(sh => ({ ...sh, lit: false }));
    state.fireflies = createFireflies(tpl.worldW);
    state.grass = createGrassBlades(tpl.worldW);
    state.stars = createNightStars(tpl.worldW);
    state.particles = [];

    setFacing(1);
    cam.x = 0;
    callbacks.onWorldLoaded?.({
      playType: 'adventure',
      levelIdx: 0,
      totalLevels: LEVELS.length,
      name: tpl.name,
      totalOrbs: state.orbs.length,
      totalShrines: state.shrines.length
    });
    callbacks.onEnergyUpdate?.(100, true);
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

  function handleChallengeComplete() {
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

    callbacks.onChallengeComplete?.(state.levelIdx < LEVELS.length - 1 ? 'level_clear' : 'victory', meta);
  }

  function update(dt) {
    const isNight = Boolean(state.worldConfig.isNight);
    audioEngine.updateAmbience(state.mode === 'playing', isNight, state.shadowSource, state.energy);
    if (state.mode === 'paused') return;

    state.time += dt;
    const activeZone = audioEngine.updateAudioAnalysis();

    if (!isNight) {
      const cfg = state.worldConfig;
      state.sunAngle = cfg.sunBaseAngle + Math.sin(state.time * cfg.sunSwingSpeed) * cfg.sunSwingAmp;
    }

    for (const c of state.clouds) {
      c.x += c.speed * dt;
      if (c.x - c.rx > state.worldW + 120) c.x = -c.rx - 120;
    }

    // Smooth Horizontal Camera Follow (berfungsi di level panjang 4-5, Mode Adventure 3600px, dan ponsel)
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

    const speedX = isNight ? 275 : 255;
    p.vx += (moveX * speedX - p.vx) * Math.min(1, dt * 10);

    if (lift) {
      p.vy += (-285 - p.vy) * Math.min(1, dt * 8);
    } else {
      p.vy += 345 * dt;
      if (p.vy > 250) p.vy = 250;
    }

    p.x += p.vx * dt;
    p.x = Math.max(p.r + 12, Math.min(state.worldW - p.r - 12, p.x));
    for (const rock of state.rocks) {
      if (circleRectOverlap(p.x, p.y, p.r, rock)) {
        if (p.vx > 0) p.x = rock.x - p.r - 0.5;
        else if (p.vx < 0) p.x = rock.x + rock.w + p.r + 0.5;
        p.vx = 0;
      }
    }

    p.y += p.vy * dt;
    p.y = Math.max(p.r + 24, Math.min(GROUND_Y - p.r, p.y));
    for (const rock of state.rocks) {
      if (circleRectOverlap(p.x, p.y, p.r, rock)) {
        if (p.vy > 0) p.y = rock.y - p.r - 0.5;
        else if (p.vy < 0) p.y = rock.y + rock.h + p.r + 0.5;
        p.vy = 0;
      }
    }

    p.trail.push({ x: p.x, y: p.y });
    if (p.trail.length > 16) p.trail.shift();

    // Cek bayangan (hanya di Mode Tantangan; Mode Adventure malam hari selalu aman)
    if (!isNight) {
      const source = getShadowSource(p.x, p.y);
      state.shadowSource = source;
      if (source === 'none') {
        state.energy -= 22 * dt;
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
    } else {
      callbacks.onShadowStatus?.('malam');
    }

    // Kumpulkan Gema
    for (const orb of state.orbs) {
      if (!orb.collected && Math.hypot(p.x - orb.x, p.y - orb.y) < p.r + 16) {
        orb.collected = true;
        state.levelScore += 100;
        const collectedCount = state.orbs.filter(o => o.collected).length;
        audioEngine.sfxOrb();
        spawnParticles(orb.x, orb.y, '#7dd3fc', 14);
        callbacks.onOrbCollected?.(collectedCount, state.orbs.length, state.levelScore);

        if (isNight && collectedCount > progress.adventure.bestOrbs) {
          progress.adventure.bestOrbs = collectedCount;
          saveProgress(progress);
        }
      }
    }

    // Monumen Bulan (khusus Mode Adventure)
    if (isNight) {
      for (const sh of state.shrines) {
        if (!sh.lit && Math.hypot(p.x - sh.x, p.y - (sh.y + 18)) < p.r + 36) {
          sh.lit = true;
          audioEngine.sfxShrine();
          spawnParticles(sh.x, sh.y - 12, '#7dd3fc', 22);
          const litCount = state.shrines.filter(s => s.lit).length;
          if (litCount > progress.adventure.shrinesLit) {
            progress.adventure.shrinesLit = litCount;
            saveProgress(progress);
          }
          callbacks.onShrineLit?.(sh.label, litCount, state.shrines.length);
        }
      }
    }

    // Portal Finish (Mode Tantangan)
    if (!isNight && state.portal && Math.hypot(p.x - state.portal.x, p.y - state.portal.y) < p.r + state.portal.r) {
      handleChallengeComplete();
      return;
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
    const bottomReserve = isTouch ? Math.round(92 * dpr) : 0;
    const usableH = Math.max(200, canvas.height - bottomReserve);
    // Skala seragam berbasis tinggi 720px (atau lebar 1440px) agar proporsi 1:1 di semua perangkat
    cam.scale = Math.max(canvas.width / Math.min(1440, state.worldW), usableH / WORLD_H);
    cam.viewW = canvas.width / cam.scale;
    cam.viewH = usableH / cam.scale;
    cam.offsetY = usableH - WORLD_H * cam.scale;
    const maxCamX = Math.max(0, state.worldW - cam.viewW);
    cam.x = Math.max(0, Math.min(maxCamX, state.player.x - cam.viewW * 0.45));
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
    loadChallengeLevel,
    loadAdventureWorld,
    resize,
    render,
    startLoop
  };
}
