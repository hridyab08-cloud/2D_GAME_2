import { PLATFORM_TYPES } from "./constants.js";

/**
 * Reusable platform structure supporting solid ground, beat-synced coral,
 * moving tide platforms, and the level goal.
 */
export class Platform {
  constructor(def) {
    this.x = def.x;
    this.y = def.y;
    this.baseX = def.x;
    this.baseY = def.y;
    this.width = def.width;
    this.height = def.height;
    this.type = def.type || PLATFORM_TYPES.SOLID;

    // Optional motion for MOVING platforms
    this.moveX = def.moveX || 0;
    this.moveY = def.moveY || 0;
    this.speed = def.speed || 1;
    this.offset = def.offset || 0;
    this.dx = 0;
    this.dy = 0;

    this.active = true;
    this.solid = true;
  }

  update(dt, time, metronome) {
    const prevX = this.x;
    const prevY = this.y;

    if (this.type === PLATFORM_TYPES.MOVING) {
      const wave = Math.sin(time * this.speed + this.offset);
      this.x = this.baseX + this.moveX * wave;
      this.y = this.baseY + this.moveY * wave;
    }

    this.dx = this.x - prevX;
    this.dy = this.y - prevY;

    if (this.type === PLATFORM_TYPES.CORAL_ODD) {
      this.solid = metronome.isOddBeat();
      this.active = this.solid;
    } else if (this.type === PLATFORM_TYPES.CORAL_EVEN) {
      this.solid = metronome.isEvenBeat();
      this.active = this.solid;
    } else {
      this.solid = true;
      this.active = true;
    }
  }
}

/**
 * Collectible pearl placed along rhythm routes.
 */
export class Pearl {
  constructor(x, y, radius = 9) {
    this.x = x;
    this.y = y;
    this.baseY = y;
    this.radius = radius;
    this.collected = false;
  }

  update(time) {
    if (!this.collected) {
      this.y = this.baseY + Math.sin(time * 3.5 + this.x * 0.05) * 4;
    }
  }
}
