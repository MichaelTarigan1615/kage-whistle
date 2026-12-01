// js/levels.js — Definisi 5 Level Tantangan (Siang/Senja) & 1 Dunia Luas Mode Adventure (Malam Hari)

export const WORLD_H = 720;
export const GROUND_Y = 648;

export const LEVELS = [
  {
    id: 0,
    shortName: 'Rimba Pagi',
    name: 'Level 1 • Rimba Pagi',
    worldW: 1440,
    parTime: 30,
    skyTop: '#081b2b',
    skyMid: '#15374a',
    skyBot: '#244b48',
    mistColor: 'rgba(186, 230, 253, 0.08)',
    sunColor: '#fef08a',
    sunBaseAngle: -0.18,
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
      { x: 180, y: 118, rx: 104, ry: 30, speed: 40 },
      { x: 700, y: 146, rx: 116, ry: 32, speed: 34 },
      { x: 1200, y: 110, rx: 98, ry: 28, speed: 44 }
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
    shortName: 'Padang Cahaya',
    name: 'Level 2 • Padang Cahaya',
    worldW: 1440,
    parTime: 36,
    skyTop: '#101d35',
    skyMid: '#243a54',
    skyBot: '#46453c',
    mistColor: 'rgba(253, 230, 138, 0.08)',
    sunColor: '#fde047',
    sunBaseAngle: 0.13,
    sunSwingAmp: 0.13,
    sunSwingSpeed: 0.28,
    start: { x: 98, y: 616 },
    portal: { x: 1348, y: 485, r: 34 },
    trees: [
      { x: 102, canopyY: 370, rx: 84, ry: 58, trunkW: 22, seed: 6 },
      { x: 515, canopyY: 325, rx: 80, ry: 56, trunkW: 20, seed: 7 },
      { x: 945, canopyY: 340, rx: 80, ry: 56, trunkW: 20, seed: 8 },
      { x: 1335, canopyY: 315, rx: 82, ry: 58, trunkW: 22, seed: 9 }
    ],
    clouds: [
      { x: 150, y: 112, rx: 112, ry: 32, speed: 52 },
      { x: 590, y: 142, rx: 122, ry: 34, speed: 45 },
      { x: 1030, y: 120, rx: 108, ry: 30, speed: 56 }
    ],
    rocks: [
      { x: 290, y: GROUND_Y - 76, w: 68, h: 76 },
      { x: 715, y: GROUND_Y - 88, w: 72, h: 88 },
      { x: 1135, y: GROUND_Y - 82, w: 70, h: 82 }
    ],
    orbs: [
      { x: 324, y: 470 },
      { x: 515, y: 520 },
      { x: 751, y: 452 },
      { x: 945, y: 512 },
      { x: 1170, y: 456 }
    ]
  },
  {
    id: 2,
    shortName: 'Rimba Senja',
    name: 'Level 3 • Rimba Senja',
    worldW: 1440,
    parTime: 44,
    skyTop: '#16122d',
    skyMid: '#3a223e',
    skyBot: '#5c3430',
    mistColor: 'rgba(251, 146, 60, 0.09)',
    sunColor: '#fb923c',
    sunBaseAngle: -0.22,
    sunSwingAmp: 0.20,
    sunSwingSpeed: 0.36,
    start: { x: 94, y: 616 },
    portal: { x: 1352, y: 390, r: 34 },
    trees: [
      { x: 98, canopyY: 380, rx: 78, ry: 56, trunkW: 20, seed: 10 },
      { x: 472, canopyY: 355, rx: 72, ry: 52, trunkW: 18, seed: 11 },
      { x: 892, canopyY: 335, rx: 74, ry: 54, trunkW: 18, seed: 12 },
      { x: 1265, canopyY: 320, rx: 72, ry: 52, trunkW: 18, seed: 13 }
    ],
    clouds: [
      { x: 120, y: 108, rx: 108, ry: 30, speed: 64 },
      { x: 560, y: 138, rx: 118, ry: 34, speed: 54 },
      { x: 1000, y: 116, rx: 112, ry: 32, speed: 62 }
    ],
    rocks: [
      { x: 265, y: GROUND_Y - 82, w: 66, h: 82 },
      { x: 660, y: GROUND_Y - 102, w: 72, h: 102 },
      { x: 1065, y: GROUND_Y - 96, w: 72, h: 96 }
    ],
    orbs: [
      { x: 298, y: 465 },
      { x: 472, y: 530 },
      { x: 696, y: 440 },
      { x: 892, y: 495 },
      { x: 1101, y: 430 },
      { x: 1265, y: 445 }
    ]
  },
  {
    id: 3,
    shortName: 'Lembah Badai',
    name: 'Level 4 • Lembah Badai',
    worldW: 1920,
    parTime: 56,
    skyTop: '#0d1726',
    skyMid: '#1f3347',
    skyBot: '#39464d',
    mistColor: 'rgba(148, 163, 184, 0.11)',
    sunColor: '#fde68a',
    sunBaseAngle: 0.20,
    sunSwingAmp: 0.24,
    sunSwingSpeed: 0.44,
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
      { x: 120, y: 104, rx: 114, ry: 32, speed: 74 },
      { x: 640, y: 136, rx: 122, ry: 34, speed: 66 },
      { x: 1160, y: 112, rx: 110, ry: 30, speed: 78 },
      { x: 1660, y: 144, rx: 118, ry: 32, speed: 70 }
    ],
    rocks: [
      { x: 290, y: GROUND_Y - 86, w: 68, h: 86 },
      { x: 720, y: GROUND_Y - 108, w: 74, h: 108 },
      { x: 1170, y: GROUND_Y - 116, w: 76, h: 116 },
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
    shortName: 'Puncak Mentari',
    name: 'Level 5 • Puncak Mentari',
    worldW: 2160,
    parTime: 68,
    skyTop: '#1f1024',
    skyMid: '#4c1f35',
    skyBot: '#7c3626',
    mistColor: 'rgba(251, 146, 60, 0.12)',
    sunColor: '#fdba74',
    sunBaseAngle: -0.26,
    sunSwingAmp: 0.28,
    sunSwingSpeed: 0.50,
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
      { x: 140, y: 98, rx: 112, ry: 30, speed: 84 },
      { x: 660, y: 132, rx: 120, ry: 34, speed: 74 },
      { x: 1200, y: 108, rx: 116, ry: 32, speed: 88 },
      { x: 1740, y: 140, rx: 110, ry: 30, speed: 78 }
    ],
    rocks: [
      { x: 305, y: GROUND_Y - 96, w: 70, h: 96 },
      { x: 775, y: GROUND_Y - 120, w: 76, h: 120 },
      { x: 1275, y: GROUND_Y - 128, w: 78, h: 128 },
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
    shortName: 'Gerhana Rimba',
    name: 'Level 6 • Gerhana Rimba',
    worldW: 2400,
    parTime: 78,
    skyTop: '#140b24',
    skyMid: '#36193b',
    skyBot: '#612a36',
    mistColor: 'rgba(244, 114, 182, 0.10)',
    sunColor: '#fda4af',
    sunBaseAngle: 0.24,
    sunSwingAmp: 0.30,
    sunSwingSpeed: 0.56,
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
      { x: 120, y: 96, rx: 108, ry: 30, speed: 88 },
      { x: 640, y: 128, rx: 118, ry: 32, speed: 78 },
      { x: 1180, y: 104, rx: 112, ry: 30, speed: 92 },
      { x: 1720, y: 136, rx: 116, ry: 32, speed: 82 },
      { x: 2180, y: 108, rx: 106, ry: 30, speed: 90 }
    ],
    rocks: [
      { x: 310, y: GROUND_Y - 98, w: 70, h: 98 },
      { x: 785, y: GROUND_Y - 122, w: 76, h: 122 },
      { x: 1255, y: GROUND_Y - 132, w: 78, h: 132 },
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

// Mode Petualangan (Malam Hari): field sangat luas tanpa bahaya sinar matahari
export const ADVENTURE_WORLD = {
  id: 'adventure',
  isNight: true,
  shortName: 'Rimba Malam',
  name: 'Mode Adventure • Rimba Malam',
  worldW: 3600,
  skyTop: '#030814',
  skyMid: '#0a182d',
  skyBot: '#132a3c',
  mistColor: 'rgba(125, 211, 252, 0.08)',
  moonColor: '#e2e8f0',
  start: { x: 140, y: 610 },
  trees: [
    { x: 150, canopyY: 360, rx: 94, ry: 64, trunkW: 24, seed: 31 },
    { x: 520, canopyY: 320, rx: 88, ry: 60, trunkW: 22, seed: 32 },
    { x: 910, canopyY: 350, rx: 96, ry: 66, trunkW: 24, seed: 33 },
    { x: 1360, canopyY: 305, rx: 90, ry: 62, trunkW: 22, seed: 34 },
    { x: 1780, canopyY: 340, rx: 94, ry: 64, trunkW: 24, seed: 35 },
    { x: 2220, canopyY: 315, rx: 92, ry: 62, trunkW: 22, seed: 36 },
    { x: 2680, canopyY: 345, rx: 96, ry: 66, trunkW: 24, seed: 37 },
    { x: 3120, canopyY: 310, rx: 88, ry: 60, trunkW: 22, seed: 38 },
    { x: 3460, canopyY: 335, rx: 98, ry: 68, trunkW: 26, seed: 39 }
  ],
  clouds: [
    { x: 260, y: 112, rx: 118, ry: 30, speed: 20 },
    { x: 1080, y: 142, rx: 132, ry: 34, speed: 16 },
    { x: 1960, y: 108, rx: 124, ry: 32, speed: 22 },
    { x: 2880, y: 136, rx: 136, ry: 34, speed: 18 }
  ],
  rocks: [
    { x: 340, y: GROUND_Y - 58, w: 66, h: 58 },
    { x: 720, y: GROUND_Y - 82, w: 72, h: 82 },
    { x: 1150, y: GROUND_Y - 96, w: 76, h: 96 },
    { x: 1580, y: GROUND_Y - 72, w: 68, h: 72 },
    { x: 2010, y: GROUND_Y - 110, w: 80, h: 110 },
    { x: 2460, y: GROUND_Y - 88, w: 74, h: 88 },
    { x: 2910, y: GROUND_Y - 102, w: 78, h: 102 },
    { x: 3290, y: GROUND_Y - 74, w: 70, h: 74 }
  ],
  // 3 Monumen Cahaya Bulan yang menyala saat pemain melewatinya
  shrines: [
    { x: 910, y: GROUND_Y - 64, label: 'Monumen Timur' },
    { x: 2220, y: GROUND_Y - 64, label: 'Monumen Lembah' },
    { x: 3440, y: GROUND_Y - 64, label: 'Monumen Bulan' }
  ],
  orbs: [
    { x: 373, y: 500 },
    { x: 520, y: 270 },
    { x: 756, y: 455 },
    { x: 1188, y: 430 },
    { x: 1360, y: 260 },
    { x: 1614, y: 475 },
    { x: 2050, y: 410 },
    { x: 2220, y: 265 },
    { x: 2497, y: 445 },
    { x: 2949, y: 425 },
    { x: 3120, y: 255 },
    { x: 3325, y: 465 }
  ]
};

export function createFireflies(worldW) {
  const count = Math.round((worldW / 1440) * 28);
  return Array.from({ length: count }, (_, i) => ({
    x: ((i * 73) % worldW),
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

export function createNightStars(worldW) {
  const count = Math.round((worldW / 1440) * 55);
  return Array.from({ length: count }, (_, i) => ({
    x: ((i * 137) % worldW),
    y: 22 + ((i * 53) % 270),
    r: 1.0 + (i % 3) * 0.65,
    phase: i * 0.9
  }));
}
