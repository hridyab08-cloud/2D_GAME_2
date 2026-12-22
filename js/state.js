import { GAME_STATES } from "./constants.js";

const SAVE_KEY = "g1437_coral_metronome_save_v1";

/**
 * Centralized game-state container for G1437: Coral Metronome.
 * Includes safe localStorage persistence for progression and audio settings.
 */
export class GameState {
  constructor(totalLevels = 5) {
    this.mode = GAME_STATES.MENU;
    this.levelIndex = 0;
    this.totalLevels = totalLevels;
    this.unlockedCount = 1;
    this.completed = new Set();
    this.muted = false;
    this.pearlsCollected = 0;
    this.totalPearls = 0;
    this.levelPearls = 0;
    this.levelPearlTarget = 0;
    this.deaths = 0;
    this.levelTime = 0;
    this.load();
  }

  load() {
    try {
      if (typeof localStorage === "undefined") return;
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (!data || typeof data !== "object") return;

      if (Number.isInteger(data.unlockedCount)) {
        this.unlockedCount = Math.max(1, Math.min(this.totalLevels, data.unlockedCount));
      }
      if (Array.isArray(data.completed)) {
        const valid = data.completed.filter((i) => Number.isInteger(i) && i >= 0 && i < this.totalLevels);
        this.completed = new Set(valid);
      }
      if (typeof data.muted === "boolean") {
        this.muted = data.muted;
      }
    } catch {
      // Corrupted or unavailable storage: keep safe defaults
    }
  }

  save() {
    try {
      if (typeof localStorage === "undefined") return;
      const payload = {
        unlockedCount: this.unlockedCount,
        completed: Array.from(this.completed),
        muted: this.muted,
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota or privacy-mode errors
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    this.save();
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

  markLevelComplete(index) {
    this.completed.add(index);
    if (index + 2 > this.unlockedCount) {
      this.unlockedCount = Math.min(this.totalLevels, index + 2);
    }
    this.save();
  }

  isLevelUnlocked(index) {
    return index < this.unlockedCount;
  }

  isLevelCompleted(index) {
    return this.completed.has(index);
  }

  getProgressSummary() {
    return `${this.completed.size}/${this.totalLevels} Levels Completed`;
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
