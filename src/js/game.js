import { CavernEnvironment } from './environment.js';
import { Player } from './player.js';
import { AmberMetronome } from './metronome.js';
import { MovablePlatform } from './platform.js';
import { TimingSystem } from './timing.js';
import { WaterSystem } from './water.js';
import { ControlLever } from './lever.js';
import { ResinSystem } from './resin.js';

/**
 * Core game engine, canvas rendering loop, and timing logic for Amber Metronome.
 */
export class GameEngine {
  constructor({ canvas, audio, bpm = 120, onStateChange = null } = {}) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.audio = audio;
    this.onStateChange = onStateChange;

    // Essential game variables
    this.timing = new TimingSystem(bpm);
    this.bpm = bpm;
    this.stages = [
      { name: 'Intro', targetBpm: 144, tolerance: 6, intervalScale: 1.0, resinEnabled: false, waterEnabled: false, waterStep: 28 },
      { name: 'Level 2', targetBpm: 96, tolerance: 5, intervalScale: 0.75, resinEnabled: true, waterEnabled: true, waterStep: 28 },
      { name: 'Level 3', targetBpm: 162, tolerance: 4, intervalScale: 0.6, resinEnabled: true, waterEnabled: true, waterStep: 34 },
      { name: 'Level 4', targetBpm: 78, tolerance: 3, intervalScale: 0.5, resinEnabled: true, waterEnabled: true, waterStep: 40 },
      { name: 'Final', targetBpm: 168, tolerance: 2, intervalScale: 0.45, resinEnabled: true, waterEnabled: true, waterStep: 46 }
    ];
    this.stageIndex = 0;
    this.unlockedLevel = 1;
    this.isCompleted = false;
    this.isGameOver = false;
    this.targetBpm = this.stages[0].targetBpm;
    this.syncTolerance = this.stages[0].tolerance;
    this.resinEnabled = this.stages[0].resinEnabled;
    this.waterEnabled = this.stages[0].waterEnabled;
    this.isSynced = false;
    this.beatInterval = this.timing.beatInterval;
    this.isRunning = false;
    this.score = 0;
    this.streak = 0;

    // Timing & animation state
    this.animationFrameId = null;
    this.lastFrameTime = 0;
    this.lastBeatTime = 0;
    this.beatProgress = 0;
    this.feedbackText = '';
    this.feedbackAlpha = 0;
    this.syncWaveRadius = 0;
    this.syncWaveAlpha = 0;
    this.lastPlayedBeat = -1;
    this.isDraggingSlider = false;

    this.environment = canvas
      ? new CavernEnvironment(canvas.width, canvas.height)
      : null;

    this.player = canvas
      ? new Player({ x: canvas.width / 2, y: canvas.height - 96 })
      : null;

    this.metronome = canvas
      ? new AmberMetronome({ x: canvas.width / 2, y: canvas.height / 2 - 42, bpm })
      : null;

    this.water = canvas ? new WaterSystem(canvas.width, canvas.height) : null;

    this.levers = canvas
      ? [
          new ControlLever({ x: canvas.width * 0.22, y: canvas.height - 44, label: 'West Lever' }),
          new ControlLever({ x: canvas.width * 0.78, y: canvas.height - 44, label: 'East Lever' })
        ]
      : [];

    this.resin = canvas ? new ResinSystem(canvas.width, canvas.height) : null;

    this.platforms = canvas
      ? [
          new MovablePlatform({
            x: canvas.width * 0.25,
            y: canvas.height * 0.62,
            width: 96,
            moveAxis: 'x',
            moveRange: 38,
            phaseOffset: 0,
            cadence: 'steady',
            intervalBeats: 2
          }),
          new MovablePlatform({
            x: canvas.width * 0.75,
            y: canvas.height * 0.58,
            width: 96,
            moveAxis: 'y',
            moveRange: 34,
            phaseOffset: 0.25,
            cadence: 'pulse',
            intervalBeats: 2
          }),
          new MovablePlatform({
            x: canvas.width * 0.5,
            y: canvas.height * 0.76,
            width: 112,
            moveAxis: 'x',
            moveRange: 48,
            phaseOffset: 0.5,
            cadence: 'half',
            intervalBeats: 4
          })
        ]
      : [];
  }

  /**
   * Initialize and draw the main game screen.
   */
  init() {
    this._notifyState();
    this.render();
  }

  /**
   * Start or stop the game loop.
   * @returns {boolean} The new running state.
   */
  toggle() {
    this.isRunning = !this.isRunning;

    if (this.isRunning) {
      this.audio?.init();
      const now = performance.now();
      this.lastFrameTime = now;
      this.timing.reset(now);
      this.lastBeatTime = now;
      this.beatProgress = 0;
      this._startLoop();
    } else {
      this._stopLoop();
      this.beatProgress = 0;
      this.feedbackAlpha = 0;
      this.render();
    }

    this._notifyState();
    return this.isRunning;
  }

  /**
   * Forward keyboard state to the player character.
   * @param {string} code
   * @param {boolean} isPressed
   */
  setKey(code, isPressed) {
    this.player?.setKey(code, isPressed);
  }

  /**
   * Adjust the metronome slider weight between Node A and Node B.
   * @param {number} delta
   */
  adjustMetronomeWeight(delta) {
    if (!this.metronome) return;
    const newBpm = this.metronome.nudgeSlider(delta);
    this.setBpm(newBpm);
  }

  /**
   * Update BPM and beat interval.
   * @param {number} newBpm
   */
  setBpm(newBpm) {
    this.bpm = newBpm;
    this.timing.setBpm(newBpm);
    this.beatInterval = this.timing.beatInterval;
    this.checkTempoSync();
    this._notifyState();
    if (!this.isRunning) {
      this.render();
    }
  }

  /**
   * Compare pendulum BPM with the target platform cadence and provide feedback.
   */
  checkTempoSync() {
    const diff = Math.abs(this.bpm - this.targetBpm);
    const nowSynced = diff <= this.syncTolerance;

    if (nowSynced && !this.isSynced) {
      this.isSynced = true;
      this.score += 250;
      this.streak += 1;
      this.syncWaveRadius = 12;
      this.syncWaveAlpha = 0.9;
      this.water?.lower(28);
      this.audio?.playSyncSuccess();
      this._advanceStage();
    } else if (!nowSynced) {
      this.isSynced = false;
    }
  }

  /**
   * Advance to the next tempo pattern and increase platform speed/difficulty.
   */
  _advanceStage() {
    if (this.stageIndex >= this.stages.length - 1) {
      this.isCompleted = true;
      this.isRunning = false;
      this._stopLoop();
      this.score += 1000;
      this.feedbackText = 'CAVERN MASTERED!';
      this.feedbackAlpha = 1;
      this.water?.reset();
      this._notifyState();
      return;
    }

    this.stageIndex += 1;
    this.unlockedLevel = Math.max(this.unlockedLevel, this.stageIndex + 1);
    const stage = this.stages[this.stageIndex];
    this.feedbackText = `LEVEL COMPLETE! ${stage.name} Unlocked`;
    this.feedbackAlpha = 1;
    this.targetBpm = stage.targetBpm;
    this.syncTolerance = stage.tolerance;
    this.resinEnabled = stage.resinEnabled;
    this.waterEnabled = stage.waterEnabled;
    if (this.water) {
      this.water.riseStep = stage.waterStep;
    }
    this.isSynced = false;

    const baseIntervals = [2, 2, 4, 1.5];
    if (this.stageIndex === 3 && this.platforms.length < 4 && this.canvas) {
      this.platforms.push(
        new MovablePlatform({
          x: this.canvas.width * 0.5,
          y: this.canvas.height * 0.48,
          width: 84,
          moveAxis: 'y',
          moveRange: 28,
          phaseOffset: 0.75,
          cadence: 'double',
          intervalBeats: 1.5
        })
      );
    }

    this.platforms.forEach((platform, i) => {
      platform.intervalBeats = Math.max(0.5, baseIntervals[i % baseIntervals.length] * stage.intervalScale);
      if (this.stageIndex >= 2) {
        const cadences = ['double', 'pulse', 'half', 'steady'];
        platform.cadence = cadences[i % cadences.length];
      } else {
        platform.cadence = i === 1 ? 'pulse' : 'steady';
      }
    });

    if (this.resin) {
      this.resin.spawnInterval = this.stageIndex >= 3 ? 1.4 : this.stageIndex >= 2 ? 1.8 : 2.6;
    }
  }

  /**
   * Handle pointer down in canvas coordinates: drag slider or tap beat.
   * @param {number} x
   * @param {number} y
   */
  handlePointerDown(x, y) {
    if (this.metronome?.isPointOnBeam(x, y)) {
      this.isDraggingSlider = true;
      const pos = this.metronome.getSliderPositionFromX(x);
      this.setBpm(this.metronome.setSliderPosition(pos));
      return;
    }

    for (const lever of this.levers) {
      if (lever.isPointNear(x, y)) {
        if (lever.toggle()) {
          this.audio?.playHit('GOOD');
        } else {
          this.feedbackText = 'SUBMERGED';
          this.feedbackAlpha = 1;
          this.audio?.playHit('MISS');
        }
        return;
      }
    }

    this.handleInput();
  }

  /**
   * Handle pointer move in canvas coordinates for dragging the slider.
   * @param {number} x
   */
  handlePointerMove(x) {
    if (!this.isDraggingSlider || !this.metronome) return;
    const pos = this.metronome.getSliderPositionFromX(x);
    this.setBpm(this.metronome.setSliderPosition(pos));
  }

  /**
   * End slider drag.
   */
  handlePointerUp() {
    this.isDraggingSlider = false;
  }

  /**
   * Handle player input (tap/click or Spacebar) and evaluate beat timing.
   */
  handleInput() {
    if (!this.isRunning) {
      return;
    }

    // Distance from nearest beat (0.0 = exact beat, 0.5 = off-beat)
    const distFromBeat = Math.min(this.beatProgress, 1 - this.beatProgress);

    if (distFromBeat <= 0.12) {
      this.streak += 1;
      this.score += 100 + this.streak * 10;
      this.feedbackText = 'PERFECT';
    } else if (distFromBeat <= 0.24) {
      this.streak += 1;
      this.score += 50;
      this.feedbackText = 'GOOD';
    } else {
      this.streak = 0;
      this.feedbackText = 'MISS';
    }

    this.feedbackAlpha = 1;
    this.audio?.playHit(this.feedbackText);
    this._notifyState();
  }

  _startLoop() {
    if (this.animationFrameId !== null) {
      return;
    }
    const tick = (timestamp) => {
      this.update(timestamp);
      this.render();
      if (this.isRunning) {
        this.animationFrameId = requestAnimationFrame(tick);
      }
    };
    this.animationFrameId = requestAnimationFrame(tick);
  }

  _stopLoop() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  /**
   * Reset the game to Level 1 for a fresh playthrough.
   */
  restart() {
    this._stopLoop();
    this.isRunning = false;
    this.isCompleted = false;
    this.isGameOver = false;
    this.stageIndex = 0;
    this.score = 0;
    this.streak = 0;
    this.isSynced = false;
    this.feedbackText = '';
    this.feedbackAlpha = 0;
    this.syncWaveAlpha = 0;
    this.targetBpm = this.stages[0].targetBpm;
    this.syncTolerance = this.stages[0].tolerance;
    this.resinEnabled = this.stages[0].resinEnabled;
    this.waterEnabled = this.stages[0].waterEnabled;
    this.water?.reset();
    if (this.resin) {
      this.resin.droplets = [];
    }
    this._notifyState();
    this.render();
  }

  /**
   * Update beat timing and transient visual feedback.
   * @param {number} timestamp
   */
  update(timestamp) {
    const dt = this.lastFrameTime
      ? Math.min((timestamp - this.lastFrameTime) / 1000, 0.05)
      : 0;
    this.lastFrameTime = timestamp;

    this.timing.update(timestamp);
    this.beatProgress = this.timing.beatProgress;

    if (this.isRunning && this.timing.totalBeats !== this.lastPlayedBeat) {
      this.lastPlayedBeat = this.timing.totalBeats;
      this.audio?.playTick(this.lastPlayedBeat % 4 === 0);
    }

    if (this.feedbackAlpha > 0) {
      this.feedbackAlpha = Math.max(0, this.feedbackAlpha - 0.03);
    }

    if (this.syncWaveAlpha > 0) {
      this.syncWaveRadius += 220 * dt;
      this.syncWaveAlpha = Math.max(0, this.syncWaveAlpha - 1.4 * dt);
    }

    this.metronome?.update(dt, this.isRunning);
    this.water?.update(dt, this.isRunning && this.waterEnabled);

    if (this.waterEnabled && this.water && this.water.level >= this.water.maxLevel) {
      this.isGameOver = true;
      this.isRunning = false;
      this._stopLoop();
      this.audio?.playHit('MISS');
      this._notifyState();
      return;
    }

    if (this.water) {
      const surfaceY = this.water.getSurfaceY();
      for (const lever of this.levers) {
        lever.update(surfaceY);
      }
      if (this.resinEnabled) {
        this.resin?.update(dt, this.isRunning, surfaceY, this.player, () => {
          this.streak = 0;
          this.score = Math.max(0, this.score - 50);
          this.feedbackText = 'RESIN HIT! -50';
          this.feedbackAlpha = 1;
          this.audio?.playHit('MISS');
          this._notifyState();
        });
      }
    }

    if (this.isRunning) {
      for (const platform of this.platforms) {
        platform.update(this.timing);
      }
    }

    if (this.player && this.canvas) {
      const bounds = {
        minX: 68,
        maxX: this.canvas.width - 68,
        minY: 96,
        maxY: this.canvas.height - 64
      };
      const obstacles = this.environment ? this.environment.getObstacles() : [];
      this.player.update(dt, bounds, obstacles);
    }
  }

  /**
   * Render the cavern background, metronome ring, beat pulse, and feedback.
   */
  render() {
    if (!this.ctx || !this.canvas) {
      return;
    }

    const { width, height } = this.canvas;
    const ctx = this.ctx;
    const centerX = width / 2;
    const centerY = height / 2;

    if (this.environment) {
      this.environment.render(ctx, this.isRunning);
    } else {
      ctx.fillStyle = '#1f1a17';
      ctx.fillRect(0, 0, width, height);
    }

    for (const platform of this.platforms) {
      platform.render(ctx, this.isRunning);
    }

    this.metronome?.render(ctx, this.isRunning);
    this._drawSyncWave(ctx, centerX, centerY - 42);
    for (const lever of this.levers) {
      lever.render(ctx);
    }

    if (this.resinEnabled) {
      this.resin?.render(ctx);
    }
    this.player?.render(ctx);
    this.water?.render(ctx);
    this._drawSyncIndicator(ctx, centerX, 24);
    this._drawWaterTimer(ctx, width - 18, height - 20);
    this._drawFeedback(ctx, centerX, centerY - 108);
    this._drawPrompt(ctx, centerX, centerY + 95);
  }

  _drawWaterTimer(ctx, x, y) {
    if (!this.water || !this.waterEnabled) return;
    const remaining = this.water.getRemainingSeconds();
    ctx.save();
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = remaining <= 3 && this.isRunning ? '#f87171' : '#fde68a';
    ctx.fillText(`Water Rise: ${remaining}s`, x, y);
    ctx.restore();
  }

  _drawSyncWave(ctx, cx, cy) {
    if (this.syncWaveAlpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = this.syncWaveAlpha;
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, this.syncWaveRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  _drawSyncIndicator(ctx, cx, y) {
    ctx.save();
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = this.isSynced ? '#fbbf24' : '#a8a29e';
    const stageName = this.stages[this.stageIndex]?.name ?? `Stage ${this.stageIndex + 1}`;
    const label = this.isCompleted
      ? `GAME COMPLETE! Final Score: ${this.score}`
      : this.isSynced
        ? `SYNCED (${this.bpm} BPM)`
        : `${stageName} · Target: ${this.targetBpm} BPM (±${this.syncTolerance}) · Q/E or Drag`;
    ctx.fillText(label, cx, y);
    ctx.restore();
  }

  _drawMetronomeRing(ctx, cx, cy) {
    const baseRadius = 72;
    const pulse = this.isRunning ? Math.sin(this.beatProgress * Math.PI) * 6 : 0;

    ctx.beginPath();
    ctx.arc(cx, cy, baseRadius + pulse, 0, Math.PI * 2);
    ctx.strokeStyle = this.isRunning ? '#f59e0b' : '#78350f';
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  _drawBeatPulse(ctx, cx, cy) {
    if (!this.isRunning) {
      return;
    }

    // Sweeping amber indicator around the ring
    const angle = -Math.PI / 2 + this.beatProgress * Math.PI * 2;
    const radius = 72;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;

    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#fde68a';
    ctx.fill();
  }

  _drawFeedback(ctx, cx, cy) {
    if (this.feedbackAlpha <= 0 || !this.feedbackText) {
      return;
    }

    ctx.save();
    ctx.globalAlpha = this.feedbackAlpha;
    ctx.fillStyle = this.feedbackText === 'MISS' ? '#f87171' : '#fbbf24';
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.feedbackText, cx, cy);
    ctx.restore();
  }

  _drawPrompt(ctx, cx, cy) {
    ctx.fillStyle = this.isRunning ? '#fef3c7' : '#a8a29e';
    ctx.font = '600 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      this.isRunning ? 'Tap or Press Space' : 'Press Start',
      cx,
      cy
    );
  }

  _notifyState() {
    const stageName = this.stages[this.stageIndex]?.name ?? `Stage ${this.stageIndex + 1}`;
    const waterPercent = this.water
      ? Math.round(
          ((this.water.level - this.water.minLevel) /
            Math.max(1, this.water.maxLevel - this.water.minLevel)) *
            100
        )
      : 0;
    const waterTimer = this.water ? this.water.getRemainingSeconds() : 10;

    this.onStateChange?.({
      isRunning: this.isRunning,
      bpm: this.bpm,
      score: this.score,
      streak: this.streak,
      stageName,
      stageNumber: this.stageIndex + 1,
      totalStages: this.stages.length,
      unlockedLevel: this.unlockedLevel,
      waterPercent,
      waterTimer,
      isSynced: this.isSynced,
      isCompleted: this.isCompleted,
      isGameOver: this.isGameOver
    });
  }
}
