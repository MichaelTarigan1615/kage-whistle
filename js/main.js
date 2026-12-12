// js/main.js — Entry Point Kage Whistle v4.0: Homescreen, Lobby Bersih, Panduan Per-Level, Survival 6 Level & Endless Adventure

import { LEVELS, CAVE_FLOORS, REALM_BOSSES } from './levels.js';
import { loadProgress, saveProgress, createEmptyProfile, getActiveProfile } from './storage.js';
import { createAudioEngine } from './audio.js';
import { createGameEngine, formatTime } from './game.js';

function boot() {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const canvasContainer = document.getElementById('canvasContainer');

  const inGameHud = document.getElementById('inGameHud');
  const hudLevel = document.getElementById('hudLevel');
  const hudEnergyWrap = document.getElementById('hudEnergyWrap');
  const hudEnergyBar = document.getElementById('hudEnergyBar');
  const hudEnergyText = document.getElementById('hudEnergyText');
  const hudAdventureBadge = document.getElementById('hudAdventureBadge');
  const hudLivesWrap = document.getElementById('hudLivesWrap');
  const hudLivesHearts = document.getElementById('hudLivesHearts');
  const hudLivesCount = document.getElementById('hudLivesCount');
  const hudValleyWrap = document.getElementById('hudValleyWrap');
  const hudValleyZone = document.getElementById('hudValleyZone');
  const hudValleyBest = document.getElementById('hudValleyBest');
  const hudCenterPill = document.getElementById('hudCenterPill');
  const hudOrbsWrap = document.getElementById('hudOrbsWrap');
  const hudOrbsDivider = document.getElementById('hudOrbsDivider');
  const hudTimerWrap = document.getElementById('hudTimerWrap');
  const hudValleyAltWrap = document.getElementById('hudValleyAltWrap');
  const hudValleyHeight = document.getElementById('hudValleyHeight');
  const hudBossWrap = document.getElementById('hudBossWrap');
  const hudBossName = document.getElementById('hudBossName');
  const hudBossPhase = document.getElementById('hudBossPhase');
  const hudBossHpBar = document.getElementById('hudBossHpBar');
  const hudScore = document.getElementById('hudScore');
  const hudOrbsProgress = document.getElementById('hudOrbsProgress');
  const hudTimer = document.getElementById('hudTimer');
  const levelNameFooter = document.getElementById('levelNameFooter');

  const homeScreen = document.getElementById('homeScreen');
  const loadingScreen = document.getElementById('loadingScreen');
  const loadingBar = document.getElementById('loadingBar');
  const loadingStatusText = document.getElementById('loadingStatusText');

  const lobbyScreen = document.getElementById('lobbyScreen');
  const survivalModal = document.getElementById('survivalModal');
  const btnModeSurvival = document.getElementById('btnModeSurvival');
  const btnCloseSurvival = document.getElementById('btnCloseSurvival');
  const btnPlayAdventure = document.getElementById('btnPlayAdventure');
  const labelModeNight = document.getElementById('labelModeNight');
  const iconModeNight = document.getElementById('iconModeNight');
  const btnModeCave = document.getElementById('btnModeCave');
  const labelModeCave = document.getElementById('labelModeCave');
  const iconModeCave = document.getElementById('iconModeCave');
  const caveModal = document.getElementById('caveModal');
  const btnCloseCave = document.getElementById('btnCloseCave');
  const caveFloorsGrid = document.getElementById('caveFloorsGrid');
  const caveProgressReadout = document.getElementById('caveProgressReadout');
  const btnModeValley = document.getElementById('btnModeValley');
  const labelModeValley = document.getElementById('labelModeValley');
  const iconModeValley = document.getElementById('iconModeValley');
  const lobbyDayMeta = document.getElementById('lobbyDayMeta');
  const lobbyCaveMeta = document.getElementById('lobbyCaveMeta');
  const lobbyValleyMeta = document.getElementById('lobbyValleyMeta');
  const babyModeLobbyBadge = document.getElementById('babyModeLobbyBadge');
  const btnModeRealm = document.getElementById('btnModeRealm');
  const labelModeRealm = document.getElementById('labelModeRealm');
  const lobbyRealmMeta = document.getElementById('lobbyRealmMeta');
  const iconModeRealm = document.getElementById('iconModeRealm');
  const realmModal = document.getElementById('realmModal');
  const btnCloseRealm = document.getElementById('btnCloseRealm');
  const realmBossGrid = document.getElementById('realmBossGrid');
  const realmProgressReadout = document.getElementById('realmProgressReadout');
  const levelCardsGrid = document.getElementById('levelCardsGrid');
  const survivalStarsReadout = document.getElementById('survivalStarsReadout');
  const btnAskReset = document.getElementById('btnAskReset');
  const resetConfirmBox = document.getElementById('resetConfirmBox');
  const btnConfirmReset = document.getElementById('btnConfirmReset');
  const btnCancelReset = document.getElementById('btnCancelReset');

  const gameOverlay = document.getElementById('gameOverlay');
  const overlayBadge = document.getElementById('overlayBadge');
  const overlayTitle = document.getElementById('overlayTitle');
  const overlayDesc = document.getElementById('overlayDesc');
  const levelGuideDetails = document.getElementById('levelGuideDetails');
  const guideZoneTag = document.getElementById('guideZoneTag');
  const guideBox1Title = document.getElementById('guideBox1Title');
  const guideBox2Title = document.getElementById('guideBox2Title');
  const guideWinText = document.getElementById('guideWinText');
  const guideStarsList = document.getElementById('guideStarsList');
  const starResultBlock = document.getElementById('starResultBlock');
  const starIconsRow = document.getElementById('starIconsRow');
  const starCriteriaList = document.getElementById('starCriteriaList');
  const btnStartMic = document.getElementById('btnStartMic');
  const btnStartStage = document.getElementById('btnStartStage');
  const whistleTestBox = document.getElementById('whistleTestBox');
  const whistleTestTitle = document.getElementById('whistleTestTitle');
  const whistleTestStatus = document.getElementById('whistleTestStatus');
  const whistleTestBar = document.getElementById('whistleTestBar');
  const btnTestMicInline = document.getElementById('btnTestMicInline');

  const btnToggleMic = document.getElementById('btnToggleMic');
  const micDot = document.getElementById('micDot');
  const micLabel = document.getElementById('micLabel');
  const chkBabyMode = document.getElementById('chkBabyMode');
  const chkFullscreen = document.getElementById('chkFullscreen');
  const mobileLandscapeRow = document.getElementById('mobileLandscapeRow');
  const chkLandscape = document.getElementById('chkLandscape');
  const btnSettings = document.getElementById('btnSettings');
  const btnSettingsMobile = document.getElementById('btnSettingsMobile');
  const btnLobbySettings = document.getElementById('btnLobbySettings');
  const settingsModal = document.getElementById('settingsModal');
  const settingsSubtitle = document.getElementById('settingsSubtitle');
  const settingsGameActions = document.getElementById('settingsGameActions');
  const settingsMenuFooter = document.getElementById('settingsMenuFooter');
  const btnCloseSettings = document.getElementById('btnCloseSettings');
  const btnOkSettings = document.getElementById('btnOkSettings');
  const btnTestSfx = document.getElementById('btnTestSfx');
  const btnResetAudio = document.getElementById('btnResetAudio');
  const btnSettingsResume = document.getElementById('btnSettingsResume');
  const btnSettingsRestart = document.getElementById('btnSettingsRestart');
  const btnSettingsLobby = document.getElementById('btnSettingsLobby');
  const sliderMaster = document.getElementById('sliderMaster');
  const sliderBgm = document.getElementById('sliderBgm');
  const sliderSfx = document.getElementById('sliderSfx');
  const valMaster = document.getElementById('valMaster');
  const valBgm = document.getElementById('valBgm');
  const valSfx = document.getElementById('valSfx');

  const toastBanner = document.getElementById('toastBanner');
  const toastText = document.getElementById('toastText');

  const ctrlFaceLeft = document.getElementById('ctrlFaceLeft');
  const ctrlFaceRight = document.getElementById('ctrlFaceRight');
  const mobileTouchControls = document.getElementById('mobileTouchControls');
  const desktopFacingHint = document.getElementById('desktopFacingHint');

  const progress = loadProgress();

  let toastTimer = null;
  let toastHideTimer = null;

  function showToast(msg, duration = 3000) {
    if (toastTimer) clearTimeout(toastTimer);
    if (toastHideTimer) clearTimeout(toastHideTimer);

    toastText.textContent = msg;
    toastBanner.classList.remove('hidden');
    requestAnimationFrame(() => {
      toastBanner.classList.remove('opacity-0');
      toastBanner.classList.add('opacity-100');
    });

    if (duration > 0) {
      toastTimer = setTimeout(hideToast, duration);
    }
  }

  function hideToast() {
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    toastBanner.classList.remove('opacity-100');
    toastBanner.classList.add('opacity-0');

    if (toastHideTimer) clearTimeout(toastHideTimer);
    toastHideTimer = setTimeout(() => {
      toastBanner.classList.add('hidden');
      toastHideTimer = null;
    }, 500);
  }

  function renderLivesUI(lives) {
    const shown = Math.min(lives, 5);
    hudLivesHearts.innerHTML = '&#9829;'.repeat(Math.max(0, shown)) + (lives > 5 ? '+' : '');
    hudLivesCount.innerHTML = `&times;${lives}`;
  }

  function formatMeters(m) {
    return `${Math.max(0, Math.floor(m || 0)).toLocaleString('id-ID')} m`;
  }

  let caveRunActive = false;

  function isBabyMode() {
    return Boolean(progress.settings && progress.settings.babyMode);
  }

  function activeProfile() {
    return getActiveProfile(progress);
  }

  function resetCaveProgress() {
    caveRunActive = false;
    const prof = activeProfile();
    prof.caveFloors = CAVE_FLOORS.map((_, i) => ({
      unlocked: i === 0,
      cleared: false,
      everCleared: Boolean(prof.caveFloors[i] && prof.caveFloors[i].everCleared)
    }));
    game.state.lives = 3;
    game.state.caveFloorIndex = 0;
  }

  function getModeUnlocks() {
    const prof = activeProfile();
    const dayClearedAny = prof.levels.some(lv => lv.stars >= 1);
    const dayClearedAll = prof.levels.every(lv => lv.stars >= 1);
    const caveClearedAny = prof.caveFloors.some(fl => Boolean(fl.everCleared));
    const totalStars = prof.levels.reduce((sum, lv) => sum + (lv.stars || 0), 0);
    const caveClearedAll = prof.caveFloors.every(fl => Boolean(fl.everCleared));
    const valleyBest = prof.valleyBestHeight || 0;
    const realmUnlocked = !isBabyMode() && totalStars >= LEVELS.length * 3 && caveClearedAll && valleyBest >= 1000;
    return {
      day: true,
      night: dayClearedAny,
      cave: dayClearedAll,
      valley: caveClearedAny,
      realm: realmUnlocked
    };
  }

  function applyLobbyModeLockUI() {
    const u = getModeUnlocks();

    if (u.night) {
      btnPlayAdventure.className = 'stone-btn stone-btn-night w-full text-left rounded-2xl px-6 py-5 flex items-center justify-between gap-4';
      labelModeNight.className = 'text-2xl sm:text-3xl font-extrabold tracking-wider text-sky-100';
      iconModeNight.className = 'text-sky-300 text-3xl font-bold';
      iconModeNight.innerHTML = '&rsaquo;';
    } else {
      btnPlayAdventure.className = 'stone-btn-locked w-full text-left rounded-2xl px-6 py-5 flex items-center justify-between gap-4';
      labelModeNight.className = 'text-2xl sm:text-3xl font-extrabold tracking-wider text-slate-400';
      iconModeNight.className = 'text-slate-500 text-xl';
      iconModeNight.innerHTML = '&#128274;';
    }

    if (u.cave) {
      btnModeCave.className = 'stone-btn stone-btn-cave w-full text-left rounded-2xl px-6 py-4 flex items-center justify-between gap-4';
      labelModeCave.className = 'text-2xl sm:text-3xl font-extrabold tracking-wider text-rose-100 leading-tight';
      lobbyCaveMeta.className = 'text-xs sm:text-sm font-mono font-semibold text-rose-200/85 mt-0.5';
      iconModeCave.className = 'text-rose-300 text-3xl font-bold';
      iconModeCave.innerHTML = '&rsaquo;';
    } else {
      btnModeCave.className = 'stone-btn-locked w-full text-left rounded-2xl px-6 py-4 flex items-center justify-between gap-4';
      labelModeCave.className = 'text-2xl sm:text-3xl font-extrabold tracking-wider text-slate-400 leading-tight';
      lobbyCaveMeta.className = 'text-xs sm:text-sm font-mono font-semibold text-slate-500 mt-0.5';
      iconModeCave.className = 'text-slate-500 text-xl';
      iconModeCave.innerHTML = '&#128274;';
    }

    if (u.valley) {
      btnModeValley.className = 'stone-btn stone-btn-valley w-full text-left rounded-2xl px-6 py-4 flex items-center justify-between gap-4';
      labelModeValley.className = 'text-2xl sm:text-3xl font-extrabold tracking-wider text-cyan-100 leading-tight';
      lobbyValleyMeta.className = 'text-xs sm:text-sm font-mono font-semibold text-cyan-200/85 mt-0.5';
      iconModeValley.className = 'text-cyan-300 text-3xl font-bold';
      iconModeValley.innerHTML = '&rsaquo;';
    } else {
      btnModeValley.className = 'stone-btn-locked w-full text-left rounded-2xl px-6 py-4 flex items-center justify-between gap-4';
      labelModeValley.className = 'text-2xl sm:text-3xl font-extrabold tracking-wider text-slate-400 leading-tight';
      lobbyValleyMeta.className = 'text-xs sm:text-sm font-mono font-semibold text-slate-500 mt-0.5';
      iconModeValley.className = 'text-slate-500 text-xl';
      iconModeValley.innerHTML = '&#128274;';
    }

    const baby = isBabyMode();
    babyModeLobbyBadge.classList.toggle('hidden', !baby);
    btnModeRealm.classList.toggle('hidden', baby);

    if (!baby) {
      if (u.realm) {
        btnModeRealm.className = 'stone-btn stone-btn-realm w-full text-left rounded-2xl px-6 py-4 flex items-center justify-between gap-4';
        labelModeRealm.className = 'text-2xl sm:text-3xl font-extrabold tracking-wider text-amber-100 leading-tight';
        lobbyRealmMeta.className = 'text-xs sm:text-sm font-mono font-semibold text-amber-200/85 mt-0.5';
        iconModeRealm.className = 'text-amber-300 text-3xl font-bold';
        iconModeRealm.innerHTML = '&rsaquo;';
      } else {
        btnModeRealm.className = 'stone-btn-locked w-full text-left rounded-2xl px-6 py-4 flex items-center justify-between gap-4';
        labelModeRealm.className = 'text-2xl sm:text-3xl font-extrabold tracking-wider text-slate-400 leading-tight';
        lobbyRealmMeta.className = 'text-xs sm:text-sm font-mono font-semibold text-slate-500 mt-0.5';
        iconModeRealm.className = 'text-slate-500 text-xl';
        iconModeRealm.innerHTML = '&#128274;';
      }
    }
  }

  function isMobileOrTouchDevice() {
    return window.matchMedia('(pointer: coarse)').matches ||
      ('ontouchstart' in window) ||
      (navigator.maxTouchPoints > 0) ||
      Math.min(window.innerWidth, window.innerHeight) < 768;
  }

  function detectDeviceUI() {
    const isTouch = isMobileOrTouchDevice();
    mobileTouchControls.classList.toggle('hidden', !isTouch);
    desktopFacingHint.classList.toggle('hidden', isTouch);
    mobileLandscapeRow.classList.toggle('hidden', !isTouch);
    return isTouch;
  }

  function isFullscreenActive() {
    return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function syncDisplaySettingsUI() {
    chkFullscreen.checked = isFullscreenActive();
    const isLand = window.innerWidth > window.innerHeight;
    if (isMobileOrTouchDevice()) {
      chkLandscape.checked = isLand;
    }
  }

  // --- Modul Audio ---
  const audioEngine = createAudioEngine({
    onToast: showToast,
    onMicStatusChange(active) {
      if (active) {
        micDot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]';
        micLabel.textContent = 'Mic Aktif';
      } else {
        micDot.className = 'w-2.5 h-2.5 rounded-full bg-slate-400';
        micLabel.textContent = 'Mic Mati';
      }
    },
    onWhistleZoneChange(zone) {

      if (game && game.state.mode === 'level_guide') {
        if (zone === 'glide') {
          whistleTestBar.style.width = '58%';
          whistleTestBar.className = 'h-full bg-gradient-to-r from-sky-400 to-emerald-400 rounded-full transition-all duration-100';
          whistleTestStatus.textContent = isBabyMode() ? 'Suara Normal (Meluncur)' : 'Siulan Normal (Meluncur)';
          whistleTestStatus.className = 'text-xs font-semibold text-emerald-300';
        } else if (zone === 'lift') {
          whistleTestBar.style.width = '100%';
          whistleTestBar.className = 'h-full bg-gradient-to-r from-indigo-400 to-sky-300 rounded-full transition-all duration-100';
          whistleTestStatus.textContent = isBabyMode() ? 'Suara Kencang (Melayang)' : 'Siulan Tinggi (Melayang)';
          whistleTestStatus.className = 'text-xs font-semibold text-indigo-300';
        } else if (audioEngine.state.micActive) {
          whistleTestBar.style.width = '8%';
          whistleTestBar.className = 'h-full bg-white/20 rounded-full transition-all duration-150';
          whistleTestStatus.textContent = isBabyMode() ? 'Mic aktif — coba bersuara...' : 'Mic aktif — coba bersiul...';
          whistleTestStatus.className = 'text-xs text-slate-300';
        }
      }
    }
  });

  // Unlock Homescreen / Lobby ambient audio on earliest user interaction
  const unlockAmbienceOnce = () => {
    audioEngine.ensureSfxCtx();
    audioEngine.initAmbience();
    syncAudioSettingsUI();
  };
  window.addEventListener('pointerdown', unlockAmbienceOnce, { once: true });
  window.addEventListener('keydown', unlockAmbienceOnce, { once: true });

  // --- Modul Logika Game ---
  const game = createGameEngine({
    canvas,
    ctx,
    audioEngine,
    progress,
    callbacks: {
      onFacingChange(facing) {
        ctrlFaceLeft.classList.toggle('facing-pill-active', facing === -1);
        ctrlFaceRight.classList.toggle('facing-pill-active', facing === 1);
      },
      onWorldLoaded(info) {
        const isAdv = info.playType === 'adventure';
        hudLevel.textContent = isAdv ? 'NIGHT' : `${info.levelIdx + 1}/${info.totalLevels}`;
        hudEnergyWrap.classList.toggle('hidden', isAdv);
        hudAdventureBadge.classList.toggle('hidden', !isAdv);
        hudLivesWrap.classList.add('hidden');
        hudValleyWrap.classList.add('hidden');
        hudValleyAltWrap.classList.add('hidden');
        hudBossWrap.classList.add('hidden');
        hudTimerWrap.classList.toggle('hidden', isAdv);
        hudOrbsWrap.classList.toggle('hidden', isAdv);
        hudOrbsDivider.classList.toggle('hidden', isAdv);
        hudCenterPill.classList.toggle('hidden', isAdv);
        levelNameFooter.textContent = info.name;
        hudScore.textContent = '0';
        hudOrbsProgress.textContent = `0/${info.totalOrbs}`;
        hudTimer.textContent = '00:00';
        handleResize();
      },
      onEnergyUpdate(energy, isNight) {
        if (isNight) return;
        const pct = Math.max(0, Math.min(100, Math.round(energy)));
        hudEnergyBar.style.width = pct + '%';
        hudEnergyText.textContent = pct + '%';
        if (pct > 50) {
          hudEnergyBar.className = 'h-full bg-gradient-to-r from-emerald-400 to-sky-400 transition-all duration-100 rounded-full';
        } else if (pct > 25) {
          hudEnergyBar.className = 'h-full bg-gradient-to-r from-amber-400 to-yellow-300 transition-all duration-100 rounded-full';
        } else {
          hudEnergyBar.className = 'h-full bg-gradient-to-r from-rose-500 to-orange-400 transition-all duration-100 rounded-full';
        }
      },
      onShadowStatus() {},
      onTimerUpdate(formatted) {
        hudTimer.textContent = formatted;
      },
      onOrbCollected(collected, total, score) {
        hudScore.textContent = String(score);
        hudOrbsProgress.textContent = `${collected}/${total}`;
      },
      onSurvivalComplete(type, meta) {
        showOverlay(type, meta);
      },
      onGameOver() {
        showOverlay('gameover');
      },
      onCaveLoaded(idx, floor, lives) {
        hudLevel.textContent = `F${idx + 1}/6`;
        hudEnergyWrap.classList.add('hidden');
        hudAdventureBadge.classList.add('hidden');
        hudLivesWrap.classList.remove('hidden');
        hudValleyWrap.classList.add('hidden');
        hudValleyAltWrap.classList.add('hidden');
        hudBossWrap.classList.add('hidden');
        hudCenterPill.classList.add('hidden');
        renderLivesUI(lives);
        levelNameFooter.textContent = floor.name;
        handleResize();
      },
      onLivesUpdate(lives) {
        renderLivesUI(lives);
      },
      onCaveFloorComplete(meta) {
        showOverlay('cave_complete', meta);
      },
      onCaveGameOver(floorIdx) {
        showOverlay('cave_gameover', { floorIdx });
      },
      onValleyLoaded(info) {
        hudLevel.textContent = 'VALLEY';
        hudEnergyWrap.classList.add('hidden');
        hudAdventureBadge.classList.add('hidden');
        hudLivesWrap.classList.add('hidden');
        hudValleyWrap.classList.remove('hidden');
        hudValleyZone.textContent = info.zoneName;
        hudValleyBest.textContent = `Rekor: ${formatMeters(info.bestHeight)}`;
        hudOrbsWrap.classList.add('hidden');
        hudOrbsDivider.classList.add('hidden');
        hudTimerWrap.classList.add('hidden');
        hudBossWrap.classList.add('hidden');
        hudValleyAltWrap.classList.remove('hidden');
        hudValleyHeight.textContent = '0 m';
        hudCenterPill.classList.remove('hidden');
        levelNameFooter.textContent = 'Valley • Dasar Jurang';
        handleResize();
      },
      onValleyHeightUpdate(height, zoneName, bestHeight) {
        hudValleyHeight.textContent = formatMeters(height);
        hudValleyZone.textContent = zoneName;
        hudValleyBest.textContent = `Rekor: ${formatMeters(bestHeight)}`;
        levelNameFooter.textContent = `Valley • ${zoneName}`;
      },
      onValleyGameOver(meta) {
        showOverlay('valley_gameover', meta);
      },
      onRealmLoaded(info) {
        hudLevel.textContent = 'REALM';
        hudEnergyWrap.classList.add('hidden');
        hudAdventureBadge.classList.add('hidden');
        hudValleyWrap.classList.add('hidden');
        hudLivesWrap.classList.remove('hidden');
        renderLivesUI(info.lives);
        hudOrbsWrap.classList.add('hidden');
        hudOrbsDivider.classList.add('hidden');
        hudTimerWrap.classList.add('hidden');
        hudValleyAltWrap.classList.add('hidden');
        hudBossWrap.classList.remove('hidden');
        hudBossName.textContent = `${info.boss.name} (${info.boss.difficulty})`;
        hudBossPhase.textContent = 'FASE 1';
        hudBossHpBar.style.width = '100%';
        hudCenterPill.classList.remove('hidden');
        levelNameFooter.textContent = `Realm • ${info.boss.name} (${info.boss.difficulty})`;
        handleResize();
      },
      onRealmBossHpUpdate(hp, maxHp, phase) {
        const pct = Math.max(0, Math.min(100, (hp / Math.max(1, maxHp)) * 100));
        hudBossHpBar.style.width = `${pct}%`;
        hudBossPhase.textContent = phase === 2 ? 'FASE 2 • AMUK' : 'FASE 1';
      },
      onRealmVictory(meta) {
        showOverlay('realm_victory', meta);
      },
      onRealmDefeat(meta) {
        showOverlay('realm_defeat', meta);
      }
    }
  });

  function handleResize() {
    const isTouch = detectDeviceUI();
    game.resize(canvasContainer.getBoundingClientRect(), isTouch);
  }

  function renderStarResult(meta) {
    starResultBlock.classList.remove('hidden');
    starIconsRow.innerHTML = [1, 2, 3].map(n =>
      `<span class="${n <= meta.stars ? 'star-lit' : 'star-dim'}">&#9733;</span>`
    ).join('');

    const pill = (ok, label) =>
      `<span class="px-3 py-1 rounded-full border ${ok ? 'border-amber-400/50 bg-amber-500/15 text-amber-200' : 'border-white/10 bg-white/5 text-slate-400'}">${ok ? '&#10003;' : '&times;'} ${label}</span>`;

    starCriteriaList.innerHTML = [
      pill(true, 'Portal Tercapai'),
      pill(meta.allOrbs, `Gema ${meta.orbsCollected}/${meta.totalOrbs}`),
      pill(meta.fastClear, `Waktu ${formatTime(meta.elapsed)} (&le; ${meta.parTime}d)`)
    ].join('');
  }

  function showOverlay(type, meta = null) {
    game.state.mode = type;
    gameOverlay.classList.remove('hidden');
    starResultBlock.classList.add('hidden');
    levelGuideDetails.classList.add('hidden');
    overlayDesc.classList.remove('hidden');
    whistleTestBox.classList.toggle('hidden', type !== 'level_guide');

    if (type === 'level_guide') {
      overlayDesc.classList.remove('hidden');
      if (game.state.playType === 'cave') {
        const fl = CAVE_FLOORS[game.state.caveFloorIndex];
        overlayBadge.textContent = 'Mode Cave • Floor 1';
        overlayTitle.textContent = fl.shortName;
        overlayDesc.classList.add('hidden');
        levelGuideDetails.classList.remove('hidden');

        guideZoneTag.textContent = 'Gua Gelap • Mulai dari Floor 1 hingga Floor 6';
        guideZoneTag.className = 'px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-500/15 text-rose-200 border border-rose-400/35';

        guideBox1Title.textContent = 'Cara Bermain';
        guideBox1Title.className = 'text-[11px] font-bold uppercase tracking-wider text-sky-300 mb-1';
        guideWinText.textContent = 'Siul normal untuk meluncur, siul nada tinggi untuk melayang, dan gunakan A/D atau < > untuk berbalik arah. Manfaatkan platform batu bergerak serta arus udara naik.';

        guideBox2Title.textContent = 'Tujuan & Aturan Cave';
        guideBox2Title.className = 'text-[11px] font-bold uppercase tracking-wider text-rose-300 mb-1.5';
        guideStarsList.innerHTML = [
          `<div class="flex items-center gap-2"><span class="text-emerald-300">&#9679;</span><span>Capai <strong>Gerbang Keluar</strong> di ujung setiap floor untuk menembus Floor 1&ndash;6.</span></div>`,
          `<div class="flex items-center gap-2"><span class="text-rose-400">&#9829;</span><span>Mulai dengan <strong>3 nyawa</strong>; sisa nyawa terbawa ke floor berikutnya dan nyawa acak bisa melebihi 3.</span></div>`,
          `<div class="flex items-center gap-2"><span class="text-amber-300">&#9888;</span><span>Hindari jurang, kelelawar, stalaktit jatuh, dan kristal berduri.</span></div>`
        ].join('');

        btnStartMic.textContent = audioEngine.state.micActive ? 'Mulai Floor 1' : 'Mulai & Aktifkan Mikrofon';
        btnStartStage.textContent = 'Kembali';
      } else if (game.state.playType === 'realm') {
        const b = REALM_BOSSES[game.state.realmBossIdx] || REALM_BOSSES[0];
        overlayBadge.textContent = `Mode Realm • ${b.difficulty}`;
        overlayTitle.textContent = `${b.name} — ${b.title}`;
        overlayDesc.classList.add('hidden');
        levelGuideDetails.classList.remove('hidden');

        guideZoneTag.textContent = `Pertarungan Boss • ${b.maxHp} HP • 2 Fase`;
        guideZoneTag.className = 'px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-500/15 text-amber-200 border border-amber-400/35';

        guideBox1Title.textContent = 'Cara Bertarung';
        guideBox1Title.className = 'text-[11px] font-bold uppercase tracking-wider text-sky-300 mb-1';
        guideWinText.textContent = 'Saat kamu bersiul (meluncur atau melayang), karakter menembakkan Peluru Gema otomatis ke arah Boss. Hindari proyektil & sinar matahari dengan 5 nyawa.';

        guideBox2Title.textContent = 'Tips Arena Boss';
        guideBox2Title.className = 'text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1.5';
        guideStarsList.innerHTML = [
          `<div class="flex items-center gap-2"><span class="text-pink-300">&#9679;</span><span>Sentuh <strong>Orb Gema Merah Muda</strong> untuk tembakan ledakan besar!</span></div>`,
          `<div class="flex items-center gap-2"><span class="text-amber-300">&#9888;</span><span>Waspadai garis peringatan sinar sebelum laser menembak &amp; amukan <strong>Fase 2</strong> di 50% HP.</span></div>`
        ].join('');

        btnStartMic.textContent = audioEngine.state.micActive ? `Lawan ${b.name}` : 'Mulai & Aktifkan Mikrofon';
        btnStartStage.textContent = 'Pilih Boss Lain';
      } else if (game.state.playType === 'valley') {
        overlayBadge.textContent = 'Mode Valley • Lembah Salju';
        overlayTitle.textContent = 'Lembah Salju';
        overlayDesc.classList.add('hidden');
        levelGuideDetails.classList.remove('hidden');

        guideZoneTag.textContent = 'Dasar Jurang → Permukaan Lembah → Tebing Salju → Langit';
        guideZoneTag.className = 'px-3 py-1.5 rounded-xl text-xs font-semibold bg-cyan-500/15 text-cyan-200 border border-cyan-400/35';

        guideBox1Title.textContent = 'Cara Bermain';
        guideBox1Title.className = 'text-[11px] font-bold uppercase tracking-wider text-sky-300 mb-1';
        guideWinText.textContent = 'Karakter memantul otomatis di setiap pijakan salju. Siul normal untuk meluncur ke arah pandang (A/D atau < >), dan siul nada tinggi untuk dorongan terbang ke atas.';

        guideBox2Title.textContent = 'Tujuan Mode Valley';
        guideBox2Title.className = 'text-[11px] font-bold uppercase tracking-wider text-cyan-300 mb-1.5';
        guideStarsList.innerHTML = [
          `<div class="flex items-center gap-2"><span class="text-cyan-300">&#8593;</span><span>Raih <strong>ketinggian setinggi mungkin</strong> melintasi 4 zona salju hingga langit.</span></div>`,
          `<div class="flex items-center gap-2"><span class="text-sky-300">&#9670;</span><span>Pijak <strong>Bantalan Es</strong> untuk lompatan tinggi; di zona Langit, <strong>Awan</strong> hanya bisa dipijak 1 kali.</span></div>`,
          `<div class="flex items-center gap-2"><span class="text-amber-300">&#9733;</span><span>Rekor terbaikmu saat ini: <strong>${formatMeters(activeProfile().valleyBestHeight || 0)}</strong>.</span></div>`
        ].join('');

        btnStartMic.textContent = audioEngine.state.micActive ? 'Mulai Mendaki' : 'Mulai & Aktifkan Mikrofon';
        btnStartStage.textContent = 'Kembali ke Lobby';
      } else if (game.state.playType === 'adventure') {
        overlayBadge.textContent = 'Mode Night';
        overlayTitle.textContent = 'Rimba Malam';
        overlayDesc.textContent = 'Di mode ini kamu bebas menjelajah hutan malam tanpa batas, tanpa sinar matahari, dan tanpa objektif.';
        btnStartMic.textContent = audioEngine.state.micActive ? 'Mulai Jelajah' : 'Mulai & Aktifkan Mikrofon';
        btnStartStage.textContent = 'Kembali ke Lobby';
      } else {
        const lv = LEVELS[game.state.levelIdx];
        const isNoon = lv.timeOfDay === 'noon';
        overlayBadge.textContent = `Level ${game.state.levelIdx + 1} • Zona ${lv.zoneLabel}`;
        overlayTitle.textContent = lv.shortName;
        overlayDesc.classList.add('hidden');
        levelGuideDetails.classList.remove('hidden');

        guideZoneTag.textContent = isNoon
          ? 'Zona Siang — Energi Bayangan Berkurang Lebih Cepat'
          : 'Zona Pagi — Energi Bayangan Berkurang Lebih Lambat';
        guideZoneTag.className = isNoon
          ? 'px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-500/15 text-amber-200 border border-amber-400/35'
          : 'px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/15 text-emerald-200 border border-emerald-400/35';

        guideBox1Title.textContent = 'Kontrol & Tujuan';
        guideBox1Title.className = 'text-[11px] font-bold uppercase tracking-wider text-sky-300 mb-1';
        guideWinText.textContent = 'Siul normal untuk meluncur, siul nada tinggi untuk melayang, A/D atau < > untuk arah. Capai Portal Hutan sebelum energi bayangan habis.';

        guideBox2Title.textContent = 'Target 3 Bintang';
        guideBox2Title.className = 'text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1.5';
        guideStarsList.innerHTML = [
          `<div class="flex items-center gap-2"><span class="text-amber-300">&#9733;</span><span><strong>Bintang 1:</strong> Capai Portal Hutan</span></div>`,
          `<div class="flex items-center gap-2"><span class="text-amber-300">&#9733;</span><span><strong>Bintang 2:</strong> Kumpulkan semua <strong>${lv.orbs.length} Gema</strong></span></div>`,
          `<div class="flex items-center gap-2"><span class="text-amber-300">&#9733;</span><span><strong>Bintang 3:</strong> Selesai dalam waktu <strong>&le; ${lv.parTime} detik</strong></span></div>`
        ].join('');

        btnStartMic.textContent = audioEngine.state.micActive ? 'Mulai Level' : 'Mulai & Aktifkan Mikrofon';
        btnStartStage.textContent = 'Pilih Level Lain';
      }

      whistleTestTitle.textContent = isBabyMode() ? 'Coba bersuara sekarang' : 'Coba bersiul sekarang';
      if (audioEngine.state.micActive) {
        btnTestMicInline.classList.add('hidden');
        whistleTestStatus.textContent = isBabyMode() ? 'Mic aktif — coba bersuara...' : 'Mic aktif — coba bersiul...';
      } else {
        btnTestMicInline.classList.remove('hidden');
        whistleTestStatus.textContent = 'Aktifkan mic untuk tes';
        whistleTestBar.style.width = '0%';
      }
    } else if (type === 'level_clear' && meta) {
      overlayBadge.textContent = meta.isNewBest ? 'Level Selesai • Rekor Baru!' : 'Level Selesai';
      overlayTitle.textContent = 'Portal Rimba Tercapai!';
      renderStarResult(meta);
      overlayDesc.innerHTML = `Skor level: <strong>${meta.finalScore}</strong>. Level berikutnya kini terbuka.`;
      btnStartMic.textContent = 'Lanjut Level Berikutnya';
      btnStartStage.textContent = 'Kembali ke Lobby';
    } else if (type === 'gameover') {
      overlayBadge.textContent = 'Energi Bayangan Habis';
      overlayTitle.textContent = 'Terpapar Sinar Matahari';
      overlayDesc.textContent = 'Berteduhlah di bawah bayangan pohon dan tunggu bayangan awan melintas sebelum menyeberangi celah terang.';
      btnStartMic.textContent = 'Coba Lagi';
      btnStartStage.textContent = 'Kembali ke Lobby';
    } else if (type === 'victory' && meta) {
      overlayBadge.textContent = meta.isNewBest ? 'Semua Level Selesai • Rekor Baru!' : 'Semua Level Selesai';
      overlayTitle.textContent = 'Penguasa Rimba Bayangan!';
      renderStarResult(meta);
      overlayDesc.innerHTML = `Selamat! Kamu menuntaskan seluruh 6 level Mode Day dengan skor <strong>${meta.finalScore}</strong>.`;
      btnStartMic.textContent = 'Ulang Level Ini';
      btnStartStage.textContent = 'Kembali ke Lobby';
    } else if (type === 'cave_complete' && meta) {
      const flNum = meta.floorIndex + 1;
      overlayBadge.textContent = meta.hasNextFloor ? `Floor ${flNum} Selesai` : 'Seluruh Floor Cave Selesai!';
      overlayTitle.textContent = meta.hasNextFloor ? 'Gerbang Gua Tercapai!' : 'Penakluk Kedalaman Gua!';
      overlayDesc.textContent = meta.hasNextFloor
        ? `Kamu berhasil menembus Floor ${flNum} dengan sisa ${meta.livesLeft} nyawa. Floor ${flNum + 1} kini terbuka.`
        : `Luar biasa! Kamu berhasil melewati seluruh 6 Floor Mode Cave dengan sisa ${meta.livesLeft} nyawa.`;
      btnStartMic.textContent = meta.hasNextFloor ? `Lanjut Floor ${flNum + 1} (♥${meta.livesLeft})` : 'Main Ulang dari Floor 1';
      btnStartStage.textContent = 'Kembali ke Lobby';
    } else if (type === 'cave_gameover' && meta) {
      overlayBadge.textContent = `Floor ${meta.floorIdx + 1} • Nyawa Habis`;
      overlayTitle.textContent = 'Terjebak di Dalam Gua';
      overlayDesc.textContent = 'Nyawamu habis! Progres Mode Cave direset kembali ke Floor 1 dengan 3 nyawa awal.';
      btnStartMic.textContent = 'Ulang dari Floor 1';
      btnStartStage.textContent = 'Kembali ke Lobby';
    } else if (type === 'valley_gameover' && meta) {
      overlayBadge.textContent = meta.isNewBest ? 'Mode Valley • Rekor Baru!' : 'Mode Valley • Pendakian Berakhir';
      overlayTitle.textContent = `${Math.floor(meta.height || 0).toLocaleString('id-ID')} Meter`;
      overlayDesc.innerHTML = `Zona tertinggi: <strong>${meta.zoneName}</strong> &bull; Rekor terbaik: <strong>${formatMeters(meta.bestHeight)}</strong>.`;
      btnStartMic.textContent = 'Coba Lagi';
      btnStartStage.textContent = 'Kembali ke Lobby';
    } else if (type === 'realm_victory' && meta) {
      overlayBadge.textContent = `Boss ${meta.boss.difficulty} Dikalahkan!`;
      overlayTitle.textContent = `${meta.boss.name} Tumbang!`;
      overlayDesc.innerHTML = `Kamu menaklukkan <strong>${meta.boss.name}</strong> dalam waktu <strong>${formatTime(meta.elapsed)}</strong> dengan sisa <strong>${meta.livesLeft} nyawa</strong>!`;
      btnStartMic.textContent = 'Tantang Lagi';
      btnStartStage.textContent = 'Pilih Boss Lain';
    } else if (type === 'realm_defeat' && meta) {
      overlayBadge.textContent = `Mode Realm • ${meta.boss.difficulty}`;
      overlayTitle.textContent = `Tumbang oleh ${meta.boss.name}`;
      overlayDesc.innerHTML = `Sisa HP <strong>${meta.boss.name}</strong> tinggal <strong>${meta.hpLeft}%</strong>. Pelajari pola sinarnya dan coba lagi!`;
      btnStartMic.textContent = 'Coba Lagi';
      btnStartStage.textContent = 'Pilih Boss Lain';
    }
  }

  function hideOverlay() {
    gameOverlay.classList.add('hidden');
  }

  function renderLobbyAndLevels() {
    applyLobbyModeLockUI();
    let totalStars = 0;
    const prof = activeProfile();
    prof.levels.forEach(lv => { totalStars += lv.stars; });
    const starsStr = `${totalStars} / ${LEVELS.length * 3}`;
    survivalStarsReadout.textContent = starsStr;
    lobbyDayMeta.innerHTML = `&#9733; ${totalStars}/${LEVELS.length * 3}`;

    levelCardsGrid.innerHTML = '';
    LEVELS.forEach((tpl, idx) => {
      const data = prof.levels[idx];
      const unlocked = data.unlocked;
      const isNoon = tpl.timeOfDay === 'noon';
      const card = document.createElement('button');
      card.type = 'button';
      card.disabled = !unlocked;
      card.className = unlocked
        ? 'text-left rounded-2xl p-5 sm:p-6 border border-white/15 bg-white/5 hover:bg-white/10 hover:border-emerald-400/60 transition flex flex-col justify-between gap-4 cursor-pointer shadow-lg'
        : 'text-left rounded-2xl p-5 sm:p-6 border border-white/10 bg-slate-900/50 opacity-50 cursor-not-allowed flex flex-col justify-between gap-4';

      const starsHtml = [1, 2, 3].map(n =>
        `<span class="${n <= data.stars ? 'star-lit' : 'star-dim'}">&#9733;</span>`
      ).join('');

      const zoneBadge = isNoon
        ? '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-400/20 text-amber-200 border border-amber-400/35">Siang</span>'
        : '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-400/20 text-emerald-200 border border-emerald-400/35">Pagi</span>';

      card.innerHTML = `
        <div>
          <div class="flex items-center justify-between gap-2 mb-2">
            <div class="flex items-center gap-2">
              <span class="text-xs font-bold uppercase tracking-wider ${unlocked ? 'text-white/80' : 'text-slate-500'}">Level ${idx + 1}</span>
              ${zoneBadge}
            </div>
            <span class="text-base tracking-widest">${unlocked ? starsHtml : '&#128274;'}</span>
          </div>
          <div class="text-lg sm:text-xl font-extrabold text-white">${tpl.shortName}</div>
        </div>
        <div class="pt-3 border-t border-white/10 flex items-center justify-between text-xs sm:text-sm font-mono text-slate-300">
          <span>${tpl.orbs.length} Gema • &le; ${tpl.parTime}d</span>
          <span class="text-amber-200 font-semibold">${formatTime(data.bestTime)}</span>
        </div>
      `;

      if (unlocked) {
        card.addEventListener('click', () => {
          audioEngine.ensureSfxCtx();
          audioEngine.sfxEnter();
          survivalModal.classList.add('hidden');
    caveModal.classList.add('hidden');
          lobbyScreen.classList.add('hidden');
          inGameHud.classList.remove('hidden');
          game.loadSurvivalLevel(idx);
          showOverlay('level_guide');
        });
      }
      levelCardsGrid.appendChild(card);
    });

    // Render 6 Floor Mode Cave: hanya Floor 1 yang dapat dipilih (Floor 2-6 terkunci), tampilkan status pernah diselesaikan saja
    let everClearedCount = 0;
    prof.caveFloors.forEach(fl => { if (fl.everCleared) everClearedCount++; });
    caveProgressReadout.textContent = `${everClearedCount} / ${CAVE_FLOORS.length} Selesai`;
    lobbyCaveMeta.textContent = `${everClearedCount}/${CAVE_FLOORS.length}`;
    lobbyValleyMeta.textContent = formatMeters(activeProfile().valleyBestHeight || 0);

    caveFloorsGrid.innerHTML = '';
    CAVE_FLOORS.forEach((fl, idx) => {
      const data = prof.caveFloors[idx];
      const canStart = idx === 0;
      const card = document.createElement('button');
      card.type = 'button';
      card.disabled = !canStart;
      card.className = canStart
        ? 'text-left rounded-2xl p-5 sm:p-6 border border-white/15 bg-white/5 hover:bg-white/10 hover:border-rose-400/60 transition flex flex-col justify-between gap-4 cursor-pointer shadow-lg'
        : 'text-left rounded-2xl p-5 sm:p-6 border border-white/10 bg-slate-900/50 opacity-55 cursor-not-allowed flex flex-col justify-between gap-4';

      const clearedBadge = data.everCleared
        ? '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-400/20 text-emerald-200 border border-emerald-400/35">&#10003; Pernah Selesai</span>'
        : '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/5 text-slate-400 border border-white/10">Belum Selesai</span>';

      card.innerHTML = `
        <div>
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="text-xs font-bold uppercase tracking-wider ${canStart ? 'text-rose-200' : 'text-slate-400'}">Floor ${idx + 1} ${canStart ? '' : '&#128274;'}</span>
            ${clearedBadge}
          </div>
          <div class="text-lg sm:text-xl font-extrabold text-white">${fl.shortName}</div>
        </div>
        <div class="pt-3 border-t border-white/10 flex items-center justify-end text-xs sm:text-sm">
          <span class="${canStart ? 'text-rose-300 font-semibold' : 'text-slate-500'}">${canStart ? 'Mulai &rsaquo;' : 'Terkunci'}</span>
        </div>
      `;

      if (canStart) {
        card.addEventListener('click', () => {
          audioEngine.ensureSfxCtx();
          audioEngine.sfxEnter();
          caveModal.classList.add('hidden');
          lobbyScreen.classList.add('hidden');
          inGameHud.classList.remove('hidden');
          resetCaveProgress();
          caveRunActive = true;
          game.loadCaveFloor(0, 3);
          showOverlay('level_guide');
        });
      }
      caveFloorsGrid.appendChild(card);
    });

    // Render 3 Boss Mode Realm (Mode Normal only)
    const realmList = (progress.normal && progress.normal.realmBosses) || [{ cleared: false }, { cleared: false }, { cleared: false }];
    let bossesCleared = 0;
    realmList.forEach(b => { if (b.cleared) bossesCleared++; });
    lobbyRealmMeta.textContent = `${bossesCleared}/${REALM_BOSSES.length} Boss`;
    realmProgressReadout.textContent = `${bossesCleared} / ${REALM_BOSSES.length} Dikalahkan`;

    realmBossGrid.innerHTML = '';
    REALM_BOSSES.forEach((boss, idx) => {
      const bData = realmList[idx] || { cleared: false };
      const diffCls = boss.diffColor === 'emerald'
        ? 'bg-emerald-400/20 text-emerald-200 border-emerald-400/35'
        : (boss.diffColor === 'amber'
          ? 'bg-amber-400/20 text-amber-200 border-amber-400/35'
          : 'bg-rose-400/20 text-rose-200 border-rose-400/35');

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'text-left rounded-2xl p-5 sm:p-6 border border-amber-400/25 bg-white/5 hover:bg-white/10 hover:border-amber-300/70 transition flex flex-col justify-between gap-4 cursor-pointer shadow-lg';
      card.innerHTML = `
        <div>
          <div class="flex items-center justify-between gap-2 mb-2.5">
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${diffCls}">${boss.difficulty}</span>
            ${bData.cleared
              ? '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-400/20 text-emerald-200 border border-emerald-400/35">&#10003; Dikalahkan</span>'
              : '<span class="text-xs font-mono text-slate-400">HP ${boss.maxHp}</span>'}
          </div>
          <div class="text-2xl font-extrabold text-white tracking-wide">${boss.name}</div>
          <div class="text-xs font-semibold text-amber-200/80 mb-2">${boss.title}</div>
          <p class="text-xs text-slate-300 leading-relaxed">${boss.desc}</p>
        </div>
        <div class="pt-3 border-t border-white/10 flex items-center justify-between text-xs sm:text-sm">
          <span class="text-slate-400 font-mono">5 Nyawa &bull; 2 Fase</span>
          <span class="text-amber-300 font-bold">Tantang &rsaquo;</span>
        </div>
      `;
      card.addEventListener('click', () => {
        audioEngine.ensureSfxCtx();
        audioEngine.initAmbience();
        audioEngine.sfxEnter();
        realmModal.classList.add('hidden');
        lobbyScreen.classList.add('hidden');
        inGameHud.classList.remove('hidden');
        game.loadRealmBoss(idx);
        showOverlay('level_guide');
      });
      realmBossGrid.appendChild(card);
    });
  }

  function openLobby() {
    resetCaveProgress();
    hideOverlay();
    hideToast();
    settingsModal.classList.add('hidden');
    survivalModal.classList.add('hidden');
    caveModal.classList.add('hidden');
    realmModal.classList.add('hidden');
    homeScreen.classList.add('hidden');
    loadingScreen.classList.add('hidden');
    inGameHud.classList.add('hidden');
    resetConfirmBox.classList.add('hidden');
    resetConfirmBox.classList.remove('flex');
    btnAskReset.classList.remove('hidden');
    // Pertahankan background & backsound dari level/mode yang baru saja dimainkan
    game.state.mode = 'level_select';
    renderLobbyAndLevels();
    lobbyScreen.classList.remove('hidden');
  }

  function triggerEnterFromHome() {
    if (game.state.mode !== 'home') return;
    audioEngine.ensureSfxCtx();
    audioEngine.initAmbience();
    syncAudioSettingsUI();
    audioEngine.sfxEnter();
    game.state.mode = 'loading';
    homeScreen.classList.add('hidden');
    loadingScreen.classList.remove('hidden');

    const steps = [
      { pct: 35, text: 'Menyiapkan rimba bayangan...' },
      { pct: 72, text: 'Menyelaraskan fajar, terik siang & malam...' },
      { pct: 100, text: 'Siap dijelajahi' }
    ];

    let idx = 0;
    const timer = setInterval(() => {
      const step = steps[idx];
      loadingBar.style.width = step.pct + '%';
      loadingStatusText.textContent = step.text;
      idx++;
      if (idx >= steps.length) {
        clearInterval(timer);
        setTimeout(() => {
          loadingScreen.classList.add('hidden');
          openLobby();
        }, 240);
      }
    }, 300);
  }

  // --- Audio Settings Logic ---
  let pausedBySettings = false;

  function syncAudioSettingsUI() {
    const s = progress.settings || { master: 1.0, bgm: 0.85, sfx: 1.0 };
    const mPct = Math.round(s.master * 100);
    const bPct = Math.round(s.bgm * 100);
    const xPct = Math.round(s.sfx * 100);
    sliderMaster.value = String(mPct);
    sliderBgm.value = String(bPct);
    sliderSfx.value = String(xPct);
    valMaster.textContent = `${mPct}%`;
    valBgm.textContent = `${bPct}%`;
    valSfx.textContent = `${xPct}%`;
    audioEngine.setVolumes(s);
    const baby = Boolean(s.babyMode);
    chkBabyMode.checked = baby;
    audioEngine.setBabyMode(baby);
  }

  function openSettingsModal() {
    audioEngine.ensureSfxCtx();
    audioEngine.initAmbience();
    syncAudioSettingsUI();
    detectDeviceUI();
    syncDisplaySettingsUI();
    const inActivePlay = game.state.mode === 'playing' || game.state.mode === 'paused';
    if (game.state.mode === 'playing') {
      game.state.mode = 'paused';
      pausedBySettings = true;
    } else {
      pausedBySettings = false;
    }
    settingsSubtitle.textContent = inActivePlay ? game.state.worldConfig.name : 'Pengaturan Audio';
    settingsGameActions.classList.toggle('hidden', !inActivePlay);
    settingsMenuFooter.classList.toggle('hidden', inActivePlay);
    settingsModal.classList.remove('hidden');
  }

  function closeSettingsModal() {
    settingsModal.classList.add('hidden');
    if (pausedBySettings && game.state.mode === 'paused') {
      game.state.mode = 'playing';
    }
    pausedBySettings = false;
  }

  function onVolumeInput() {
    progress.settings = {
      ...progress.settings,
      master: Number(sliderMaster.value) / 100,
      bgm: Number(sliderBgm.value) / 100,
      sfx: Number(sliderSfx.value) / 100
    };
    valMaster.textContent = `${sliderMaster.value}%`;
    valBgm.textContent = `${sliderBgm.value}%`;
    valSfx.textContent = `${sliderSfx.value}%`;
    audioEngine.setVolumes(progress.settings);
    saveProgress(progress);
  }

  // --- Event Listeners ---
  homeScreen.addEventListener('click', triggerEnterFromHome);

  btnModeSurvival.addEventListener('click', () => {
    audioEngine.ensureSfxCtx();
    audioEngine.sfxEnter();
    renderLobbyAndLevels();
    lobbyScreen.classList.add('hidden');
    survivalModal.classList.remove('hidden');
  });

  btnCloseSurvival.addEventListener('click', () => {
    survivalModal.classList.add('hidden');
    caveModal.classList.add('hidden');
    lobbyScreen.classList.remove('hidden');
  });

  btnPlayAdventure.addEventListener('click', () => {
    if (!getModeUnlocks().night) {
      showToast('Selesaikan minimal 1 level di mode DAY untuk membuka mode NIGHT.');
      return;
    }
    audioEngine.ensureSfxCtx();
    audioEngine.initAmbience();
    audioEngine.sfxEnter();
    survivalModal.classList.add('hidden');
    caveModal.classList.add('hidden');
    lobbyScreen.classList.add('hidden');
    inGameHud.classList.remove('hidden');
    game.loadAdventureWorld();
    showOverlay('level_guide');
  });

  btnModeCave.addEventListener('click', () => {
    if (!getModeUnlocks().cave) {
      showToast('Selesaikan semua level di mode DAY untuk membuka mode CAVE.');
      return;
    }
    audioEngine.ensureSfxCtx();
    audioEngine.initAmbience();
    audioEngine.sfxEnter();
    resetCaveProgress();
    renderLobbyAndLevels();
    lobbyScreen.classList.add('hidden');
    caveModal.classList.remove('hidden');
  });

  btnCloseCave.addEventListener('click', () => {
    audioEngine.ensureSfxCtx();
    audioEngine.sfxEnter();
    resetCaveProgress();
    caveModal.classList.add('hidden');
    lobbyScreen.classList.remove('hidden');
  });
  btnModeValley.addEventListener('click', () => {
    if (!getModeUnlocks().valley) {
      showToast('Selesaikan minimal 1 floor di mode CAVE untuk membuka mode VALLEY.');
      return;
    }
    audioEngine.ensureSfxCtx();
    audioEngine.initAmbience();
    audioEngine.sfxEnter();
    survivalModal.classList.add('hidden');
    caveModal.classList.add('hidden');
    lobbyScreen.classList.add('hidden');
    inGameHud.classList.remove('hidden');
    game.loadValleyWorld();
    showOverlay('level_guide');
  });

  btnModeRealm.addEventListener('click', () => {
    if (isBabyMode()) {
      showToast('Mode REALM hanya tersedia di Mode Normal.');
      return;
    }
    if (!getModeUnlocks().realm) {
      showToast('Buka REALM: 18/18 DAY, 6/6 CAVE, & 1.000 m VALLEY.');
      return;
    }
    audioEngine.ensureSfxCtx();
    audioEngine.initAmbience();
    audioEngine.sfxEnter();
    renderLobbyAndLevels();
    lobbyScreen.classList.add('hidden');
    realmModal.classList.remove('hidden');
  });

  btnCloseRealm.addEventListener('click', () => {
    audioEngine.ensureSfxCtx();
    audioEngine.sfxEnter();
    realmModal.classList.add('hidden');
    lobbyScreen.classList.remove('hidden');
  });

  chkBabyMode.addEventListener('change', () => {
    const enabled = chkBabyMode.checked;
    progress.settings.babyMode = enabled;
    audioEngine.setBabyMode(enabled);
    saveProgress(progress);
    renderLobbyAndLevels();
    showToast(enabled ? 'Baby Mode aktif — gunakan suara bicara biasa (progres terpisah).' : 'Mode Normal aktif — kontrol siulan.');
    if (enabled && game.state.playType === 'realm') {
      pausedBySettings = false;
      openLobby();
    } else if (game.state.mode === 'playing' || game.state.mode === 'paused') {
      pausedBySettings = false;
      openLobby();
    }
  });

  btnAskReset.addEventListener('click', () => {
    btnAskReset.classList.add('hidden');
    resetConfirmBox.classList.remove('hidden');
    resetConfirmBox.classList.add('flex');
  });
  btnCancelReset.addEventListener('click', () => {
    resetConfirmBox.classList.add('hidden');
    resetConfirmBox.classList.remove('flex');
    btnAskReset.classList.remove('hidden');
  });
  btnConfirmReset.addEventListener('click', () => {
    if (isBabyMode()) {
      progress.baby = createEmptyProfile(false);
    } else {
      progress.normal = createEmptyProfile(true);
    }
    saveProgress(progress);
    resetConfirmBox.classList.add('hidden');
    resetConfirmBox.classList.remove('flex');
    btnAskReset.classList.remove('hidden');
    renderLobbyAndLevels();
    showToast(isBabyMode() ? 'Progres Baby Mode berhasil direset.' : 'Progres Mode Normal berhasil direset.');
  });

  btnTestMicInline.addEventListener('click', async () => {
    audioEngine.ensureSfxCtx();
    audioEngine.initAmbience();
    const ok = await audioEngine.startMicrophone();
    if (ok) {
      btnTestMicInline.classList.add('hidden');
      whistleTestStatus.textContent = 'Mic aktif — coba bersiul...';
    }
  });

  btnStartMic.addEventListener('click', async () => {
    audioEngine.ensureSfxCtx();
    audioEngine.initAmbience();
    if (game.state.mode === 'level_guide') {
      if (game.state.playType === 'realm' && isMobileOrTouchDevice()) {
        const rootEl = document.documentElement;
        const req = rootEl.requestFullscreen || rootEl.webkitRequestFullscreen;
        if (!isFullscreenActive() && req) {
          try { await req.call(rootEl); } catch (e) {}
        }
        if (screen.orientation && screen.orientation.lock) {
          try { await screen.orientation.lock('landscape'); } catch (e) {}
        }
      }
      if (!audioEngine.state.micActive) {
        await audioEngine.startMicrophone();
      }
      game.state.mode = 'playing';
      hideOverlay();
    } else if (game.state.mode === 'level_clear') {
      game.loadSurvivalLevel(game.state.levelIdx + 1);
      showOverlay('level_guide');
    } else if (game.state.mode === 'gameover' || game.state.mode === 'victory') {
      game.loadSurvivalLevel(game.state.levelIdx);
      game.state.mode = 'playing';
      hideOverlay();
    } else if (game.state.mode === 'cave_complete') {
      if (game.state.caveFloorIndex + 1 < CAVE_FLOORS.length) {
        const carriedLives = Math.max(1, game.state.lives);
        game.loadCaveFloor(game.state.caveFloorIndex + 1, carriedLives);
        game.state.mode = 'playing';
        hideOverlay();
      } else {
        resetCaveProgress();
        caveRunActive = true;
        game.loadCaveFloor(0, 3);
        game.state.mode = 'playing';
        hideOverlay();
      }
    } else if (game.state.mode === 'cave_gameover') {
      resetCaveProgress();
      caveRunActive = true;
      game.loadCaveFloor(0, 3);
      game.state.mode = 'playing';
      hideOverlay();
    } else if (game.state.mode === 'valley_gameover') {
      game.loadValleyWorld();
      game.state.mode = 'playing';
      hideOverlay();
    } else if (game.state.mode === 'realm_victory' || game.state.mode === 'realm_defeat') {
      game.loadRealmBoss(game.state.realmBossIdx);
      game.state.mode = 'playing';
      hideOverlay();
    }
  });

  btnStartStage.addEventListener('click', () => {
    audioEngine.ensureSfxCtx();
    if (game.state.mode === 'level_guide' && game.state.playType === 'survival') {
      hideOverlay();
      inGameHud.classList.add('hidden');
      game.state.mode = 'level_select';
      renderLobbyAndLevels();
      survivalModal.classList.remove('hidden');
    } else if (game.state.playType === 'cave' && game.state.mode === 'level_guide') {
      hideOverlay();
      inGameHud.classList.add('hidden');
      resetCaveProgress();
      game.state.mode = 'level_select';
      renderLobbyAndLevels();
      caveModal.classList.remove('hidden');
    } else if (game.state.playType === 'realm') {
      hideOverlay();
      inGameHud.classList.add('hidden');
      game.state.mode = 'level_select';
      renderLobbyAndLevels();
      realmModal.classList.remove('hidden');
    } else {
      openLobby();
    }
  });

  btnToggleMic.addEventListener('click', async () => {
    if (audioEngine.state.micActive) audioEngine.stopMicrophone();
    else await audioEngine.startMicrophone();
  });

  chkFullscreen.addEventListener('change', async () => {
    const wantFs = chkFullscreen.checked;
    const rootEl = document.documentElement;
    if (wantFs) {
      const req = rootEl.requestFullscreen || rootEl.webkitRequestFullscreen;
      if (!req) {
        chkFullscreen.checked = false;
        showToast('Browser ini tidak mendukung full-screen otomatis. Gunakan "Tambah ke Layar Utama".');
        return;
      }
      try {
        await req.call(rootEl);
      } catch (err) {
        chkFullscreen.checked = isFullscreenActive();
        showToast('Gagal mengaktifkan mode full-screen pada browser ini.');
      }
    } else {
      const ex = document.exitFullscreen || document.webkitExitFullscreen;
      if (ex && isFullscreenActive()) {
        try {
          await ex.call(document);
        } catch (err) {
          // Abaikan jika sudah keluar dari fullscreen
        }
      }
      if (screen.orientation && screen.orientation.unlock) {
        try { screen.orientation.unlock(); } catch (err) {}
      }
    }
    syncDisplaySettingsUI();
  });

  chkLandscape.addEventListener('change', async () => {
    const wantLand = chkLandscape.checked;
    if (wantLand) {
      const rootEl = document.documentElement;
      const req = rootEl.requestFullscreen || rootEl.webkitRequestFullscreen;
      // Android Chrome mensyaratkan full-screen sebelum mengunci orientasi lanskap
      if (!isFullscreenActive() && req) {
        try {
          await req.call(rootEl);
        } catch (err) {
          // Lanjut mencoba lock orientasi
        }
      }
      if (screen.orientation && screen.orientation.lock) {
        try {
          await screen.orientation.lock('landscape');
          syncDisplaySettingsUI();
          handleResize();
          showToast('Mode lanskap aktif.');
          return;
        } catch (err) {
          // Fallback jika browser/iOS tidak mengizinkan lock orientasi
        }
      }
      syncDisplaySettingsUI();
      showToast('Putar ponsel ke posisi miring (lanskap) secara manual jika tidak otomatis.');
    } else {
      if (screen.orientation && screen.orientation.unlock) {
        try {
          screen.orientation.unlock();
        } catch (err) {}
      }
      if (screen.orientation && screen.orientation.lock) {
        try {
          await screen.orientation.lock('portrait');
          setTimeout(() => {
            try { screen.orientation.unlock(); } catch (e) {}
          }, 400);
        } catch (err) {}
      }
      syncDisplaySettingsUI();
      handleResize();
    }
  });

  document.addEventListener('fullscreenchange', () => {
    syncDisplaySettingsUI();
    handleResize();
  });
  document.addEventListener('webkitfullscreenchange', () => {
    syncDisplaySettingsUI();
    handleResize();
  });
  window.addEventListener('orientationchange', () => {
    setTimeout(() => {
      syncDisplaySettingsUI();
      handleResize();
    }, 150);
  });

  sliderMaster.addEventListener('input', onVolumeInput);
  sliderBgm.addEventListener('input', onVolumeInput);
  sliderSfx.addEventListener('input', onVolumeInput);

  btnSettings.addEventListener('click', openSettingsModal);
  btnSettingsMobile.addEventListener('click', openSettingsModal);
  btnLobbySettings.addEventListener('click', openSettingsModal);
  btnCloseSettings.addEventListener('click', closeSettingsModal);
  btnOkSettings.addEventListener('click', closeSettingsModal);
  btnSettingsResume.addEventListener('click', closeSettingsModal);
  btnSettingsRestart.addEventListener('click', () => {
    pausedBySettings = false;
    settingsModal.classList.add('hidden');
    audioEngine.ensureSfxCtx();
    if (game.state.playType === 'adventure') game.loadAdventureWorld();
    else if (game.state.playType === 'valley') game.loadValleyWorld();
    else if (game.state.playType === 'realm') game.loadRealmBoss(game.state.realmBossIdx);
    else if (game.state.playType === 'cave') { resetCaveProgress(); caveRunActive = true; game.loadCaveFloor(0, 3); }
    else game.loadSurvivalLevel(game.state.levelIdx);
    game.state.mode = 'playing';
  });
  btnSettingsLobby.addEventListener('click', () => {
    pausedBySettings = false;
    openLobby();
  });
  btnTestSfx.addEventListener('click', () => {
    audioEngine.ensureSfxCtx();
    audioEngine.sfxOrb();
  });
  btnResetAudio.addEventListener('click', () => {
    progress.settings = { ...progress.settings, master: 1.0, bgm: 0.85, sfx: 1.0 };
    saveProgress(progress);
    syncAudioSettingsUI();
    audioEngine.sfxEnter();
  });


  window.addEventListener('keydown', (e) => {
    if (game.state.mode === 'home' && (e.code === 'Space' || e.code === 'Enter')) {
      e.preventDefault();
      triggerEnterFromHome();
      return;
    }
    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (!settingsModal.classList.contains('hidden')) {
        closeSettingsModal();
        return;
      }
      if (game.state.mode === 'playing') openSettingsModal();
      return;
    }
    if (['ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') game.setFacing(-1);
    if (e.code === 'ArrowRight' || e.code === 'KeyD') game.setFacing(1);
  });

  ctrlFaceLeft.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    audioEngine.ensureSfxCtx();
    game.setFacing(-1);
  });
  ctrlFaceRight.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    audioEngine.ensureSfxCtx();
    game.setFacing(1);
  });

  window.addEventListener('resize', handleResize);

  // Boot
  syncAudioSettingsUI();
  game.loadSurvivalLevel(0);
  game.state.mode = 'home';
  handleResize();
  game.startLoop();
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
