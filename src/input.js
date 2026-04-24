import { CANVAS } from './constants.js';

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.mouseX = null;
    this.mouseInside = false;
    this.mouseMovedThisFrame = false;
    this.launchQueued = false;
    this.confirmQueued = false;
    this.pauseQueued = false;

    window.addEventListener('keydown', (e) => this.onKeyDown(e));
    window.addEventListener('keyup', (e) => this.onKeyUp(e));
    canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
    canvas.addEventListener('mouseenter', () => { this.mouseInside = true; });
    canvas.addEventListener('mouseleave', () => { this.mouseInside = false; });
    canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
  }

  onKeyDown(e) {
    const k = e.key;
    this.keys.add(k);
    if (k === ' ') {
      this.launchQueued = true;
      e.preventDefault();
    }
    if (k === 'Enter') {
      this.confirmQueued = true;
    }
    if (k === 'p' || k === 'P' || k === 'Escape') {
      this.pauseQueued = true;
    }
  }

  onKeyUp(e) {
    this.keys.delete(e.key);
  }

  onMouseMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const x = (e.clientX - rect.left) * scaleX;
    this.mouseX = Math.max(0, Math.min(CANVAS.width, x));
    this.mouseMovedThisFrame = true;
  }

  onMouseDown(e) {
    if (e.button === 0) {
      this.launchQueued = true;
      this.confirmQueued = true;
    }
  }

  // Returns -1 (left), 0 (none), 1 (right) from held keys.
  keyboardDirection() {
    const left = this.keys.has('ArrowLeft') || this.keys.has('a') || this.keys.has('A');
    const right = this.keys.has('ArrowRight') || this.keys.has('d') || this.keys.has('D');
    return (right ? 1 : 0) - (left ? 1 : 0);
  }

  consumeLaunch() {
    const q = this.launchQueued;
    this.launchQueued = false;
    return q;
  }

  consumeConfirm() {
    const q = this.confirmQueued;
    this.confirmQueued = false;
    return q;
  }

  consumePause() {
    const q = this.pauseQueued;
    this.pauseQueued = false;
    return q;
  }

  endFrame() {
    this.mouseMovedThisFrame = false;
  }
}
