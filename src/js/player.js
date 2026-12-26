/**
 * Player character inside the fossilized amber cavern.
 */
export class Player {
  constructor({ x, y, speed = 220 } = {}) {
    this.x = x;
    this.y = y;
    this.radius = 16;
    this.speed = speed;
    this.facing = 1; // 1 = right, -1 = left
    this.keys = new Set();
  }

  /**
   * Update key pressed state.
   * @param {string} code
   * @param {boolean} isPressed
   */
  setKey(code, isPressed) {
    if (isPressed) {
      this.keys.add(code);
    } else {
      this.keys.delete(code);
    }
  }

  /**
   * Update player position based on active keyboard controls.
   * @param {number} dt - Delta time in seconds
   * @param {{minX: number, maxX: number, minY: number, maxY: number}} bounds
   */
  update(dt, bounds) {
    let dx = 0;
    let dy = 0;

    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) {
      dx -= 1;
      this.facing = -1;
    }
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) {
      dx += 1;
      this.facing = 1;
    }
    if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) {
      dy -= 1;
    }
    if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) {
      dy += 1;
    }

    // Normalize diagonal movement
    if (dx !== 0 && dy !== 0) {
      const inv = 1 / Math.SQRT2;
      dx *= inv;
      dy *= inv;
    }

    this.x += dx * this.speed * dt;
    this.y += dy * this.speed * dt;

    // Clamp within cavern bounds
    if (bounds) {
      this.x = Math.max(bounds.minX, Math.min(bounds.maxX, this.x));
      this.y = Math.max(bounds.minY, Math.min(bounds.maxY, this.y));
    }
  }

  /**
   * Render the player character onto the canvas.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    // Subtle amber aura
    const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, 32);
    aura.addColorStop(0, 'rgba(251, 191, 36, 0.35)');
    aura.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fill();

    // Cloak / body
    ctx.fillStyle = '#29201b';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(13, 14);
    ctx.lineTo(-13, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Head / hood
    ctx.fillStyle = '#1f1612';
    ctx.beginPath();
    ctx.arc(0, -14, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing amber visor eye
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(this.facing * 4, -14, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
