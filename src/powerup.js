import { CANVAS, FONTS, POWERUP } from './constants.js';

export class Powerup {
  constructor(x, y, type) {
    this.type = type;
    this.width = POWERUP.width;
    this.height = POWERUP.height;
    this.x = x - this.width / 2;
    this.y = y - this.height / 2;
    this.vy = POWERUP.fallSpeed;
    this.alive = true;
  }

  update(dt) {
    this.y += this.vy * dt;
    if (this.y > CANVAS.height) this.alive = false;
  }

  intersectsPaddle(paddle) {
    return (
      this.x < paddle.x + paddle.width &&
      this.x + this.width > paddle.x &&
      this.y < paddle.y + paddle.height &&
      this.y + this.height > paddle.y
    );
  }

  render(ctx) {
    if (!this.alive) return;
    const color = POWERUP.colors[this.type];
    const letter = POWERUP.letter[this.type];
    ctx.save();
    ctx.shadowBlur = 10;
    ctx.shadowColor = color;
    ctx.fillStyle = color;
    const r = this.height / 2;
    // Rounded capsule
    ctx.beginPath();
    ctx.moveTo(this.x + r, this.y);
    ctx.lineTo(this.x + this.width - r, this.y);
    ctx.arc(this.x + this.width - r, this.y + r, r, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(this.x + r, this.y + this.height);
    ctx.arc(this.x + r, this.y + r, r, Math.PI / 2, -Math.PI / 2);
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#0a0a0f';
    ctx.font = FONTS.powerupLetter;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, this.x + this.width / 2, this.y + this.height / 2 + 1);
    ctx.restore();
  }
}
