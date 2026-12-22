import { PLATFORM_TYPES } from "./constants.js";

/**
 * Axis-aligned bounding box overlap check.
 */
export function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

/**
 * Resolves player movement against active platforms with separated X/Y axes.
 * Returns { reachedGoal, fellOut }.
 */
export function resolvePlayerWorldCollisions(player, platforms, dt, worldBounds) {
  player.grounded = false;
  let reachedGoal = false;
  let hitHazard = false;

  // Horizontal pass
  player.x += player.vx * dt;
  for (const plat of platforms) {
    if (!plat.solid) continue;
    if (!rectsOverlap(player, plat)) continue;

    if (plat.type === PLATFORM_TYPES.GOAL) {
      reachedGoal = true;
      continue;
    }

    if (plat.type === PLATFORM_TYPES.BARRIER) {
      hitHazard = true;
      continue;
    }

    if (player.vx > 0) {
      player.x = plat.x - player.width;
      player.vx = 0;
    } else if (player.vx < 0) {
      player.x = plat.x + plat.width;
      player.vx = 0;
    }
  }

  // Clamp to horizontal world bounds
  if (player.x < 0) {
    player.x = 0;
    player.vx = 0;
  } else if (player.x + player.width > worldBounds.width) {
    player.x = worldBounds.width - player.width;
    player.vx = 0;
  }

  // Vertical pass
  player.y += player.vy * dt;
  for (const plat of platforms) {
    if (!plat.solid) continue;
    if (!rectsOverlap(player, plat)) continue;

    if (plat.type === PLATFORM_TYPES.GOAL) {
      reachedGoal = true;
      continue;
    }

    if (plat.type === PLATFORM_TYPES.BARRIER) {
      hitHazard = true;
      continue;
    }

    if (player.vy > 0) {
      player.y = plat.y - player.height;
      player.vy = 0;
      player.grounded = true;
      if (plat.type === PLATFORM_TYPES.UNSTABLE) {
        plat.triggerCrumble();
      }
      // Carry player with moving platform
      player.x += plat.dx;
      player.y += plat.dy;
    } else if (player.vy < 0) {
      player.y = plat.y + plat.height;
      player.vy = 0;
    }
  }

  const fellOut = player.y > worldBounds.height + 60;
  return { reachedGoal, fellOut, hitHazard };
}

/**
 * Checks player-pearl circle vs AABB overlap and returns count newly collected.
 */
export function collectPearls(player, pearls) {
  let collectedNow = 0;
  const px = player.x + player.width * 0.5;
  const py = player.y + player.height * 0.5;
  const pr = Math.max(player.width, player.height) * 0.45;

  for (const pearl of pearls) {
    if (pearl.collected) continue;
    const dx = px - pearl.x;
    const dy = py - pearl.y;
    const hitDist = pr + pearl.radius;
    if (dx * dx + dy * dy <= hitDist * hitDist) {
      pearl.collected = true;
      collectedNow += 1;
    }
  }

  return collectedNow;
}
