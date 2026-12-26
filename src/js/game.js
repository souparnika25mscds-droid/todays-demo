import { CavernEnvironment } from './environment.js';

/**
 * Core game state, canvas rendering, and timing logic for Amber Metronome.
 */
export class GameEngine {
  constructor({ canvas, audio, bpm = 120 } = {}) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.audio = audio;
    this.bpm = bpm;
    this.isRunning = false;
    this.environment = canvas
      ? new CavernEnvironment(canvas.width, canvas.height)
      : null;
  }

  /**
   * Initialize and draw the main game screen.
   */
  init() {
    this.render();
  }

  /**
   * Toggle the metronome/game state between running and stopped.
   * @returns {boolean} The new running state.
   */
  toggle() {
    this.isRunning = !this.isRunning;
    if (this.isRunning) {
      this.audio?.init();
    }
    this.render();
    return this.isRunning;
  }

  /**
   * Handle player interaction on the canvas or keyboard.
   */
  handleInput() {
    if (!this.isRunning) {
      return;
    }
    // Placeholder for beat-hit / player interaction logic
    this.render();
  }

  /**
   * Render the current game environment onto the HTML5 Canvas.
   */
  render() {
    if (!this.ctx || !this.canvas) {
      return;
    }

    const { width, height } = this.canvas;
    const ctx = this.ctx;

    // Draw underground cavern environment
    if (this.environment) {
      this.environment.render(ctx, this.isRunning);
    } else {
      ctx.fillStyle = '#1f1a17';
      ctx.fillRect(0, 0, width, height);
    }

    // Center metronome ring
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = 72;

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.strokeStyle = this.isRunning ? '#f59e0b' : '#78350f';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Prompt text
    ctx.fillStyle = this.isRunning ? '#fef3c7' : '#a8a29e';
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      this.isRunning ? 'Tap or Press Space' : 'Press Start',
      centerX,
      centerY
    );
  }
}
