// js/audio.js — Deteksi Siulan FFT + 3 Backsound Hutan Berbeda (Pagi, Siang, Malam Tanpa Angin + Lolongan Serigala)

export function createAudioEngine({ onMicStatusChange, onWhistleZoneChange, onToast }) {
  const audio = {
    ctx: null,
    sfxCtx: null,
    micActive: false,
    stream: null,
    analyser: null,
    timeBuffer: null,
    freqBuffer: null,
    ambientRms: 0.012,
    noiseFloor: 0.022,
    minPurity: 0.42,
    pitchHz: 0,
    smoothPitch: 0,
    validFrames: 0,
    missFrames: 0,
    lastCandidateHz: 0,
    activeZone: 'none',
    babyMode: false,
    sfxMuted: false,
    volumes: {
      master: 1.0,
      bgm: 0.85,
      sfx: 1.0
    }
  };

  const ambience = {
    initialized: false,
    masterGain: null,
    windGain: null,
    windFilter: null,
    leavesGain: null,
    active: false,
    timeOfDay: 'morning', // 'morning' | 'noon' | 'night'
    wildlifeTimer: null,
    nextMorningBirdAt: 0,
    nextNoonBirdAt: 0,
    nextCicadaAt: 0,
    nextCricketAt: 0,
    nextOwlAt: 0,
    nextWolfAt: 0
  };

  // --- Synthesized SFX ---
  function ensureSfxCtx() {
    if (!audio.sfxCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) audio.sfxCtx = new AudioCtx();
    }
    if (audio.sfxCtx && audio.sfxCtx.state === 'suspended') {
      audio.sfxCtx.resume().catch(() => {});
    }
  }

  function playTone(freq, duration, type = 'sine', gainVal = 0.08, slideTo = null) {
    if (audio.sfxMuted) return;
    const effGain = gainVal * audio.volumes.master * audio.volumes.sfx;
    if (effGain <= 0.0005) return;
    ensureSfxCtx();
    if (!audio.sfxCtx) return;
    const now = audio.sfxCtx.currentTime;
    const osc = audio.sfxCtx.createOscillator();
    const gain = audio.sfxCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    gain.gain.setValueAtTime(effGain, now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + duration);
    osc.connect(gain);
    gain.connect(audio.sfxCtx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  function sfxEnter() {
    playTone(440, 0.2, 'sine', 0.06, 659.25);
  }

  function sfxOrb() {
    playTone(587.33, 0.14, 'triangle', 0.08, 880);
    setTimeout(() => playTone(880, 0.16, 'sine', 0.06, 1174.66), 70);
  }

  function sfxWin() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => playTone(f, 0.28, 'triangle', 0.07), i * 85);
    });
  }

  function sfxFail() {
    playTone(220, 0.35, 'sawtooth', 0.06, 110);
  }

  function sfxHurt() {
    playTone(190, 0.16, 'sawtooth', 0.075);
    setTimeout(() => playTone(125, 0.22, 'triangle', 0.08), 85);
  }

  function sfxLife() {
    playTone(587.33, 0.11, 'sine', 0.07);
    setTimeout(() => playTone(783.99, 0.12, 'sine', 0.07), 80);
    setTimeout(() => playTone(1174.66, 0.22, 'triangle', 0.075), 165);
  }

  function sfxBounce(isSpring = false) {
    if (isSpring) {
      playTone(440, 0.12, 'sine', 0.065, 880);
      setTimeout(() => playTone(783.99, 0.18, 'triangle', 0.06, 1318.5), 55);
    } else {
      playTone(320, 0.11, 'sine', 0.055, 520);
    }
  }

  function sfxShoot() {
    playTone(680, 0.065, 'triangle', 0.035, 980);
  }

  function sfxBossHit() {
    playTone(210, 0.08, 'square', 0.04, 130);
  }

  function sfxBossBeam() {
    playTone(165, 0.32, 'sawtooth', 0.055, 92);
  }

  // --- 3 Distinct Forest Soundscapes (Pagi, Siang, Malam) ---
  function initAmbience() {
    if (ambience.initialized) return;
    ensureSfxCtx();
    const actx = audio.sfxCtx;
    if (!actx) return;

    const master = actx.createGain();
    master.gain.value = 0.0001;
    master.connect(actx.destination);

    // Filtered pink/brown noise for VERY soft daytime breeze (reduced wind volume; 0 at night)
    const bufLen = actx.sampleRate * 4;
    const noiseBuf = actx.createBuffer(1, bufLen, actx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufLen; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.015) * 1.25;
    }

    const windSrc = actx.createBufferSource();
    windSrc.buffer = noiseBuf;
    windSrc.loop = true;

    const windFilter = actx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 460;
    windFilter.Q.value = 0.95;

    const windLfo = actx.createOscillator();
    const windLfoGain = actx.createGain();
    windLfo.frequency.value = 0.14;
    windLfoGain.gain.value = 130;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windFilter.frequency);

    const windGain = actx.createGain();
    windGain.gain.value = 0.055; // Gentle, reduced wind
    windSrc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);

    const leavesSrc = actx.createBufferSource();
    leavesSrc.buffer = noiseBuf;
    leavesSrc.loop = true;

    const leavesFilter = actx.createBiquadFilter();
    leavesFilter.type = 'bandpass';
    leavesFilter.frequency.value = 1600;
    leavesFilter.Q.value = 0.8;

    const leavesGain = actx.createGain();
    leavesGain.gain.value = 0.022; // Very soft leaves rustle
    leavesSrc.connect(leavesFilter);
    leavesFilter.connect(leavesGain);
    leavesGain.connect(master);

    windSrc.start();
    windLfo.start();
    leavesSrc.start();

    ambience.masterGain = master;
    ambience.windGain = windGain;
    ambience.windFilter = windFilter;
    ambience.leavesGain = leavesGain;
    ambience.initialized = true;
    startWildlifeLoop();
  }

  // --- MORNING BIRDS: High-canopy dawn songbirds (3650-4550 Hz, strictly ABOVE 2800 Hz whistle band) ---
  function triggerMorningBird() {
    if (!ambience.initialized || !audio.sfxCtx || audio.sfxMuted) return;
    const actx = audio.sfxCtx;
    const now = actx.currentTime;
    const pattern = Math.floor(Math.random() * 3);
    // Keep strictly >= 3650 Hz so speaker playback never enters the 580-2800 Hz whistle detector
    const baseFreq = 3700 + Math.random() * 750;
    const hp = actx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 3350;
    hp.connect(ambience.masterGain);

    if (pattern === 0) {
      [1.0, 1.14, 1.26].forEach((mult, i) => {
        const t0 = now + i * 0.085;
        const dur = 0.072;
        const osc = actx.createOscillator();
        const gain = actx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(baseFreq * mult * 0.98, t0);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * mult * 1.15, t0 + dur * 0.65);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * mult * 0.99, t0 + dur);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.095, t0 + dur * 0.22);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(gain);
        gain.connect(hp);
        osc.start(t0);
        osc.stop(t0 + dur + 0.02);
      });
    } else if (pattern === 1) {
      for (let i = 0; i < 2; i++) {
        const t0 = now + i * 0.115;
        const dur = 0.085;
        const osc = actx.createOscillator();
        const gain = actx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(baseFreq * 1.04, t0);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.32, t0 + dur * 0.45);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.98, t0 + dur);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.088, t0 + dur * 0.2);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(gain);
        gain.connect(hp);
        osc.start(t0);
        osc.stop(t0 + dur + 0.02);
      }
    } else {
      for (let i = 0; i < 2; i++) {
        const t0 = now + i * 0.145;
        const dur = 0.075;
        const osc = actx.createOscillator();
        const gain = actx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(baseFreq * 0.98, t0);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.24, t0 + dur);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.09, t0 + dur * 0.25);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(gain);
        gain.connect(hp);
        osc.start(t0);
        osc.stop(t0 + dur + 0.02);
      }
    }
  }

  // --- NOON SOUND: Midday Cicada/Tonggeret Shimmer + Distinct Lower Midday Forest Bird ---
  function triggerNoonCicada() {
    if (!ambience.initialized || !audio.sfxCtx || audio.sfxMuted) return;
    const actx = audio.sfxCtx;
    const now = actx.currentTime;
    const dur = 1.15 + Math.random() * 0.65;
    const osc = actx.createOscillator();
    const am = actx.createOscillator();
    const amGain = actx.createGain();
    const filter = actx.createBiquadFilter();
    const gain = actx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.value = 5100 + Math.random() * 450;

    filter.type = 'bandpass';
    filter.frequency.value = 5300;
    filter.Q.value = 3.2;

    am.frequency.value = 26 + Math.random() * 8;
    amGain.gain.value = 0.032;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.068, now + 0.22);
    gain.gain.setValueAtTime(0.062, now + dur - 0.28);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    am.connect(amGain);
    amGain.connect(gain.gain);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ambience.masterGain);

    osc.start(now);
    am.start(now);
    osc.stop(now + dur + 0.04);
    am.stop(now + dur + 0.04);
  }

  function triggerNoonBird() {
    if (!ambience.initialized || !audio.sfxCtx || audio.sfxMuted) return;
    const actx = audio.sfxCtx;
    const now = actx.currentTime;
    // Warm midday jungle dove ("tekukur / ku-uu") strictly BELOW 580 Hz whistle floor
    const calls = [
      { delay: 0.0, dur: 0.18, f1: 465, f2: 410, vol: 0.115 },
      { delay: 0.25, dur: 0.26, f1: 420, f2: 350, vol: 0.11 }
    ];
    for (const c of calls) {
      const t0 = now + c.delay;
      const osc = actx.createOscillator();
      const lp = actx.createBiquadFilter();
      const gain = actx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(c.f1, t0);
      osc.frequency.exponentialRampToValueAtTime(c.f2, t0 + c.dur);
      lp.type = 'lowpass';
      lp.frequency.value = 520;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(c.vol, t0 + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + c.dur);
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(ambience.masterGain);
      osc.start(t0);
      osc.stop(t0 + c.dur + 0.03);
    }
  }

  // --- NIGHT SOUND (Zero Wind): Loud Crickets + Frequent Owl Hoots + Occasional Wolf Howl ---
  function triggerCricketChirp() {
    if (!ambience.initialized || !audio.sfxCtx || audio.sfxMuted) return;
    const actx = audio.sfxCtx;
    const now = actx.currentTime;
    const pulses = 4 + Math.floor(Math.random() * 2);
    const carrierFreq = 4180 + Math.random() * 340;

    for (let i = 0; i < pulses; i++) {
      const t0 = now + i * 0.050;
      const dur = 0.036;
      const osc = actx.createOscillator();
      const gain = actx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(carrierFreq, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.095, t0 + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(ambience.masterGain);
      osc.start(t0);
      osc.stop(t0 + dur + 0.01);
    }
  }

  function triggerOwlHoot() {
    if (!ambience.initialized || !audio.sfxCtx || audio.sfxMuted) return;
    const actx = audio.sfxCtx;
    const now = actx.currentTime;
    const calls = [
      { delay: 0.00, dur: 0.34, fStart: 455, fEnd: 400, vol: 0.21 },
      { delay: 0.48, dur: 0.22, fStart: 440, fEnd: 410, vol: 0.18 },
      { delay: 0.76, dur: 0.62, fStart: 425, fEnd: 355, vol: 0.23 }
    ];
    for (const c of calls) {
      const t0 = now + c.delay;
      const osc = actx.createOscillator();
      const filter = actx.createBiquadFilter();
      const gain = actx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(c.fStart, t0);
      osc.frequency.exponentialRampToValueAtTime(c.fEnd, t0 + c.dur);
      filter.type = 'lowpass';
      filter.frequency.value = 760;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(c.vol, t0 + c.dur * 0.20);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + c.dur);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ambience.masterGain);
      osc.start(t0);
      osc.stop(t0 + c.dur + 0.04);
    }
  }

  function triggerWolfHowl() {
    if (!ambience.initialized || !audio.sfxCtx || audio.sfxMuted) return;
    const actx = audio.sfxCtx;
    const now = actx.currentTime;
    const dur = 2.45;

    // Distant nocturnal wolf howl: layered triangle + sine with smooth rising-and-falling pitch contour
    const osc1 = actx.createOscillator();
    const osc2 = actx.createOscillator();
    const vib = actx.createOscillator();
    const vibGain = actx.createGain();
    const filter = actx.createBiquadFilter();
    const gain = actx.createGain();

    osc1.type = 'triangle';
    osc2.type = 'sine';
    const base = 285 + Math.random() * 35;

    // Pitch contour: low start -> rise to peak howl -> sustain -> fall softly
    [osc1, osc2].forEach((o, idx) => {
      const mult = idx === 0 ? 1.0 : 2.005;
      o.frequency.setValueAtTime(base * 0.85 * mult, now);
      o.frequency.exponentialRampToValueAtTime(base * 1.48 * mult, now + 0.65);
      o.frequency.exponentialRampToValueAtTime(base * 1.38 * mult, now + 1.45);
      o.frequency.exponentialRampToValueAtTime(base * 0.90 * mult, now + dur);
    });

    vib.frequency.value = 4.6;
    vibGain.gain.value = 5.5;
    vib.connect(vibGain);
    vibGain.connect(osc1.frequency);

    filter.type = 'bandpass';
    filter.frequency.value = 540;
    filter.Q.value = 1.8;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.55);
    gain.gain.setValueAtTime(0.16, now + 1.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    const osc2Gain = actx.createGain();
    osc2Gain.gain.value = 0.35;

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(gain);
    gain.connect(ambience.masterGain);

    osc1.start(now);
    osc2.start(now);
    vib.start(now);
    osc1.stop(now + dur + 0.08);
    osc2.stop(now + dur + 0.08);
    vib.stop(now + dur + 0.08);
  }

  function startWildlifeLoop() {
    if (ambience.wildlifeTimer) return;
    const nowMs = performance.now();
    ambience.nextMorningBirdAt = nowMs + 600;
    ambience.nextNoonBirdAt = nowMs + 1400;
    ambience.nextCicadaAt = nowMs + 700;
    ambience.nextCricketAt = nowMs + 500;
    ambience.nextOwlAt = nowMs + 1600;
    function triggerWaterDrop() {
      if (!ambience.initialized || !audio.sfxCtx || audio.sfxMuted) return;
      const actx = audio.sfxCtx;
      const now = actx.currentTime;
      const baseF = 880 + Math.random() * 520;
      const peakGain = 0.095 + Math.random() * 0.05;

      const osc = actx.createOscillator();
      const gain = actx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseF, now);
      osc.frequency.exponentialRampToValueAtTime(baseF * 1.72, now + 0.065);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      osc.connect(gain);
      gain.connect(ambience.masterGain);
      osc.start(now);
      osc.stop(now + 0.14);

      const echo = actx.createOscillator();
      const eGain = actx.createGain();
      echo.type = 'sine';
      echo.frequency.setValueAtTime(baseF * 0.98, now + 0.175);
      echo.frequency.exponentialRampToValueAtTime(baseF * 1.65, now + 0.235);
      eGain.gain.setValueAtTime(0.0001, now + 0.175);
      eGain.gain.linearRampToValueAtTime(peakGain * 0.4, now + 0.185);
      eGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
      echo.connect(eGain);
      eGain.connect(ambience.masterGain);
      echo.start(now + 0.175);
      echo.stop(now + 0.34);
    }

    function triggerBatSqueak() {
      if (!ambience.initialized || !audio.sfxCtx || audio.sfxMuted) return;
      const actx = audio.sfxCtx;
      const now = actx.currentTime;
      const chirps = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < chirps; i++) {
        const t0 = now + i * (0.075 + Math.random() * 0.035);
        const startF = 3150 + Math.random() * 900;
        const endF = startF * (0.68 + Math.random() * 0.1);
        const osc = actx.createOscillator();
        const gain = actx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(startF, t0);
        osc.frequency.exponentialRampToValueAtTime(endF, t0 + 0.048);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.062 + Math.random() * 0.03, t0 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.058);
        osc.connect(gain);
        gain.connect(ambience.masterGain);
        osc.start(t0);
        osc.stop(t0 + 0.065);
      }

      const dur = 0.26;
      const buf = actx.createBuffer(1, Math.floor(actx.sampleRate * dur), actx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) {
        const env = Math.sin((i / d.length) * Math.PI) * (0.55 + 0.45 * Math.sin(i * 0.018));
        d[i] = (Math.random() * 2 - 1) * env;
      }
      const src = actx.createBufferSource();
      src.buffer = buf;
      const bp = actx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(520, now);
      bp.Q.setValueAtTime(1.8, now);
      const wg = actx.createGain();
      wg.gain.setValueAtTime(0.05, now);
      src.connect(bp);
      bp.connect(wg);
      wg.connect(ambience.masterGain);
      src.start(now);
    }

    function triggerIceChime() {
      if (!ambience.initialized || !audio.sfxCtx || audio.sfxMuted) return;
      const actx = audio.sfxCtx;
      const now = actx.currentTime;
      const notes = [3135.96, 3520.0, 3951.07, 4186.01, 4698.63];
      const count = 1 + Math.floor(Math.random() * 2);
      for (let i = 0; i < count; i++) {
        const t0 = now + i * (0.22 + Math.random() * 0.18);
        const f = notes[Math.floor(Math.random() * notes.length)];
        const osc = actx.createOscillator();
        const overtone = actx.createOscillator();
        const g1 = actx.createGain();
        const g2 = actx.createGain();
        osc.type = 'sine';
        overtone.type = 'triangle';
        osc.frequency.setValueAtTime(f, t0);
        overtone.frequency.setValueAtTime(f * 2.0, t0);
        g1.gain.setValueAtTime(0.0001, t0);
        g1.gain.linearRampToValueAtTime(0.048, t0 + 0.015);
        g1.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.35);
        g2.gain.setValueAtTime(0.0001, t0);
        g2.gain.linearRampToValueAtTime(0.016, t0 + 0.012);
        g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.72);
        osc.connect(g1);
        g1.connect(ambience.masterGain);
        overtone.connect(g2);
        g2.connect(ambience.masterGain);
        osc.start(t0);
        overtone.start(t0);
        osc.stop(t0 + 1.4);
        overtone.stop(t0 + 0.76);
      }
    }

    function triggerSnowGust() {
      if (!ambience.initialized || !audio.sfxCtx || audio.sfxMuted) return;
      const actx = audio.sfxCtx;
      const now = actx.currentTime;
      const dur = 2.4 + Math.random() * 1.4;
      const buf = actx.createBuffer(1, Math.floor(actx.sampleRate * dur), actx.sampleRate);
      const d = buf.getChannelData(0);
      let lp = 0;
      for (let i = 0; i < d.length; i++) {
        const env = Math.sin((i / d.length) * Math.PI);
        lp = lp * 0.92 + (Math.random() * 2 - 1) * 0.08;
        d[i] = lp * env * 2.2;
      }
      const src = actx.createBufferSource();
      src.buffer = buf;
      const bp = actx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(520, now);
      bp.frequency.exponentialRampToValueAtTime(1180, now + dur * 0.48);
      bp.frequency.exponentialRampToValueAtTime(460, now + dur);
      bp.Q.value = 1.6;
      const g = actx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.11, now + dur * 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(bp);
      bp.connect(g);
      g.connect(ambience.masterGain);
      src.start(now);
    }

    ambience.nextWolfAt = nowMs + 7500;
    ambience.nextWaterDropAt = nowMs + 650;
    ambience.nextBatAt = nowMs + 1900;
    // --- 3 DISTINCT MODE REALM BOSS BACKSOUNDS (all filtered <= 530 Hz so whistle detector is never triggered) ---
    let heliosStep = 0;
    function triggerHeliosTheme() {
      if (!ambience.initialized || !audio.sfxCtx || audio.sfxMuted) return;
      const actx = audio.sfxCtx;
      const now = actx.currentTime;
      // Heroic Dawn Temple March: warm brassy fifths + steady war-drum thump
      const prog = [146.83, 174.61, 196.00, 220.00, 196.00, 164.81];
      const base = prog[heliosStep % prog.length];
      heliosStep++;

      // Warm brass horn chord (root + fifth)
      [1.0, 1.498].forEach((mult, idx) => {
        const osc = actx.createOscillator();
        const flt = actx.createBiquadFilter();
        const g = actx.createGain();
        osc.type = idx === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(base * mult, now);
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(340, now);
        flt.frequency.exponentialRampToValueAtTime(510, now + 0.22);
        flt.frequency.exponentialRampToValueAtTime(280, now + 0.95);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.068 : 0.052, now + 0.07);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.98);
        osc.connect(flt);
        flt.connect(g);
        g.connect(ambience.masterGain);
        osc.start(now);
        osc.stop(now + 1.02);
      });

      // Marching low temple drum beat (two pulses)
      [0, 0.48].forEach((delay, i) => {
        const t0 = now + delay;
        const kick = actx.createOscillator();
        const kg = actx.createGain();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(i === 0 ? 115 : 92, t0);
        kick.frequency.exponentialRampToValueAtTime(44, t0 + 0.16);
        kg.gain.setValueAtTime(0.0001, t0);
        kg.gain.linearRampToValueAtTime(i === 0 ? 0.14 : 0.09, t0 + 0.012);
        kg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.20);
        kick.connect(kg);
        kg.connect(ambience.masterGain);
        kick.start(t0);
        kick.stop(t0 + 0.22);
      });
    }

    let apolloStep = 0;
    function triggerApolloTheme() {
      if (!ambience.initialized || !audio.sfxCtx || audio.sfxMuted) return;
      const actx = audio.sfxCtx;
      const now = actx.currentTime;
      // Regal Celestial Mirror Garden: graceful rapid golden lyre arpeggios + tense twilight bass
      const motifs = [
        [246.94, 293.66, 369.99, 440.00], // Bm7 celestial
        [261.63, 329.63, 392.00, 493.88], // Cmaj7 shimmer
        [220.00, 261.63, 329.63, 440.00], // Am9
        [246.94, 311.13, 369.99, 466.16]  // B7 tension
      ];
      const notes = motifs[apolloStep % motifs.length];
      apolloStep++;

      // Warm twilight bass pad
      const pad = actx.createOscillator();
      const padFlt = actx.createBiquadFilter();
      const padG = actx.createGain();
      pad.type = 'triangle';
      pad.frequency.setValueAtTime(notes[0] * 0.5, now);
      padFlt.type = 'lowpass';
      padFlt.frequency.value = 320;
      padG.gain.setValueAtTime(0.0001, now);
      padG.gain.linearRampToValueAtTime(0.085, now + 0.12);
      padG.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);
      pad.connect(padFlt);
      padFlt.connect(padG);
      padG.connect(ambience.masterGain);
      pad.start(now);
      pad.stop(now + 1.08);

      // Plucked celestial lyre arpeggio (lowpass <= 520 Hz so zero leakage into whistle band)
      notes.forEach((f, i) => {
        const t0 = now + i * 0.16;
        const osc = actx.createOscillator();
        const flt = actx.createBiquadFilter();
        const g = actx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t0);
        flt.type = 'lowpass';
        flt.frequency.value = 515;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(0.082, t0 + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.42);
        osc.connect(flt);
        flt.connect(g);
        g.connect(ambience.masterGain);
        osc.start(t0);
        osc.stop(t0 + 0.45);
      });
    }

    let luminousStep = 0;
    function triggerLuminousTheme() {
      if (!ambience.initialized || !audio.sfxCtx || audio.sfxMuted) return;
      const actx = audio.sfxCtx;
      const now = actx.currentTime;
      luminousStep++;

      // 1. Ominous detuned abyssal tritone/minor-2nd dread swell (C2 + F#2 + C#3)
      const dreadChords = [
        [65.41, 92.50, 138.59],  // C2 + F#2 (tritone) + C#3 (minor 2nd clash)
        [61.74, 87.31, 130.81],  // B1 + F2 + C3
        [58.27, 82.41, 123.47]   // Bb1 + E2 + B2
      ];
      const chord = dreadChords[luminousStep % dreadChords.length];
      chord.forEach((f, idx) => {
        const osc = actx.createOscillator();
        const lfo = actx.createOscillator();
        const lfoG = actx.createGain();
        const flt = actx.createBiquadFilter();
        const g = actx.createGain();

        osc.type = idx === 0 ? 'sawtooth' : 'sawtooth';
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * 0.96, now + 1.55);

        // Unsettling slow pitch wobble
        lfo.frequency.value = 2.8 + idx * 1.1;
        lfoG.gain.value = 2.6;
        lfo.connect(lfoG);
        lfoG.connect(osc.frequency);

        flt.type = 'lowpass';
        flt.Q.value = 4.2;
        flt.frequency.setValueAtTime(140, now);
        flt.frequency.exponentialRampToValueAtTime(340, now + 0.65);
        flt.frequency.exponentialRampToValueAtTime(120, now + 1.6);

        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.088 : 0.055, now + 0.35);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);

        osc.connect(flt);
        flt.connect(g);
        g.connect(ambience.masterGain);
        osc.start(now);
        lfo.start(now);
        osc.stop(now + 1.7);
        lfo.stop(now + 1.7);
      });

      // 2. Heavy doom-heartbeat double sub-thud
      [0.0, 0.27].forEach((delay, i) => {
        const t0 = now + delay;
        const sub = actx.createOscillator();
        const sg = actx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(i === 0 ? 74 : 62, t0);
        sub.frequency.exponentialRampToValueAtTime(30, t0 + 0.24);
        sg.gain.setValueAtTime(0.0001, t0);
        sg.gain.linearRampToValueAtTime(i === 0 ? 0.20 : 0.14, t0 + 0.015);
        sg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
        sub.connect(sg);
        sg.connect(ambience.masterGain);
        sub.start(t0);
        sub.stop(t0 + 0.30);
      });

      // 3. Occasional eerie void groan (every 2nd cycle)
      if (luminousStep % 2 === 0) {
        const dur = 1.25;
        const buf = actx.createBuffer(1, Math.floor(actx.sampleRate * dur), actx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) {
          const env = Math.sin((i / d.length) * Math.PI);
          d[i] = (Math.random() * 2 - 1) * env * 0.9;
        }
        const src = actx.createBufferSource();
        src.buffer = buf;
        const bp = actx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.value = 6.5;
        bp.frequency.setValueAtTime(310, now + 0.2);
        bp.frequency.exponentialRampToValueAtTime(115, now + 0.2 + dur);
        const ng = actx.createGain();
        ng.gain.setValueAtTime(0.0001, now + 0.2);
        ng.gain.linearRampToValueAtTime(0.095, now + 0.55);
        ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.2 + dur);
        src.connect(bp);
        bp.connect(ng);
        ng.connect(ambience.masterGain);
        src.start(now + 0.2);
      }
    }

    ambience.nextIceChimeAt = nowMs + 900;
    ambience.nextSnowGustAt = nowMs + 2200;
    ambience.nextRealmPulseAt = nowMs + 400;

    ambience.wildlifeTimer = setInterval(() => {
      if (!ambience.active || audio.sfxMuted) return;
      const t = performance.now();
      if (ambience.timeOfDay === 'morning') {
        if (t >= ambience.nextMorningBirdAt) {
          triggerMorningBird();
          ambience.nextMorningBirdAt = t + 1300 + Math.random() * 1600;
        }
      } else if (ambience.timeOfDay === 'noon') {
        if (t >= ambience.nextCicadaAt) {
          triggerNoonCicada();
          ambience.nextCicadaAt = t + 1900 + Math.random() * 1500;
        }
        if (t >= ambience.nextNoonBirdAt) {
          triggerNoonBird();
          ambience.nextNoonBirdAt = t + 2600 + Math.random() * 2200;
        }
      } else if (ambience.timeOfDay === 'night') {
        if (t >= ambience.nextCricketAt) {
          triggerCricketChirp();
          ambience.nextCricketAt = t + 650 + Math.random() * 850;
        }
        if (t >= ambience.nextOwlAt) {
          triggerOwlHoot();
          ambience.nextOwlAt = t + 2600 + Math.random() * 2200; // More frequent owl hoots!
        }
        if (t >= ambience.nextWolfAt) {
          triggerWolfHowl();
          ambience.nextWolfAt = t + 10500 + Math.random() * 8500; // Occasional wolf howl
        }
      } else if (ambience.timeOfDay === 'cave') {
        if (t >= ambience.nextWaterDropAt) {
          triggerWaterDrop();
          ambience.nextWaterDropAt = t + 1050 + Math.random() * 1650;
        }
        if (t >= ambience.nextBatAt) {
          triggerBatSqueak();
          ambience.nextBatAt = t + 2600 + Math.random() * 2800;
        }
      } else if (ambience.timeOfDay === 'valley') {
        if (t >= ambience.nextIceChimeAt) {
          triggerIceChime();
          ambience.nextIceChimeAt = t + 2100 + Math.random() * 2200;
        }
        if (t >= ambience.nextSnowGustAt) {
          triggerSnowGust();
          ambience.nextSnowGustAt = t + 4200 + Math.random() * 3400;
        }
      } else if (ambience.timeOfDay === 'realm_helios' || ambience.timeOfDay === 'realm') {
        if (t >= ambience.nextRealmPulseAt) {
          triggerHeliosTheme();
          ambience.nextRealmPulseAt = t + 980;
        }
      } else if (ambience.timeOfDay === 'realm_apollo') {
        if (t >= ambience.nextRealmPulseAt) {
          triggerApolloTheme();
          ambience.nextRealmPulseAt = t + 860;
        }
      } else if (ambience.timeOfDay === 'realm_luminous') {
        if (t >= ambience.nextRealmPulseAt) {
          triggerLuminousTheme();
          ambience.nextRealmPulseAt = t + 1320;
        }
      }
    }, 220);
  }

  function updateAmbience(shouldRun, timeOfDay) {
    ambience.active = Boolean(shouldRun);
    if (timeOfDay) ambience.timeOfDay = timeOfDay;
    if (!ambience.initialized || !audio.sfxCtx) return;
    const now = audio.sfxCtx.currentTime;
    const bgmLevel = audio.volumes.master * audio.volumes.bgm;
    const playing = !audio.sfxMuted && ambience.active && bgmLevel > 0.001;
    ambience.masterGain.gain.setTargetAtTime(playing ? bgmLevel : 0.0001, now, 0.14);
    if (!playing) return;

    if (ambience.timeOfDay === 'night' || ambience.timeOfDay === 'cave') {
      // Malam hari (Adventure) & Gua (Cave): hilangkan angin hutan -> hanya satwa/tetesan air gua
      ambience.windGain.gain.setTargetAtTime(0.0001, now, 0.2);
      ambience.leavesGain.gain.setTargetAtTime(0.0001, now, 0.2);
    } else if (ambience.timeOfDay === 'valley') {
      // Lembah Salju (Valley): angin dingin pegunungan + dentingan kristal es + hembusan salju
      ambience.windFilter.frequency.setTargetAtTime(760, now, 0.35);
      ambience.windGain.gain.setTargetAtTime(0.072, now, 0.25);
      ambience.leavesGain.gain.setTargetAtTime(0.0001, now, 0.2);
    } else if (ambience.timeOfDay === 'realm_helios' || ambience.timeOfDay === 'realm') {
      // Helios: angin fajar hangat kuil marmer + mars heroik
      ambience.windFilter.frequency.setTargetAtTime(420, now, 0.35);
      ambience.windGain.gain.setTargetAtTime(0.048, now, 0.25);
      ambience.leavesGain.gain.setTargetAtTime(0.0001, now, 0.2);
    } else if (ambience.timeOfDay === 'realm_apollo') {
      // Apollo: hembusan langit senja tipis + arpeggio lira langit
      ambience.windFilter.frequency.setTargetAtTime(340, now, 0.35);
      ambience.windGain.gain.setTargetAtTime(0.036, now, 0.25);
      ambience.leavesGain.gain.setTargetAtTime(0.0001, now, 0.2);
    } else if (ambience.timeOfDay === 'realm_luminous') {
      // Luminous: gemuruh hampa gerhana sangat rendah & mencekam
      ambience.windFilter.frequency.setTargetAtTime(155, now, 0.35);
      ambience.windGain.gain.setTargetAtTime(0.095, now, 0.25);
      ambience.leavesGain.gain.setTargetAtTime(0.0001, now, 0.2);
    } else if (ambience.timeOfDay === 'noon') {
      // Siang hari: hembusan angin hangat tipis + tonggeret + burung siang
      ambience.windFilter.frequency.setTargetAtTime(620, now, 0.35);
      ambience.windGain.gain.setTargetAtTime(0.052, now, 0.25);
      ambience.leavesGain.gain.setTargetAtTime(0.024, now, 0.25);
    } else {
      // Pagi hari (Homescreen, Lobby, Survival Lv 1-3): angin sepoi tipis + kicauan burung pagi
      ambience.windFilter.frequency.setTargetAtTime(430, now, 0.35);
      ambience.windGain.gain.setTargetAtTime(0.048, now, 0.25);
      ambience.leavesGain.gain.setTargetAtTime(0.020, now, 0.25);
    }
  }

  // --- Microphone Capture ---
  async function startMicrophone() {
    ensureSfxCtx();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      onToast?.('Browser tidak mendukung akses mikrofon (pastikan dibuka melalui HTTPS).');
      return false;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false }
      });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      audio.ctx = new AudioCtx();
      const source = audio.ctx.createMediaStreamSource(stream);
      audio.analyser = audio.ctx.createAnalyser();
      audio.analyser.fftSize = 2048;
      audio.analyser.smoothingTimeConstant = 0.25;
      source.connect(audio.analyser);
      audio.timeBuffer = new Float32Array(audio.analyser.fftSize);
      audio.freqBuffer = new Float32Array(audio.analyser.frequencyBinCount);
      audio.stream = stream;
      audio.micActive = true;
      audio.ambientRms = 0.012;
      onMicStatusChange?.(true);
      return true;
    } catch (err) {
      audio.micActive = false;
      onMicStatusChange?.(false);
      onToast?.('Izinkan akses mikrofon di browser untuk menggerakkan karakter dengan siulan.');
      return false;
    }
  }

  function stopMicrophone() {
    if (audio.stream) {
      audio.stream.getTracks().forEach(t => t.stop());
      audio.stream = null;
    }
    if (audio.ctx) {
      audio.ctx.close().catch(() => {});
      audio.ctx = null;
    }
    audio.analyser = null;
    audio.micActive = false;
    audio.pitchHz = 0;
    audio.smoothPitch = 0;
    audio.validFrames = 0;
    audio.missFrames = 0;
    audio.activeZone = 'none';
    onMicStatusChange?.(false);
    onWhistleZoneChange?.('none');
  }

  // --- FFT + 2nd-Harmonic Whistle Detector ---
  function analyzeWhistleAuto() {
    audio.analyser.getFloatTimeDomainData(audio.timeBuffer);
    audio.analyser.getFloatFrequencyData(audio.freqBuffer);

    let sumSq = 0;
    for (let i = 0; i < audio.timeBuffer.length; i++) {
      sumSq += audio.timeBuffer[i] * audio.timeBuffer[i];
    }
    const rms = Math.sqrt(sumSq / audio.timeBuffer.length);

    const sampleRate = audio.ctx.sampleRate;
    const binHz = sampleRate / audio.analyser.fftSize;
    const freq = audio.freqBuffer;
    const maxBin = freq.length - 1;

    const voiceMinBin = Math.max(1, Math.floor(80 / binHz));
    const voiceMaxBin = Math.min(maxBin, Math.floor(500 / binHz));
    const whistleMinBin = Math.max(1, Math.floor(580 / binHz));
    const whistleMaxBin = Math.min(maxBin - 2, Math.floor(2800 / binHz));
    const totalMinBin = Math.max(1, Math.floor(100 / binHz));
    const totalMaxBin = Math.min(maxBin, Math.floor(4000 / binHz));

    let maxVoiceDb = -160;
    for (let b = voiceMinBin; b <= voiceMaxBin; b++) {
      if (freq[b] > maxVoiceDb) maxVoiceDb = freq[b];
    }

    let peakBin = whistleMinBin;
    let peakDb = -160;
    for (let b = whistleMinBin; b <= whistleMaxBin; b++) {
      if (freq[b] > peakDb) {
        peakDb = freq[b];
        peakBin = b;
      }
    }

    let totalPower = 0;
    let peakBandPower = 0;
    let dbSum = 0;
    let dbCount = 0;
    for (let b = totalMinBin; b <= totalMaxBin; b++) {
      const db = Math.max(-140, freq[b]);
      dbSum += db;
      dbCount++;
      const linPow = Math.pow(10, db / 10);
      totalPower += linPow;
      if (Math.abs(b - peakBin) <= 2) peakBandPower += linPow;
    }
    const purity = totalPower > 0 ? peakBandPower / totalPower : 0;
    const meanDb = dbCount > 0 ? dbSum / dbCount : -100;
    const prominenceDb = peakDb - meanDb;

    const h2Bin = Math.min(maxBin - 1, peakBin * 2);
    let h2Db = -160;
    for (let b = Math.max(1, h2Bin - 2); b <= Math.min(maxBin, h2Bin + 2); b++) {
      if (freq[b] > h2Db) h2Db = freq[b];
    }
    const harmonicMarginDb = peakDb - h2Db;

    const looksLikeWhistle =
      (peakDb - maxVoiceDb >= 15) &&
      (harmonicMarginDb >= 12) &&
      (prominenceDb >= 18) &&
      (purity >= audio.minPurity);

    if (!looksLikeWhistle) {
      const clampedRms = Math.min(rms, 0.06);
      audio.ambientRms = audio.ambientRms * 0.96 + clampedRms * 0.04;
      audio.noiseFloor = Math.max(0.014, Math.min(0.075, audio.ambientRms * 1.85 + 0.006));
      return { isWhistle: false, hz: 0 };
    }

    if (rms < audio.noiseFloor) return { isWhistle: false, hz: 0 };

    const prevDb = freq[peakBin - 1] || peakDb;
    const nextDb = freq[peakBin + 1] || peakDb;
    const denom = prevDb - 2 * peakDb + nextDb;
    const delta = Math.abs(denom) > 1e-6 ? 0.5 * (prevDb - nextDb) / denom : 0;
    const hz = (peakBin + Math.max(-0.5, Math.min(0.5, delta))) * binHz;

    return { isWhistle: true, hz };
  }

  function analyzeVoiceBabyMode() {
    audio.analyser.getFloatTimeDomainData(audio.timeBuffer);
    audio.analyser.getFloatFrequencyData(audio.freqBuffer);

    let sumSq = 0;
    for (let i = 0; i < audio.timeBuffer.length; i++) {
      sumSq += audio.timeBuffer[i] * audio.timeBuffer[i];
    }
    const rms = Math.sqrt(sumSq / audio.timeBuffer.length);

    const glideThresh = Math.max(0.018, Math.min(0.075, audio.ambientRms * 1.95 + 0.012));
    const liftThresh = Math.max(0.062, Math.min(0.16, glideThresh * 2.45 + 0.022));

    if (rms < glideThresh) {
      const clampedRms = Math.min(rms, 0.04);
      audio.ambientRms = audio.ambientRms * 0.96 + clampedRms * 0.04;
      return 'none';
    }

    // Check high-frequency voice energy (high hum/pitch) or louder voice for 'lift'
    const sampleRate = audio.ctx.sampleRate;
    const binHz = sampleRate / audio.analyser.fftSize;
    const freq = audio.freqBuffer;
    const maxBin = freq.length - 1;
    let peakBin = 1;
    let peakDb = -160;
    const minB = Math.max(1, Math.floor(110 / binHz));
    const maxB = Math.min(maxBin, Math.floor(1800 / binHz));
    for (let b = minB; b <= maxB; b++) {
      if (freq[b] > peakDb) {
        peakDb = freq[b];
        peakBin = b;
      }
    }
    // Reject pure high-frequency ambient chirps (> 3200 Hz) if human speech band is weaker
    const hiMinB = Math.min(maxBin, Math.floor(3200 / binHz));
    const hiMaxB = Math.min(maxBin, Math.floor(6000 / binHz));
    let hiPeakDb = -160;
    for (let b = hiMinB; b <= hiMaxB; b++) {
      if (freq[b] > hiPeakDb) hiPeakDb = freq[b];
    }
    if (hiPeakDb > peakDb + 3) return 'none';

    const peakHz = peakBin * binHz;
    if (rms >= liftThresh || (peakHz >= 540 && rms >= glideThresh * 1.25)) {
      return 'lift';
    }
    return 'glide';
  }

  function updateAudioAnalysis() {
    if (!audio.micActive || !audio.analyser || !audio.ctx) {
      audio.activeZone = 'none';
      return 'none';
    }

    if (audio.babyMode) {
      const vZone = analyzeVoiceBabyMode();
      if (vZone !== 'none') {
        audio.validFrames = Math.min(8, audio.validFrames + 1);
        audio.missFrames = 0;
        if (audio.validFrames >= 2) {
          audio.activeZone = vZone;
        }
      } else {
        audio.missFrames++;
        if (audio.missFrames >= 3) {
          audio.validFrames = 0;
          audio.activeZone = 'none';
        }
      }
      onWhistleZoneChange?.(audio.activeZone);
      return audio.activeZone;
    }

    const res = analyzeWhistleAuto();

    if (res.isWhistle) {
      if (audio.lastCandidateHz === 0 || Math.abs(res.hz - audio.lastCandidateHz) < 155) {
        audio.validFrames = Math.min(10, audio.validFrames + 1);
      } else {
        audio.validFrames = 1;
      }
      audio.lastCandidateHz = res.hz;
      audio.missFrames = 0;

      if (audio.validFrames >= 3) {
        audio.smoothPitch = audio.smoothPitch === 0 ? res.hz : audio.smoothPitch * 0.65 + res.hz * 0.35;
        audio.pitchHz = Math.round(audio.smoothPitch);
      }
    } else {
      audio.missFrames++;
      if (audio.missFrames >= 3) {
        audio.validFrames = 0;
        audio.lastCandidateHz = 0;
        audio.smoothPitch = 0;
        audio.pitchHz = 0;
      }
    }

    let nextZone = 'none';
    if (audio.pitchHz >= 580 && audio.pitchHz <= 1250) nextZone = 'glide';
    else if (audio.pitchHz > 1250) nextZone = 'lift';

    audio.activeZone = nextZone;
    onWhistleZoneChange?.(nextZone);
    return nextZone;
  }

  return {
    state: audio,
    ensureSfxCtx,
    initAmbience,
    updateAmbience,
    startMicrophone,
    stopMicrophone,
    updateAudioAnalysis,
    setVolumes(next) {
      if (typeof next.master === 'number') audio.volumes.master = Math.max(0, Math.min(1, next.master));
      if (typeof next.bgm === 'number') audio.volumes.bgm = Math.max(0, Math.min(1, next.bgm));
      if (typeof next.sfx === 'number') audio.volumes.sfx = Math.max(0, Math.min(1, next.sfx));
      if (ambience.initialized && audio.sfxCtx) {
        const now = audio.sfxCtx.currentTime;
        const bgmLevel = audio.volumes.master * audio.volumes.bgm;
        const playing = !audio.sfxMuted && ambience.active && bgmLevel > 0.001;
        ambience.masterGain.gain.setTargetAtTime(playing ? bgmLevel : 0.0001, now, 0.08);
      }
    },
    sfxEnter,
    sfxOrb,
    sfxWin,
    sfxFail,
    setBabyMode(enabled) {
      audio.babyMode = Boolean(enabled);
      audio.validFrames = 0;
      audio.missFrames = 0;
      audio.activeZone = 'none';
    },
    sfxHurt,
    sfxLife,
    sfxBounce,
    sfxShoot,
    sfxBossHit,
    sfxBossBeam
  };
}
