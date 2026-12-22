import { PHYSICS } from "./constants.js";

/**
 * Player entity with responsive platformer physics:
 * coyote time, jump buffering, and smooth acceleration/deceleration.
 */
export class Player {
  constructor(x = 60, y = 400) {
    this.width = 28;
    this.height = 36;
    this.spawnX = x;
    this.spawnY = y;
    this.reset(x, y);
  }

  reset(x = this.spawnX, y = this.spawnY) {
    this.spawnX = x;
    this.spawnY = y;
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.grounded = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.squash = 1;
    this.onBeatBoosts = 0;
  }

  queueJump() {
    this.jumpBufferTimer = PHYSICS.jumpBufferTime;
  }

  update(dt, input, metronome) {
    const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const accel = this.grounded ? PHYSICS.groundAccel : PHYSICS.airAccel;

    if (moveDir !== 0) {
      this.facing = moveDir;
      this.vx += moveDir * accel * dt;
      if (Math.abs(this.vx) > PHYSICS.moveSpeed) {
        this.vx = Math.sign(this.vx) * PHYSICS.moveSpeed;
      }
    } else if (this.grounded) {
      const drop = PHYSICS.friction * dt;
      if (Math.abs(this.vx) <= drop) {
        this.vx = 0;
      } else {
        this.vx -= Math.sign(this.vx) * drop;
      }
    } else {
      this.vx *= Math.pow(0.92, dt * 60);
    }

    if (this.grounded) {
      this.coyoteTimer = PHYSICS.coyoteTime;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      const onBeat = metronome && metronome.isOnBeatWindow();
      const boost = onBeat ? 1.07 : 1;
      this.vy = PHYSICS.jumpVelocity * boost;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.squash = onBeat ? 1.24 : 1.15;
      if (onBeat) this.onBeatBoosts += 1;
    }

    this.vy = Math.min(PHYSICS.maxFallSpeed, this.vy + PHYSICS.gravity * dt);
    this.squash += (1 - this.squash) * Math.min(1, dt * 12);
  }
}
