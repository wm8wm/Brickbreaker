import { BALL, CANVAS, COLORS } from './constants.js';

export class Ball {
  constructor() {
    this.radius = BALL.radius;
    this.baseSpeed = BALL.baseSpeed;
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.stuck = true;
    this.bricksBrokenThisLife = 0;
    this.alive = true;
  }

  stickToPaddle(paddle) {
    this.stuck = true;
    this.x = paddle.centerX;
    this.y = paddle.y - this.radius - 2;
    this.vx = 0;
    this.vy = 0;
  }

  resetForNewLife(paddle) {
    this.stickToPaddle(paddle);
    this.bricksBrokenThisLife = 0;
    this.alive = true;
  }

  launch(speedMultiplier = 1, angleOffsetDeg = 0) {
    if (!this.stuck) return;
    this.stuck = false;
    const baseDeg = BALL.launchAngleDeg + angleOffsetDeg;
    const rad = (baseDeg * Math.PI) / 180;
    const sign = Math.random() < 0.5 ? -1 : 1;
    const speed = this.intrinsicSpeed() * speedMultiplier;
    this.vx = sign * Math.sin(rad) * speed;
    this.vy = -Math.cos(rad) * speed;
  }

  launchInDirection(vx, vy) {
    this.stuck = false;
    this.vx = vx;
    this.vy = vy;
  }

  intrinsicSpeed() {
    const mult = 1 + Math.min(
      BALL.speedBumpPerBrick * this.bricksBrokenThisLife,
      BALL.maxSpeedMultiplier - 1,
    );
    return this.baseSpeed * mult;
  }

  // Scales current velocity so that its magnitude matches intrinsicSpeed * extraMultiplier.
  rescaleToTargetSpeed(extraMultiplier = 1) {
    const target = this.intrinsicSpeed() * extraMultiplier;
    const cur = Math.hypot(this.vx, this.vy);
    if (cur < 1e-6) return;
    const k = target / cur;
    this.vx *= k;
    this.vy *= k;
  }

  onBrickBroken(extraMultiplier = 1) {
    this.bricksBrokenThisLife++;
    this.rescaleToTargetSpeed(extraMultiplier);
  }

  update(dt, paddle) {
    if (this.stuck) {
      this.x = paddle.centerX;
      this.y = paddle.y - this.radius - 2;
      return;
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }

  reflectWalls() {
    let lost = false;
    if (this.x - this.radius < 0) {
      this.x = this.radius;
      this.vx = Math.abs(this.vx);
    } else if (this.x + this.radius > CANVAS.width) {
      this.x = CANVAS.width - this.radius;
      this.vx = -Math.abs(this.vx);
    }
    if (this.y - this.radius < 0) {
      this.y = this.radius;
      this.vy = Math.abs(this.vy);
    }
    if (this.y - this.radius > CANVAS.height) {
      lost = true;
      this.alive = false;
    }
    return lost;
  }

  render(ctx, explosive = false) {
    ctx.save();
    const color = explosive ? COLORS.ballExplosive : COLORS.ball;
    ctx.shadowBlur = explosive ? 14 : 8;
    ctx.shadowColor = color;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
