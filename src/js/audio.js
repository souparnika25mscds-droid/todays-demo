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

  /**
   * Play a crisp metronome tick.
   * @param {boolean} accent
   */
  playTick(accent = false) {
    if (!this.context) return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(accent ? 880 : 660, now);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(this.context.destination);

    osc.start(now);
    osc.stop(now + 0.05);
  }

  /**
   * Play feedback sound for beat-hit timing attempts.
   * @param {'PERFECT'|'GOOD'|'MISS'} quality
   */
  playHit(quality) {
    if (!this.context) return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();

    if (quality === 'MISS') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.12);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    } else {
      osc.type = 'sine';
      const freq = quality === 'PERFECT' ? 1046.5 : 783.99;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    }

    osc.connect(gain);
    gain.connect(this.context.destination);

    osc.start(now);
    osc.stop(now + 0.15);
  }

  /**
   * Play an ascending amber chime when platform cadence is synchronized.
   */
  playSyncSuccess() {
    if (!this.context) return;
    const now = this.context.currentTime;
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5

    notes.forEach((freq, idx) => {
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();
      const start = now + idx * 0.07;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.1, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);

      osc.connect(gain);
      gain.connect(this.context.destination);

      osc.start(start);
      osc.stop(start + 0.3);
    });
  }
}
