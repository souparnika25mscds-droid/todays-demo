/**
 * Web Audio API engine for Amber Metronome.
 */
export class AudioEngine {
  constructor() {
    this.context = null;
  }

  /**
   * Initialize or resume the AudioContext on user interaction.
   */
  init() {
    if (!this.context) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.context = new AudioCtx();
    }
    if (this.context.state === 'suspended') {
      this.context.resume();
    }
  }
}
