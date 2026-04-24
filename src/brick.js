import { BRICK, BRICK_TYPE, CANVAS, COLORS, POWERUP, POWERUP_TYPE } from './constants.js';

export class Brick {
  constructor(x, y, width, height, { type, color, hp, dropType, row }) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.type = type;
    this.color = color;
    this.hp = hp;
    this.maxHp = hp;
    this.dropType = dropType || null;
    this.row = row;
    this.alive = true;
  }

  get breakable() {
    return this.type !== BRICK_TYPE.STEEL;
  }

  // Returns true if brick was destroyed by this hit.
  hit() {
    if (!this.breakable) return false;
    this.hp--;
    if (this.hp <= 0) {
      this.alive = false;
      return true;
    }
    return false;
  }

  points() {
    if (this.type === BRICK_TYPE.TOUGH) return BRICK.pointsTough;
    return BRICK.pointsEach;
  }

  render(ctx, timeMs) {
    if (!this.alive) return;
    ctx.save();

    if (this.type === BRICK_TYPE.STEEL) {
      ctx.fillStyle = COLORS.brickSteel;
      ctx.shadowBlur = 0;
      ctx.fillRect(this.x, this.y, this.width, this.height);
      // Bolts at corners for visual distinction
      ctx.fillStyle = '#3a3f48';
      const b = 3;
      ctx.fillRect(this.x + 6, this.y + 6, b, b);
      ctx.fillRect(this.x + this.width - 6 - b, this.y + 6, b, b);
      ctx.fillRect(this.x + 6, this.y + this.height - 6 - b, b, b);
      ctx.fillRect(this.x + this.width - 6 - b, this.y + this.height - 6 - b, b, b);
    } else if (this.type === BRICK_TYPE.TOUGH) {
      const cracked = this.hp < this.maxHp;
      ctx.fillStyle = cracked ? COLORS.brickToughCracked : COLORS.brickTough;
      ctx.shadowBlur = 6;
      ctx.shadowColor = '#888';
      ctx.fillRect(this.x, this.y, this.width, this.height);
      if (cracked) {
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#1a1a22';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.x + 10, this.y + this.height / 2);
        ctx.lineTo(this.x + this.width * 0.4, this.y + 6);
        ctx.lineTo(this.x + this.width * 0.55, this.y + this.height - 8);
        ctx.lineTo(this.x + this.width - 10, this.y + this.height / 2);
        ctx.stroke();
      }
    } else {
      ctx.shadowBlur = 10;
      ctx.shadowColor = this.color;
      ctx.fillStyle = this.color;
      ctx.fillRect(this.x, this.y, this.width, this.height);

      if (this.dropType) {
        // Pulsing dot to hint a powerup is inside.
        const t = (timeMs % 1200) / 1200;
        const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 2);
        const r = 3 + pulse * 2;
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 0.55 + pulse * 0.45;
        ctx.fillStyle = POWERUP.colors[this.dropType];
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y + this.height / 2, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }
}

const CHAR_MAP = {
  '.': null,
  n: { type: BRICK_TYPE.NORMAL, hp: 1 },
  t: { type: BRICK_TYPE.TOUGH, hp: BRICK.toughHp },
  s: { type: BRICK_TYPE.STEEL, hp: Infinity },
  m: { type: BRICK_TYPE.NORMAL, hp: 1, drop: POWERUP_TYPE.MULTIBALL },
  p: { type: BRICK_TYPE.NORMAL, hp: 1, drop: POWERUP_TYPE.SPEED },
  e: { type: BRICK_TYPE.NORMAL, hp: 1, drop: POWERUP_TYPE.EXPLOSION },
};

export function buildBricksFromLayout(layout) {
  const bricks = [];
  const cols = BRICK.cols;
  const totalWidth = cols * BRICK.width + (cols - 1) * BRICK.gap;
  const startX = Math.floor((CANVAS.width - totalWidth) / 2);

  for (let row = 0; row < layout.length; row++) {
    const rowData = layout[row];
    for (let col = 0; col < Math.min(rowData.length, cols); col++) {
      const ch = rowData[col];
      const spec = CHAR_MAP[ch];
      if (!spec) continue;
      const x = startX + col * (BRICK.width + BRICK.gap);
      const y = BRICK.topMargin + row * (BRICK.height + BRICK.gap);
      const color = COLORS.brickRow[row % COLORS.brickRow.length];
      bricks.push(new Brick(x, y, BRICK.width, BRICK.height, {
        type: spec.type,
        color,
        hp: spec.hp,
        dropType: spec.drop,
        row,
      }));
    }
  }
  return bricks;
}

export function countAliveBreakable(bricks) {
  let n = 0;
  for (const b of bricks) if (b.alive && b.breakable) n++;
  return n;
}
