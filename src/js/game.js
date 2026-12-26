/**
 * Core game state and timing logic for Amber Metronome.
 */
export class GameEngine {
  constructor({ audio, bpm = 120 } = {}) {
    this.audio = audio;
    this.bpm = bpm;
    this.isRunning = false;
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
    return this.isRunning;
  }
}
