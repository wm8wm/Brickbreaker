import { BALL, BRICK_TYPE } from './constants.js';

function circleRectTest(cx, cy, r, rx, ry, rw, rh) {
  const nx = Math.max(rx, Math.min(cx, rx + rw));
  const ny = Math.max(ry, Math.min(cy, ry + rh));
  const dx = cx - nx;
  const dy = cy - ny;
  const d2 = dx * dx + dy * dy;
  return { hit: d2 <= r * r, nx, ny };
}

export function collideBallPaddle(ball, paddle, extraSpeedMultiplier = 1) {
  if (ball.stuck) return false;
  if (ball.vy <= 0) return false;
  const r = ball.radius;
  const { hit } = circleRectTest(ball.x, ball.y, r, paddle.x, paddle.y, paddle.width, paddle.height);
  if (!hit) return false;

  ball.y = paddle.y - r - 0.1;

  const hitOffset = (ball.x - paddle.centerX) / (paddle.width / 2);
  const clamped = Math.max(-1, Math.min(1, hitOffset));
  const maxAngle = (BALL.maxPaddleBounceAngleDeg * Math.PI) / 180;
  const angle = clamped * maxAngle;

  const speed = ball.intrinsicSpeed() * extraSpeedMultiplier;
  ball.vx = Math.sin(angle) * speed;
  ball.vy = -Math.cos(angle) * speed;
  return true;
}

// Resolves nearest brick collision. Returns { brick, direct: true } or null.
export function collideBallBricks(ball, bricks) {
  const r = ball.radius;
  let best = null;
  let bestDist2 = Infinity;

  for (const b of bricks) {
    if (!b.alive) continue;
    const { hit, nx, ny } = circleRectTest(ball.x, ball.y, r, b.x, b.y, b.width, b.height);
    if (!hit) continue;
    const dx = ball.x - nx;
    const dy = ball.y - ny;
    const d2 = dx * dx + dy * dy;
    if (d2 < bestDist2) {
      bestDist2 = d2;
      best = { brick: b, nx, ny };
    }
  }

  if (!best) return null;

  const { brick, nx, ny } = best;
  const dx = ball.x - nx;
  const dy = ball.y - ny;

  if (dx === 0 && dy === 0) {
    ball.vy = -ball.vy;
  } else {
    const onHorizontalEdge = ny === brick.y || ny === brick.y + brick.height;
    const onVerticalEdge = nx === brick.x || nx === brick.x + brick.width;
    if (onHorizontalEdge && !onVerticalEdge) {
      ball.vy = -ball.vy;
    } else if (onVerticalEdge && !onHorizontalEdge) {
      ball.vx = -ball.vx;
    } else {
      const penX = r - Math.abs(dx);
      const penY = r - Math.abs(dy);
      if (penX < penY) ball.vx = -ball.vx;
      else ball.vy = -ball.vy;
    }
    const dist = Math.hypot(dx, dy) || 1;
    const push = (r - dist) + 0.1;
    ball.x += (dx / dist) * push;
    ball.y += (dy / dist) * push;
  }

  return { brick };
}

// Destroys all breakable bricks whose center is within radius of (cx, cy), except the excluded one.
// Returns array of destroyed bricks.
export function explodeAt(cx, cy, radius, bricks, excludeBrick = null) {
  const destroyed = [];
  const r2 = radius * radius;
  for (const b of bricks) {
    if (!b.alive) continue;
    if (b === excludeBrick) continue;
    if (!b.breakable) continue;
    const bx = b.x + b.width / 2;
    const by = b.y + b.height / 2;
    const dx = bx - cx;
    const dy = by - cy;
    if (dx * dx + dy * dy <= r2) {
      b.alive = false;
      destroyed.push(b);
    }
  }
  return destroyed;
}
