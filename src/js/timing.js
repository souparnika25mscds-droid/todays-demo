/**
 * Timing system controlling beat tracking, platform cadences, and movement intervals.
 */
export class TimingSystem {
  constructor(bpm = 120) {
    this.setBpm(bpm);
    this.lastBeatTime = 0;
    this.beatProgress = 0;
    this.totalBeats = 0;
  }

  /**
   * Update BPM and recalculate beat interval in milliseconds.
   * @param {number} bpm
   */
  setBpm(bpm) {
    this.bpm = bpm;
    this.beatInterval = (60 / this.bpm) * 1000;
  }

  /**
   * Reset timing state when starting.
   * @param {number} now - Timestamp from performance.now()
   */
  reset(now) {
    this.lastBeatTime = now;
    this.beatProgress = 0;
    this.totalBeats = 0;
  }

  /**
   * Advance beat counters and compute normalized beatProgress (0..1).
   * @param {number} timestamp
   */
  update(timestamp) {
    const elapsed = timestamp - this.lastBeatTime;
    if (elapsed >= this.beatInterval) {
      const beatsPassed = Math.floor(elapsed / this.beatInterval);
      this.totalBeats += beatsPassed;
      this.lastBeatTime = timestamp - (elapsed % this.beatInterval);
    }
    this.beatProgress = (timestamp - this.lastBeatTime) / this.beatInterval;
  }

  /**
   * Compute a normalized displacement (-1..1) for a platform cadence and interval.
   * @param {'steady'|'half'|'double'|'pulse'} cadence
   * @param {number} intervalBeats - Number of beats per full cycle
   * @param {number} phaseOffset - Normalized 0..1 offset
   * @returns {number}
   */
  getPatternValue(cadence = 'steady', intervalBeats = 1, phaseOffset = 0) {
    const continuousBeats = this.totalBeats + this.beatProgress;
    let cycle = (continuousBeats / Math.max(0.25, intervalBeats) + phaseOffset) % 1;
    if (cycle < 0) cycle += 1;

    switch (cadence) {
      case 'double':
        return Math.sin(cycle * Math.PI * 4);
      case 'half':
        return Math.sin(cycle * Math.PI * 2);
      case 'pulse': {
        // Smooth ease-in-out with brief hold at extremes
        const wave = Math.sin(cycle * Math.PI * 2);
        return Math.sign(wave) * Math.pow(Math.abs(wave), 0.65);
      }
      case 'steady':
      default:
        return Math.sin(cycle * Math.PI * 2);
    }
  }
}
