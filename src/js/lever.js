/**
 * Cavern control lever positioned near lower platforms.
 * Gradually submerges as water rises and becomes unavailable when submerged.
 */
export class ControlLever {
  constructor({ x, y, label = 'Lever' } = {}) {
    this.x = x;
    this.y = y;
    this.height = 28;
    this.label = label;
    this.isActivated = false;
    this.isSubmerged = false;
  }

  /**
   * Update lever availability based on the current water surface Y coordinate.
   * @param {number} waterSurfaceY
   */
  update(waterSurfaceY) {
    // Fully submerged when water rises above the lever's handle
    this.isSubmerged = waterSurfaceY <= this.y - this.height * 0.85;
  }

  /**
   * Check whether the lever can still be operated.
   * @returns {boolean}
   */
  canInteract() {
    return !this.isSubmerged;
  }

  /**
   * Toggle the lever if it is not submerged.
   * @returns {boolean} True if toggled, false if submerged/locked
   */
  toggle() {
    if (!this.canInteract()) {
      return false;
    }
    this.isActivated = !this.isActivated;
    return true;
  }

  /**
   * Check if a canvas-space point is near this lever.
   * @param {number} px
   * @param {number} py
   * @returns {boolean}
   */
  isPointNear(px, py) {
    return Math.hypot(px - this.x, py - (this.y - 12)) <= 24;
  }

  /**
   * Render the control lever.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    // Stone pedestal base
    ctx.fillStyle = '#29201b';
    ctx.strokeStyle = this.isSubmerged ? '#57534e' : '#b45309';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-12, -6, 24, 10, 3);
    ctx.fill();
    ctx.stroke();

    // Lever arm angle
    const angle = this.isActivated ? 0.55 : -0.55;
    const tipX = Math.sin(angle) * this.height;
    const tipY = -Math.cos(angle) * this.height;

    ctx.strokeStyle = this.isSubmerged ? '#78716c' : '#d97706';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();

    // Amber handle knob
    ctx.fillStyle = this.isSubmerged
      ? '#57534e'
      : this.isActivated
        ? '#fde68a'
        : '#f59e0b';
    ctx.beginPath();
    ctx.arc(tipX, tipY, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
