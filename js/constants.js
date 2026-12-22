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
  coyoteTime: 0.11,
  jumpBufferTime: 0.12,
};

export const GAME_STATES = Object.freeze({
  MENU: "MENU",
  PLAYING: "PLAYING",
  LEVEL_COMPLETE: "LEVEL_COMPLETE",
  GAME_OVER: "GAME_OVER",
  VICTORY: "VICTORY",
});

export const PLATFORM_TYPES = Object.freeze({
  SOLID: "solid",
  CORAL_ODD: "coral_odd",   // Solid on odd beats (1, 3, 5...)
  CORAL_EVEN: "coral_even", // Solid on even beats (2, 4, 6...)
  MOVING: "moving",
  GOAL: "goal",
});

export const PALETTE = {
  bgTop: "#115e7d",
  bgBottom: "#062134",
  solid: "#244c63",
  solidTop: "#38e4c5",
  coralOdd: "#ff6b6b",
  coralEven: "#4cc9f0",
  moving: "#ffd166",
  goal: "#7bf1a8",
  pearl: "#fff3b0",
  player: "#f4f1de",
  playerAccent: "#ff6b6b",
  hudText: "#eef8fb",
};
