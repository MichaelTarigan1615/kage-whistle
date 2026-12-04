// js/levels.js — 6 Level Mode Survival (Pagi Lv 1-3 & Siang Lv 4-6) + Generator Dunia Endless Malam (Adventure)

export const WORLD_H = 720;
export const GROUND_Y = 648;

export const LEVELS = [
  // === ZONA PAGI (Level 1 - 3): Kabut pagi, matahari fajar lembut, pengurangan energi lebih lambat ===
  {
    id: 0,
    timeOfDay: 'morning',
    zoneLabel: 'Pagi',
    drainRate: 16,
    shortName: 'Fajar Rimba',
    name: 'Level 1 • Fajar Rimba',
    worldW: 1440,
    parTime: 30,
    guideTip: 'Kabut fajar menyelimuti hutan. Sinar matahari pagi masih lembut sehingga energi bayangan berkurang lebih lambat.',
    skyTop: '#0b2538',
    skyMid: '#1f4b61',
    skyBot: '#467478',
    mistColor: 'rgba(209, 250, 229, 0.16)',
    sunColor: '#fef9c3',
    sunBaseAngle: -0.20,
    sunSwingAmp: 0.07,
    sunSwingSpeed: 0.22,
    start: { x: 105, y: 616 },
    portal: { x: 1345, y: 584, r: 34 },
    trees: [
      { x: 110, canopyY: 365, rx: 92, ry: 64, trunkW: 24, seed: 1 },
      { x: 435, canopyY: 335, rx: 88, ry: 60, trunkW: 22, seed: 2 },
      { x: 780, canopyY: 350, rx: 90, ry: 62, trunkW: 24, seed: 3 },
      { x: 1110, canopyY: 325, rx: 84, ry: 58, trunkW: 22, seed: 4 },
      { x: 1340, canopyY: 345, rx: 92, ry: 64, trunkW: 24, seed: 5 }
    ],
    clouds: [
      { x: 180, y: 118, rx: 104, ry: 30, speed: 38 },
      { x: 700, y: 146, rx: 116, ry: 32, speed: 32 },
      { x: 1200, y: 110, rx: 98, ry: 28, speed: 42 }
    ],
    rocks: [
      { x: 585, y: GROUND_Y - 58, w: 64, h: 58 },
      { x: 935, y: GROUND_Y - 66, w: 68, h: 66 }
    ],
    orbs: [
      { x: 270, y: 530 },
      { x: 617, y: 488 },
      { x: 969, y: 482 },
      { x: 1225, y: 530 }
    ]
  },
  {
    id: 1,
    timeOfDay: 'morning',
    zoneLabel: 'Pagi',
    drainRate: 17,
    shortName: 'Kabut Pagi',
    name: 'Level 2 • Kabut Pagi',
    worldW: 1560,
    parTime: 36,
    guideTip: 'Jarak antar-pohon mulai melebar. Manfaatkan bayangan awan pagi yang melintas untuk menyeberangi celah kabut.',
    skyTop: '#0d293d',
    skyMid: '#24546b',
    skyBot: '#538282',
    mistColor: 'rgba(207, 250, 254, 0.18)',
    sunColor: '#fef08a',
    sunBaseAngle: 0.14,
    sunSwingAmp: 0.12,
    sunSwingSpeed: 0.27,
    start: { x: 98, y: 616 },
    portal: { x: 1465, y: 485, r: 34 },
    trees: [
      { x: 102, canopyY: 370, rx: 86, ry: 58, trunkW: 22, seed: 6 },
      { x: 535, canopyY: 325, rx: 82, ry: 56, trunkW: 20, seed: 7 },
      { x: 985, canopyY: 340, rx: 82, ry: 56, trunkW: 20, seed: 8 },
      { x: 1445, canopyY: 315, rx: 84, ry: 58, trunkW: 22, seed: 9 }
    ],
    clouds: [
      { x: 150, y: 112, rx: 114, ry: 32, speed: 48 },
      { x: 640, y: 142, rx: 124, ry: 34, speed: 42 },
      { x: 1120, y: 120, rx: 110, ry: 30, speed: 52 }
    ],
    rocks: [
      { x: 300, y: GROUND_Y - 74, w: 68, h: 74 },
      { x: 745, y: GROUND_Y - 86, w: 72, h: 86 },
      { x: 1210, y: GROUND_Y - 80, w: 70, h: 80 }
    ],
    orbs: [
      { x: 334, y: 472 },
      { x: 535, y: 520 },
      { x: 781, y: 454 },
      { x: 985, y: 512 },
      { x: 1245, y: 458 }
    ]
  },
  {
    id: 2,
    timeOfDay: 'morning',
    zoneLabel: 'Pagi',
    drainRate: 18,
    shortName: 'Lembah Embun',
    name: 'Level 3 • Lembah Embun',
    worldW: 1680,
    parTime: 44,
    guideTip: 'Tahap terakhir zona Pagi. Bebatuan lebih tinggi—gunakan siulan tinggi untuk melayang sambil menjaga ritme awan.',
    skyTop: '#102e42',
    skyMid: '#2a5f73',
    skyBot: '#5f8f88',
    mistColor: 'rgba(224, 242, 254, 0.17)',
    sunColor: '#fde68a',
    sunBaseAngle: -0.18,
    sunSwingAmp: 0.16,
    sunSwingSpeed: 0.32,
    start: { x: 94, y: 616 },
    portal: { x: 1585, y: 410, r: 34 },
    trees: [
      { x: 98, canopyY: 375, rx: 80, ry: 56, trunkW: 20, seed: 10 },
      { x: 520, canopyY: 345, rx: 74, ry: 52, trunkW: 18, seed: 11 },
      { x: 1010, canopyY: 330, rx: 76, ry: 54, trunkW: 18, seed: 12 },
      { x: 1495, canopyY: 320, rx: 78, ry: 54, trunkW: 20, seed: 13 }
    ],
    clouds: [
      { x: 120, y: 108, rx: 112, ry: 30, speed: 56 },
      { x: 650, y: 138, rx: 120, ry: 34, speed: 48 },
      { x: 1180, y: 116, rx: 114, ry: 32, speed: 54 }
    ],
    rocks: [
      { x: 285, y: GROUND_Y - 82, w: 66, h: 82 },
      { x: 745, y: GROUND_Y - 98, w: 72, h: 98 },
      { x: 1230, y: GROUND_Y - 94, w: 72, h: 94 }
    ],
    orbs: [
      { x: 318, y: 465 },
      { x: 520, y: 528 },
      { x: 781, y: 440 },
      { x: 1010, y: 495 },
      { x: 1266, y: 432 },
      { x: 1495, y: 448 }
    ]
  },

  // === ZONA SIANG (Level 4 - 6): Matahari terik menyengat, pengurangan energi bayangan jauh lebih cepat ===
  {
    id: 3,
    timeOfDay: 'noon',
    zoneLabel: 'Siang',
    drainRate: 33,
    shortName: 'Padang Terik',
    name: 'Level 4 • Padang Terik',
    worldW: 1920,
    parTime: 56,
    guideTip: 'Peringatan Siang Hari! Matahari sedang terik—energi bayangan berkurang hampir 2x lebih cepat saat terkena cahaya.',
    skyTop: '#0f2c4c',
    skyMid: '#1f5278',
    skyBot: '#577b7c',
    mistColor: 'rgba(254, 240, 138, 0.10)',
    sunColor: '#fde047',
    sunBaseAngle: 0.12,
    sunSwingAmp: 0.20,
    sunSwingSpeed: 0.40,
    start: { x: 96, y: 616 },
    portal: { x: 1825, y: 365, r: 34 },
    trees: [
      { x: 105, canopyY: 365, rx: 78, ry: 56, trunkW: 20, seed: 14 },
      { x: 510, canopyY: 330, rx: 70, ry: 50, trunkW: 18, seed: 15 },
      { x: 965, canopyY: 345, rx: 68, ry: 50, trunkW: 18, seed: 16 },
      { x: 1410, canopyY: 315, rx: 70, ry: 50, trunkW: 18, seed: 17 },
      { x: 1815, canopyY: 300, rx: 76, ry: 54, trunkW: 20, seed: 18 }
    ],
    clouds: [
      { x: 120, y: 104, rx: 114, ry: 32, speed: 68 },
      { x: 640, y: 136, rx: 122, ry: 34, speed: 62 },
      { x: 1160, y: 112, rx: 110, ry: 30, speed: 72 },
      { x: 1660, y: 144, rx: 118, ry: 32, speed: 65 }
    ],
    rocks: [
      { x: 290, y: GROUND_Y - 86, w: 68, h: 86 },
      { x: 720, y: GROUND_Y - 108, w: 74, h: 108 },
      { x: 1170, y: GROUND_Y - 114, w: 76, h: 114 },
      { x: 1595, y: GROUND_Y - 100, w: 72, h: 100 }
    ],
    orbs: [
      { x: 324, y: 455 },
      { x: 510, y: 510 },
      { x: 757, y: 425 },
      { x: 965, y: 495 },
      { x: 1208, y: 410 },
      { x: 1410, y: 470 },
      { x: 1631, y: 425 }
    ]
  },
  {
    id: 4,
    timeOfDay: 'noon',
    zoneLabel: 'Siang',
    drainRate: 36,
    shortName: 'Cahaya Tengah Hari',
    name: 'Level 5 • Cahaya Tengah Hari',
    worldW: 2160,
    parTime: 68,
    guideTip: 'Panas tengah hari sangat menyengat! Jangan berlama-lama di area terbuka—bergeraklah serempak mengikuti koridor awan.',
    skyTop: '#123154',
    skyMid: '#245c82',
    skyBot: '#65857e',
    mistColor: 'rgba(253, 224, 71, 0.12)',
    sunColor: '#facc15',
    sunBaseAngle: -0.10,
    sunSwingAmp: 0.24,
    sunSwingSpeed: 0.45,
    start: { x: 96, y: 616 },
    portal: { x: 2065, y: 310, r: 34 },
    trees: [
      { x: 105, canopyY: 375, rx: 74, ry: 54, trunkW: 20, seed: 19 },
      { x: 545, canopyY: 340, rx: 66, ry: 48, trunkW: 18, seed: 20 },
      { x: 1040, canopyY: 320, rx: 66, ry: 48, trunkW: 18, seed: 21 },
      { x: 1545, canopyY: 335, rx: 66, ry: 48, trunkW: 18, seed: 22 },
      { x: 2045, canopyY: 270, rx: 76, ry: 54, trunkW: 20, seed: 23 }
    ],
    clouds: [
      { x: 140, y: 98, rx: 112, ry: 30, speed: 78 },
      { x: 660, y: 132, rx: 120, ry: 34, speed: 70 },
      { x: 1200, y: 108, rx: 116, ry: 32, speed: 82 },
      { x: 1740, y: 140, rx: 110, ry: 30, speed: 74 }
    ],
    rocks: [
      { x: 305, y: GROUND_Y - 96, w: 70, h: 96 },
      { x: 775, y: GROUND_Y - 120, w: 76, h: 120 },
      { x: 1275, y: GROUND_Y - 126, w: 78, h: 126 },
      { x: 1785, y: GROUND_Y - 118, w: 74, h: 118 }
    ],
    orbs: [
      { x: 340, y: 435 },
      { x: 545, y: 505 },
      { x: 813, y: 398 },
      { x: 1040, y: 475 },
      { x: 1314, y: 385 },
      { x: 1545, y: 485 },
      { x: 1822, y: 395 },
      { x: 1960, y: 350 }
    ]
  },
  {
    id: 5,
    timeOfDay: 'noon',
    zoneLabel: 'Siang',
    drainRate: 39,
    shortName: 'Teras Mentari',
    name: 'Level 6 • Teras Mentari',
    worldW: 2400,
    parTime: 78,
    guideTip: 'Ujian puncak Siang Hari! Sinar matahari paling terik dan awan melaju cepat—sinkronkan arah pandang dan siulan tinggi.',
    skyTop: '#143459',
    skyMid: '#2a6487',
    skyBot: '#738d7e',
    mistColor: 'rgba(254, 240, 138, 0.14)',
    sunColor: '#fde047',
    sunBaseAngle: 0.16,
    sunSwingAmp: 0.26,
    sunSwingSpeed: 0.50,
    start: { x: 96, y: 616 },
    portal: { x: 2305, y: 285, r: 34 },
    trees: [
      { x: 105, canopyY: 375, rx: 74, ry: 54, trunkW: 20, seed: 24 },
      { x: 560, canopyY: 335, rx: 64, ry: 48, trunkW: 18, seed: 25 },
      { x: 1030, canopyY: 315, rx: 64, ry: 48, trunkW: 18, seed: 26 },
      { x: 1510, canopyY: 330, rx: 64, ry: 48, trunkW: 18, seed: 27 },
      { x: 1960, canopyY: 300, rx: 66, ry: 48, trunkW: 18, seed: 28 },
      { x: 2295, canopyY: 260, rx: 76, ry: 54, trunkW: 20, seed: 29 }
    ],
    clouds: [
      { x: 120, y: 96, rx: 108, ry: 30, speed: 84 },
      { x: 640, y: 128, rx: 118, ry: 32, speed: 76 },
      { x: 1180, y: 104, rx: 112, ry: 30, speed: 88 },
      { x: 1720, y: 136, rx: 116, ry: 32, speed: 80 },
      { x: 2180, y: 108, rx: 106, ry: 30, speed: 86 }
    ],
    rocks: [
      { x: 310, y: GROUND_Y - 98, w: 70, h: 98 },
      { x: 785, y: GROUND_Y - 122, w: 76, h: 122 },
      { x: 1255, y: GROUND_Y - 130, w: 78, h: 130 },
      { x: 1725, y: GROUND_Y - 124, w: 74, h: 124 },
      { x: 2115, y: GROUND_Y - 114, w: 72, h: 114 }
    ],
    orbs: [
      { x: 345, y: 430 },
      { x: 560, y: 500 },
      { x: 823, y: 392 },
      { x: 1030, y: 470 },
      { x: 1294, y: 378 },
      { x: 1510, y: 480 },
      { x: 1762, y: 390 },
      { x: 1960, y: 455 },
      { x: 2151, y: 365 }
    ]
  }
];

// Mode Adventure (Malam Hari): Endless procedural world tanpa batas & tanpa objektif
export const ADVENTURE_CONFIG = {
  id: 'adventure',
  timeOfDay: 'night',
  isNight: true,
  isEndless: true,
  shortName: 'Rimba Malam',
  name: 'Adventure • Rimba Malam',
  chunkW: 960,
  skyTop: '#030814',
  skyMid: '#0a182d',
  skyBot: '#132a3c',
  mistColor: 'rgba(125, 211, 252, 0.08)',
  moonColor: '#e2e8f0',
  start: { x: 140, y: 610 }
};

function seededRand(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// Deterministic chunk generator for endless night exploration (works for negative & positive chunkIdx)
export function generateAdventureChunk(chunkIdx) {
  const w = ADVENTURE_CONFIG.chunkW;
  const x0 = chunkIdx * w;
  const trees = [];
  const rocks = [];

  // 2-3 lush trees per 960px chunk
  const treeOffsets = [150, 490, 810];
  treeOffsets.forEach((off, i) => {
    const r1 = seededRand(chunkIdx * 17 + i * 3 + 1);
    const r2 = seededRand(chunkIdx * 17 + i * 3 + 2);
    trees.push({
      x: x0 + off + (r1 - 0.5) * 90,
      canopyY: 300 + r2 * 75,
      rx: 84 + r1 * 22,
      ry: 56 + r2 * 14,
      trunkW: 20 + Math.round(r1 * 6),
      seed: chunkIdx * 10 + i
    });
  });

  // 2 mossy rocks per chunk (skip near spawn x=140 so player spawns cleanly)
  const rockOffsets = [310, 670];
  rockOffsets.forEach((off, i) => {
    const r1 = seededRand(chunkIdx * 29 + i * 5 + 7);
    const r2 = seededRand(chunkIdx * 29 + i * 5 + 11);
    const rx = x0 + off + (r1 - 0.5) * 60;
    if (chunkIdx === 0 && Math.abs(rx - 140) < 120) return;
    const rh = 56 + Math.round(r2 * 56);
    rocks.push({
      x: rx,
      y: GROUND_Y - rh,
      w: 62 + Math.round(r1 * 18),
      h: rh
    });
  });

  return { chunkIdx, trees, rocks };
}

export function createFireflies(worldW) {
  const count = Math.round((worldW / 1440) * 28);
  return Array.from({ length: count }, (_, i) => ({
    x: (i * 73) % worldW,
    y: 240 + ((i * 47) % 380),
    phase: i * 0.65,
    speed: 10 + (i % 5) * 3.5
  }));
}

export function createGrassBlades(worldW) {
  const count = Math.round((worldW / 1440) * 110);
  return Array.from({ length: count }, (_, i) => ({
    x: (i / count) * worldW + (i % 3) * 4,
    h: 10 + (i % 5) * 4,
    phase: i * 0.35
  }));
}

export function createMorningFog(worldW) {
  const count = Math.max(5, Math.round((worldW / 1440) * 7));
  return Array.from({ length: count }, (_, i) => ({
    x: (i / count) * worldW,
    y: GROUND_Y - 36 - (i % 3) * 34,
    rx: 150 + (i % 4) * 42,
    ry: 24 + (i % 3) * 8,
    speed: 16 + (i % 4) * 6,
    alpha: 0.14 + (i % 3) * 0.04
  }));
}
