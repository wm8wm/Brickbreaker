import { CANVAS, PADDLE, COLORS } from './constants.js';

export class Paddle {
  constructor() {
    this.width = PADDLE.width;
    this.height = PADDLE.height;
    this.y = CANVAS.height - PADDLE.yOffset - this.height;
    this.x = (CANVAS.width - this.width) / 2;
    this.maxSpeed = PADDLE.maxSpeed;
  }

  get centerX() {
    return this.x + this.width / 2;
  }

  reset() {
    this.x = (CANVAS.width - this.width) / 2;
  }

  update(dt, input) {
    if (input.mouseMovedThisFrame && input.mouseX !== null && input.mouseInside) {
      this.x = input.mouseX - this.width / 2;
    } else {
      const dir = input.keyboardDirection();
      if (dir !== 0) this.x += dir * this.maxSpeed * dt;
    }

    if (this.x < 0) this.x = 0;
    if (this.x + this.width > CANVAS.width) this.x = CANVAS.width - this.width;
  }

  render(ctx) {
    ctx.save();
    ctx.shadowBlur = 12;
    ctx.shadowColor = COLORS.paddle;
    ctx.fillStyle = COLORS.paddle;
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.restore();
  }
}
