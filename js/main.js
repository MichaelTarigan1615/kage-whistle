// js/main.js — Titik Masuk Aplikasi: Penghubung UI, Menu Pilih Level, Mode Adventure, Keyboard & Kontrol Sentuh

import { LEVELS, ADVENTURE_WORLD } from './levels.js';
import { loadProgress, saveProgress, createDefaultProgress } from './storage.js';
import { createAudioEngine } from './audio.js';
import { createGameEngine, formatTime } from './game.js';

function boot() {
  // --- Referensi DOM ---
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const canvasContainer = document.getElementById('canvasContainer');

  const inGameHud = document.getElementById('inGameHud');
  const hudLevel = document.getElementById('hudLevel');
  const hudEnergyWrap = document.getElementById('hudEnergyWrap');
  const hudEnergyBar = document.getElementById('hudEnergyBar');
  const hudEnergyText = document.getElementById('hudEnergyText');
  const hudAdventureBadge = document.getElementById('hudAdventureBadge');
  const hudScore = document.getElementById('hudScore');
  const hudOrbsProgress = document.getElementById('hudOrbsProgress');
  const hudTimer = document.getElementById('hudTimer');
  const hudShrineWrap = document.getElementById('hudShrineWrap');
  const hudShrinesProgress = document.getElementById('hudShrinesProgress');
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
  const missionModal = document.getElementById('missionModal');
  const btnModeMission = document.getElementById('btnModeMission');
  const btnCloseMission = document.getElementById('btnCloseMission');
  const btnModeSoon1 = document.getElementById('btnModeSoon1');
  const btnModeSoon2 = document.getElementById('btnModeSoon2');
  const levelCardsGrid = document.getElementById('levelCardsGrid');
  const totalStarsReadout = document.getElementById('totalStarsReadout');
  const missionStarsReadout = document.getElementById('missionStarsReadout');
  const lobbyAdventureOrbs = document.getElementById('lobbyAdventureOrbs');
  const btnPlayAdventure = document.getElementById('btnPlayAdventure');
  const adventureStatsReadout = document.getElementById('adventureStatsReadout');
  const btnLevelSelectHelp = document.getElementById('btnLevelSelectHelp');
  const btnBackHomeFromSelect = document.getElementById('btnBackHomeFromSelect');
  const btnAskReset = document.getElementById('btnAskReset');
  const resetConfirmBox = document.getElementById('resetConfirmBox');
  const btnConfirmReset = document.getElementById('btnConfirmReset');
  const btnCancelReset = document.getElementById('btnCancelReset');



  const gameOverlay = document.getElementById('gameOverlay');
  const overlayBadge = document.getElementById('overlayBadge');
  const overlayTitle = document.getElementById('overlayTitle');
  const overlayDesc = document.getElementById('overlayDesc');
  const overlayLegend = document.getElementById('overlayLegend');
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
  const btnLevelSelectSettings = document.getElementById('btnLevelSelectSettings');
  const settingsModal = document.getElementById('settingsModal');
  const settingsSubtitle = document.getElementById('settingsSubtitle');
  const settingsGameActions = document.getElementById('settingsGameActions');
  const settingsMenuFooter = document.getElementById('settingsMenuFooter');
  const btnCloseSettings = document.getElementById('btnCloseSettings');
  const btnOkSettings = document.getElementById('btnOkSettings');
  const btnTestSfx = document.getElementById('btnTestSfx');
  const btnResetAudio = document.getElementById('btnResetAudio');
  const btnSettingsHelp = document.getElementById('btnSettingsHelp');
  const btnSettingsResume = document.getElementById('btnSettingsResume');
  const btnSettingsRestart = document.getElementById('btnSettingsRestart');
  const btnSettingsLevelSelect = document.getElementById('btnSettingsLevelSelect');
  const btnSettingsHome = document.getElementById('btnSettingsHome');
  const sliderMaster = document.getElementById('sliderMaster');
  const sliderBgm = document.getElementById('sliderBgm');
  const sliderSfx = document.getElementById('sliderSfx');
  const valMaster = document.getElementById('valMaster');
  const valBgm = document.getElementById('valBgm');
  const valSfx = document.getElementById('valSfx');
  const helpModal = document.getElementById('helpModal');
  const btnCloseHelp = document.getElementById('btnCloseHelp');
  const btnOkHelp = document.getElementById('btnOkHelp');

  const toastBanner = document.getElementById('toastBanner');
  const toastText = document.getElementById('toastText');
  const btnCloseToast = document.getElementById('btnCloseToast');

  const ctrlFaceLeft = document.getElementById('ctrlFaceLeft');
  const ctrlFaceRight = document.getElementById('ctrlFaceRight');
  const mobileTouchControls = document.getElementById('mobileTouchControls');
  const desktopFacingHint = document.getElementById('desktopFacingHint');

  let progress = loadProgress();

  function showToast(msg) {
    toastText.textContent = msg;
    toastBanner.classList.remove('hidden');
  }

  function hideToast() {
    toastBanner.classList.add('hidden');
  }

  function detectDeviceUI() {
    const isTouch = window.matchMedia('(pointer: coarse)').matches ||
      ('ontouchstart' in window) ||
      window.innerWidth < 768;
    mobileTouchControls.classList.toggle('hidden', !isTouch);
    desktopFacingHint.classList.toggle('hidden', isTouch);
    return isTouch;
  }

  // --- Inisialisasi Modul Audio ---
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

      if (game && game.state.mode === 'tutorial') {
        if (zone === 'glide') {
          whistleTestBar.style.width = '58%';
          whistleTestBar.className = 'h-full bg-gradient-to-r from-sky-400 to-emerald-400 rounded-full transition-all duration-100';
          whistleTestStatus.textContent = 'Siulan Normal (Meluncur)';
          whistleTestStatus.className = 'text-[11px] font-semibold text-emerald-300';
        } else if (zone === 'lift') {
          whistleTestBar.style.width = '100%';
          whistleTestBar.className = 'h-full bg-gradient-to-r from-indigo-400 to-sky-300 rounded-full transition-all duration-100';
          whistleTestStatus.textContent = 'Siulan Tinggi (Melayang)';
          whistleTestStatus.className = 'text-[11px] font-semibold text-indigo-300';
        } else if (audioEngine.state.micActive) {
          whistleTestBar.style.width = '8%';
          whistleTestBar.className = 'h-full bg-white/20 rounded-full transition-all duration-150';
          whistleTestStatus.textContent = 'Mic aktif — coba bersiul...';
          whistleTestStatus.className = 'text-[11px] text-slate-300';
        }
      }
    }
  });

  // --- Inisialisasi Modul Logika Game ---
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
        hudShrineWrap.classList.toggle('hidden', !isAdv);
        hudShrinesProgress.textContent = `0/${info.totalShrines}`;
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
        if (source === 'malam') {
          shadowDot.className = 'w-2 h-2 rounded-full bg-sky-300';
          shadowStatusText.textContent = 'Malam Hari • Bebas Jelajah';
        } else if (source === 'none') {
          shadowDot.className = 'w-2 h-2 rounded-full bg-amber-400';
          shadowStatusText.textContent = 'Terkena Sinar Matahari';
        } else if (source === 'awan') {
          shadowDot.className = 'w-2 h-2 rounded-full bg-sky-400';
          shadowStatusText.textContent = 'Teduh: Bayangan Awan';
        } else {
          shadowDot.className = 'w-2 h-2 rounded-full bg-emerald-400';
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
      onShrineLit(label, litCount, totalShrines) {
        hudShrinesProgress.textContent = `${litCount}/${totalShrines}`;
        showToast(`${label} menyala! (${litCount}/${totalShrines} Monumen Bulan ditemukan)`);
      },
      onChallengeComplete(type, meta) {
        showOverlay(type, meta);
      },
      onGameOver() {
        showOverlay('gameover');
      }
    }
  });

  // --- UI Helpers ---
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
      `<span class="px-2.5 py-1 rounded-full border ${ok ? 'border-amber-400/50 bg-amber-500/15 text-amber-200' : 'border-white/10 bg-white/5 text-slate-400'}">${ok ? '&#10003;' : '&times;'} ${label}</span>`;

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
    whistleTestBox.classList.toggle('hidden', type !== 'tutorial');

    if (type === 'tutorial') {
      overlayBadge.textContent = 'Petunjuk Bermain';
      overlayTitle.textContent = 'Cara Memainkan Kage Whistle';
      overlayDesc.innerHTML = game.state.pendingPlayType === 'adventure'
        ? 'Jelajahi <strong>Rimba Malam</strong> yang luas tanpa bahaya sinar matahari. Kumpulkan 12 Gema Malam dan nyalakan 3 Monumen Bulan sesuka hatimu!'
        : 'Pandu roh bayangan menuju <strong>Portal Hutan</strong> di ujung kanan. Matahari, pohon peneduh, dan awan bergerak otomatis—tunggu bayangan awan melintas sebelum menyeberang.';
      overlayLegend.classList.remove('hidden');
      btnStartMic.textContent = 'Mulai & Aktifkan Mikrofon';
      btnStartStage.textContent = 'Mulai Tanpa Mic';
      if (audioEngine.state.micActive) {
        btnTestMicInline.classList.add('hidden');
        whistleTestStatus.textContent = 'Mic aktif — coba bersiul...';
      } else {
        btnTestMicInline.classList.remove('hidden');
        whistleTestStatus.textContent = 'Aktifkan mic untuk tes';
        whistleTestBar.style.width = '0%';
      }
    } else if (type === 'level_clear' && meta) {
      overlayBadge.textContent = meta.isNewBest ? 'Hutan Terlewati • Rekor Baru!' : 'Hutan Terlewati';
      overlayTitle.textContent = 'Portal Rimba Tercapai!';
      renderStarResult(meta);
      overlayDesc.innerHTML = `Skor level: <strong>${meta.finalScore}</strong>. Level berikutnya kini sudah terbuka dan progres tersimpan otomatis.`;
      overlayLegend.classList.add('hidden');
      btnStartMic.textContent = 'Lanjut Level Berikutnya';
      btnStartStage.textContent = 'Pilih Level';
    } else if (type === 'gameover') {
      overlayBadge.textContent = 'Energi Bayangan Habis';
      overlayTitle.textContent = 'Terpapar Sinar Matahari';
      overlayDesc.innerHTML = 'Berteduhlah di bawah <strong>bayangan pohon</strong> dan tunggu <strong>bayangan awan</strong> melintas sebelum bersiul menyeberangi celah terang.';
      overlayLegend.classList.add('hidden');
      btnStartMic.textContent = 'Coba Lagi';
      btnStartStage.textContent = 'Pilih Level';
    } else if (type === 'victory' && meta) {
      overlayBadge.textContent = meta.isNewBest ? 'Semua Level Selesai • Rekor Baru!' : 'Semua Level Selesai';
      overlayTitle.textContent = 'Penjelajah Rimba Bayangan!';
      renderStarResult(meta);
      overlayDesc.innerHTML = `Selamat! Kamu menuntaskan seluruh 6 level Mission <strong>Kage Whistle</strong> dengan skor <strong>${meta.finalScore}</strong>. Coba juga Mode Adventure (Malam Hari)!`;
      overlayLegend.classList.add('hidden');
      btnStartMic.textContent = 'Ulang Level Ini';
      btnStartStage.textContent = 'Pilih Level';
    }
  }

  function hideOverlay() {
    gameOverlay.classList.add('hidden');
  }

  function renderLevelSelect() {
    let totalStars = 0;
    progress.levels.forEach(lv => { totalStars += lv.stars; });
    const starsStr = `${totalStars} / ${LEVELS.length * 3}`;
    totalStarsReadout.textContent = starsStr;
    missionStarsReadout.textContent = starsStr;
    lobbyAdventureOrbs.textContent = `${progress.adventure.bestOrbs}/${ADVENTURE_WORLD.orbs.length}`;
    adventureStatsReadout.textContent = `Mode bebas tanpa matahari • Gema ${progress.adventure.bestOrbs}/${ADVENTURE_WORLD.orbs.length} • Monumen ${progress.adventure.shrinesLit}/${ADVENTURE_WORLD.shrines.length}`;

    levelCardsGrid.innerHTML = '';
    LEVELS.forEach((tpl, idx) => {
      const data = progress.levels[idx];
      const unlocked = data.unlocked;
      const card = document.createElement('button');
      card.type = 'button';
      card.disabled = !unlocked;
      card.className = unlocked
        ? 'text-left rounded-2xl p-3.5 border border-white/15 bg-white/5 hover:bg-white/10 hover:border-emerald-400/50 transition flex flex-col justify-between gap-2.5 cursor-pointer'
        : 'text-left rounded-2xl p-3.5 border border-white/10 bg-slate-900/50 opacity-55 cursor-not-allowed flex flex-col justify-between gap-2.5';

      const starsHtml = [1, 2, 3].map(n =>
        `<span class="${n <= data.stars ? 'star-lit' : 'star-dim'}">&#9733;</span>`
      ).join('');

      card.innerHTML = `
        <div>
          <div class="flex items-center justify-between mb-1">
            <span class="text-[10px] font-semibold uppercase tracking-wider ${unlocked ? 'text-emerald-300' : 'text-slate-500'}">Level ${idx + 1}</span>
            <span class="text-xs tracking-widest">${unlocked ? starsHtml : '&#128274;'}</span>
          </div>
          <div class="text-sm font-bold text-white mb-0.5">${tpl.shortName}</div>
          <div class="text-[10px] text-slate-400">&le; ${tpl.parTime} dtk • ${tpl.orbs.length} Gema</div>
        </div>
        <div class="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-slate-300">
          <span>Skor: ${data.bestScore}</span>
          <span>${formatTime(data.bestTime)}</span>
        </div>
      `;

      if (unlocked) {
        card.addEventListener('click', () => {
          audioEngine.ensureSfxCtx();
          audioEngine.sfxEnter();
          missionModal.classList.add('hidden');
          lobbyScreen.classList.add('hidden');
          inGameHud.classList.remove('hidden');
          game.state.pendingPlayType = 'challenge';
          game.state.pendingLevelIdx = idx;
          game.loadChallengeLevel(idx);
          if (!progress.hasSeenTutorial) showOverlay('tutorial');
          else game.state.mode = 'playing';
        });
      }
      levelCardsGrid.appendChild(card);
    });
  }

  function openLevelSelect() {
    hideOverlay();
    hideToast();
    settingsModal.classList.add('hidden');
    missionModal.classList.add('hidden');
    homeScreen.classList.add('hidden');
    loadingScreen.classList.add('hidden');
    inGameHud.classList.add('hidden');
    resetConfirmBox.classList.add('hidden');
    resetConfirmBox.classList.remove('flex');
    btnAskReset.classList.remove('hidden');
    game.state.mode = 'level_select';
    renderLevelSelect();
    lobbyScreen.classList.remove('hidden');
  }



  function triggerEnterFromHome() {
    if (game.state.mode !== 'home') return;
    audioEngine.ensureSfxCtx();
    audioEngine.initAmbience();
    audioEngine.sfxEnter();
    game.state.mode = 'loading';
    homeScreen.classList.add('hidden');
    loadingScreen.classList.remove('hidden');

    const steps = [
      { pct: 32, text: 'Menyiapkan rimba bayangan...' },
      { pct: 68, text: 'Menyelaraskan sinar matahari, awan & bulan...' },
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
          openLevelSelect();
        }, 260);
      }
    }, 320);
  }

  // --- Event Listeners ---
  homeScreen.addEventListener('click', triggerEnterFromHome);

  btnModeMission.addEventListener('click', () => {
    audioEngine.ensureSfxCtx();
    audioEngine.sfxEnter();
    renderLevelSelect();
    lobbyScreen.classList.add('hidden');
    missionModal.classList.remove('hidden');
  });

  btnCloseMission.addEventListener('click', () => {
    missionModal.classList.add('hidden');
    lobbyScreen.classList.remove('hidden');
  });

  btnModeSoon1.addEventListener('click', () => {
    showToast('Mode Baru sedang disiapkan untuk pembaruan berikutnya!');
  });

  btnModeSoon2.addEventListener('click', () => {
    showToast('Tantangan Ekstra akan segera hadir di versi selanjutnya!');
  });

  btnPlayAdventure.addEventListener('click', () => {
    audioEngine.ensureSfxCtx();
    audioEngine.initAmbience();
    audioEngine.sfxEnter();
    missionModal.classList.add('hidden');
    lobbyScreen.classList.add('hidden');
    inGameHud.classList.remove('hidden');
    game.state.pendingPlayType = 'adventure';
    game.loadAdventureWorld();
    if (!progress.hasSeenTutorial) showOverlay('tutorial');
    else game.state.mode = 'playing';
  });

  btnLevelSelectHelp.addEventListener('click', () => helpModal.classList.remove('hidden'));
  btnBackHomeFromSelect.addEventListener('click', () => {
    missionModal.classList.add('hidden');
    lobbyScreen.classList.add('hidden');
    game.loadChallengeLevel(0);
    game.state.mode = 'home';
    homeScreen.classList.remove('hidden');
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
    const fresh = createDefaultProgress();
    progress.hasSeenTutorial = fresh.hasSeenTutorial;
    progress.levels = fresh.levels;
    progress.adventure = fresh.adventure;
    saveProgress(progress);
    resetConfirmBox.classList.add('hidden');
    resetConfirmBox.classList.remove('flex');
    btnAskReset.classList.remove('hidden');
    renderLevelSelect();
    showToast('Progres permainan berhasil direset.');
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
    if (game.state.mode === 'tutorial') {
      progress.hasSeenTutorial = true;
      saveProgress(progress);
      await audioEngine.startMicrophone();
      if (game.state.pendingPlayType === 'adventure') game.loadAdventureWorld();
      else game.loadChallengeLevel(game.state.pendingLevelIdx);
      game.state.mode = 'playing';
      hideOverlay();
    } else if (game.state.mode === 'level_clear') {
      game.loadChallengeLevel(game.state.levelIdx + 1);
      game.state.mode = 'playing';
      hideOverlay();
    } else if (game.state.mode === 'gameover' || game.state.mode === 'victory') {
      game.loadChallengeLevel(game.state.levelIdx);
      game.state.mode = 'playing';
      hideOverlay();
    }
  });

  btnStartStage.addEventListener('click', () => {
    audioEngine.ensureSfxCtx();
    if (game.state.mode === 'tutorial') {
      progress.hasSeenTutorial = true;
      saveProgress(progress);
      if (game.state.pendingPlayType === 'adventure') game.loadAdventureWorld();
      else game.loadChallengeLevel(game.state.pendingLevelIdx);
      game.state.mode = 'playing';
      hideOverlay();
    } else {
      openLevelSelect();
    }
  });

  btnToggleMic.addEventListener('click', async () => {
    if (audioEngine.state.micActive) audioEngine.stopMicrophone();
    else await audioEngine.startMicrophone();
  });

  // --- Audio Settings Logic ---
  function syncAudioSettingsUI() {
    const s = progress.settings || { master: 1.0, bgm: 0.8, sfx: 1.0 };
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

  let pausedBySettings = false;

  function openSettingsModal() {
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

  sliderMaster.addEventListener('input', onVolumeInput);
  sliderBgm.addEventListener('input', onVolumeInput);
  sliderSfx.addEventListener('input', onVolumeInput);

  btnSettings.addEventListener('click', openSettingsModal);
  btnSettingsMobile.addEventListener('click', openSettingsModal);
  btnLevelSelectSettings.addEventListener('click', openSettingsModal);
  btnCloseSettings.addEventListener('click', closeSettingsModal);
  btnOkSettings.addEventListener('click', closeSettingsModal);
  btnSettingsResume.addEventListener('click', closeSettingsModal);
  btnSettingsRestart.addEventListener('click', () => {
    pausedBySettings = false;
    settingsModal.classList.add('hidden');
    audioEngine.ensureSfxCtx();
    if (game.state.playType === 'adventure') game.loadAdventureWorld();
    else game.loadChallengeLevel(game.state.levelIdx);
    game.state.mode = 'playing';
  });
  btnSettingsLevelSelect.addEventListener('click', () => {
    pausedBySettings = false;
    openLevelSelect();
  });
  btnSettingsHome.addEventListener('click', () => {
    pausedBySettings = false;
    settingsModal.classList.add('hidden');
    inGameHud.classList.add('hidden');
    game.loadChallengeLevel(0);
    game.state.mode = 'home';
    homeScreen.classList.remove('hidden');
  });
  btnSettingsHelp.addEventListener('click', () => helpModal.classList.remove('hidden'));
  btnTestSfx.addEventListener('click', () => {
    audioEngine.ensureSfxCtx();
    audioEngine.sfxOrb();
  });
  btnResetAudio.addEventListener('click', () => {
    progress.settings = { master: 1.0, bgm: 0.8, sfx: 1.0 };
    saveProgress(progress);
    syncAudioSettingsUI();
    audioEngine.sfxEnter();
  });
  btnCloseHelp.addEventListener('click', () => helpModal.classList.add('hidden'));
  btnOkHelp.addEventListener('click', () => helpModal.classList.add('hidden'));
  btnCloseToast.addEventListener('click', hideToast);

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
      if (!helpModal.classList.contains('hidden')) {
        helpModal.classList.add('hidden');
        return;
      }
      if (game.state.mode === 'playing') openSettingsModal();
      else if (game.state.mode === 'paused') closeSettingsModal();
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
  game.loadChallengeLevel(0);
  game.state.mode = 'home';
  handleResize();
  game.startLoop();
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
