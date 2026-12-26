import { GameEngine } from './game.js';
import { AudioEngine } from './audio.js';

/**
 * Application entry point for Amber Metronome.
 */
function init() {
  const canvas = document.getElementById('game-canvas');
  const levelEl = document.getElementById('level-display');
  const bpmEl = document.getElementById('bpm-display');
  const scoreEl = document.getElementById('score-display');
  const timerEl = document.getElementById('timer-display');
  const waterBarEl = document.getElementById('water-bar-fill');
  const waterEl = document.getElementById('water-display');
  const statusEl = document.getElementById('status-display');
  const statusItemEl = statusEl.closest('.hud-status');
  const toggleBtn = document.getElementById('toggle-btn');
  const quickRestartBtn = document.getElementById('quick-restart-btn');
  const endOverlay = document.getElementById('end-overlay');
  const endTitle = document.getElementById('end-title');
  const endMessage = document.getElementById('end-message');
  const restartBtn = document.getElementById('restart-btn');

  const audio = new AudioEngine();
  const game = new GameEngine({
    canvas,
    audio,
    onStateChange: ({
      isRunning,
      bpm,
      score,
      stageName,
      stageNumber,
      totalStages,
      waterPercent,
      waterTimer,
      isSynced,
      isCompleted,
      isGameOver
    }) => {
      levelEl.textContent = `${stageName} (${stageNumber}/${totalStages})`;
      bpmEl.textContent = `${bpm} BPM`;
      scoreEl.textContent = String(score);
      timerEl.textContent = `${waterTimer}s`;
      waterBarEl.style.width = `${waterPercent}%`;
      waterEl.textContent = `${waterPercent}%`;
      statusEl.textContent = !isRunning ? 'Ready' : isSynced ? 'SYNCED' : 'Tuning...';
      statusItemEl?.classList.toggle('synced', isRunning && isSynced);
      toggleBtn.textContent = isRunning ? 'Stop' : 'Start';
      canvas.classList.toggle('active', isRunning);

      if (isCompleted) {
        endTitle.textContent = 'Cavern Mastered!';
        endMessage.textContent = `You synchronized every amber cadence. Final Score: ${score}`;
        restartBtn.textContent = 'Play Again';
        endOverlay.classList.remove('hidden');
      } else if (isGameOver) {
        endTitle.textContent = 'Cavern Flooded';
        endMessage.textContent = `The rising water submerged the cavern. Final Score: ${score}`;
        restartBtn.textContent = 'Retry';
        endOverlay.classList.remove('hidden');
      } else {
        endOverlay.classList.add('hidden');
      }
    }
  });
  game.init();

  restartBtn.addEventListener('click', () => {
    game.restart();
  });

  quickRestartBtn.addEventListener('click', () => {
    game.restart();
  });

  toggleBtn.addEventListener('click', () => {
    game.toggle();
  });

  const toCanvasCoords = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height
    };
  };

  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = toCanvasCoords(event);
    game.handlePointerDown(x, y);
  });

  window.addEventListener('pointermove', (event) => {
    const { x } = toCanvasCoords(event);
    game.handlePointerMove(x);
  });

  window.addEventListener('pointerup', () => {
    game.handlePointerUp();
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
      event.preventDefault();
      game.handleInput();
      return;
    }
    if (event.code === 'KeyR') {
      event.preventDefault();
      game.restart();
      return;
    }
    if (event.code === 'KeyQ' || event.code === 'BracketLeft') {
      event.preventDefault();
      game.adjustMetronomeWeight(-0.05);
      return;
    }
    if (event.code === 'KeyE' || event.code === 'BracketRight') {
      event.preventDefault();
      game.adjustMetronomeWeight(0.05);
      return;
    }
    if (
      event.code.startsWith('Arrow') ||
      event.code === 'KeyW' ||
      event.code === 'KeyA' ||
      event.code === 'KeyS' ||
      event.code === 'KeyD'
    ) {
      event.preventDefault();
      game.setKey(event.code, true);
    }
  });

  window.addEventListener('keyup', (event) => {
    game.setKey(event.code, false);
  });
}

document.addEventListener('DOMContentLoaded', init);
