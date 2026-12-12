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
  name: 'Night • Rimba Malam',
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


// =========================================================
// MODE CAVE (v4.1): 6 Floor Gua Gelap Tanpa Skor & Tanpa Matahari
// Objektif: Capai Gerbang Keluar (Gauntlet Run) dengan 3 nyawa awal (+ nyawa acak > 3)
// =========================================================
export const CAVE_FLOORS = [
  {
    id: 1,
    name: 'Floor 1: Mulut Gua',
    shortName: 'Mulut Gua',
    isCave: true,
    timeOfDay: 'cave',
    worldW: 2200,
    pitfalls: [
      { x: 640, w: 190 },
      { x: 1320, w: 230 }
    ],
    movingPlatforms: [
      { x: 675, y: 585, w: 120, h: 22, axis: 'x', range: 55, speed: 1.25, phase: 0 },
      { x: 1370, y: 555, w: 125, h: 22, axis: 'x', range: 65, speed: 1.4, phase: 1.4 }
    ],
    updrafts: [
      { x: 1020, y: 310, w: 84, h: 338, force: 520 }
    ],
    bats: [
      { x: 960, y: 420, rangeX: 140, rangeY: 24, speed: 1.5, phase: 0, r: 20 },
      { x: 1710, y: 465, rangeX: 120, rangeY: 32, speed: 1.7, phase: 2.1, r: 20 }
    ],
    stalactites: [
      { x: 470, y: 56, w: 30, h: 66, triggerDist: 145, dropSpeed: 420, respawnDelay: 3.4 },
      { x: 1620, y: 56, w: 30, h: 68, triggerDist: 145, dropSpeed: 440, respawnDelay: 3.2 }
    ],
    crystals: [
      { x: 1125, y: GROUND_Y - 46, w: 46, h: 46, ceiling: false }
    ],
    rocks: [
      { x: 320, y: GROUND_Y - 72, w: 68, h: 72 },
      { x: 1840, y: GROUND_Y - 96, w: 72, h: 96 }
    ],
    extraLifeSpots: [
      { x: 1062, y: 345 },
      { x: 1740, y: 365 }
    ],
    portal: { x: 2080, y: GROUND_Y - 58, r: 44 },
    guide: {
      zoneLabel: 'Gua Gelap • Tanpa Cahaya Matahari',
      winCondition: 'Tembus rintangan gua dan capai Gerbang Keluar di ujung Floor 1.',
      hazardNote: 'Mulai dengan 3 nyawa (bisa bertambah > 3 dari nyawa acak). Manfaatkan platform batu bergerak & arus udara untuk melewati jurang dan kelelawar.'
    }
  },
  {
    id: 2,
    name: 'Floor 2: Lorong Tetesan',
    shortName: 'Lorong Tetesan',
    isCave: true,
    timeOfDay: 'cave',
    worldW: 2450,
    pitfalls: [
      { x: 520, w: 220 },
      { x: 1120, w: 250 },
      { x: 1760, w: 240 }
    ],
    movingPlatforms: [
      { x: 565, y: 580, w: 120, h: 22, axis: 'x', range: 60, speed: 1.45, phase: 0.3 },
      { x: 1185, y: 515, w: 118, h: 22, axis: 'y', range: 70, speed: 1.35, phase: 1.1 },
      { x: 1815, y: 565, w: 120, h: 22, axis: 'x', range: 65, speed: 1.6, phase: 2.2 }
    ],
    updrafts: [
      { x: 870, y: 280, w: 86, h: 368, force: 540 },
      { x: 1545, y: 290, w: 86, h: 358, force: 540 }
    ],
    bats: [
      { x: 820, y: 380, rangeX: 155, rangeY: 30, speed: 1.75, phase: 0.4, r: 20 },
      { x: 1480, y: 450, rangeX: 140, rangeY: 36, speed: 1.9, phase: 1.9, r: 20 },
      { x: 2070, y: 430, rangeX: 110, rangeY: 28, speed: 1.85, phase: 3.1, r: 20 }
    ],
    stalactites: [
      { x: 420, y: 56, w: 30, h: 68, triggerDist: 150, dropSpeed: 450, respawnDelay: 3.0 },
      { x: 1015, y: 56, w: 32, h: 72, triggerDist: 150, dropSpeed: 460, respawnDelay: 3.0 },
      { x: 1680, y: 56, w: 32, h: 70, triggerDist: 155, dropSpeed: 470, respawnDelay: 2.9 }
    ],
    crystals: [
      { x: 780, y: GROUND_Y - 48, w: 48, h: 48, ceiling: false },
      { x: 1435, y: GROUND_Y - 52, w: 50, h: 52, ceiling: false }
    ],
    rocks: [
      { x: 955, y: GROUND_Y - 86, w: 64, h: 86 },
      { x: 2050, y: GROUND_Y - 104, w: 68, h: 104 }
    ],
    extraLifeSpots: [
      { x: 912, y: 310 },
      { x: 1588, y: 325 }
    ],
    portal: { x: 2330, y: GROUND_Y - 58, r: 44 },
    guide: {
      zoneLabel: 'Floor 2 • Lorong Stalaktit Aktif',
      winCondition: 'Capai Gerbang Keluar di ujung Floor 2 tanpa kehabisan nyawa.',
      hazardNote: 'Waspadai stalaktit yang bergetar sebelum jatuh serta platform naik-turun di atas jurang tengah.'
    }
  },
  {
    id: 3,
    name: 'Floor 3: Sarang Kelelawar',
    shortName: 'Sarang Kelelawar',
    isCave: true,
    timeOfDay: 'cave',
    worldW: 2700,
    pitfalls: [
      { x: 480, w: 230 },
      { x: 1090, w: 270 },
      { x: 1750, w: 270 }
    ],
    movingPlatforms: [
      { x: 530, y: 560, w: 115, h: 22, axis: 'x', range: 65, speed: 1.65, phase: 0 },
      { x: 1165, y: 525, w: 115, h: 22, axis: 'x', range: 80, speed: 1.7, phase: 1.5 },
      { x: 1825, y: 500, w: 112, h: 22, axis: 'y', range: 80, speed: 1.55, phase: 0.8 }
    ],
    updrafts: [
      { x: 830, y: 260, w: 84, h: 388, force: 560 },
      { x: 1500, y: 250, w: 84, h: 398, force: 560 },
      { x: 2170, y: 265, w: 84, h: 383, force: 560 }
    ],
    bats: [
      { x: 760, y: 460, rangeX: 170, rangeY: 36, speed: 2.0, phase: 0, r: 20 },
      { x: 1020, y: 330, rangeX: 165, rangeY: 32, speed: 2.1, phase: 1.7, r: 20 },
      { x: 1540, y: 410, rangeX: 180, rangeY: 44, speed: 2.15, phase: 0.9, r: 21 },
      { x: 2180, y: 470, rangeX: 160, rangeY: 38, speed: 2.2, phase: 2.6, r: 21 }
    ],
    stalactites: [
      { x: 390, y: 56, w: 30, h: 70, triggerDist: 155, dropSpeed: 480, respawnDelay: 2.8 },
      { x: 1410, y: 56, w: 32, h: 72, triggerDist: 155, dropSpeed: 490, respawnDelay: 2.8 },
      { x: 2080, y: 56, w: 32, h: 74, triggerDist: 160, dropSpeed: 500, respawnDelay: 2.7 }
    ],
    crystals: [
      { x: 940, y: GROUND_Y - 52, w: 52, h: 52, ceiling: false },
      { x: 1615, y: GROUND_Y - 54, w: 54, h: 54, ceiling: false },
      { x: 2330, y: GROUND_Y - 52, w: 52, h: 52, ceiling: false }
    ],
    rocks: [
      { x: 1425, y: GROUND_Y - 94, w: 62, h: 94 },
      { x: 2395, y: GROUND_Y - 108, w: 66, h: 108 }
    ],
    extraLifeSpots: [
      { x: 872, y: 295 },
      { x: 1542, y: 280 },
      { x: 2212, y: 310 }
    ],
    portal: { x: 2575, y: GROUND_Y - 58, r: 44 },
    guide: {
      zoneLabel: 'Floor 3 • Kawanan Kelelawar Rapat',
      winCondition: 'Lewati sarang kelelawar dan capai Gerbang Keluar Floor 3.',
      hazardNote: 'Kelelawar berpatroli lebih cepat di ketinggian berbeda—gunakan siulan nada tinggi dan arus udara untuk melintas aman.'
    }
  },
  {
    id: 4,
    name: 'Floor 4: Jurang Kristal',
    shortName: 'Jurang Kristal',
    isCave: true,
    timeOfDay: 'cave',
    worldW: 2950,
    pitfalls: [
      { x: 450, w: 260 },
      { x: 1020, w: 310 },
      { x: 1670, w: 300 },
      { x: 2260, w: 260 }
    ],
    movingPlatforms: [
      { x: 520, y: 565, w: 112, h: 22, axis: 'x', range: 75, speed: 1.75, phase: 0.2 },
      { x: 1110, y: 530, w: 112, h: 22, axis: 'x', range: 95, speed: 1.85, phase: 1.4 },
      { x: 1755, y: 495, w: 110, h: 22, axis: 'y', range: 85, speed: 1.7, phase: 0.6 },
      { x: 2325, y: 555, w: 112, h: 22, axis: 'x', range: 75, speed: 1.9, phase: 2.3 }
    ],
    updrafts: [
      { x: 805, y: 250, w: 82, h: 398, force: 575 },
      { x: 1455, y: 245, w: 82, h: 403, force: 575 },
      { x: 2070, y: 255, w: 82, h: 393, force: 575 }
    ],
    bats: [
      { x: 770, y: 395, rangeX: 165, rangeY: 40, speed: 2.15, phase: 0.2, r: 20 },
      { x: 1420, y: 350, rangeX: 175, rangeY: 42, speed: 2.25, phase: 1.8, r: 21 },
      { x: 2050, y: 430, rangeX: 170, rangeY: 38, speed: 2.3, phase: 0.9, r: 21 },
      { x: 2610, y: 460, rangeX: 120, rangeY: 34, speed: 2.2, phase: 2.7, r: 20 }
    ],
    stalactites: [
      { x: 365, y: 56, w: 32, h: 72, triggerDist: 160, dropSpeed: 500, respawnDelay: 2.6 },
      { x: 920, y: 56, w: 32, h: 74, triggerDist: 160, dropSpeed: 510, respawnDelay: 2.6 },
      { x: 1585, y: 56, w: 32, h: 74, triggerDist: 165, dropSpeed: 520, respawnDelay: 2.5 },
      { x: 2180, y: 56, w: 32, h: 74, triggerDist: 165, dropSpeed: 520, respawnDelay: 2.5 }
    ],
    crystals: [
      { x: 745, y: GROUND_Y - 54, w: 54, h: 54, ceiling: false },
      { x: 1375, y: GROUND_Y - 56, w: 56, h: 56, ceiling: false },
      { x: 1545, y: 56, w: 58, h: 54, ceiling: true },
      { x: 2005, y: GROUND_Y - 54, w: 54, h: 54, ceiling: false }
    ],
    rocks: [
      { x: 895, y: GROUND_Y - 92, w: 62, h: 92 },
      { x: 2560, y: GROUND_Y - 112, w: 66, h: 112 }
    ],
    extraLifeSpots: [
      { x: 846, y: 280 },
      { x: 1496, y: 285 },
      { x: 2110, y: 295 }
    ],
    portal: { x: 2825, y: GROUND_Y - 58, r: 44 },
    guide: {
      zoneLabel: 'Floor 4 • Jurang Lebar & Kristal Langit-Langit',
      winCondition: 'Seberangi 4 jurang kristal hingga Gerbang Keluar Floor 4.',
      hazardNote: 'Hati-hati kristal berduri di lantai maupun langit-langit. Atur ritme mendarat di platform bergerak.'
    }
  },
  {
    id: 5,
    name: 'Floor 5: Gua Gema Dalam',
    shortName: 'Gua Gema Dalam',
    isCave: true,
    timeOfDay: 'cave',
    worldW: 3200,
    pitfalls: [
      { x: 430, w: 280 },
      { x: 1000, w: 330 },
      { x: 1640, w: 330 },
      { x: 2290, w: 310 }
    ],
    movingPlatforms: [
      { x: 515, y: 555, w: 108, h: 22, axis: 'x', range: 85, speed: 1.9, phase: 0 },
      { x: 1105, y: 500, w: 108, h: 22, axis: 'y', range: 90, speed: 1.85, phase: 1.1 },
      { x: 1750, y: 540, w: 108, h: 22, axis: 'x', range: 105, speed: 2.0, phase: 2.0 },
      { x: 2390, y: 495, w: 108, h: 22, axis: 'x', range: 95, speed: 2.05, phase: 0.7 }
    ],
    updrafts: [
      { x: 800, y: 235, w: 80, h: 413, force: 590 },
      { x: 1445, y: 235, w: 80, h: 413, force: 590 },
      { x: 2085, y: 240, w: 80, h: 408, force: 590 },
      { x: 2710, y: 250, w: 80, h: 398, force: 590 }
    ],
    bats: [
      { x: 750, y: 425, rangeX: 185, rangeY: 46, speed: 2.35, phase: 0.1, r: 21 },
      { x: 1390, y: 340, rangeX: 190, rangeY: 44, speed: 2.4, phase: 1.6, r: 21 },
      { x: 2020, y: 455, rangeX: 195, rangeY: 48, speed: 2.45, phase: 0.7, r: 21 },
      { x: 2590, y: 375, rangeX: 180, rangeY: 42, speed: 2.5, phase: 2.4, r: 21 },
      { x: 2880, y: 470, rangeX: 120, rangeY: 36, speed: 2.35, phase: 3.1, r: 20 }
    ],
    stalactites: [
      { x: 350, y: 56, w: 32, h: 74, triggerDist: 165, dropSpeed: 530, respawnDelay: 2.4 },
      { x: 910, y: 56, w: 32, h: 76, triggerDist: 165, dropSpeed: 540, respawnDelay: 2.4 },
      { x: 1555, y: 56, w: 34, h: 76, triggerDist: 170, dropSpeed: 545, respawnDelay: 2.4 },
      { x: 2205, y: 56, w: 34, h: 76, triggerDist: 170, dropSpeed: 550, respawnDelay: 2.3 },
      { x: 2640, y: 56, w: 32, h: 74, triggerDist: 165, dropSpeed: 550, respawnDelay: 2.3 }
    ],
    crystals: [
      { x: 735, y: GROUND_Y - 56, w: 56, h: 56, ceiling: false },
      { x: 1365, y: GROUND_Y - 58, w: 58, h: 58, ceiling: false },
      { x: 1495, y: 56, w: 60, h: 56, ceiling: true },
      { x: 2015, y: GROUND_Y - 56, w: 56, h: 56, ceiling: false },
      { x: 2150, y: 56, w: 60, h: 56, ceiling: true }
    ],
    rocks: [
      { x: 895, y: GROUND_Y - 102, w: 62, h: 102 },
      { x: 2815, y: GROUND_Y - 118, w: 66, h: 118 }
    ],
    extraLifeSpots: [
      { x: 840, y: 270 },
      { x: 1485, y: 275 },
      { x: 2125, y: 280 },
      { x: 2750, y: 290 }
    ],
    portal: { x: 3075, y: GROUND_Y - 58, r: 44 },
    guide: {
      zoneLabel: 'Floor 5 • Kedalaman Ekstrem',
      winCondition: 'Bertahan melewati rintangan padat hingga Gerbang Keluar Floor 5.',
      hazardNote: 'Stalaktit jatuh lebih cepat dan kelelawar terbang agresif. Ambil nyawa tambahan acak bila muncul di jalurmu!'
    }
  },
  {
    id: 6,
    name: 'Floor 6: Palung Kegelapan',
    shortName: 'Palung Kegelapan',
    isCave: true,
    timeOfDay: 'cave',
    worldW: 3450,
    pitfalls: [
      { x: 420, w: 300 },
      { x: 990, w: 350 },
      { x: 1630, w: 350 },
      { x: 2270, w: 350 },
      { x: 2840, w: 260 }
    ],
    movingPlatforms: [
      { x: 515, y: 550, w: 104, h: 22, axis: 'x', range: 92, speed: 2.05, phase: 0 },
      { x: 1110, y: 495, w: 104, h: 22, axis: 'x', range: 110, speed: 2.1, phase: 1.2 },
      { x: 1755, y: 485, w: 104, h: 22, axis: 'y', range: 95, speed: 2.0, phase: 0.5 },
      { x: 2395, y: 525, w: 104, h: 22, axis: 'x', range: 110, speed: 2.15, phase: 2.1 },
      { x: 2920, y: 535, w: 104, h: 22, axis: 'x', range: 78, speed: 2.1, phase: 1.4 }
    ],
    updrafts: [
      { x: 805, y: 230, w: 80, h: 418, force: 605 },
      { x: 1450, y: 225, w: 80, h: 423, force: 605 },
      { x: 2095, y: 230, w: 80, h: 418, force: 605 },
      { x: 2700, y: 235, w: 80, h: 413, force: 605 }
    ],
    bats: [
      { x: 740, y: 415, rangeX: 195, rangeY: 48, speed: 2.5, phase: 0, r: 21 },
      { x: 1380, y: 330, rangeX: 205, rangeY: 46, speed: 2.55, phase: 1.4, r: 21 },
      { x: 1990, y: 445, rangeX: 200, rangeY: 50, speed: 2.6, phase: 0.6, r: 21 },
      { x: 2580, y: 360, rangeX: 195, rangeY: 48, speed: 2.65, phase: 2.2, r: 21 },
      { x: 3060, y: 430, rangeX: 150, rangeY: 40, speed: 2.55, phase: 1.1, r: 21 }
    ],
    stalactites: [
      { x: 345, y: 56, w: 34, h: 76, triggerDist: 170, dropSpeed: 560, respawnDelay: 2.2 },
      { x: 905, y: 56, w: 34, h: 78, triggerDist: 170, dropSpeed: 570, respawnDelay: 2.2 },
      { x: 1555, y: 56, w: 34, h: 78, triggerDist: 175, dropSpeed: 575, respawnDelay: 2.2 },
      { x: 2195, y: 56, w: 34, h: 78, triggerDist: 175, dropSpeed: 580, respawnDelay: 2.1 },
      { x: 2775, y: 56, w: 34, h: 76, triggerDist: 175, dropSpeed: 580, respawnDelay: 2.1 }
    ],
    crystals: [
      { x: 735, y: GROUND_Y - 58, w: 58, h: 58, ceiling: false },
      { x: 1375, y: GROUND_Y - 58, w: 58, h: 58, ceiling: false },
      { x: 1495, y: 56, w: 62, h: 58, ceiling: true },
      { x: 2010, y: GROUND_Y - 58, w: 58, h: 58, ceiling: false },
      { x: 2145, y: 56, w: 62, h: 58, ceiling: true },
      { x: 2635, y: GROUND_Y - 58, w: 58, h: 58, ceiling: false }
    ],
    rocks: [
      { x: 895, y: GROUND_Y - 108, w: 62, h: 108 },
      { x: 2775, y: GROUND_Y - 108, w: 60, h: 108 }
    ],
    extraLifeSpots: [
      { x: 845, y: 265 },
      { x: 1490, y: 265 },
      { x: 2135, y: 270 },
      { x: 2740, y: 275 }
    ],
    portal: { x: 3325, y: GROUND_Y - 58, r: 44 },
    guide: {
      zoneLabel: 'Floor 6 • Lantai Terdalam Gua',
      winCondition: 'Taklukkan 5 jurang dan seluruh jebakan menuju Gerbang Keluar terakhir!',
      hazardNote: 'Kombinasi terpadat kelelawar, stalaktit jatuh, dan kristal berduri. Manfaatkan setiap arus udara dan nyawa tambahan acak.'
    }
  }
];

export const VALLEY_ZONES = [
  { minM: 0,    name: 'Dasar Jurang',     tag: '0–250 m' },
  { minM: 250,  name: 'Permukaan Lembah', tag: '250–600 m' },
  { minM: 600,  name: 'Tebing Salju',     tag: '600–1.050 m' },
  { minM: 1050, name: 'Langit Bersalju',  tag: '1.050 m+' }
];

export function getValleyZone(meters) {
  let current = VALLEY_ZONES[0];
  for (const z of VALLEY_ZONES) {
    if (meters >= z.minM) current = z;
  }
  return current;
}

export const VALLEY_CONFIG = {
  id: 'valley',
  name: 'Valley • Lembah Salju',
  shortName: 'Lembah Salju',
  isValley: true,
  timeOfDay: 'valley',
  metersPerPx: 1 / 12
};

export const REALM_BOSSES = [
  {
    id: 'helios',
    index: 0,
    name: 'Helios',
    title: 'Kusir Kereta Matahari',
    arenaName: 'Jembatan Kuil Fajar',
    difficulty: 'Easy',
    diffColor: 'emerald',
    isRealm: true,
    timeOfDay: 'realm_helios',
    maxHp: 110,
    playerLives: 5,
    accent: '#fbbf24',
    coreColor: '#fef08a',
    auraColor: 'rgba(251, 191, 36, 0.38)',
    desc: 'Arena Kuil Fajar dengan 3 undakan marmer. Waspadai terjang kereta api Helios, roda bara memantul, dan hujan meteor fajar.',
    worldW: 1440
  },
  {
    id: 'apollo',
    index: 1,
    name: 'Apollo',
    title: 'Pemanah Cahaya Surya',
    arenaName: 'Taman Cermin Langit',
    difficulty: 'Normal',
    diffColor: 'amber',
    isRealm: true,
    timeOfDay: 'realm_apollo',
    maxHp: 155,
    playerLives: 5,
    accent: '#fb923c',
    coreColor: '#fed7aa',
    auraColor: 'rgba(251, 146, 60, 0.40)',
    desc: 'Arena Cermin Langit dengan pijakan bergerak vertikal. Hadapi panah surya memantul, gelombang pilar cahaya, dan kristal cermin.',
    worldW: 1440
  },
  {
    id: 'luminous',
    index: 2,
    name: 'Luminous',
    title: 'Singularitas Gerhana',
    arenaName: 'Ruang Hampa Gerhana',
    difficulty: 'Hard',
    diffColor: 'rose',
    isRealm: true,
    timeOfDay: 'realm_luminous',
    maxHp: 210,
    playerLives: 5,
    accent: '#f43f5e',
    coreColor: '#fecdd3',
    auraColor: 'rgba(244, 63, 94, 0.45)',
    desc: 'Arena Ruang Hampa Gerhana dengan pecahan kristal sempit. Hindari laser sapuan berputar, ranjau plasma meledak, dan badai supernova.',
    worldW: 1440
  }
];
