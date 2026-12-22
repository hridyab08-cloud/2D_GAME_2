import { PLATFORM_TYPES } from "./constants.js";
import { Platform, Pearl } from "./platform.js";

/**
 * Data-driven definitions for 5 playable levels.
 * Each level configures BPM, player spawn, platforms, and collectible pearls.
 */
export const LEVEL_DEFINITIONS = [
  {
    id: 1,
    name: "Tidepool Pulse",
    bpm: 84,
    timeLimit: 90,
    hint: "Drag the pendulums or press Q/E (Node A) and Z/C (Node B) to tune coral tempos. Reach the GOAL!",
    nodeA: { minBpm: 56, maxBpm: 120, weight: 0.72, phaseOffset: 0 },
    nodeB: { minBpm: 56, maxBpm: 120, weight: 0.72, phaseOffset: 0.5 },
    spawn: { x: 56, y: 400 },
    platforms: [
      { x: 0, y: 460, width: 290, height: 80, type: PLATFORM_TYPES.SOLID },
      { x: 320, y: 425, width: 150, height: 24, type: PLATFORM_TYPES.CORAL_ODD },
      { x: 505, y: 390, width: 150, height: 24, type: PLATFORM_TYPES.CORAL_EVEN },
      { x: 690, y: 355, width: 130, height: 24, type: PLATFORM_TYPES.SOLID },
      { x: 835, y: 305, width: 95, height: 50, type: PLATFORM_TYPES.GOAL },
    ],
    pearls: [
      [395, 390],
      [580, 355],
      [755, 320],
    ],
  },
  {
    id: 2,
    name: "Anemone Alternation",
    bpm: 98,
    timeLimit: 75,
    hint: "Avoid calcifying tide barriers! Sandy tiles crumble 2 seconds after you step on them.",
    nodeA: { minBpm: 68, maxBpm: 140, weight: 0.48, phaseOffset: 0 },
    nodeB: { minBpm: 68, maxBpm: 140, weight: 0.4, phaseOffset: 0.5 },
    spawn: { x: 44, y: 410 },
    platforms: [
      { x: 0, y: 470, width: 170, height: 70, type: PLATFORM_TYPES.SOLID },
      { x: 215, y: 420, width: 105, height: 22, type: PLATFORM_TYPES.UNSTABLE },
      { x: 360, y: 365, width: 110, height: 22, type: PLATFORM_TYPES.CORAL_ODD },
      { x: 495, y: 260, width: 20, height: 85, type: PLATFORM_TYPES.BARRIER, moveY: 55, speed: 2.1, offset: 0.4 },
      { x: 540, y: 315, width: 110, height: 22, type: PLATFORM_TYPES.UNSTABLE },
      { x: 690, y: 265, width: 110, height: 22, type: PLATFORM_TYPES.CORAL_EVEN },
      { x: 835, y: 215, width: 90, height: 50, type: PLATFORM_TYPES.GOAL },
    ],
    pearls: [
      [268, 385],
      [415, 330],
      [595, 280],
      [745, 230],
    ],
  },
  {
    id: 3,
    name: "Deep Sea Trio",
    bpm: 108,
    timeLimit: 85,
    hint: "3 nodes active! Tune Node C (purple) with 1/2 or drag. Watch barriers & unstable tiles.",
    nodeA: { minBpm: 72, maxBpm: 148, weight: 0.5, phaseOffset: 0 },
    nodeB: { minBpm: 72, maxBpm: 148, weight: 0.35, phaseOffset: 0.33 },
    nodeC: { minBpm: 72, maxBpm: 148, weight: 0.65, phaseOffset: 0.66 },
    spawn: { x: 42, y: 400 },
    platforms: [
      { x: 0, y: 460, width: 150, height: 80, type: PLATFORM_TYPES.SOLID },
      { x: 185, y: 410, width: 95, height: 22, type: PLATFORM_TYPES.CORAL_ODD },
      { x: 315, y: 360, width: 95, height: 22, type: PLATFORM_TYPES.UNSTABLE },
      { x: 430, y: 245, width: 18, height: 85, type: PLATFORM_TYPES.BARRIER, moveY: 58, speed: 2.3, offset: 0.2 },
      { x: 465, y: 310, width: 95, height: 22, type: PLATFORM_TYPES.CORAL_C },
      { x: 600, y: 265, width: 95, height: 22, type: PLATFORM_TYPES.CORAL_EVEN },
      { x: 710, y: 175, width: 18, height: 80, type: PLATFORM_TYPES.BARRIER, moveY: 48, speed: 2.5, offset: 1.4 },
      { x: 740, y: 220, width: 85, height: 22, type: PLATFORM_TYPES.UNSTABLE },
      { x: 850, y: 185, width: 85, height: 50, type: PLATFORM_TYPES.GOAL },
    ],
    pearls: [
      [232, 375],
      [362, 325],
      [512, 275],
      [647, 230],
      [782, 185],
    ],
  },
  {
    id: 4,
    name: "Storm-Lit Riptide",
    bpm: 118,
    timeLimit: 82,
    hint: "Level 4: Faster 3-node tempo (78–158 BPM). Sync A/B/C and clear barriers on the beat.",
    nodeA: { minBpm: 78, maxBpm: 158, weight: 0.36, phaseOffset: 0 },
    nodeB: { minBpm: 78, maxBpm: 158, weight: 0.52, phaseOffset: 0.33 },
    nodeC: { minBpm: 78, maxBpm: 158, weight: 0.28, phaseOffset: 0.66 },
    spawn: { x: 38, y: 405 },
    platforms: [
      { x: 0, y: 465, width: 135, height: 75, type: PLATFORM_TYPES.SOLID },
      { x: 170, y: 415, width: 92, height: 20, type: PLATFORM_TYPES.UNSTABLE },
      { x: 280, y: 315, width: 18, height: 82, type: PLATFORM_TYPES.BARRIER, moveY: 54, speed: 2.5, offset: 0 },
      { x: 310, y: 360, width: 92, height: 20, type: PLATFORM_TYPES.CORAL_ODD },
      { x: 430, y: 310, width: 92, height: 20, type: PLATFORM_TYPES.CORAL_C },
      { x: 545, y: 210, width: 18, height: 82, type: PLATFORM_TYPES.BARRIER, moveY: 52, speed: 2.7, offset: 1.5 },
      { x: 575, y: 270, width: 92, height: 20, type: PLATFORM_TYPES.UNSTABLE },
      { x: 695, y: 230, width: 92, height: 20, type: PLATFORM_TYPES.CORAL_EVEN },
      { x: 830, y: 185, width: 90, height: 50, type: PLATFORM_TYPES.GOAL },
    ],
    pearls: [
      [216, 380],
      [356, 325],
      [476, 275],
      [621, 235],
      [741, 195],
    ],
  },
  {
    id: 5,
    name: "Abyssal Symphony",
    bpm: 130,
    timeLimit: 80,
    hint: "Level 5: Final Reef! Master all 3 nodes (Q/E, Z/C, 1/2) through 3 barriers & crumbling tiles.",
    nodeA: { minBpm: 82, maxBpm: 164, weight: 0.28, phaseOffset: 0 },
    nodeB: { minBpm: 82, maxBpm: 164, weight: 0.55, phaseOffset: 0.33 },
    nodeC: { minBpm: 82, maxBpm: 164, weight: 0.42, phaseOffset: 0.66 },
    spawn: { x: 34, y: 425 },
    platforms: [
      { x: 0, y: 480, width: 115, height: 60, type: PLATFORM_TYPES.SOLID },
      { x: 145, y: 425, width: 85, height: 20, type: PLATFORM_TYPES.CORAL_ODD },
      { x: 248, y: 330, width: 18, height: 80, type: PLATFORM_TYPES.BARRIER, moveY: 54, speed: 2.75, offset: 0 },
      { x: 278, y: 370, width: 88, height: 20, type: PLATFORM_TYPES.UNSTABLE },
      { x: 395, y: 315, width: 88, height: 20, type: PLATFORM_TYPES.CORAL_C },
      { x: 505, y: 215, width: 18, height: 80, type: PLATFORM_TYPES.BARRIER, moveY: 52, speed: 2.9, offset: 1.2 },
      { x: 535, y: 265, width: 88, height: 20, type: PLATFORM_TYPES.CORAL_EVEN },
      { x: 645, y: 220, width: 88, height: 20, type: PLATFORM_TYPES.UNSTABLE },
      { x: 745, y: 120, width: 18, height: 76, type: PLATFORM_TYPES.BARRIER, moveY: 48, speed: 3.0, offset: 2.4 },
      { x: 775, y: 175, width: 76, height: 20, type: PLATFORM_TYPES.CORAL_ODD },
      { x: 860, y: 140, width: 85, height: 50, type: PLATFORM_TYPES.GOAL },
    ],
    pearls: [
      [188, 390],
      [322, 335],
      [439, 280],
      [579, 230],
      [689, 185],
    ],
  },
];

/**
 * Instantiates a playable level from its definition.
 */
export function buildLevel(index) {
  const def = LEVEL_DEFINITIONS[index];
  return {
    id: def.id,
    name: def.name,
    bpm: def.bpm,
    timeLimit: def.timeLimit ?? 75,
    hint: def.hint || "",
    nodeA: { ...def.nodeA },
    nodeB: { ...def.nodeB },
    nodeC: def.nodeC ? { ...def.nodeC } : null,
    spawn: { ...def.spawn },
    platforms: def.platforms.map((p) => new Platform(p)),
    pearls: def.pearls.map(([x, y]) => new Pearl(x, y)),
  };
}
