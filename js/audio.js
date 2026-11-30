// js/audio.js — Deteksi Siulan Web Audio API (FFT + Anti-Teriakan), SFX Prosedural & Ambien Hutan Adaptif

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
    activeZone: 'none', // 'none' | 'glide' | 'lift'
    sfxMuted: false
  };

  const ambience = {
    initialized: false,
    masterGain: null,
    windGain: null,
    windFilter: null,
    padGain: null,
    sunGain: null,
    sunFilter: null,
    isPlaying: false,
    isNight: false,
    wildlifeTimer: null,
    nextBirdAt: 0,
    nextCricketAt: 0,
    nextOwlAt: 0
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
    ensureSfxCtx();
    if (!audio.sfxCtx) return;
    const now = audio.sfxCtx.currentTime;
    const osc = audio.sfxCtx.createOscillator();
    const gain = audio.sfxCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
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

  function sfxShrine() {
    [392.0, 587.33, 783.99].forEach((f, i) => {
      setTimeout(() => playTone(f, 0.35, 'sine', 0.07), i * 110);
    });
  }

  function sfxWin() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => playTone(f, 0.28, 'triangle', 0.07), i * 85);
    });
  }

  function sfxFail() {
    playTone(220, 0.35, 'sawtooth', 0.06, 110);
  }

  // --- Adaptive Procedural Forest Ambience ---
  function initAmbience() {
    if (ambience.initialized) return;
    ensureSfxCtx();
    const actx = audio.sfxCtx;
    if (!actx) return;

    const master = actx.createGain();
    master.gain.value = 0.0001;
    master.connect(actx.destination);

    // Layer 1: Gentle Forest Wind
    const bufLen = actx.sampleRate * 3;
    const noiseBuf = actx.createBuffer(1, bufLen, actx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufLen; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.025 * white) / 1.025;
      lastOut = data[i];
      data[i] *= 2.8;
    }
    const windSrc = actx.createBufferSource();
    windSrc.buffer = noiseBuf;
    windSrc.loop = true;

    const windFilter = actx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 440;
    windFilter.Q.value = 1.4;

    const windLfo = actx.createOscillator();
    const windLfoGain = actx.createGain();
    windLfo.frequency.value = 0.14;
    windLfoGain.gain.value = 140;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windFilter.frequency);

    const windGain = actx.createGain();
    windGain.gain.value = 0.055;
    windSrc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);

    // Layer 2: Calm Forest Pad (G3 + D4)
    const padGain = actx.createGain();
    padGain.gain.value = 0.018;
    const padFilter = actx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 620;
    padFilter.connect(padGain);
    padGain.connect(master);

    const padOsc1 = actx.createOscillator();
    const padOsc2 = actx.createOscillator();
    padOsc1.type = 'sine';
    padOsc2.type = 'sine';
    padOsc1.frequency.value = 196.0;
    padOsc2.frequency.value = 293.66;
    padOsc1.connect(padFilter);
    padOsc2.connect(padFilter);

    // Layer 3: Sunlight Tension Hum (Challenge Mode only)
    const sunFilter = actx.createBiquadFilter();
    sunFilter.type = 'lowpass';
    sunFilter.frequency.value = 340;
    const sunGain = actx.createGain();
    sunGain.gain.value = 0.0001;
    sunFilter.connect(sunGain);
    sunGain.connect(master);

    const sunOsc1 = actx.createOscillator();
    const sunOsc2 = actx.createOscillator();
    sunOsc1.type = 'triangle';
    sunOsc2.type = 'sawtooth';
    sunOsc1.frequency.value = 146.83;
    sunOsc2.frequency.value = 221.5;
    sunOsc1.connect(sunFilter);
    sunOsc2.connect(sunFilter);

    windSrc.start();
    windLfo.start();
    padOsc1.start();
    padOsc2.start();
    sunOsc1.start();
    sunOsc2.start();

    ambience.masterGain = master;
    ambience.windGain = windGain;
    ambience.windFilter = windFilter;
    ambience.padGain = padGain;
    ambience.sunGain = sunGain;
    ambience.sunFilter = sunFilter;
    ambience.initialized = true;
    startWildlifeLoop();
  }

  // --- Procedural Forest Wildlife (Day: Bird Chirps | Night: Crickets & Owl Hoots) ---
  function triggerBirdChirp() {
    if (!ambience.initialized || !audio.sfxCtx || audio.sfxMuted) return;
    const actx = audio.sfxCtx;
    const now = actx.currentTime;
    const notes = 2 + Math.floor(Math.random() * 2); // 2-3 chirps per call
    const baseFreq = 2500 + Math.random() * 1100;

    for (let i = 0; i < notes; i++) {
      const t0 = now + i * (0.11 + Math.random() * 0.04);
      const dur = 0.075 + Math.random() * 0.04;
      const osc = actx.createOscillator();
      const gain = actx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * (0.95 + Math.random() * 0.12), t0);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * (1.28 + Math.random() * 0.16), t0 + dur * 0.55);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.88, t0 + dur);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.022, t0 + dur * 0.25);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      osc.connect(gain);
      gain.connect(ambience.masterGain);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    }
  }

  function triggerCricketChirp() {
    if (!ambience.initialized || !audio.sfxCtx || audio.sfxMuted) return;
    const actx = audio.sfxCtx;
    const now = actx.currentTime;
    const pulses = 3 + Math.floor(Math.random() * 2); // 3-4 rapid cricket pulses
    const carrierFreq = 4150 + Math.random() * 380;

    for (let i = 0; i < pulses; i++) {
      const t0 = now + i * 0.055;
      const dur = 0.036;
      const osc = actx.createOscillator();
      const gain = actx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(carrierFreq, t0);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.013, t0 + 0.008);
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
    // Classic two-part gentle forest owl hoot ("hoo... hooo")
    const calls = [
      { delay: 0, dur: 0.34, fStart: 430, fEnd: 385, vol: 0.028 },
      { delay: 0.52, dur: 0.58, fStart: 405, fEnd: 350, vol: 0.032 }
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
      filter.frequency.value = 680;

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(c.vol, t0 + c.dur * 0.25);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + c.dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ambience.masterGain);
      osc.start(t0);
      osc.stop(t0 + c.dur + 0.04);
    }
  }

  function startWildlifeLoop() {
    if (ambience.wildlifeTimer) return;
    const nowMs = performance.now();
    ambience.nextBirdAt = nowMs + 1400;
    ambience.nextCricketAt = nowMs + 900;
    ambience.nextOwlAt = nowMs + 3200;

    ambience.wildlifeTimer = setInterval(() => {
      if (!ambience.isPlaying || audio.sfxMuted) return;
      const t = performance.now();
      if (!ambience.isNight) {
        if (t >= ambience.nextBirdAt) {
          triggerBirdChirp();
          ambience.nextBirdAt = t + 2400 + Math.random() * 3400;
        }
      } else {
        if (t >= ambience.nextCricketAt) {
          triggerCricketChirp();
          ambience.nextCricketAt = t + 900 + Math.random() * 1400;
        }
        if (t >= ambience.nextOwlAt) {
          triggerOwlHoot();
          ambience.nextOwlAt = t + 6500 + Math.random() * 6000;
        }
      }
    }, 300);
  }

  function updateAmbience(isPlaying, isNight, shadowSource, energy) {
    ambience.isPlaying = Boolean(isPlaying);
    ambience.isNight = Boolean(isNight);
    if (!ambience.initialized || !audio.sfxCtx) return;
    const now = audio.sfxCtx.currentTime;
    const shouldPlay = !audio.sfxMuted && isPlaying;
    ambience.masterGain.gain.setTargetAtTime(shouldPlay ? 1.0 : 0.0001, now, 0.2);
    if (!shouldPlay) return;

    if (isNight) {
      // Mode Adventure (Malam): angin malam lembut + jangkrik + burung hantu
      ambience.windFilter.frequency.setTargetAtTime(310, now, 0.35);
      ambience.windGain.gain.setTargetAtTime(0.042, now, 0.3);
      ambience.padGain.gain.setTargetAtTime(0.020, now, 0.3);
      ambience.sunGain.gain.setTargetAtTime(0.0001, now, 0.25);
      return;
    }

    // Mode Tantangan (Bermatahari): angin meniup pepohonan + kicauan burung
    const exposed = shadowSource === 'none';
    const critical = energy < 30;
    ambience.windFilter.frequency.setTargetAtTime(exposed ? 380 : 520, now, 0.3);
    ambience.windGain.gain.setTargetAtTime(exposed ? 0.032 : 0.072, now, 0.25);
    ambience.padGain.gain.setTargetAtTime(exposed ? 0.006 : 0.018, now, 0.25);
    ambience.sunGain.gain.setTargetAtTime(exposed ? (critical ? 0.050 : 0.030) : 0.0001, now, 0.2);
    ambience.sunFilter.frequency.setTargetAtTime(critical ? 760 : (exposed ? 480 : 280), now, 0.22);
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
        audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: false }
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

  // --- FFT + Harmonic Rejection Whistle Detector (Pure Browser Web Audio API) ---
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

    // Penolakan harmonik ke-2 (2*f0): teriakan memiliki harmonik atas kuat, siulan hampir murni sinus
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

  function updateAudioAnalysis() {
    if (!audio.micActive || !audio.analyser || !audio.ctx) {
      audio.activeZone = 'none';
      return 'none';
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
    toggleMute() {
      audio.sfxMuted = !audio.sfxMuted;
      return audio.sfxMuted;
    },
    sfxEnter,
    sfxOrb,
    sfxShrine,
    sfxWin,
    sfxFail
  };
}
