import { CoralMetronomeGame } from "./game.js";

window.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("game-canvas");
  const ui = {
    overlay: document.getElementById("ui-overlay"),
    title: document.getElementById("overlay-title"),
    subtitle: document.getElementById("overlay-subtitle"),
    meta: document.getElementById("overlay-meta"),
    action: document.getElementById("overlay-action"),
  };

  const game = new CoralMetronomeGame(canvas, ui);
  game.start();
});
