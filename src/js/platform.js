/**
 * Movable amber-infused stone platform synchronized with the metronome.
 */
export class MovablePlatform {
  constructor({
    x,
    y,
    width = 96,
    height = 16,
    moveAxis = 'x',
    moveRange = 48,
    phaseOffset = 0,
    cadence = 'steady',
    intervalBeats = 1
  } = {}) {
    this.baseX = x;
    this.baseY = y;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.moveAxis = moveAxis;
    this.moveRange = moveRange;
    this.phaseOffset = phaseOffset;
    this.cadence = cadence;
    this.intervalBeats = intervalBeats;
  }

  /**
   * Update platform position using the game's TimingSystem.
   * @param {import('./timing.js').TimingSystem} timing
   */
  update(timing) {
    const factor = timing.getPatternValue(
      this.cadence,
      this.intervalBeats,
      this.phaseOffset
    );
    const offset = factor * this.moveRange;

    if (this.moveAxis === 'x') {
      this.x = this.baseX + offset;
      this.y = this.baseY;
    } else {
      this.x = this.baseX;
      this.y = this.baseY + offset;
    }
  }

  /**
   * Render the amber-infused cavern platform.
   * @param {CanvasRenderingContext2D} ctx
   * @param {boolean} isActive
   */
  render(ctx, isActive = false) {
    const left = this.x - this.width / 2;
    const top = this.y - this.height / 2;

    ctx.save();

    // Subtle underside amber glow
    ctx.fillStyle = isActive ? 'rgba(245, 158, 11, 0.16)' : 'rgba(245, 158, 11, 0.06)';
    ctx.beginPath();
    ctx.roundRect(left - 4, top - 2, this.width + 8, this.height + 6, 8);
    ctx.fill();

    // Basalt stone body
    ctx.fillStyle = '#241a15';
    ctx.strokeStyle = isActive ? '#d97706' : '#78350f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(left, top, this.width, this.height, 6);
    ctx.fill();
    ctx.stroke();

    // Glowing amber-resin top vein
    ctx.fillStyle = isActive ? '#fbbf24' : '#b45309';
    ctx.beginPath();
    ctx.roundRect(left + 6, top + 2, this.width - 12, 3, 2);
    ctx.fill();

    ctx.restore();
  }
}
