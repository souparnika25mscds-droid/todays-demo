/**
 * Player character inside the fossilized amber cavern.
 */
export class Player {
  constructor({ x, y, maxSpeed = 230, accel = 1600, friction = 12 } = {}) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 16;
    this.maxSpeed = maxSpeed;
    this.accel = accel;
    this.friction = friction;
    this.facing = 1; // 1 = right, -1 = left
    this.keys = new Set();
    this.hitFlash = 0;
  }

  /**
   * Trigger a brief damage flash and knockback impulse.
   * @param {number} nx - Knockback X normal
   * @param {number} ny - Knockback Y normal
   */
  applyHit(nx = 0, ny = -1) {
    this.hitFlash = 0.35;
    this.vx += nx * 180;
    this.vy += ny * 180;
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
   * Update player velocity, position, boundary clamping, and obstacle collisions.
   * @param {number} dt - Delta time in seconds
   * @param {{minX: number, maxX: number, minY: number, maxY: number}} bounds
   * @param {Array<{x: number, y: number, r: number}>} obstacles
   */
  update(dt, bounds, obstacles = []) {
    if (this.hitFlash > 0) {
      this.hitFlash = Math.max(0, this.hitFlash - dt);
    }

    let inputX = 0;
    let inputY = 0;

    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) {
      inputX -= 1;
      this.facing = -1;
    }
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) {
      inputX += 1;
      this.facing = 1;
    }
    if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) {
      inputY -= 1;
    }
    if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) {
      inputY += 1;
    }

    // Normalize diagonal input
    if (inputX !== 0 && inputY !== 0) {
      const inv = 1 / Math.SQRT2;
      inputX *= inv;
      inputY *= inv;
    }

    // Apply acceleration or exponential damping
    if (inputX !== 0) {
      this.vx += inputX * this.accel * dt;
    } else {
      this.vx *= Math.exp(-this.friction * dt);
      if (Math.abs(this.vx) < 1) this.vx = 0;
    }

    if (inputY !== 0) {
      this.vy += inputY * this.accel * dt;
    } else {
      this.vy *= Math.exp(-this.friction * dt);
      if (Math.abs(this.vy) < 1) this.vy = 0;
    }

    // Clamp total speed
    const speed = Math.hypot(this.vx, this.vy);
    if (speed > this.maxSpeed) {
      const scale = this.maxSpeed / speed;
      this.vx *= scale;
      this.vy *= scale;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Resolve collisions with environmental obstacles
    for (const obs of obstacles) {
      const dx = this.x - obs.x;
      const dy = this.y - obs.y;
      const minDist = this.radius + obs.r;
      const distSq = dx * dx + dy * dy;

      if (distSq < minDist * minDist) {
        const dist = Math.sqrt(distSq) || 0.001;
        const nx = dx / dist;
        const ny = dy / dist;
        const overlap = minDist - dist;

        // Push player out of obstacle
        this.x += nx * overlap;
        this.y += ny * overlap;

        // Remove velocity component moving into the obstacle
        const vn = this.vx * nx + this.vy * ny;
        if (vn < 0) {
          this.vx -= vn * nx;
          this.vy -= vn * ny;
        }
      }
    }

    // Clamp within cavern wall boundaries
    if (bounds) {
      if (this.x < bounds.minX) {
        this.x = bounds.minX;
        if (this.vx < 0) this.vx = 0;
      } else if (this.x > bounds.maxX) {
        this.x = bounds.maxX;
        if (this.vx > 0) this.vx = 0;
      }

      if (this.y < bounds.minY) {
        this.y = bounds.minY;
        if (this.vy < 0) this.vy = 0;
      } else if (this.y > bounds.maxY) {
        this.y = bounds.maxY;
        if (this.vy > 0) this.vy = 0;
      }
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
    ctx.fillStyle = this.hitFlash > 0 ? '#7f1d1d' : '#29201b';
    ctx.strokeStyle = this.hitFlash > 0 ? '#f87171' : '#f59e0b';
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
