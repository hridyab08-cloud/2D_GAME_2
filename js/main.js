import { CoralMetronomeGame } from "./game.js";

window.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("game-canvas");
  const ui = {
    overlay: document.getElementById("ui-overlay"),
    title: document.getElementById("overlay-title"),
    subtitle: document.getElementById("overlay-subtitle"),
    meta: document.getElementById("overlay-meta"),
    panel: document.getElementById("overlay-panel"),
    action: document.getElementById("overlay-action"),
    levelsBtn: document.getElementById("overlay-levels-btn"),
    helpBtn: document.getElementById("overlay-help-btn"),
    settingsBtn: document.getElementById("overlay-settings-btn"),
    levelGrid: document.getElementById("level-select-grid"),
    pauseBtn: document.getElementById("hud-pause-btn"),
    restartBtn: document.getElementById("hud-restart-btn"),
    muteBtn: document.getElementById("hud-mute-btn"),
  };

  const game = new CoralMetronomeGame(canvas, ui);
  game.start();
});
