import { GameEngine } from './game.js';
import { AudioEngine } from './audio.js';

/**
 * Application entry point for Amber Metronome.
 */
function init() {
  const canvas = document.getElementById('game-canvas');
  const bpmEl = document.getElementById('bpm-display');
  const scoreEl = document.getElementById('score-display');
  const streakEl = document.getElementById('streak-display');
  const statusEl = document.getElementById('status-display');
  const toggleBtn = document.getElementById('toggle-btn');

  const audio = new AudioEngine();
  const game = new GameEngine({
    canvas,
    audio,
    onStateChange: ({ isRunning, bpm, score, streak }) => {
      bpmEl.textContent = `${bpm} BPM`;
      scoreEl.textContent = String(score);
      streakEl.textContent = `${streak}x`;
      statusEl.textContent = isRunning ? 'Running' : 'Ready';
      toggleBtn.textContent = isRunning ? 'Stop' : 'Start';
      canvas.classList.toggle('active', isRunning);
    }
  });
  game.init();

  toggleBtn.addEventListener('click', () => {
    game.toggle();
  });

  canvas.addEventListener('pointerdown', () => {
    game.handleInput();
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
      event.preventDefault();
      game.handleInput();
    }
  });
}

document.addEventListener('DOMContentLoaded', init);
