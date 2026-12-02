// Keyboard, mouse and the clock: turns what the player does into game calls,
// and re-renders after every change so the screen never lags the state.
import { backspace, buyHint, startGame, submitGuess, tick, typeLetter, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './game.js';
import { render } from './render.js';

export function attachInput(state, root, onEvent) {
  const draw = () => render(state, root);

  const handleKey = (key) => {
    if (state.screen === SCREEN_TITLE && (key === 'Enter' || key === ' ')) {
      startGame(state);
      draw();
      return;
    }
    if (state.screen === SCREEN_OVER && key === 'Enter') {
      onEvent('again');
      return;
    }
    if (state.screen !== SCREEN_PLAY) return;
    if (key === 'Enter') {
      const result = submitGuess(state);
      if (result === 'short') state.message = 'Type the whole word first';
      draw();
      return;
    }
    if (key === 'Backspace') {
      backspace(state);
      draw();
      return;
    }
    if (key === 'h' || key === 'H') {
      if (!buyHint(state)) state.message = 'No hint to buy — need 25 points, or no vowel left to reveal';
      draw();
      return;
    }
    if (/^[a-zA-Z]$/.test(key)) {
      typeLetter(state, key.toUpperCase());
      draw();
    }
  };

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === ' ') event.preventDefault();
    handleKey(event.key);
  });

  root.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.action === 'start') {
      startGame(state);
      draw();
      return;
    }
    if (button.dataset.action === 'again') {
      onEvent('again');
      return;
    }
    const key = button.dataset.key;
    if (key === 'Hint') handleKey('h');
    else if (key) handleKey(key);
  });

  // The clock: one tick a second while a word is being played.
  setInterval(() => {
    if (state.screen !== SCREEN_PLAY) return;
    tick(state);
    draw();
  }, 1000);
}
