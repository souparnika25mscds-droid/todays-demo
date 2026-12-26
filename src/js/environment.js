/**
 * Renders a mysterious underground cavern environment with fossilized amber structures.
 */
export class CavernEnvironment {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.motes = this._createMotes(28);
  }

  /**
   * Generate static/ambient floating dust and amber motes.
   * @param {number} count
   * @returns {Array<{x: number, y: number, r: number, alpha: number}>}
   */
  _createMotes(count) {
    const motes = [];
    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random distribution for consistent framing
      const seed1 = Math.sin(i * 12.9898) * 43758.5453;
      const seed2 = Math.sin(i * 78.233) * 43758.5453;
      const rx = seed1 - Math.floor(seed1);
      const ry = seed2 - Math.floor(seed2);

      motes.push({
        x: rx * this.width,
        y: ry * this.height,
        r: 1 + (i % 3) * 0.7,
        alpha: 0.2 + (i % 5) * 0.12
      });
    }
    return motes;
  }

  /**
   * Return circular collision obstacles for cave formations and amber clusters.
   * @returns {Array<{x: number, y: number, r: number}>}
   */
  getObstacles() {
    const { width, height } = this;
    return [
      // Left & right fossilized amber clusters
      { x: width * 0.14, y: height - 70, r: 26 },
      { x: width * 0.84, y: height - 76, r: 30 },
      // Upper embedded amber veins
      { x: width * 0.22, y: 60, r: 20 },
      { x: width * 0.76, y: 54, r: 22 },
      // Prominent floor stalagmites
      { x: width * 0.18, y: height - 78, r: 18 },
      { x: width * 0.82, y: height - 82, r: 20 }
    ];
  }

  /**
   * Draw the full cavern background onto the canvas.
   * @param {CanvasRenderingContext2D} ctx
   * @param {boolean} isActive
   */
  render(ctx, isActive = false) {
    const { width, height } = this;

    this._drawBackdrop(ctx, width, height, isActive);
    this._drawCaveWalls(ctx, width, height);
    this._drawAmberFormations(ctx, width, height, isActive);
    this._drawNaturalDetails(ctx, width, height);
  }

  _drawBackdrop(ctx, width, height, isActive) {
    const bgGrad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.48,
      20,
      width * 0.5,
      height * 0.5,
      width * 0.7
    );
    bgGrad.addColorStop(0, isActive ? '#2d1e12' : '#221914');
    bgGrad.addColorStop(0.55, '#15100d');
    bgGrad.addColorStop(1, '#0b0807');

    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);
  }

  _drawCaveWalls(ctx, width, height) {
    // Distant rock silhouette
    ctx.fillStyle = '#120d0b';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(width, 0);
    ctx.lineTo(width, 95);
    ctx.lineTo(width * 0.85, 65);
    ctx.lineTo(width * 0.72, 105);
    ctx.lineTo(width * 0.55, 55);
    ctx.lineTo(width * 0.38, 90);
    ctx.lineTo(width * 0.2, 60);
    ctx.lineTo(0, 100);
    ctx.closePath();
    ctx.fill();

    // Top stalactites & ceiling ridge
    ctx.fillStyle = '#0d0908';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(width, 0);
    ctx.lineTo(width, 72);
    ctx.lineTo(width * 0.92, 42);
    ctx.lineTo(width * 0.86, 88);
    ctx.lineTo(width * 0.78, 36);
    ctx.lineTo(width * 0.68, 70);
    ctx.lineTo(width * 0.58, 28);
    ctx.lineTo(width * 0.48, 62);
    ctx.lineTo(width * 0.35, 25);
    ctx.lineTo(width * 0.24, 78);
    ctx.lineTo(width * 0.12, 38);
    ctx.lineTo(0, 74);
    ctx.closePath();
    ctx.fill();

    // Bottom cavern floor & stalagmites
    ctx.fillStyle = '#0d0908';
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, height - 68);
    ctx.lineTo(width * 0.1, height - 42);
    ctx.lineTo(width * 0.18, height - 86);
    ctx.lineTo(width * 0.28, height - 38);
    ctx.lineTo(width * 0.42, height - 52);
    ctx.lineTo(width * 0.56, height - 34);
    ctx.lineTo(width * 0.7, height - 58);
    ctx.lineTo(width * 0.82, height - 92);
    ctx.lineTo(width * 0.91, height - 46);
    ctx.lineTo(width, height - 72);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Left & right framing rock walls
    ctx.fillStyle = '#090605';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(54, 0);
    ctx.lineTo(32, height * 0.28);
    ctx.lineTo(58, height * 0.52);
    ctx.lineTo(28, height * 0.76);
    ctx.lineTo(48, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(width, 0);
    ctx.lineTo(width - 52, 0);
    ctx.lineTo(width - 28, height * 0.3);
    ctx.lineTo(width - 56, height * 0.58);
    ctx.lineTo(width - 30, height * 0.8);
    ctx.lineTo(width - 46, height);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
  }

  _drawAmberFormations(ctx, width, height, isActive) {
    const glowBoost = isActive ? 0.42 : 0.25;

    // Left fossilized amber cluster
    this._drawAmberCluster(ctx, width * 0.14, height - 62, 1.0, glowBoost);
    // Right fossilized amber cluster
    this._drawAmberCluster(ctx, width * 0.84, height - 68, 1.15, glowBoost);
    // Upper-left embedded amber vein
    this._drawAmberCluster(ctx, width * 0.22, 54, 0.65, glowBoost * 0.85, Math.PI);
    // Upper-right embedded amber vein
    this._drawAmberCluster(ctx, width * 0.76, 48, 0.7, glowBoost * 0.85, Math.PI);
  }

  _drawAmberCluster(ctx, x, y, scale, glowAlpha, rotation = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.scale(scale, scale);

    // Warm radial glow
    const glow = ctx.createRadialGradient(0, -14, 4, 0, -14, 68);
    glow.addColorStop(0, `rgba(251, 191, 36, ${glowAlpha})`);
    glow.addColorStop(0.5, `rgba(245, 158, 11, ${glowAlpha * 0.45})`);
    glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -14, 68, 0, Math.PI * 2);
    ctx.fill();

    // Crystal shards
    const shards = [
      { pts: [[-14, 6], [-8, -28], [2, -18], [4, 6]], color: '#b45309' },
      { pts: [[-4, 8], [4, -42], [14, -24], [10, 8]], color: '#f59e0b' },
      { pts: [[8, 6], [18, -22], [24, -6], [18, 8]], color: '#d97706' }
    ];

    for (const shard of shards) {
      ctx.fillStyle = shard.color;
      ctx.beginPath();
      ctx.moveTo(shard.pts[0][0], shard.pts[0][1]);
      for (let i = 1; i < shard.pts.length; i++) {
        ctx.lineTo(shard.pts[i][0], shard.pts[i][1]);
      }
      ctx.closePath();
      ctx.fill();

      // Inner highlight edge
      ctx.strokeStyle = 'rgba(254, 243, 199, 0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.restore();
  }

  _drawNaturalDetails(ctx, width, height) {
    // Subtle rock strata / crack lines
    ctx.strokeStyle = 'rgba(255, 235, 205, 0.04)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(60, height - 30);
    ctx.lineTo(140, height - 22);
    ctx.lineTo(190, height - 35);
    ctx.moveTo(width - 180, height - 28);
    ctx.lineTo(width - 110, height - 18);
    ctx.lineTo(width - 60, height - 32);
    ctx.stroke();

    // Floating amber dust motes
    for (const mote of this.motes) {
      ctx.fillStyle = `rgba(251, 191, 36, ${mote.alpha})`;
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
