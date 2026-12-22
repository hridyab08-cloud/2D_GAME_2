import { GAME_WIDTH, GAME_HEIGHT, MAX_DELTA, GAME_STATES } from "./constants.js";
import { Metronome } from "./metronome.js";
import { Player } from "./player.js";
import { resolvePlayerWorldCollisions, collectPearls } from "./collision.js";
import { LEVEL_DEFINITIONS, buildLevel } from "./levels.js";
import { GameState } from "./state.js";
import { Renderer } from "./renderer.js";
import { AudioManager } from "./audio.js";

/**
 * Main game controller wiring input, metronome, physics, collisions,
 * game state, audio, and the Canvas renderer.
 */
export class CoralMetronomeGame {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.ui = ui;
    this.renderer = new Renderer(canvas);
    this.audio = new AudioManager();
    this.metronome = new Metronome(84, 4);
    this.state = new GameState(LEVEL_DEFINITIONS.length);
    this.metronome.muted = this.state.muted;
    this.audio.setMuted(this.state.muted);
    if (this.ui.muteBtn) {
      this.ui.muteBtn.textContent = this.state.muted ? "Unmute (M)" : "Mute (M)";
    }
    this.player = new Player();
    this.level = buildLevel(0);
    this.worldBounds = { width: GAME_WIDTH, height: GAME_HEIGHT };

    this.input = { left: false, right: false };
    this.draggingNode = null;
    this.time = 0;
    this.lastFrameTime = 0;
    this.rafId = null;

    this._bindEvents();
    this._syncOverlay();
  }

  start() {
    this.lastFrameTime = performance.now();
    const tick = (now) => {
      const dt = Math.min(MAX_DELTA, (now - this.lastFrameTime) / 1000);
      this.lastFrameTime = now;
      this.update(dt);
      this.renderer.render({
        player: this.player,
        level: this.level,
        metronome: this.metronome,
        state: this.state,
        time: this.time,
      });
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  loadLevel(index) {
    this.level = buildLevel(index);
    this.metronome.configure(this.level);
    this.player.reset(this.level.spawn.x, this.level.spawn.y);
    this.state.startLevel(index, this.level.pearls.length);
    this._syncOverlay();
  }

  restartLevel() {
    this.state.recordFall();
    this.loadLevel(this.state.levelIndex);
  }

  update(dt) {
    this.time += dt;
    this.metronome.update(dt);

    if (this.state.mode !== GAME_STATES.PLAYING) {
      return;
    }

    this.state.levelTime += dt;

    for (const plat of this.level.platforms) {
      plat.update(dt, this.time, this.metronome);
    }
    for (const pearl of this.level.pearls) {
      pearl.update(this.time);
    }

    this.player.update(dt, this.input, this.metronome);

    const { reachedGoal, fellOut, hitHazard } = resolvePlayerWorldCollisions(
      this.player,
      this.level.platforms,
      dt,
      this.worldBounds
    );

    const newPearls = collectPearls(this.player, this.level.pearls);
    if (newPearls > 0) {
      this.state.addPearls(newPearls);
      this.audio.playPearl();
    }

    if (fellOut || hitHazard) {
      this.audio.playFail();
      this.restartLevel();
      return;
    }

    if (this.state.levelTime >= this.level.timeLimit) {
      this.audio.playFail();
      this.state.setMode(GAME_STATES.GAME_OVER);
      this._syncOverlay();
      return;
    }

    if (reachedGoal) {
      this.state.markLevelComplete(this.state.levelIndex);
      if (this.state.hasNextLevel()) {
        this.audio.playLevelComplete();
        this.state.setMode(GAME_STATES.LEVEL_COMPLETE);
      } else {
        this.audio.playVictory();
        this.state.setMode(GAME_STATES.VICTORY);
      }
      this._syncOverlay();
    }
  }

  _unlockAllAudio() {
    this.metronome.unlockAudio();
    this.audio.unlock(this.metronome.audioCtx);
  }

  _handleOverlayAction() {
    this._unlockAllAudio();
    if (this.state.mode === GAME_STATES.PAUSED) {
      this.state.setMode(GAME_STATES.PLAYING);
      this._syncOverlay();
    } else if (this.state.mode === GAME_STATES.MENU || this.state.mode === GAME_STATES.VICTORY) {
      this.state.startNewGame();
      this.loadLevel(0);
    } else if (this.state.mode === GAME_STATES.LEVEL_COMPLETE) {
      this.loadLevel(this.state.levelIndex + 1);
    } else if (this.state.mode === GAME_STATES.GAME_OVER) {
      this.restartLevel();
    }
  }

  togglePause() {
    if (this.state.mode === GAME_STATES.PLAYING) {
      this.input.left = false;
      this.input.right = false;
      this.draggingNode = null;
      this.state.setMode(GAME_STATES.PAUSED);
      this._syncOverlay();
    } else if (this.state.mode === GAME_STATES.PAUSED) {
      this.state.setMode(GAME_STATES.PLAYING);
      this._syncOverlay();
    }
  }

  toggleMuteAll() {
    const muted = this.metronome.toggleMute();
    this.audio.setMuted(muted);
    this.state.setMuted(muted);
    if (this.ui.muteBtn) {
      this.ui.muteBtn.textContent = muted ? "Unmute (M)" : "Mute (M)";
    }
  }

  _renderLevelGrid() {
    const { levelGrid } = this.ui;
    if (!levelGrid) return;
    levelGrid.innerHTML = "";
    LEVEL_DEFINITIONS.forEach((def, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const unlocked = this.state.isLevelUnlocked(idx);
      const done = this.state.isLevelCompleted(idx);
      btn.className = `level-btn${done ? " completed" : ""}`;
      btn.disabled = !unlocked;
      btn.textContent = done ? `L${def.id} ✓` : unlocked ? `L${def.id}` : `L${def.id} 🔒`;
      btn.title = unlocked ? def.name : "Locked";
      btn.addEventListener("click", () => {
        this.metronome.unlockAudio();
        this.loadLevel(idx);
      });
      levelGrid.appendChild(btn);
    });
  }

  _syncOverlay() {
    const { overlay, title, subtitle, meta, action, levelGrid } = this.ui;
    if (this.state.mode === GAME_STATES.PLAYING) {
      overlay.classList.add("hidden");
      return;
    }

    overlay.classList.remove("hidden");
    this._renderLevelGrid();
    if (levelGrid) {
      levelGrid.classList.remove("hidden");
    }

    if (this.state.mode === GAME_STATES.MENU) {
      title.textContent = "G1437: Coral Metronome";
      subtitle.textContent = "Tune the metronome nodes to sync coral platforms and reach the GOAL.";
      meta.textContent = `${this.state.getProgressSummary()} • Levels unlock sequentially`;
      action.textContent = "Play";
    } else if (this.state.mode === GAME_STATES.PAUSED) {
      title.textContent = "Paused";
      subtitle.textContent = `Level ${this.level.id}: ${this.level.name}`;
      meta.textContent = `Pearls: ${this.state.levelPearls}/${this.state.levelPearlTarget} • Press P or Resume to continue`;
      action.textContent = "Resume";
    } else if (this.state.mode === GAME_STATES.LEVEL_COMPLETE) {
      title.textContent = `Level ${this.level.id} Complete`;
      subtitle.textContent = `Cleared "${this.level.name}" in ${this.state.levelTime.toFixed(1)}s.`;
      meta.textContent = `Pearls: ${this.state.levelPearls}/${this.state.levelPearlTarget} • ${this.state.getProgressSummary()}`;
      action.textContent = "Next Level";
    } else if (this.state.mode === GAME_STATES.GAME_OVER) {
      title.textContent = "Tide Expired";
      subtitle.textContent = "Time ran out before reaching the reef goal.";
      meta.textContent = `Adjust Node A (Q/E), B (Z/C), C (1/2) to sync the coral.`;
      action.textContent = "Retry Level";
    } else if (this.state.mode === GAME_STATES.VICTORY) {
      title.textContent = "Abyssal Symphony Complete!";
      subtitle.textContent = "You harmonized all 5 reefs and mastered G1437: Coral Metronome.";
      meta.textContent = `Total Pearls: ${this.state.pearlsCollected} • On-Beat Boosts: ${this.player.onBeatBoosts} • Falls: ${this.state.deaths}`;
      action.textContent = "Play Again";
    }
  }

  _bindEvents() {
    this.ui.action.addEventListener("click", () => this._handleOverlayAction());
    if (this.ui.levelsBtn) {
      this.ui.levelsBtn.addEventListener("click", () => {
        if (this.ui.panel) this.ui.panel.classList.add("hidden");
        this.state.setMode(GAME_STATES.MENU);
        this._syncOverlay();
      });
    }
    if (this.ui.helpBtn) {
      this.ui.helpBtn.addEventListener("click", () => {
        if (!this.ui.panel) return;
        this.ui.panel.classList.remove("hidden");
        this.ui.panel.innerHTML =
          "<strong>How to Play:</strong><br/>" +
          "• Move: <code>A/D</code> or <code>←/→</code> &nbsp;|&nbsp; Jump: <code>W/↑/Space</code><br/>" +
          "• Tune metronome weights: drag them or press <code>Q/E</code> (A), <code>Z/C</code> (B), <code>1/2</code> (C)<br/>" +
          "• Avoid calcifying barriers & don't linger on crumbling tiles (2s timer).";
      });
    }
    if (this.ui.settingsBtn) {
      this.ui.settingsBtn.addEventListener("click", () => {
        if (!this.ui.panel) return;
        this.ui.panel.classList.remove("hidden");
        const audioState = this.metronome.muted ? "Muted" : "On";
        this.ui.panel.innerHTML =
          `<strong>Settings:</strong> Audio is currently <strong>${audioState}</strong>.<br/>` +
          "Press <code>M</code> or click <strong>Mute</strong> below the canvas to toggle audio.";
      });
    }
    if (this.ui.pauseBtn) {
      this.ui.pauseBtn.addEventListener("click", () => this.togglePause());
    }
    if (this.ui.restartBtn) {
      this.ui.restartBtn.addEventListener("click", () => {
        if (this.state.mode === GAME_STATES.PLAYING || this.state.mode === GAME_STATES.PAUSED) {
          this.restartLevel();
        }
      });
    }
    if (this.ui.muteBtn) {
      this.ui.muteBtn.addEventListener("click", () => this.toggleMuteAll());
    }

    window.addEventListener("keydown", (e) => {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space", " "].includes(e.key)) {
        e.preventDefault();
      }
      this._unlockAllAudio();

      if (e.code === "ArrowLeft" || e.code === "KeyA") this.input.left = true;
      if (e.code === "ArrowRight" || e.code === "KeyD") this.input.right = true;
      if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space") {
        if (this.state.mode === GAME_STATES.PLAYING) {
          this.player.queueJump();
          this.audio.playJump(this.metronome.isOnBeatWindow());
        }
      }
      if (e.code === "KeyP" || e.code === "Escape") {
        this.togglePause();
      }
      if (e.code === "KeyR" && this.state.mode === GAME_STATES.PLAYING) {
        this.restartLevel();
      }
      if (e.code === "KeyM") {
        this.toggleMuteAll();
      }
      // Keyboard controls for sliding pendulum weights (only while playing)
      if (this.state.mode === GAME_STATES.PLAYING) {
        if (e.code === "KeyQ") this.metronome.nodeA.nudgeWeight(-0.08);
        if (e.code === "KeyE") this.metronome.nodeA.nudgeWeight(0.08);
        if (e.code === "KeyZ") this.metronome.nodeB.nudgeWeight(-0.08);
        if (e.code === "KeyC") this.metronome.nodeB.nudgeWeight(0.08);
        if (this.metronome.nodeCEnabled) {
          if (e.code === "Digit1") this.metronome.nodeC.nudgeWeight(-0.08);
          if (e.code === "Digit2") this.metronome.nodeC.nudgeWeight(0.08);
        }
      }
    });

    window.addEventListener("keyup", (e) => {
      if (e.code === "ArrowLeft" || e.code === "KeyA") this.input.left = false;
      if (e.code === "ArrowRight" || e.code === "KeyD") this.input.right = false;
    });

    window.addEventListener("blur", () => {
      this.input.left = false;
      this.input.right = false;
      this.draggingNode = null;
    });

    // Mouse controls for dragging pendulum weights on the canvas
    const toCanvasPos = (ev) => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: ((ev.clientX - rect.left) / rect.width) * GAME_WIDTH,
        y: ((ev.clientY - rect.top) / rect.height) * GAME_HEIGHT,
      };
    };

    const applyDrag = (pos) => {
      if (!this.draggingNode) return;
      const topY = 48;
      const bottomY = 92;
      const normalized = (pos.y - topY) / (bottomY - topY);
      this.draggingNode.setWeight(normalized);
    };

    this.canvas.addEventListener("mousedown", (ev) => {
      this._unlockAllAudio();
      if (this.state.mode !== GAME_STATES.PLAYING) return;
      const pos = toCanvasPos(ev);
      if (pos.y >= 12 && pos.y <= 106) {
        if (this.metronome.nodeCEnabled) {
          if (Math.abs(pos.x - (GAME_WIDTH - 280)) <= 44) {
            this.draggingNode = this.metronome.nodeA;
          } else if (Math.abs(pos.x - (GAME_WIDTH - 178)) <= 44) {
            this.draggingNode = this.metronome.nodeB;
          } else if (Math.abs(pos.x - (GAME_WIDTH - 76)) <= 44) {
            this.draggingNode = this.metronome.nodeC;
          }
        } else {
          if (Math.abs(pos.x - (GAME_WIDTH - 220)) <= 44) {
            this.draggingNode = this.metronome.nodeA;
          } else if (Math.abs(pos.x - (GAME_WIDTH - 105)) <= 44) {
            this.draggingNode = this.metronome.nodeB;
          }
        }
        applyDrag(pos);
      }
    });

    window.addEventListener("mousemove", (ev) => {
      if (!this.draggingNode) return;
      applyDrag(toCanvasPos(ev));
    });

    window.addEventListener("mouseup", () => {
      this.draggingNode = null;
    });
  }
}
