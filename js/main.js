// js/main.js — Entry Point Kage Whistle v4.0: Homescreen, Lobby Bersih, Panduan Per-Level, Survival 6 Level & Endless Adventure

import { LEVELS, CAVE_FLOORS } from './levels.js';
import { loadProgress, saveProgress, createDefaultProgress } from './storage.js';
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
  const hudCenterPill = document.getElementById('hudCenterPill');
  const hudOrbsWrap = document.getElementById('hudOrbsWrap');
  const hudOrbsDivider = document.getElementById('hudOrbsDivider');
  const hudScore = document.getElementById('hudScore');
  const hudOrbsProgress = document.getElementById('hudOrbsProgress');
  const hudTimer = document.getElementById('hudTimer');
  const shadowDot = document.getElementById('shadowDot');
  const shadowStatusText = document.getElementById('shadowStatusText');
  const whistleLivePill = document.getElementById('whistleLivePill');
  const whistleLiveText = document.getElementById('whistleLiveText');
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
  const btnModeCave = document.getElementById('btnModeCave');
  const caveModal = document.getElementById('caveModal');
  const btnCloseCave = document.getElementById('btnCloseCave');
  const caveFloorsGrid = document.getElementById('caveFloorsGrid');
  const caveProgressReadout = document.getElementById('caveProgressReadout');
  const btnModeSoon2 = document.getElementById('btnModeSoon2');
  const levelCardsGrid = document.getElementById('levelCardsGrid');
  const totalStarsReadout = document.getElementById('totalStarsReadout');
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
  const guideWinText = document.getElementById('guideWinText');
  const guideStarsList = document.getElementById('guideStarsList');
  const starResultBlock = document.getElementById('starResultBlock');
  const starIconsRow = document.getElementById('starIconsRow');
  const starCriteriaList = document.getElementById('starCriteriaList');
  const btnStartMic = document.getElementById('btnStartMic');
  const btnStartStage = document.getElementById('btnStartStage');
  const whistleTestBox = document.getElementById('whistleTestBox');
  const whistleTestStatus = document.getElementById('whistleTestStatus');
  const whistleTestBar = document.getElementById('whistleTestBar');
  const btnTestMicInline = document.getElementById('btnTestMicInline');

  const btnToggleMic = document.getElementById('btnToggleMic');
  const micDot = document.getElementById('micDot');
  const micLabel = document.getElementById('micLabel');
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

  let caveRunActive = false;

  function resetCaveProgress() {
    caveRunActive = false;
    progress.caveFloors = CAVE_FLOORS.map((_, i) => ({
      unlocked: i === 0,
      cleared: false
    }));
    game.state.lives = 3;
    game.state.caveFloorIndex = 0;
  }

  function detectDeviceUI() {
    const isTouch = window.matchMedia('(pointer: coarse)').matches ||
      ('ontouchstart' in window) ||
      window.innerWidth < 768;
    mobileTouchControls.classList.toggle('hidden', !isTouch);
    desktopFacingHint.classList.toggle('hidden', isTouch);
    return isTouch;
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
        whistleLivePill.classList.add('hidden');
      }
    },
    onWhistleZoneChange(zone) {
      if (zone === 'glide') {
        whistleLivePill.classList.remove('hidden');
        whistleLiveText.textContent = 'Meluncur';
      } else if (zone === 'lift') {
        whistleLivePill.classList.remove('hidden');
        whistleLiveText.textContent = 'Melayang';
      } else {
        whistleLivePill.classList.add('hidden');
      }

      if (game && game.state.mode === 'level_guide') {
        if (zone === 'glide') {
          whistleTestBar.style.width = '58%';
          whistleTestBar.className = 'h-full bg-gradient-to-r from-sky-400 to-emerald-400 rounded-full transition-all duration-100';
          whistleTestStatus.textContent = 'Siulan Normal (Meluncur)';
          whistleTestStatus.className = 'text-xs font-semibold text-emerald-300';
        } else if (zone === 'lift') {
          whistleTestBar.style.width = '100%';
          whistleTestBar.className = 'h-full bg-gradient-to-r from-indigo-400 to-sky-300 rounded-full transition-all duration-100';
          whistleTestStatus.textContent = 'Siulan Tinggi (Melayang)';
          whistleTestStatus.className = 'text-xs font-semibold text-indigo-300';
        } else if (audioEngine.state.micActive) {
          whistleTestBar.style.width = '8%';
          whistleTestBar.className = 'h-full bg-white/20 rounded-full transition-all duration-150';
          whistleTestStatus.textContent = 'Mic aktif — coba bersiul...';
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
        hudLevel.textContent = isAdv ? 'MALAM' : `${info.levelIdx + 1}/${info.totalLevels}`;
        hudEnergyWrap.classList.toggle('hidden', isAdv);
        hudAdventureBadge.classList.toggle('hidden', !isAdv);
        hudLivesWrap.classList.add('hidden');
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
      onShadowStatus(source) {
        if (source === 'gua') {
          shadowDot.className = 'w-2.5 h-2.5 rounded-full bg-rose-400';
          shadowStatusText.textContent = 'Gua Gelap • Hati-hati Jebakan';
        } else if (source === 'malam') {
          shadowDot.className = 'w-2.5 h-2.5 rounded-full bg-sky-300';
          shadowStatusText.textContent = 'Rimba Malam • Tanpa Batas';
        } else if (source === 'none') {
          shadowDot.className = 'w-2.5 h-2.5 rounded-full bg-amber-400';
          shadowStatusText.textContent = 'Terkena Sinar Matahari';
        } else if (source === 'awan') {
          shadowDot.className = 'w-2.5 h-2.5 rounded-full bg-sky-400';
          shadowStatusText.textContent = 'Teduh: Bayangan Awan';
        } else {
          shadowDot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-400';
          shadowStatusText.textContent = 'Teduh: Bayangan Pohon';
        }
      },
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
    whistleTestBox.classList.toggle('hidden', type !== 'level_guide');

    if (type === 'level_guide') {
      if (game.state.playType === 'cave') {
        const fl = CAVE_FLOORS[game.state.caveFloorIndex];
        overlayBadge.textContent = `Mode Cave • Floor ${game.state.caveFloorIndex + 1} / ${CAVE_FLOORS.length}`;
        overlayTitle.textContent = fl.shortName;
        overlayDesc.textContent = fl.guide.winCondition;
        levelGuideDetails.classList.remove('hidden');

        guideZoneTag.textContent = fl.guide.zoneLabel;
        guideZoneTag.className = 'px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-500/15 text-rose-200 border border-rose-400/35';
        guideWinText.textContent = fl.guide.hazardNote;
        guideStarsList.innerHTML = [
          `<div class="flex items-center gap-2"><span class="text-rose-400">&#9829;</span><span><strong>Nyawa Saat Ini (${game.state.lives}):</strong> Sisa nyawa dibawa ke floor berikutnya; nyawa acak bisa melebihi 3.</span></div>`,
          `<div class="flex items-center gap-2"><span class="text-teal-300">&#9650;</span><span><strong>Bantuan Gua:</strong> Manfaatkan platform batu bergerak dan arus udara naik.</span></div>`,
          `<div class="flex items-center gap-2"><span class="text-amber-300">&#9888;</span><span><strong>Objektif:</strong> Capai Gerbang Keluar di ujung floor (tanpa sistem skor).</span></div>`
        ].join('');

        btnStartMic.textContent = audioEngine.state.micActive ? `Masuk Floor ${game.state.caveFloorIndex + 1}` : 'Mulai & Aktifkan Mikrofon';
        btnStartStage.textContent = 'Pilih Floor Lain';
      } else if (game.state.playType === 'adventure') {
        overlayBadge.textContent = 'Mode Adventure • Malam Hari';
        overlayTitle.textContent = 'Rimba Malam Tanpa Batas';
        overlayDesc.textContent = 'Jelajahi hutan malam seluas mungkin tanpa bahaya sinar matahari dan tanpa objektif. Bersiul normal untuk meluncur, bersiul tinggi untuk melayang, dan tekan A/D untuk berbalik arah.';
        btnStartMic.textContent = audioEngine.state.micActive ? 'Mulai Jelajah Malam' : 'Mulai & Aktifkan Mikrofon';
        btnStartStage.textContent = 'Kembali ke Lobby';
      } else {
        const lv = LEVELS[game.state.levelIdx];
        const isNoon = lv.timeOfDay === 'noon';
        overlayBadge.textContent = `Level ${game.state.levelIdx + 1} • Zona ${lv.zoneLabel}`;
        overlayTitle.textContent = lv.shortName;
        overlayDesc.textContent = lv.guideTip;
        levelGuideDetails.classList.remove('hidden');

        guideZoneTag.textContent = isNoon
          ? 'Matahari Siang Terik — Energi Bayangan Berkurang Lebih Cepat'
          : 'Fajar Pagi Berkabut — Energi Bayangan Berkurang Lebih Lambat';
        guideZoneTag.className = isNoon
          ? 'px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-500/15 text-amber-200 border border-amber-400/35'
          : 'px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/15 text-emerald-200 border border-emerald-400/35';

        guideWinText.textContent = 'Capai Portal Hutan di ujung kanan sebelum energi bayangan habis (A/D arah pandang, siul normal meluncur, siul tinggi melayang).';
        guideStarsList.innerHTML = [
          `<div class="flex items-center gap-2"><span class="text-amber-300">&#9733;</span><span><strong>Bintang 1:</strong> Capai Portal Hutan</span></div>`,
          `<div class="flex items-center gap-2"><span class="text-amber-300">&#9733;</span><span><strong>Bintang 2:</strong> Kumpulkan semua <strong>${lv.orbs.length} Gema</strong></span></div>`,
          `<div class="flex items-center gap-2"><span class="text-amber-300">&#9733;</span><span><strong>Bintang 3:</strong> Selesai dalam waktu <strong>&le; ${lv.parTime} detik</strong></span></div>`
        ].join('');

        btnStartMic.textContent = audioEngine.state.micActive ? 'Mulai Level' : 'Mulai & Aktifkan Mikrofon';
        btnStartStage.textContent = 'Pilih Level Lain';
      }

      if (audioEngine.state.micActive) {
        btnTestMicInline.classList.add('hidden');
        whistleTestStatus.textContent = 'Mic aktif — coba bersiul...';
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
      overlayDesc.innerHTML = `Selamat! Kamu menuntaskan seluruh 6 level Survival dengan skor <strong>${meta.finalScore}</strong>.`;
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
      btnStartStage.textContent = 'Pilih Floor Lain';
    } else if (type === 'cave_gameover' && meta) {
      overlayBadge.textContent = `Floor ${meta.floorIdx + 1} • Nyawa Habis`;
      overlayTitle.textContent = 'Terjebak di Dalam Gua';
      overlayDesc.textContent = 'Nyawamu habis! Progres Mode Cave direset kembali ke Floor 1 dengan 3 nyawa awal.';
      btnStartMic.textContent = 'Ulang dari Floor 1';
      btnStartStage.textContent = 'Kembali ke Lobby';
    }
  }

  function hideOverlay() {
    gameOverlay.classList.add('hidden');
  }

  function renderLobbyAndLevels() {
    let totalStars = 0;
    progress.levels.forEach(lv => { totalStars += lv.stars; });
    const starsStr = `${totalStars} / ${LEVELS.length * 3}`;
    totalStarsReadout.textContent = starsStr;
    survivalStarsReadout.textContent = starsStr;

    levelCardsGrid.innerHTML = '';
    LEVELS.forEach((tpl, idx) => {
      const data = progress.levels[idx];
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

    // Render 6 Floor Mode Cave (Tanpa skor & tanpa bintang)
    let clearedFloors = 0;
    progress.caveFloors.forEach(fl => { if (fl.cleared) clearedFloors++; });
    caveProgressReadout.textContent = `${clearedFloors} / ${CAVE_FLOORS.length} Selesai`;

    caveFloorsGrid.innerHTML = '';
    CAVE_FLOORS.forEach((fl, idx) => {
      const data = progress.caveFloors[idx];
      const unlocked = data.unlocked;
      const card = document.createElement('button');
      card.type = 'button';
      card.disabled = !unlocked;
      card.className = unlocked
        ? 'text-left rounded-2xl p-5 sm:p-6 border border-white/15 bg-white/5 hover:bg-white/10 hover:border-rose-400/60 transition flex flex-col justify-between gap-4 cursor-pointer shadow-lg'
        : 'text-left rounded-2xl p-5 sm:p-6 border border-white/10 bg-slate-900/50 opacity-50 cursor-not-allowed flex flex-col justify-between gap-4';

      const statusBadge = data.cleared
        ? '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-400/20 text-emerald-200 border border-emerald-400/35">Selesai</span>'
        : (unlocked
          ? '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-400/20 text-rose-200 border border-rose-400/35">Terbuka</span>'
          : '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/5 text-slate-400 border border-white/10">&#128274; Terkunci</span>');

      card.innerHTML = `
        <div>
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="text-xs font-bold uppercase tracking-wider ${unlocked ? 'text-rose-200' : 'text-slate-500'}">Floor ${idx + 1}</span>
            ${statusBadge}
          </div>
          <div class="text-lg sm:text-xl font-extrabold text-white">${fl.shortName}</div>
        </div>
        <div class="pt-3 border-t border-white/10 flex items-center justify-between text-xs sm:text-sm text-slate-300">
          <span>&#9829; ${caveRunActive ? `Sisa ${game.state.lives} Nyawa` : '3 Nyawa Awal'}</span>
          <span class="text-rose-300 font-semibold">${unlocked ? 'Masuk &rsaquo;' : 'Terkunci'}</span>
        </div>
      `;

      if (unlocked) {
        card.addEventListener('click', () => {
          audioEngine.ensureSfxCtx();
          audioEngine.sfxEnter();
          caveModal.classList.add('hidden');
          lobbyScreen.classList.add('hidden');
          inGameHud.classList.remove('hidden');
          const startLives = caveRunActive ? Math.max(1, game.state.lives) : 3;
          caveRunActive = true;
          game.loadCaveFloor(idx, startLives);
          showOverlay('level_guide');
        });
      }
      caveFloorsGrid.appendChild(card);
    });
  }

  function openLobby() {
    resetCaveProgress();
    hideOverlay();
    hideToast();
    settingsModal.classList.add('hidden');
    survivalModal.classList.add('hidden');
    caveModal.classList.add('hidden');
    homeScreen.classList.add('hidden');
    loadingScreen.classList.add('hidden');
    inGameHud.classList.add('hidden');
    resetConfirmBox.classList.add('hidden');
    resetConfirmBox.classList.remove('flex');
    btnAskReset.classList.remove('hidden');
    game.loadSurvivalLevel(0);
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
  }

  function openSettingsModal() {
    audioEngine.ensureSfxCtx();
    audioEngine.initAmbience();
    syncAudioSettingsUI();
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
  btnModeSoon2.addEventListener('click', () => showToast('Tantangan Ekstra akan segera dibuka!'));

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
    const fresh = createDefaultProgress();
    progress.levels = fresh.levels;
    progress.caveFloors = fresh.caveFloors;
    saveProgress(progress);
    resetConfirmBox.classList.add('hidden');
    resetConfirmBox.classList.remove('flex');
    btnAskReset.classList.remove('hidden');
    renderLobbyAndLevels();
    showToast('Progres Survival berhasil direset.');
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
        showOverlay('level_guide');
      } else {
        resetCaveProgress();
        caveRunActive = true;
        game.loadCaveFloor(0, 3);
        showOverlay('level_guide');
      }
    } else if (game.state.mode === 'cave_gameover') {
      resetCaveProgress();
      caveRunActive = true;
      game.loadCaveFloor(0, 3);
      game.state.mode = 'playing';
      hideOverlay();
    }
  });

  btnStartStage.addEventListener('click', () => {
    audioEngine.ensureSfxCtx();
    if (game.state.mode === 'level_guide' && game.state.playType === 'survival') {
      hideOverlay();
      inGameHud.classList.add('hidden');
      game.loadSurvivalLevel(0);
      game.state.mode = 'level_select';
      renderLobbyAndLevels();
      survivalModal.classList.remove('hidden');
    } else if (game.state.playType === 'cave' && (game.state.mode === 'level_guide' || game.state.mode === 'cave_complete')) {
      hideOverlay();
      inGameHud.classList.add('hidden');
      game.loadSurvivalLevel(0);
      game.state.mode = 'level_select';
      renderLobbyAndLevels();
      caveModal.classList.remove('hidden');
    } else {
      openLobby();
    }
  });

  btnToggleMic.addEventListener('click', async () => {
    if (audioEngine.state.micActive) audioEngine.stopMicrophone();
    else await audioEngine.startMicrophone();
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
    progress.settings = { master: 1.0, bgm: 0.85, sfx: 1.0 };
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
