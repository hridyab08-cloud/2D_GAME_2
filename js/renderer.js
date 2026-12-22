import { GAME_WIDTH, GAME_HEIGHT, PALETTE, PLATFORM_TYPES } from "./constants.js";

/**
 * Handles all HTML5 Canvas rendering for G1437: Coral Metronome.
 */
export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.bubbles = Array.from({ length: 24 }, (_, i) => ({
      x: (i * 97) % GAME_WIDTH,
      y: (i * 53) % GAME_HEIGHT,
      r: 2 + (i % 5),
      speed: 14 + (i % 4) * 8,
    }));
  }

  render(world) {
    const { ctx } = this;
    const { player, level, metronome, state, time } = world;

    this._drawBackground(time, metronome);
    this._drawPlatforms(level.platforms, metronome);
    this._drawPearls(level.pearls, metronome);
    this._drawPlayer(player, metronome);
    this._drawHUD(level, metronome, state);

    void ctx;
  }

  _drawBackground(time, metronome) {
    const { ctx } = this;
    const grad = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    grad.addColorStop(0, PALETTE.bgTop);
    grad.addColorStop(0.65, "#083650");
    grad.addColorStop(1, PALETTE.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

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
        const isOdd = p.type === PLATFORM_TYPES.CORAL_ODD;
        const baseColor = isOdd ? PALETTE.coralOdd : PALETTE.coralEven;
        ctx.save();
        ctx.globalAlpha = p.solid ? 1 : 0.22;
        ctx.fillStyle = baseColor;
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, p.width, p.height, 8);
        ctx.fill();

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

    ctx.fillStyle = PALETTE.hudText;
    ctx.textAlign = "left";
    ctx.font = "bold 16px 'Segoe UI', sans-serif";
    ctx.fillText(`Level ${level.id}/5: ${level.name}`, 20, 28);

    ctx.font = "14px 'Segoe UI', sans-serif";
    ctx.fillStyle = "#b9e4f0";
    ctx.fillText(
      `Pearls: ${state.levelPearls}/${state.levelPearlTarget}   BPM: ${metronome.bpm}`,
      20,
      50
    );

    // Visual metronome beat pips (top-right)
    const startX = GAME_WIDTH - 140;
    const y = 30;
    const beatInMeasure = metronome.getBeatInMeasure();
    for (let i = 1; i <= metronome.beatsPerMeasure; i++) {
      const isActive = i === beatInMeasure;
      const isOdd = i % 2 === 1;
      const radius = isActive ? 9 + metronome.pulse * 3 : 6;
      ctx.beginPath();
      ctx.arc(startX + (i - 1) * 30, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = isActive
        ? isOdd
          ? PALETTE.coralOdd
          : PALETTE.coralEven
        : "rgba(238, 248, 251, 0.28)";
      ctx.fill();
    }

    // Legend below pips
    ctx.textAlign = "right";
    ctx.font = "12px 'Segoe UI', sans-serif";
    ctx.fillStyle = metronome.isOddBeat() ? PALETTE.coralOdd : PALETTE.coralEven;
    ctx.fillText(
      metronome.isOddBeat() ? "ODD BEAT (Coral Red)" : "EVEN BEAT (Tide Blue)",
      GAME_WIDTH - 20,
      54
    );

    ctx.restore();
  }
}
