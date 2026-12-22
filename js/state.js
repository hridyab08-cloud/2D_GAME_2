import { GAME_STATES } from "./constants.js";

/**
 * Centralized game-state container for G1437: Coral Metronome.
 */
export class GameState {
  constructor(totalLevels = 5) {
    this.mode = GAME_STATES.MENU;
    this.levelIndex = 0;
    this.totalLevels = totalLevels;
    this.pearlsCollected = 0;
    this.totalPearls = 0;
    this.levelPearls = 0;
    this.levelPearlTarget = 0;
    this.deaths = 0;
    this.levelTime = 0;
  }

  setMode(mode) {
    this.mode = mode;
  }

  startNewGame() {
    this.levelIndex = 0;
    this.pearlsCollected = 0;
    this.totalPearls = 0;
    this.deaths = 0;
    this.levelTime = 0;
    this.mode = GAME_STATES.PLAYING;
  }

  startLevel(index, pearlTarget) {
    this.levelIndex = index;
    this.levelPearls = 0;
    this.levelPearlTarget = pearlTarget;
    this.levelTime = 0;
    this.mode = GAME_STATES.PLAYING;
  }

  addPearls(count) {
    this.levelPearls += count;
    this.pearlsCollected += count;
  }

  recordFall() {
    this.deaths += 1;
    this.levelPearls = 0;
    this.levelTime = 0;
  }

  hasNextLevel() {
    return this.levelIndex + 1 < this.totalLevels;
  }
}
