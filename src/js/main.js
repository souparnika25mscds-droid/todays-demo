import { GameEngine } from './game.js';
import { AudioEngine } from './audio.js';

/**
 * Application entry point for Amber Metronome.
 */
function init() {
  const displayEl = document.getElementById('metronome-display');
  const statusEl = displayEl.querySelector('.status-text');
  const toggleBtn = document.getElementById('toggle-btn');

  const audio = new AudioEngine();
  const game = new GameEngine({ audio });

  toggleBtn.addEventListener('click', () => {
    const isRunning = game.toggle();
    toggleBtn.textContent = isRunning ? 'Stop' : 'Start';
    statusEl.textContent = isRunning ? 'Running' : 'Ready';
    displayEl.classList.toggle('active', isRunning);
  });
}

document.addEventListener('DOMContentLoaded', init);
