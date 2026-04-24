import { BALL, BRICK, CANVAS, COLORS, GAME, POWERUP, POWERUP_TYPE, STATES } from './constants.js';
import { Paddle } from './paddle.js';
import { Ball } from './ball.js';
import { buildBricksFromLayout, countAliveBreakable } from './brick.js';
import { collideBallPaddle, collideBallBricks, explodeAt } from './collision.js';
import { Powerup } from './powerup.js';
import { LEVELS } from './levels.js';
import {
  renderHUD, renderMenu, renderPaused,
  renderLevelComplete, renderGameOver, renderWin, renderLaunchHint,
} from './ui.js';

export class Game {
  constructor(ctx, input) {
    this.ctx = ctx;
    this.input = input;
    this.state = STATES.MENU;
    this.paddle = new Paddle();
    this.balls = [new Ball()];
    this.bricks = [];
    this.powerups = [];
    this.explosionRings = []; // { x, y, r, bornAt, life }
    this.score = 0;
    this.lives = GAME.startingLives;
    this.levelIndex = 0;
    this.timeMs = 0;

    this.speedBoostExpiresAt = 0;
    this.explosionHitsLeft = 0;

    this.balls[0].stickToPaddle(this.paddle);
  }

  startNewGame() {
    this.score = 0;
    this.lives = GAME.startingLives;
    this.levelIndex = 0;
    this.clearActivePowerups();
    this.loadCurrentLevel();
    this.state = STATES.PLAYING;
  }

  clearActivePowerups() {
    this.speedBoostExpiresAt = 0;
    this.explosionHitsLeft = 0;
    this.powerups = [];
    this.explosionRings = [];
  }

  loadCurrentLevel() {
    this.bricks = buildBricksFromLayout(LEVELS[this.levelIndex]);
    this.powerups = [];
    this.explosionRings = [];
    this.paddle.reset();
    this.balls = [new Ball()];
    this.balls[0].stickToPaddle(this.paddle);
  }

  advanceLevel() {
    this.levelIndex++;
    if (this.levelIndex >= LEVELS.length) {
      this.state = STATES.WIN;
    } else {
      this.clearActivePowerups();
      this.loadCurrentLevel();
      this.state = STATES.PLAYING;
    }
  }

  loseLife() {
    this.lives--;
    if (this.lives <= 0) {
      this.state = STATES.GAME_OVER;
    } else {
      this.clearActivePowerups();
      this.paddle.reset();
      this.balls = [new Ball()];
      this.balls[0].resetForNewLife(this.paddle);
    }
  }

  get speedMultiplier() {
    return this.timeMs < this.speedBoostExpiresAt ? POWERUP.speedBoostMultiplier : 1;
  }

  get explosionActive() {
    return this.explosionHitsLeft > 0;
  }

  activatePowerup(type) {
    switch (type) {
      case POWERUP_TYPE.MULTIBALL:
        this.spawnMultiball();
        break;
      case POWERUP_TYPE.SPEED: {
        const duration = POWERUP.speedBoostDurationSec * 1000;
        // Refresh duration from now (don't stack).
        this.speedBoostExpiresAt = this.timeMs + duration;
        // Immediately rescale live balls.
        for (const b of this.balls) {
          if (!b.stuck) b.rescaleToTargetSpeed(this.speedMultiplier);
        }
        break;
      }
      case POWERUP_TYPE.EXPLOSION:
        this.explosionHitsLeft = POWERUP.explosionHits;
        break;
    }
  }

  spawnMultiball() {
    const target = BALL.multiballCount;
    // Find a source ball (prefer a flying one, else the stuck one).
    const source = this.balls.find(b => !b.stuck) || this.balls[0];
    const spread = (BALL.multiballSpreadDeg * Math.PI) / 180;
    while (this.balls.length < target) {
      const nb = new Ball();
      nb.x = source.x;
      nb.y = source.y;
      if (source.stuck) {
        nb.stickToPaddle(this.paddle);
      } else {
        const angle = Math.atan2(-source.vy, source.vx);
        const offset = (Math.random() - 0.5) * 2 * spread;
        const speed = Math.hypot(source.vx, source.vy);
        const newAngle = angle + offset;
        nb.vx = Math.cos(newAngle) * speed;
        nb.vy = -Math.sin(newAngle) * speed;
        nb.stuck = false;
        nb.bricksBrokenThisLife = source.bricksBrokenThisLife;
      }
      this.balls.push(nb);
    }
  }

  handleBrickHit(ball, brick) {
    const destroyed = brick.hit();
    if (!destroyed) return;

    this.score += brick.points();
    ball.onBrickBroken(this.speedMultiplier);

    // Drop a powerup if this brick had one.
    if (brick.dropType) {
      this.powerups.push(new Powerup(
        brick.x + brick.width / 2,
        brick.y + brick.height / 2,
        brick.dropType,
      ));
    }

    // Explosion shockwave (doesn't speed ball; doesn't spawn drops from shockwave kills).
    if (this.explosionActive) {
      const cx = brick.x + brick.width / 2;
      const cy = brick.y + brick.height / 2;
      const killed = explodeAt(cx, cy, POWERUP.explosionRadius, this.bricks, brick);
      for (const k of killed) {
        this.score += k.points();
      }
      this.explosionRings.push({
        x: cx,
        y: cy,
        radius: POWERUP.explosionRadius,
        bornAt: this.timeMs,
        life: POWERUP.explosionRingLifeMs,
      });
      this.explosionHitsLeft--;
    }
  }

  update(dt) {
    this.timeMs += dt * 1000;

    switch (this.state) {
      case STATES.MENU:
        if (this.input.consumeConfirm() || this.input.consumeLaunch()) {
          this.startNewGame();
        }
        break;

      case STATES.PLAYING:
        this.updatePlaying(dt);
        break;

      case STATES.PAUSED:
        if (this.input.consumePause()) this.state = STATES.PLAYING;
        this.input.consumeConfirm();
        this.input.consumeLaunch();
        break;

      case STATES.LEVEL_COMPLETE:
        if (this.input.consumeConfirm()) this.advanceLevel();
        this.input.consumeLaunch();
        break;

      case STATES.GAME_OVER:
      case STATES.WIN:
        if (this.input.consumeConfirm()) {
          this.state = STATES.MENU;
          this.clearActivePowerups();
          this.paddle.reset();
          this.balls = [new Ball()];
          this.balls[0].stickToPaddle(this.paddle);
        }
        this.input.consumeLaunch();
        break;
    }
  }

  updatePlaying(dt) {
    if (this.input.consumePause()) {
      this.state = STATES.PAUSED;
      return;
    }
    this.paddle.update(dt, this.input);

    // Launch all stuck balls simultaneously.
    if (this.input.consumeLaunch()) {
      for (const b of this.balls) {
        if (b.stuck) b.launch(this.speedMultiplier);
      }
    }

    // Advance balls + collisions.
    const mult = this.speedMultiplier;
    for (const ball of this.balls) {
      if (!ball.alive) continue;
      ball.update(dt, this.paddle);
      const lost = ball.reflectWalls();
      if (lost) continue;
      collideBallPaddle(ball, this.paddle, mult);
      const hit = collideBallBricks(ball, this.bricks);
      if (hit) {
        this.handleBrickHit(ball, hit.brick);
      }
    }

    // Drop dead balls.
    this.balls = this.balls.filter(b => b.alive);
    if (this.balls.length === 0) {
      this.loseLife();
      return;
    }

    // Powerups fall + pickup.
    for (const p of this.powerups) {
      if (!p.alive) continue;
      p.update(dt);
      if (p.alive && p.intersectsPaddle(this.paddle)) {
        this.activatePowerup(p.type);
        p.alive = false;
      }
    }
    this.powerups = this.powerups.filter(p => p.alive);

    // Expire explosion rings (visual only).
    this.explosionRings = this.explosionRings.filter(r => this.timeMs - r.bornAt < r.life);

    // Win check.
    if (countAliveBreakable(this.bricks) === 0) {
      this.state = STATES.LEVEL_COMPLETE;
    }
  }

  renderExplosionRings() {
    const ctx = this.ctx;
    for (const r of this.explosionRings) {
      const age = this.timeMs - r.bornAt;
      const t = age / r.life;
      if (t >= 1) continue;
      const radius = r.radius * (0.4 + 0.8 * t);
      ctx.save();
      ctx.globalAlpha = 1 - t;
      ctx.strokeStyle = COLORS.explosionRing;
      ctx.shadowBlur = 20;
      ctx.shadowColor = COLORS.explosionRing;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  renderPlayfield() {
    const ctx = this.ctx;
    for (const b of this.bricks) b.render(ctx, this.timeMs);
    for (const p of this.powerups) p.render(ctx);
    this.renderExplosionRings();
    this.paddle.render(ctx);
    const explosive = this.explosionActive;
    for (const ball of this.balls) ball.render(ctx, explosive);

    const boostMsLeft = Math.max(0, this.speedBoostExpiresAt - this.timeMs);
    renderHUD(ctx, {
      score: this.score,
      lives: this.lives,
      level: this.levelIndex + 1,
      totalLevels: LEVELS.length,
      speedBoostMsLeft: boostMsLeft,
      explosionHitsLeft: this.explosionHitsLeft,
      ballCount: this.balls.length,
    });

    if (this.state === STATES.PLAYING && this.balls.some(b => b.stuck)) {
      renderLaunchHint(ctx);
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);

    switch (this.state) {
      case STATES.MENU:
        renderMenu(ctx);
        break;
      case STATES.PLAYING:
        this.renderPlayfield();
        break;
      case STATES.PAUSED:
        this.renderPlayfield();
        renderPaused(ctx);
        break;
      case STATES.LEVEL_COMPLETE:
        this.renderPlayfield();
        renderLevelComplete(ctx, this.levelIndex + 1);
        break;
      case STATES.GAME_OVER:
        this.renderPlayfield();
        renderGameOver(ctx, this.score);
        break;
      case STATES.WIN:
        this.renderPlayfield();
        renderWin(ctx, this.score);
        break;
    }
  }
}
