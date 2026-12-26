/**
 * Two-node amber-resin metronome mechanism with a movable pendulum weight.
 */
export class AmberMetronome {
  constructor({ x, y, span = 180, armLength = 105, bpm = 120 } = {}) {
    this.x = x;
    this.y = y;
    this.span = span;
    this.armLength = armLength;
    this.bpm = bpm;

    // Two connected amber-resin nodes
    this.nodeA = { x: x - span / 2, y };
    this.nodeB = { x: x + span / 2, y };

    // Movable pendulum weight factor (0..1 between Node A and Node B)
    this.sliderPosition = 0.5;
    this.weightPosition = 0.65;
  }

  /**
   * Set the slider position (0 = Node A, 1 = Node B) and update weight/BPM.
   * @param {number} position
   * @returns {number} New BPM
   */
  setSliderPosition(position) {
    this.sliderPosition = Math.max(0, Math.min(1, position));
    // Map 0..1 to 0.85..0.35 along the pendulum arm
    this.weightPosition = 0.85 - this.sliderPosition * 0.5;
    this.bpm = Math.round(60 + this.sliderPosition * 120);
    return this.bpm;
  }

  /**
   * Nudge the slider position by a delta (-1..1).
   * @param {number} delta
   * @returns {number} New BPM
   */
  nudgeSlider(delta) {
    return this.setSliderPosition(this.sliderPosition + delta);
  }

  /**
   * Check if a canvas-space point is near the slidable weight/beam.
   * @param {number} px
   * @param {number} py
   * @returns {boolean}
   */
  isPointOnBeam(px, py) {
    return (
      px >= this.nodeA.x - 14 &&
      px <= this.nodeB.x + 14 &&
      Math.abs(py - this.y) <= 20
    );
  }

  /**
   * Convert a canvas-space X coordinate to a 0..1 slider position.
   * @param {number} px
   * @returns {number}
   */
  getSliderPositionFromX(px) {
    return Math.max(0, Math.min(1, (px - this.nodeA.x) / this.span));
  }

  /**
   * Render the two-node amber-resin frame, connecting beam, and pendulum weight.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} beatProgress - Normalized 0..1 progress within the current beat
   * @param {boolean} isRunning
   */
  render(ctx, beatProgress = 0, isRunning = false) {
    ctx.save();

    // Connecting amber-resin beam between Node A and Node B
    ctx.strokeStyle = isRunning ? '#d97706' : '#78350f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(this.nodeA.x, this.nodeA.y);
    ctx.lineTo(this.nodeB.x, this.nodeB.y);
    ctx.stroke();

    // Central pivot mount
    ctx.fillStyle = '#451a03';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Two connected amber-resin nodes
    this._drawNode(ctx, this.nodeA.x, this.nodeA.y, isRunning);
    this._drawNode(ctx, this.nodeB.x, this.nodeB.y, isRunning);

    // Slidable weight marker along the beam between Node A and Node B
    const sliderX = this.nodeA.x + this.span * this.sliderPosition;
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(sliderX, this.y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pendulum swing angle (-38 deg to +38 deg)
    const maxAngle = 0.66;
    const swing = isRunning ? Math.sin(beatProgress * Math.PI * 2) * maxAngle : 0;
    const tipX = this.x + Math.sin(swing) * this.armLength;
    const tipY = this.y + Math.cos(swing) * this.armLength;

    // Pendulum arm
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();

    // Movable amber-resin pendulum weight along the arm
    const weightX = this.x + Math.sin(swing) * (this.armLength * this.weightPosition);
    const weightY = this.y + Math.cos(swing) * (this.armLength * this.weightPosition);

    const glow = ctx.createRadialGradient(weightX, weightY, 2, weightX, weightY, 24);
    glow.addColorStop(0, isRunning ? 'rgba(251, 191, 36, 0.55)' : 'rgba(245, 158, 11, 0.2)');
    glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(weightX, weightY, 24, 0, Math.PI * 2);
    ctx.fill();

    // Faceted amber weight
    ctx.fillStyle = isRunning ? '#f59e0b' : '#92400e';
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(weightX, weightY - 11);
    ctx.lineTo(weightX + 9, weightY);
    ctx.lineTo(weightX, weightY + 11);
    ctx.lineTo(weightX - 9, weightY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  _drawNode(ctx, x, y, isRunning) {
    const nodeGlow = ctx.createRadialGradient(x, y, 2, x, y, 20);
    nodeGlow.addColorStop(0, isRunning ? 'rgba(251, 191, 36, 0.45)' : 'rgba(245, 158, 11, 0.15)');
    nodeGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = nodeGlow;
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isRunning ? '#fbbf24' : '#78350f';
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}
