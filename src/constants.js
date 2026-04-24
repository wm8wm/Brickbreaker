export const CANVAS = {
  width: 1280,
  height: 800,
};

export const COLORS = {
  bg: '#0a0a0f',
  paddle: '#00e5ff',
  ball: '#ffffff',
  ballExplosive: '#ff7a3d',
  hud: '#ffffff',
  overlayDim: 'rgba(10, 10, 15, 0.72)',
  brickRow: ['#ff2e88', '#b84dff', '#4d7dff', '#00e5ff', '#00ff9d', '#ffd24d', '#ff7a3d', '#ffffff'],
  brickTough: '#6e6e80',
  brickToughCracked: '#4a4a58',
  brickSteel: '#8b93a0',
  explosionRing: '#ff7a3d',
};

export const PADDLE = {
  width: 140,
  height: 16,
  yOffset: 40,
  maxSpeed: 720,
};

export const BALL = {
  radius: 8,
  baseSpeed: 470,
  speedBumpPerBrick: 0.05,
  maxSpeedMultiplier: 1.5,
  launchAngleDeg: 45,
  maxPaddleBounceAngleDeg: 68,
  multiballCount: 3,
  multiballSpreadDeg: 20,
};

export const BRICK = {
  cols: 12,
  width: 96,
  height: 32,
  gap: 4,
  topMargin: 80,
  pointsEach: 10,
  pointsTough: 20,
  toughHp: 2,
};

export const BRICK_TYPE = Object.freeze({
  NORMAL: 'NORMAL',
  TOUGH: 'TOUGH',
  STEEL: 'STEEL',
});

export const POWERUP_TYPE = Object.freeze({
  MULTIBALL: 'MULTIBALL',
  SPEED: 'SPEED',
  EXPLOSION: 'EXPLOSION',
});

export const POWERUP = {
  width: 36,
  height: 18,
  fallSpeed: 220,
  speedBoostMultiplier: 1.3,
  speedBoostDurationSec: 30,
  explosionHits: 4,
  explosionRadius: 90,
  explosionRingLifeMs: 240,
  colors: {
    MULTIBALL: '#00ff9d',
    SPEED: '#ffd24d',
    EXPLOSION: '#ff7a3d',
  },
  letter: {
    MULTIBALL: 'M',
    SPEED: 'S',
    EXPLOSION: 'E',
  },
};

export const GAME = {
  startingLives: 3,
  fixedStepMs: 1000 / 60,
  maxFrameMs: 100,
};

export const FONTS = {
  hud: "20px 'Consolas', 'Menlo', monospace",
  title: "48px 'Consolas', 'Menlo', monospace",
  subtitle: "24px 'Consolas', 'Menlo', monospace",
  small: "16px 'Consolas', 'Menlo', monospace",
  powerupLetter: "bold 14px 'Consolas', 'Menlo', monospace",
};

export const STATES = Object.freeze({
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
  GAME_OVER: 'GAME_OVER',
  WIN: 'WIN',
});
