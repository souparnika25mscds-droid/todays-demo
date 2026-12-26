/**
 * Falling and hardening amber resin droplets that create cavern hazards.
 */
class ResinDroplet {
  constructor(x, y) {
    this.baseX = x;
    this.x = x;
    this.y = y;
    this.vy = 115 + Math.random() * 45;
    this.radius = 9;
    this.swayAmp = 10 + Math.random() * 10;
    this.swayFreq = 3 + Math.random() * 2;
    this.age = 0;
    this.state = 'falling'; // 'falling' | 'hardening' | 'hardened'
    this.hardenProgress = 0;
    this.life = 4.5; // seconds after landing
  }

  update(dt, stopY) {
    this.age += dt;

    if (this.state === 'falling') {
      this.y += this.vy * dt;
      this.x = this.baseX + Math.sin(this.age * this.swayFreq) * this.swayAmp;

      if (this.y >= stopY) {
        this.y = stopY;
        this.state = 'hardening';
      }
    } else if (this.state === 'hardening') {
      this.hardenProgress = Math.min(1, this.hardenProgress + dt * 2.5);
      if (this.hardenProgress >= 1) {
        this.state = 'hardened';
      }
    } else {
      this.life -= dt;
    }
  }

  isExpired() {
    return this.state === 'hardened' && this.life <= 0;
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    if (this.state === 'falling') {
      // Glowing falling teardrop
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.quadraticCurveTo(9, 0, 0, 10);
      ctx.quadraticCurveTo(-9, 0, 0, -12);
      ctx.fill();
      ctx.stroke();
    } else {
      // Hardening / hardened crystalline amber mound
      const alpha = this.state === 'hardened' ? Math.min(1, this.life) : 1;
      const spread = 1 + this.hardenProgress * 0.45;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = this.state === 'hardened' ? '#b45309' : '#d97706';
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-10 * spread, 4);
      ctx.lineTo(-4 * spread, -8 / spread);
      ctx.lineTo(4 * spread, -10 / spread);
      ctx.lineTo(10 * spread, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }
}

export class ResinSystem {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.droplets = [];
    this.spawnTimer = 0;
    this.spawnInterval = 2.6;
    this.hitCooldown = 0;
  }

  update(dt, isRunning, waterSurfaceY, player, onHit) {
    if (!isRunning) return;

    if (this.hitCooldown > 0) {
      this.hitCooldown = Math.max(0, this.hitCooldown - dt);
    }

    this.spawnTimer += dt;
    if (this.spawnTimer >= this.spawnInterval && this.droplets.length < 6) {
      this.spawnTimer = 0;
      const spawnX = 80 + Math.random() * (this.width - 160);
      this.droplets.push(new ResinDroplet(spawnX, 52));
    }

    const stopY = Math.min(this.height - 46, waterSurfaceY - 4);

    for (const d of this.droplets) {
      d.update(dt, stopY);

      if (player && this.hitCooldown <= 0) {
        const dx = player.x - d.x;
        const dy = player.y - d.y;
        const dist = Math.hypot(dx, dy);
        if (dist < player.radius + d.radius) {
          this.hitCooldown = 1.0;
          const nx = dist > 0.001 ? dx / dist : 0;
          const ny = dist > 0.001 ? dy / dist : -1;
          player.applyHit?.(nx, ny);
          onHit?.();
        }
      }
    }

    this.droplets = this.droplets.filter((d) => !d.isExpired());
  }

  render(ctx) {
    for (const d of this.droplets) {
      d.render(ctx);
    }
  }
}
