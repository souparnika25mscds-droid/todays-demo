import { GameEngine } from './game.js';
import { AudioEngine } from './audio.js';

/**
 * Application entry point for Amber Metronome.
 */
function init() {
  const canvas = document.getElementById('game-canvas');
  const statusEl = document.getElementById('status-display');
  const toggleBtn = document.getElementById('toggle-btn');

  const audio = new AudioEngine();
  const game = new GameEngine({ canvas, audio });
  game.init();

  toggleBtn.addEventListener('click', () => {
    const isRunning = game.toggle();
    toggleBtn.textContent = isRunning ? 'Stop' : 'Start';
    statusEl.textContent = isRunning ? 'Running' : 'Ready';
    canvas.classList.toggle('active', isRunning);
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
