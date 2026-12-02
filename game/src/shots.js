// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh, fixed-seed game, so the frame is what a short game
// really looks like and the same seed always gives the same frame.
import { backspace, buyHint, startGame, submitGuess, typeLetter, SCREEN_OVER, SCREEN_PLAY, currentWord } from './game.js';

/** The target with every letter shifted one step along the alphabet: a plausible wrong guess. */
function shiftedGuess(word) {
  return [...word].map((letter) => (letter === 'Z' ? 'A' : String.fromCharCode(letter.charCodeAt(0) + 1))).join('');
}

/** Type a whole word and submit it, letter by letter, the way a player would. */
function playWord(state, guess) {
  for (const letter of guess) typeLetter(state, letter);
  return submitGuess(state);
}

/**
 * Set `state` to the named scene (start, play or end; any other name is start).
 * The play scene is round 4 with two wrong guesses already on the board and a
 * third guess half typed. The end scene is a full ten-round run: eight words
 * solved on the first guess, one word lost, one solved, ending on the
 * game-over screen with a real final score.
 */
export function stageShot(name, state) {
  if (name !== 'play' && name !== 'end') return;
  startGame(state);
  if (name === 'play') {
    // Play three rounds cleanly to reach round 4, then leave two wrong guesses.
    for (let round = 1; round <= 3; round += 1) {
      playWord(state, currentWord(state).word);
    }
    const target = currentWord(state).word;
    const swapped = target[1] + target[0] + target.slice(2);
    playWord(state, swapped);
    playWord(state, shiftedGuess(target));
    const partial = target.slice(0, 3);
    for (const letter of partial) typeLetter(state, letter);
    return;
  }
  // End: solve rounds 1-8 first try, lose round 9, solve round 10.
  for (let round = 1; round <= 8; round += 1) {
    playWord(state, currentWord(state).word);
    if (state.screen === SCREEN_OVER) return;
  }
  const lost = currentWord(state).word;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    playWord(state, shiftedGuess(lost));
    if (state.screen === SCREEN_OVER) return;
  }
  if (state.screen === SCREEN_PLAY) playWord(state, currentWord(state).word);
}
