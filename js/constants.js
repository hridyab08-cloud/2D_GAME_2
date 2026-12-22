export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 540;
export const MAX_DELTA = 0.05; // Clamp dt to prevent tunneling on tab switch

export const PHYSICS = {
  gravity: 1350,
  maxFallSpeed: 760,
  moveSpeed: 265,
  groundAccel: 2200,
  airAccel: 1450,
  friction: 2100,
  jumpVelocity: -520,
  coyoteTime: 0.13,
  jumpBufferTime: 0.13,
};

export const GAME_STATES = Object.freeze({
  MENU: "MENU",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
  LEVEL_COMPLETE: "LEVEL_COMPLETE",
  GAME_OVER: "GAME_OVER",
  VICTORY: "VICTORY",
});

export const PLATFORM_TYPES = Object.freeze({
  SOLID: "solid",
  CORAL_ODD: "coral_odd",   // Solid on Node A active beat
  CORAL_EVEN: "coral_even", // Solid on Node B active beat
  CORAL_C: "coral_c",       // Solid on Node C active beat (Level 3+)
  MOVING: "moving",
  UNSTABLE: "unstable",     // Crumbles exactly 2 seconds after stepping on it
  BARRIER: "barrier",       // Moving calcifying tide barrier (hazard)
  GOAL: "goal",
});

export const PALETTE = {
  bgTop: "#115e7d",
  bgBottom: "#062134",
  solid: "#244c63",
  solidTop: "#38e4c5",
  coralOdd: "#ff6b6b",
  coralEven: "#4cc9f0",
  coralC: "#c77dff",
  moving: "#ffd166",
  unstable: "#d4a373",
  barrier: "#e0fbfc",
  goal: "#7bf1a8",
  pearl: "#fff3b0",
  player: "#f4f1de",
  playerAccent: "#ff6b6b",
  hudText: "#eef8fb",
};
