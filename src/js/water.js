/**
 * Rising underground water system creating environmental pressure in the cavern.
 */
export class WaterSystem {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.minLevel = 16;
    this.maxLevel = height - 95;
    this.level = this.minLevel;
    this.riseRate = 5.5; // pixels per second
    this.wavePhase = 0;
  }

  /**
   * Reset water to its initial low level.
   */
  reset() {
    this.level = this.minLevel;
    this.wavePhase = 0;
  }

  /**
   * Lower the water level as a reward for syncing a tempo stage.
   * @param {number} amount
   */
  lower(amount = 28) {
    this.level = Math.max(this.minLevel, this.level - amount);
  }

  /**
   * Advance water rise and surface wave animation.
   * @param {number} dt - Delta time in seconds
   * @param {boolean} isRunning
   */
  update(dt, isRunning) {
    this.wavePhase += dt * 2.6;
    if (isRunning && this.level < this.maxLevel) {
      this.level = Math.min(this.maxLevel, this.level + this.riseRate * dt);
    }
  }

  /**
   * Return the Y coordinate of the water surface.
   * @returns {number}
   */
  getSurfaceY() {
    return this.height - this.level;
  }

  /**
   * Render the translucent rising water and animated surface.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const surfaceY = this.getSurfaceY();
    const { width, height } = this;

    ctx.save();

    // Animated wavy surface path
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, surfaceY);

    for (let x = 0; x <= width; x += 16) {
      const waveY =
        surfaceY +
        Math.sin(x * 0.025 + this.wavePhase) * 3.5 +
        Math.cos(x * 0.015 - this.wavePhase * 0.7) * 2;
      ctx.lineTo(x, waveY);
    }

    ctx.lineTo(width, height);
    ctx.closePath();

    // Deep cavern water gradient with subtle amber reflection
    const grad = ctx.createLinearGradient(0, surfaceY, 0, height);
    grad.addColorStop(0, 'rgba(180, 83, 9, 0.32)');
    grad.addColorStop(0.25, 'rgba(30, 41, 59, 0.55)');
    grad.addColorStop(1, 'rgba(10, 14, 22, 0.82)');
    ctx.fillStyle = grad;
    ctx.fill();

    // Shimmering surface highlight
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }
}
