// Vowel Heist boots here: one game state, one render, one input loop. A
// ?shot=start|play|end URL stages a screenshot scene instead of a fresh title
// screen; ?seed=N deals a different set of words.
import { newGame } from './game.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? '') || undefined;
const shot = params.get('shot') ?? '';
const state = newGame(seed);
const root = document.getElementById('app');

if (shot) stageShot(shot, state);
render(state, root);
attachInput(state, root, (event) => {
  if (event === 'again') {
    // A fresh deal for the replay: a new seed, so the next heist plays differently.
    const fresh = newGame();
    Object.assign(state, fresh);
    render(state, root);
  }
});
