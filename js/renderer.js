import { GAME_WIDTH, GAME_HEIGHT, PALETTE, PLATFORM_TYPES } from "./constants.js";

/**
 * Handles all HTML5 Canvas rendering for G1437: Coral Metronome.
 */
export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.bgGradients = {};
    this.bubbles = Array.from({ length: 24 }, (_, i) => ({
      x: (i * 97) % GAME_WIDTH,
      y: (i * 53) % GAME_HEIGHT,
      r: 2 + (i % 5),
      speed: 14 + (i % 4) * 8,
    }));
    this.particles = Array.from({ length: 18 }, (_, i) => ({
      x: (i * 131) % GAME_WIDTH,
      y: (i * 73) % GAME_HEIGHT,
      r: 1.2 + (i % 3) * 0.6,
      speed: 8 + (i % 5) * 4,
      hue: i % 2 === 0 ? "rgba(56, 228, 197, 0.35)" : "rgba(255, 209, 102, 0.28)",
    }));
  }

  render(world) {
    const { ctx } = this;
    const { player, level, metronome, state, time } = world;

    this._drawBackground(time, metronome, level.id);
    this._drawPlatforms(level.platforms, metronome);
    this._drawPearls(level.pearls, metronome);
    this._drawPlayer(player, metronome);
    this._drawHUD(level, metronome, state);
  }

  _drawBackground(time, metronome, levelId = 1) {
    const { ctx } = this;
    const themeKey = levelId >= 4 ? "storm" : "reef";
    if (!this.bgGradients[themeKey]) {
      const grad = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
      if (themeKey === "storm") {
        grad.addColorStop(0, "#10324a");
        grad.addColorStop(0.65, "#081f33");
        grad.addColorStop(1, "#040f1a");
      } else {
        grad.addColorStop(0, PALETTE.bgTop);
        grad.addColorStop(0.65, "#083650");
        grad.addColorStop(1, PALETTE.bgBottom);
      }
      this.bgGradients[themeKey] = grad;
    }
    ctx.fillStyle = this.bgGradients[themeKey];
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Occasional storm-lit surface flash on Level 4+
    if (levelId >= 4 && Math.sin(time * 2.1) > 0.985) {
      ctx.fillStyle = "rgba(180, 230, 255, 0.14)";
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    }

    // Soft caustic light shafts descending from the surface
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const sway = Math.sin(time * 0.4 + i * 1.7) * 28;
      const x = 140 + i * 230 + sway;
      const rayGrad = ctx.createLinearGradient(x, 0, x, GAME_HEIGHT * 0.85);
      rayGrad.addColorStop(0, "rgba(130, 235, 255, 0.11)");
      rayGrad.addColorStop(1, "rgba(130, 235, 255, 0)");
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(x - 36, 0);
      ctx.lineTo(x + 36, 0);
      ctx.lineTo(x + 115, GAME_HEIGHT * 0.85);
      ctx.lineTo(x - 75, GAME_HEIGHT * 0.85);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Distant coral reef silhouette ridge
    ctx.fillStyle = "rgba(4, 24, 38, 0.55)";
    ctx.beginPath();
    ctx.moveTo(0, GAME_HEIGHT);
    for (let x = 0; x <= GAME_WIDTH; x += 60) {
      const h = 44 + Math.sin(x * 0.015) * 22 + Math.cos(x * 0.037) * 14;
      ctx.lineTo(x, GAME_HEIGHT - h);
    }
    ctx.lineTo(GAME_WIDTH, GAME_HEIGHT);
    ctx.closePath();
    ctx.fill();

    // Swaying background kelp strands
    ctx.save();
    ctx.strokeStyle = "rgba(38, 166, 154, 0.28)";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    for (let i = 0; i < 7; i++) {
      const baseX = 70 + i * 140;
      const kelpHeight = 95 + (i % 3) * 35;
      const tipSway = Math.sin(time * 1.4 + i) * 16;
      ctx.beginPath();
      ctx.moveTo(baseX, GAME_HEIGHT);
      ctx.quadraticCurveTo(
        baseX + tipSway * 0.5,
        GAME_HEIGHT - kelpHeight * 0.55,
        baseX + tipSway,
        GAME_HEIGHT - kelpHeight
      );
      ctx.stroke();
    }
    ctx.restore();

    // Subtle beat-reactive underwater glow
    if (metronome.pulse > 0.05) {
      ctx.fillStyle = `rgba(56, 228, 197, ${metronome.pulse * 0.06})`;
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    }

    // Rising ambient bubbles
    ctx.fillStyle = "rgba(190, 240, 250, 0.18)";
    for (const b of this.bubbles) {
      const y = (b.y - time * b.speed) % GAME_HEIGHT;
      const wrappedY = y < 0 ? y + GAME_HEIGHT : y;
      ctx.beginPath();
      ctx.arc(b.x + Math.sin(time + b.r) * 6, wrappedY, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Floating bioluminescent particles
    for (const pt of this.particles) {
      const px = (pt.x + Math.sin(time * 0.7 + pt.r) * 18 + GAME_WIDTH) % GAME_WIDTH;
      const py = (pt.y - time * pt.speed) % GAME_HEIGHT;
      const wrappedY = py < 0 ? py + GAME_HEIGHT : py;
      ctx.fillStyle = pt.hue;
      ctx.beginPath();
      ctx.arc(px, wrappedY, pt.r + metronome.pulse * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawPlatforms(platforms, metronome) {
    const { ctx } = this;

    for (const p of platforms) {
      if (p.type === PLATFORM_TYPES.SOLID) {
        ctx.fillStyle = PALETTE.solid;
        ctx.fillRect(p.x, p.y, p.width, p.height);
        ctx.fillStyle = PALETTE.solidTop;
        ctx.fillRect(p.x, p.y, p.width, 5);
      } else if (p.type === PLATFORM_TYPES.MOVING) {
        ctx.fillStyle = PALETTE.moving;
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, p.width, p.height, 6);
        ctx.fill();
      } else if (p.type === PLATFORM_TYPES.UNSTABLE) {
        if (p.crumbled) continue;
        const progress = p.crumbling ? p.crumbleTimer / p.crumbleDuration : 0;
        const shakeX = p.crumbling ? Math.sin(progress * 45) * 2.5 : 0;
        ctx.save();
        ctx.globalAlpha = 1 - progress * 0.45;
        ctx.fillStyle = p.crumbling ? "#e76f51" : PALETTE.unstable;
        ctx.beginPath();
        ctx.roundRect(p.x + shakeX, p.y, p.width, p.height, 6);
        ctx.fill();
        if (p.crumbling) {
          // Fracture crack lines while crumbling
          ctx.strokeStyle = "rgba(6, 33, 52, 0.75)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(p.x + shakeX + p.width * 0.3, p.y);
          ctx.lineTo(p.x + shakeX + p.width * 0.42, p.y + p.height * 0.6);
          ctx.moveTo(p.x + shakeX + p.width * 0.68, p.y);
          ctx.lineTo(p.x + shakeX + p.width * 0.56, p.y + p.height * 0.75);
          ctx.stroke();

          ctx.fillStyle = "#fff3b0";
          ctx.fillRect(p.x + shakeX, p.y + p.height - 4, p.width * (1 - progress), 4);
        }
        ctx.restore();
      } else if (p.type === PLATFORM_TYPES.BARRIER) {
        ctx.save();
        ctx.shadowColor = "rgba(255, 107, 107, 0.55)";
        ctx.shadowBlur = 8 + metronome.pulse * 6;
        ctx.fillStyle = PALETTE.barrier;
        ctx.strokeStyle = "#ff6b6b";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, p.width, p.height, 6);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
        // Inner calcified shimmer stripe
        ctx.fillStyle = "rgba(255, 107, 107, 0.45)";
        ctx.fillRect(p.x + p.width / 2 - 2, p.y + 8, 4, p.height - 16);
        ctx.restore();
      } else if (p.type === PLATFORM_TYPES.GOAL) {
        ctx.fillStyle = `rgba(123, 241, 168, ${0.72 + metronome.pulse * 0.28})`;
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, p.width, p.height, 10);
        ctx.fill();
        ctx.fillStyle = "#062134";
        ctx.font = "bold 13px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("GOAL", p.x + p.width / 2, p.y + p.height / 2 + 5);
      } else {
        const baseColor =
          p.type === PLATFORM_TYPES.CORAL_ODD
            ? PALETTE.coralOdd
            : p.type === PLATFORM_TYPES.CORAL_C
              ? PALETTE.coralC
              : PALETTE.coralEven;
        ctx.save();
        ctx.globalAlpha = p.solid ? 1 : 0.22;
        if (p.solid) {
          ctx.shadowColor = baseColor;
          ctx.shadowBlur = 10 + metronome.pulse * 8;
        }
        ctx.fillStyle = baseColor;
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, p.width, p.height, 8);
        ctx.fill();
        ctx.shadowBlur = 0;

        if (!p.solid) {
          ctx.strokeStyle = baseColor;
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 6]);
          ctx.strokeRect(p.x + 1, p.y + 1, p.width - 2, p.height - 2);
        }
        ctx.restore();
      }
    }
  }

  _drawPearls(pearls, metronome) {
    const { ctx } = this;
    for (const pearl of pearls) {
      if (pearl.collected) continue;
      const r = pearl.radius + metronome.pulse * 2;
      ctx.fillStyle = PALETTE.pearl;
      ctx.beginPath();
      ctx.arc(pearl.x, pearl.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  _drawPlayer(player, metronome) {
    const { ctx } = this;
    const cx = player.x + player.width / 2;
    const cy = player.y + player.height;

    ctx.save();
    ctx.translate(cx, cy);
    // Subtle forward tilt when running
    const tilt = (player.vx / 265) * 0.12;
    ctx.rotate(tilt);
    ctx.scale(1 / player.squash, player.squash);

    // Body
    ctx.fillStyle = PALETTE.player;
    ctx.beginPath();
    ctx.roundRect(-player.width / 2, -player.height, player.width, player.height, 8);
    ctx.fill();

    // Visor / facing indicator
    ctx.fillStyle = PALETTE.playerAccent;
    const eyeX = player.facing > 0 ? 4 : -12;
    ctx.fillRect(eyeX, -player.height + 9, 8, 6);

    // Subtle beat halo when in jump boost window
    if (metronome.isOnBeatWindow()) {
      ctx.strokeStyle = "rgba(255, 209, 102, 0.75)";
      ctx.lineWidth = 2;
      ctx.strokeRect(-player.width / 2 - 2, -player.height - 2, player.width + 4, player.height + 4);
    }

    ctx.restore();
  }

  _drawHUD(level, metronome, state) {
    const { ctx } = this;
    ctx.save();

    const remaining = Math.max(0, level.timeLimit - state.levelTime);
    ctx.fillStyle = PALETTE.hudText;
    ctx.textAlign = "left";
    ctx.font = "bold 16px 'Segoe UI', sans-serif";
    ctx.fillText(`Level ${level.id}/5: ${level.name}`, 20, 28);

    ctx.font = "14px 'Segoe UI', sans-serif";
    ctx.fillStyle = remaining < 12 ? PALETTE.coralOdd : "#b9e4f0";
    ctx.fillText(
      `Pearls: ${state.levelPearls}/${state.levelPearlTarget}   Time: ${remaining.toFixed(1)}s`,
      20,
      50
    );

    // Interactive pendulum node widgets (top-right)
    if (metronome.nodeCEnabled) {
      this._drawPendulumWidget(metronome.nodeA, GAME_WIDTH - 280, 18, "Q/E");
      this._drawPendulumWidget(metronome.nodeB, GAME_WIDTH - 178, 18, "Z/C");
      this._drawPendulumWidget(metronome.nodeC, GAME_WIDTH - 76, 18, "1/2");
    } else {
      this._drawPendulumWidget(metronome.nodeA, GAME_WIDTH - 220, 18, "Q/E");
      this._drawPendulumWidget(metronome.nodeB, GAME_WIDTH - 105, 18, "Z/C");
    }

    // Introductory hint bar (shown on levels that define a hint)
    if (level.hint) {
      ctx.fillStyle = "rgba(6, 33, 52, 0.72)";
      ctx.beginPath();
      ctx.roundRect(20, 62, 610, 26, 8);
      ctx.fill();
      ctx.fillStyle = "#d4f5f0";
      ctx.font = "12px 'Segoe UI', sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(level.hint, 32, 79);
    }

    ctx.restore();
  }

  _drawPendulumWidget(node, x, y, keysHint) {
    const { ctx } = this;
    const armLen = 58;
    const isActive = node.isActiveBeat();

    ctx.save();
    // Panel backing
    ctx.fillStyle = "rgba(6, 33, 52, 0.72)";
    ctx.strokeStyle = isActive ? node.color : "rgba(238, 248, 251, 0.2)";
    ctx.lineWidth = isActive ? 2 : 1;
    ctx.beginPath();
    ctx.roundRect(x - 42, y - 6, 84, 92, 10);
    ctx.fill();
    ctx.stroke();

    // Label & BPM
    ctx.fillStyle = node.color;
    ctx.font = "bold 11px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${node.label} ${node.bpm}`, x, y + 8);

    // Pendulum arm & sliding weight
    const pivotY = y + 18;
    ctx.translate(x, pivotY);
    ctx.rotate(node.swingAngle);

    ctx.strokeStyle = "rgba(238, 248, 251, 0.7)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, armLen);
    ctx.stroke();

    const weightY = 12 + node.weight * (armLen - 16);
    ctx.fillStyle = isActive ? node.color : "#9fd0de";
    ctx.beginPath();
    ctx.roundRect(-9, weightY - 6, 18, 12, 4);
    ctx.fill();

    ctx.restore();

    // Key hint below widget
    ctx.save();
    ctx.fillStyle = "rgba(190, 224, 236, 0.75)";
    ctx.font = "10px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`drag / ${keysHint}`, x, y + 81);
    ctx.restore();
  }
}
