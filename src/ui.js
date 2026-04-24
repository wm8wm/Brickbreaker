import { CANVAS, COLORS, FONTS, POWERUP, POWERUP_TYPE } from './constants.js';

function centered(ctx, text, y, font, color = COLORS.hud) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, CANVAS.width / 2, y);
}

function padScore(n) {
  return String(n).padStart(6, '0');
}

function drawPowerupPip(ctx, x, y, type, label) {
  const w = 92;
  const h = 26;
  const color = POWERUP.colors[type];
  const letter = POWERUP.letter[type];

  ctx.save();
  ctx.shadowBlur = 8;
  ctx.shadowColor = color;
  ctx.fillStyle = color;
  const r = h / 2;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(x + r, y + h);
  ctx.arc(x + r, y + r, r, Math.PI / 2, -Math.PI / 2);
  ctx.closePath();
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.fillStyle = '#0a0a0f';
  ctx.font = FONTS.powerupLetter;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, x + r, y + r + 1);

  ctx.fillStyle = '#0a0a0f';
  ctx.font = "13px 'Consolas', 'Menlo', monospace";
  ctx.textAlign = 'left';
  ctx.fillText(label, x + r + 10, y + r + 1);
  ctx.restore();
}

export function renderHUD(ctx, {
  score, lives, level, totalLevels,
  speedBoostMsLeft = 0, explosionHitsLeft = 0, ballCount = 1,
}) {
  ctx.save();
  ctx.font = FONTS.hud;
  ctx.fillStyle = COLORS.hud;
  ctx.textBaseline = 'middle';

  ctx.textAlign = 'left';
  ctx.fillText(`SCORE: ${padScore(score)}`, 20, 28);

  ctx.textAlign = 'center';
  ctx.fillText(`LEVEL ${level} / ${totalLevels}`, CANVAS.width / 2, 28);

  ctx.textAlign = 'right';
  const livesStr = ballCount > 1 ? `LIVES: ${lives}  BALLS: ${ballCount}` : `LIVES: ${lives}`;
  ctx.fillText(livesStr, CANVAS.width - 20, 28);
  ctx.restore();

  // Active powerup pips, below HUD.
  let px = 20;
  const py = 52;
  const gap = 8;
  if (speedBoostMsLeft > 0) {
    const sec = Math.ceil(speedBoostMsLeft / 1000);
    drawPowerupPip(ctx, px, py, POWERUP_TYPE.SPEED, `${sec}s`);
    px += 92 + gap;
  }
  if (explosionHitsLeft > 0) {
    drawPowerupPip(ctx, px, py, POWERUP_TYPE.EXPLOSION, `×${explosionHitsLeft}`);
  }
}

export function renderDimOverlay(ctx) {
  ctx.save();
  ctx.fillStyle = COLORS.overlayDim;
  ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
  ctx.restore();
}

export function renderMenu(ctx) {
  ctx.save();
  centered(ctx, 'BRICKBREAKER', CANVAS.height / 2 - 120, FONTS.title, COLORS.paddle);
  centered(ctx, 'Press ENTER or CLICK to start', CANVAS.height / 2 - 40, FONTS.subtitle);
  centered(ctx, 'Move: Mouse  or  ←/→ / A·D', CANVAS.height / 2 + 20, FONTS.small);
  centered(ctx, 'Launch: SPACE or CLICK     Pause: P / ESC', CANVAS.height / 2 + 48, FONTS.small);
  centered(ctx, 'Catch capsules:  M multi-ball   S speed   E explosion', CANVAS.height / 2 + 96, FONTS.small, '#9aa3b2');
  ctx.restore();
}

export function renderPaused(ctx) {
  renderDimOverlay(ctx);
  centered(ctx, 'PAUSED', CANVAS.height / 2 - 20, FONTS.title, COLORS.paddle);
  centered(ctx, 'Press P or ESC to resume', CANVAS.height / 2 + 40, FONTS.subtitle);
}

export function renderLevelComplete(ctx, level) {
  renderDimOverlay(ctx);
  centered(ctx, `LEVEL ${level} COMPLETE`, CANVAS.height / 2 - 20, FONTS.title, '#00ff9d');
  centered(ctx, 'Press ENTER to continue', CANVAS.height / 2 + 40, FONTS.subtitle);
}

export function renderGameOver(ctx, score) {
  renderDimOverlay(ctx);
  centered(ctx, 'GAME OVER', CANVAS.height / 2 - 30, FONTS.title, '#ff2e88');
  centered(ctx, `Score: ${padScore(score)}`, CANVAS.height / 2 + 20, FONTS.subtitle);
  centered(ctx, 'Press ENTER to return to menu', CANVAS.height / 2 + 60, FONTS.small);
}

export function renderWin(ctx, score) {
  renderDimOverlay(ctx);
  centered(ctx, 'YOU WIN', CANVAS.height / 2 - 30, FONTS.title, '#00ff9d');
  centered(ctx, `Final Score: ${padScore(score)}`, CANVAS.height / 2 + 20, FONTS.subtitle);
  centered(ctx, 'Press ENTER to return to menu', CANVAS.height / 2 + 60, FONTS.small);
}

export function renderLaunchHint(ctx) {
  ctx.save();
  ctx.font = FONTS.small;
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Press SPACE or CLICK to launch', CANVAS.width / 2, CANVAS.height / 2 + 60);
  ctx.restore();
}
