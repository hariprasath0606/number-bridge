// Level definitions for NUMBER BRIDGE – Math Puzzle Adventure (Levels 1–5)
window.GAME_LEVELS = [
  {
    id: 1,
    name: "Sunlit Crossing",
    difficulty: "Medium",
    theme: "sunlit",
    subtitle: "Two-step addition • Static obstacles • Match Target 15",
    timeLimit: 60,
    lives: 3,
    baseScore: 300,
    startPos: { x: 116, y: 270 },
    bridge: { x: 70, y: 115, w: 820, h: 310, gateX: 802 },
    targets: [
      {
        id: "a",
        label: "Target",
        symbol: "★",
        color: "#fbbf24",
        tileTop: "#f59e0b",
        tileBot: "#b45309",
        glow: "rgba(251, 191, 36, 0.45)",
        value: 15
      }
    ],
    obstacles: [
      { x: 210, y: 208, w: 135, h: 20, kind: "wall" },
      { x: 210, y: 312, w: 135, h: 20, kind: "wall" },
      { x: 416, y: 168, w: 42, h: 46, kind: "pillar" },
      { x: 416, y: 326, w: 42, h: 46, kind: "pillar" },
      { x: 525, y: 208, w: 135, h: 20, kind: "wall" },
      { x: 525, y: 312, w: 135, h: 20, kind: "wall" }
    ],
    tiles: [
      { id: "l1_1", x: 246, y: 134, w: 62, h: 62, value: 6, targetId: "a" },
      { id: "l1_2", x: 246, y: 239, w: 62, h: 62, value: 8, targetId: "a" },
      { id: "l1_3", x: 246, y: 344, w: 62, h: 62, value: 12, targetId: "a" },

      { id: "l1_4", x: 562, y: 134, w: 62, h: 62, value: 9, targetId: "a" },
      { id: "l1_5", x: 562, y: 239, w: 62, h: 62, value: 7, targetId: "a" },
      { id: "l1_6", x: 562, y: 344, w: 62, h: 62, value: 5, targetId: "a" }
    ],
    movingObstacles: [],
    dynamicHazards: []
  },
  {
    id: 2,
    name: "Stormy Gorge",
    difficulty: "Hard",
    theme: "stormy",
    subtitle: "Two simultaneous targets • Moving drones & timed hazards",
    timeLimit: 90,
    lives: 3,
    baseScore: 600,
    startPos: { x: 112, y: 270 },
    bridge: { x: 70, y: 115, w: 820, h: 310, gateX: 802 },
    targets: [
      {
        id: "a",
        label: "Cyan ◆",
        symbol: "◆",
        color: "#22d3ee",
        tileTop: "#0891b2",
        tileBot: "#164e63",
        glow: "rgba(34, 211, 238, 0.5)",
        value: 23
      },
      {
        id: "b",
        label: "Gold ★",
        symbol: "★",
        color: "#fbbf24",
        tileTop: "#f59e0b",
        tileBot: "#b45309",
        glow: "rgba(251, 191, 36, 0.5)",
        value: 19
      }
    ],
    obstacles: [
      { x: 384, y: 184, w: 34, h: 52, kind: "pillar" },
      { x: 384, y: 304, w: 34, h: 52, kind: "pillar" }
    ],
    tiles: [
      { id: "l2_w1", x: 184, y: 130, w: 56, h: 56, value: 8, targetId: "a" },
      { id: "l2_w2", x: 256, y: 190, w: 56, h: 56, value: 4, targetId: "b" },
      { id: "l2_w3", x: 256, y: 296, w: 56, h: 56, value: 7, targetId: "b" },
      { id: "l2_w4", x: 184, y: 354, w: 56, h: 56, value: 11, targetId: "a" },

      { id: "l2_c1", x: 446, y: 188, w: 56, h: 56, value: 9, targetId: "a" },
      { id: "l2_c2", x: 446, y: 296, w: 56, h: 56, value: 8, targetId: "b" },
      { id: "l2_c3", x: 520, y: 130, w: 56, h: 56, value: 6, targetId: "b" },
      { id: "l2_c4", x: 520, y: 354, w: 56, h: 56, value: 5, targetId: "a" },

      { id: "l2_e1", x: 644, y: 130, w: 56, h: 56, value: 6, targetId: "a" },
      { id: "l2_e2", x: 720, y: 190, w: 56, h: 56, value: 7, targetId: "b" },
      { id: "l2_e3", x: 720, y: 296, w: 56, h: 56, value: 5, targetId: "b" },
      { id: "l2_e4", x: 644, y: 354, w: 56, h: 56, value: 7, targetId: "a" }
    ],
    movingObstacles: [
      {
        kind: "drone",
        startX: 346,
        startY: 146,
        endX: 346,
        endY: 394,
        radius: 19,
        speed: 130,
        phase: 0
      },
      {
        kind: "slider",
        startX: 432,
        startY: 270,
        endX: 566,
        endY: 270,
        w: 44,
        h: 28,
        speed: 115,
        phase: 0.4
      },
      {
        kind: "drone",
        startX: 608,
        startY: 146,
        endX: 608,
        endY: 394,
        radius: 19,
        speed: 150,
        phase: 1.5
      }
    ],
    dynamicHazards: [
      { x: 438, y: 124, w: 64, h: 48, safeDur: 1.8, warnDur: 0.9, activeDur: 1.2, phaseOffset: 0.0 },
      { x: 438, y: 368, w: 64, h: 48, safeDur: 1.8, warnDur: 0.9, activeDur: 1.2, phaseOffset: 1.8 },
      { x: 642, y: 244, w: 60, h: 52, safeDur: 1.7, warnDur: 0.9, activeDur: 1.2, phaseOffset: 0.9 }
    ]
  },
  {
    id: 3,
    name: "Crystal Rapids",
    difficulty: "Hard+",
    theme: "crystal",
    subtitle: "Maze chambers • Dual targets (28 & 24) • Timed choke points",
    timeLimit: 95,
    lives: 3,
    baseScore: 900,
    startPos: { x: 110, y: 270 },
    bridge: { x: 70, y: 115, w: 820, h: 310, gateX: 802 },
    targets: [
      {
        id: "a",
        label: "Cyan ◆",
        symbol: "◆",
        color: "#22d3ee",
        tileTop: "#0891b2",
        tileBot: "#155e75",
        glow: "rgba(34, 211, 238, 0.5)",
        value: 28
      },
      {
        id: "b",
        label: "Rose ◈",
        symbol: "◈",
        color: "#f472b6",
        tileTop: "#db2777",
        tileBot: "#831843",
        glow: "rgba(244, 114, 182, 0.5)",
        value: 24
      }
    ],
    obstacles: [
      { x: 294, y: 127, w: 28, h: 92, kind: "wall" },
      { x: 294, y: 321, w: 28, h: 92, kind: "wall" },
      { x: 512, y: 205, w: 28, h: 130, kind: "wall" },
      { x: 676, y: 127, w: 28, h: 86, kind: "wall" },
      { x: 676, y: 327, w: 28, h: 86, kind: "wall" }
    ],
    tiles: [
      // Chamber 1
      { id: "l3_1", x: 186, y: 136, w: 54, h: 54, value: 9, targetId: "a" },
      { id: "l3_2", x: 152, y: 243, w: 54, h: 54, value: 7, targetId: "b" },
      { id: "l3_3", x: 224, y: 243, w: 54, h: 54, value: 11, targetId: "b" },
      { id: "l3_4", x: 186, y: 350, w: 54, h: 54, value: 14, targetId: "a" },

      // Chamber 2
      { id: "l3_5", x: 352, y: 138, w: 54, h: 54, value: 8, targetId: "b" },
      { id: "l3_6", x: 432, y: 138, w: 54, h: 54, value: 10, targetId: "a" },
      { id: "l3_7", x: 352, y: 348, w: 54, h: 54, value: 6, targetId: "a" },
      { id: "l3_8", x: 432, y: 348, w: 54, h: 54, value: 9, targetId: "b" },

      // Chamber 3
      { id: "l3_9", x: 562, y: 138, w: 54, h: 54, value: 9, targetId: "a" },
      { id: "l3_10", x: 562, y: 348, w: 54, h: 54, value: 6, targetId: "b" },
      { id: "l3_11", x: 724, y: 182, w: 54, h: 54, value: 8, targetId: "a" },
      { id: "l3_12", x: 724, y: 304, w: 54, h: 54, value: 10, targetId: "b" }
    ],
    movingObstacles: [
      {
        kind: "slider",
        startX: 356,
        startY: 270,
        endX: 478,
        endY: 270,
        w: 44,
        h: 28,
        speed: 135,
        phase: 0.2
      },
      {
        kind: "drone",
        startX: 646,
        startY: 150,
        endX: 646,
        endY: 390,
        radius: 18,
        speed: 155,
        phase: 0.8
      }
    ],
    dynamicHazards: [
      { x: 288, y: 244, w: 42, h: 52, safeDur: 1.6, warnDur: 0.85, activeDur: 1.15, phaseOffset: 0.1 },
      { x: 670, y: 244, w: 42, h: 52, safeDur: 1.6, warnDur: 0.85, activeDur: 1.15, phaseOffset: 1.4 }
    ]
  },
  {
    id: 4,
    name: "Volcanic Vault",
    difficulty: "Expert",
    theme: "volcano",
    subtitle: "High-value arithmetic (34 & 29) • Dual sliders & lava pads",
    timeLimit: 105,
    lives: 3,
    baseScore: 1200,
    startPos: { x: 110, y: 270 },
    bridge: { x: 70, y: 115, w: 820, h: 310, gateX: 802 },
    targets: [
      {
        id: "a",
        label: "Cyan ◆",
        symbol: "◆",
        color: "#22d3ee",
        tileTop: "#0891b2",
        tileBot: "#164e63",
        glow: "rgba(34, 211, 238, 0.55)",
        value: 34
      },
      {
        id: "b",
        label: "Gold ★",
        symbol: "★",
        color: "#fbbf24",
        tileTop: "#f59e0b",
        tileBot: "#9a3412",
        glow: "rgba(251, 191, 36, 0.55)",
        value: 29
      }
    ],
    obstacles: [
      { x: 278, y: 185, w: 32, h: 48, kind: "pillar" },
      { x: 278, y: 307, w: 32, h: 48, kind: "pillar" },
      { x: 540, y: 185, w: 32, h: 48, kind: "pillar" },
      { x: 540, y: 307, w: 32, h: 48, kind: "pillar" }
    ],
    tiles: [
      // West
      { id: "l4_1", x: 168, y: 132, w: 54, h: 54, value: 13, targetId: "a" },
      { id: "l4_2", x: 168, y: 354, w: 54, h: 54, value: 11, targetId: "b" },
      { id: "l4_3", x: 214, y: 243, w: 54, h: 54, value: 9, targetId: "a" },

      // Center-Left
      { id: "l4_4", x: 352, y: 132, w: 54, h: 54, value: 8, targetId: "b" },
      { id: "l4_5", x: 352, y: 354, w: 54, h: 54, value: 15, targetId: "a" },
      { id: "l4_6", x: 438, y: 186, w: 54, h: 54, value: 12, targetId: "a" },
      { id: "l4_7", x: 438, y: 300, w: 54, h: 54, value: 12, targetId: "b" },

      // East
      { id: "l4_8", x: 604, y: 132, w: 54, h: 54, value: 9, targetId: "a" },
      { id: "l4_9", x: 604, y: 354, w: 54, h: 54, value: 10, targetId: "b" },
      { id: "l4_10", x: 706, y: 165, w: 54, h: 54, value: 6, targetId: "b" },
      { id: "l4_11", x: 706, y: 321, w: 54, h: 54, value: 10, targetId: "a" }
    ],
    movingObstacles: [
      {
        kind: "drone",
        startX: 326,
        startY: 146,
        endX: 326,
        endY: 394,
        radius: 18,
        speed: 155,
        phase: 0
      },
      {
        kind: "slider",
        startX: 395,
        startY: 270,
        endX: 525,
        endY: 270,
        w: 44,
        h: 26,
        speed: 145,
        phase: 0.5
      },
      {
        kind: "drone",
        startX: 584,
        startY: 146,
        endX: 584,
        endY: 394,
        radius: 18,
        speed: 165,
        phase: 1.3
      },
      {
        kind: "slider",
        startX: 616,
        startY: 270,
        endX: 745,
        endY: 270,
        w: 44,
        h: 26,
        speed: 135,
        phase: 1.0
      }
    ],
    dynamicHazards: [
      { x: 432, y: 125, w: 66, h: 46, safeDur: 1.5, warnDur: 0.85, activeDur: 1.2, phaseOffset: 0.0 },
      { x: 432, y: 369, w: 66, h: 46, safeDur: 1.5, warnDur: 0.85, activeDur: 1.2, phaseOffset: 1.7 },
      { x: 676, y: 244, w: 60, h: 52, safeDur: 1.5, warnDur: 0.85, activeDur: 1.2, phaseOffset: 0.85 }
    ]
  },
  {
    id: 5,
    name: "Sky Citadel",
    difficulty: "Master",
    theme: "citadel",
    subtitle: "Grand Finale • THREE simultaneous targets (25, 22, 18)!",
    timeLimit: 120,
    lives: 3,
    baseScore: 1600,
    startPos: { x: 108, y: 270 },
    bridge: { x: 70, y: 115, w: 820, h: 310, gateX: 802 },
    targets: [
      {
        id: "a",
        label: "Cyan ◆",
        symbol: "◆",
        color: "#22d3ee",
        tileTop: "#0891b2",
        tileBot: "#164e63",
        glow: "rgba(34, 211, 238, 0.55)",
        value: 25
      },
      {
        id: "b",
        label: "Gold ★",
        symbol: "★",
        color: "#fbbf24",
        tileTop: "#f59e0b",
        tileBot: "#b45309",
        glow: "rgba(251, 191, 36, 0.55)",
        value: 22
      },
      {
        id: "c",
        label: "Mint ▲",
        symbol: "▲",
        color: "#4ade80",
        tileTop: "#10b981",
        tileBot: "#065f46",
        glow: "rgba(74, 222, 128, 0.55)",
        value: 18
      }
    ],
    obstacles: [
      { x: 356, y: 196, w: 30, h: 42, kind: "pillar" },
      { x: 356, y: 302, w: 30, h: 42, kind: "pillar" },
      { x: 562, y: 196, w: 30, h: 42, kind: "pillar" },
      { x: 562, y: 302, w: 30, h: 42, kind: "pillar" }
    ],
    tiles: [
      // West
      { id: "l5_1", x: 164, y: 132, w: 52, h: 52, value: 9, targetId: "a" },
      { id: "l5_13", x: 164, y: 244, w: 52, h: 52, value: 13, targetId: "b" },
      { id: "l5_2", x: 236, y: 184, w: 52, h: 52, value: 7, targetId: "b" },
      { id: "l5_3", x: 236, y: 304, w: 52, h: 52, value: 6, targetId: "c" },
      { id: "l5_4", x: 164, y: 356, w: 52, h: 52, value: 11, targetId: "a" },

      // Center
      { id: "l5_5", x: 406, y: 132, w: 52, h: 52, value: 8, targetId: "c" },
      { id: "l5_6", x: 484, y: 186, w: 52, h: 52, value: 8, targetId: "a" },
      { id: "l5_7", x: 484, y: 302, w: 52, h: 52, value: 9, targetId: "b" },
      { id: "l5_8", x: 406, y: 356, w: 52, h: 52, value: 5, targetId: "c" },

      // East
      { id: "l5_9", x: 632, y: 132, w: 52, h: 52, value: 6, targetId: "b" },
      { id: "l5_10", x: 716, y: 186, w: 52, h: 52, value: 8, targetId: "a" },
      { id: "l5_11", x: 716, y: 302, w: 52, h: 52, value: 7, targetId: "c" },
      { id: "l5_12", x: 632, y: 356, w: 52, h: 52, value: 6, targetId: "a" }
    ],
    movingObstacles: [
      {
        kind: "drone",
        startX: 320,
        startY: 146,
        endX: 320,
        endY: 394,
        radius: 18,
        speed: 165,
        phase: 0.1
      },
      {
        kind: "slider",
        startX: 404,
        startY: 270,
        endX: 542,
        endY: 270,
        w: 44,
        h: 26,
        speed: 150,
        phase: 0.7
      },
      {
        kind: "drone",
        startX: 606,
        startY: 146,
        endX: 606,
        endY: 394,
        radius: 18,
        speed: 175,
        phase: 1.6
      }
    ],
    dynamicHazards: [
      { x: 478, y: 124, w: 62, h: 48, safeDur: 1.45, warnDur: 0.85, activeDur: 1.2, phaseOffset: 0.0 },
      { x: 478, y: 368, w: 62, h: 48, safeDur: 1.45, warnDur: 0.85, activeDur: 1.2, phaseOffset: 1.5 },
      { x: 634, y: 244, w: 60, h: 52, safeDur: 1.45, warnDur: 0.85, activeDur: 1.2, phaseOffset: 0.75 }
    ]
  }
];
