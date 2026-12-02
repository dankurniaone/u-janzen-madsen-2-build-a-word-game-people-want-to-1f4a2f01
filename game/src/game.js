// The rules of Vowel Heist, kept apart from the screen so they can be tested on
// their own: rounds, attempts, the clock, lives, hints and the score.
import { makeRandom } from './random.js';
import { tierForRound } from './words.js';

export const TOTAL_ROUNDS = 10;
export const MAX_ATTEMPTS = 5;
export const MAX_LIVES = 3;
export const SECONDS_PER_WORD = 75;
export const HINT_COST = 25;
export const MAX_HINTS_PER_WORD = 2;

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export const FEEDBACK_RIGHT = 'right';
export const FEEDBACK_CLOSE = 'close';
export const FEEDBACK_MISS = 'miss';

/**
 * Score one guess against the target, Wordle-style: a letter in the right place is
 * right, a letter in the word but the wrong place is close, the rest miss. Repeated
 * letters are counted once each, so a guess with two Es against a target with one
 * only ever marks one of them close.
 */
export function scoreGuess(guess, target) {
  const result = Array(guess.length).fill(FEEDBACK_MISS);
  const remaining = {};
  for (let i = 0; i < target.length; i += 1) {
    if (guess[i] === target[i]) result[i] = FEEDBACK_RIGHT;
    else remaining[target[i]] = (remaining[target[i]] ?? 0) + 1;
  }
  for (let i = 0; i < guess.length; i += 1) {
    if (result[i] !== FEEDBACK_RIGHT && (remaining[guess[i]] ?? 0) > 0) {
      result[i] = FEEDBACK_CLOSE;
      remaining[guess[i]] -= 1;
    }
  }
  return result;
}

/** A rank title for a final score, shown on the game-over screen. */
export function rankTitle(score) {
  if (score >= 2000) return 'Grand Word Thief';
  if (score >= 1500) return 'Master Linguist';
  if (score >= 1000) return 'Vowel Hunter';
  if (score >= 500) return 'Letter Detective';
  return 'Word Rookie';
}

export function newGame(seed) {
  const random = makeRandom(seed ?? (Date.now() % 2147483647));
  const order = [];
  for (let round = 1; round <= TOTAL_ROUNDS; round += 1) {
    const tier = tierForRound(round);
    order.push(tier.words[random.int(tier.words.length)]);
  }
  return {
    screen: SCREEN_TITLE,
    round: 1,
    words: order,
    score: 0,
    lives: MAX_LIVES,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    failed: 0,
    guesses: [],
    current: '',
    secondsLeft: SECONDS_PER_WORD,
    hintsUsed: 0,
    revealed: [],
    message: '',
    lastRound: null,
  };
}

/** The word this round is about, and its tier. `word` is the string; `entry` carries its clue and category. */
export function currentWord(state) {
  const entry = state.words[state.round - 1];
  return { word: entry.w, entry, tier: tierForRound(state.round) };
}

/** Start round 1 from the title screen. */
export function startGame(state) {
  state.screen = SCREEN_PLAY;
  state.message = '';
}

/** The skeleton tiles for the current word, with bought vowels filled in. */
export function skeletonTiles(state) {
  const { word } = currentWord(state);
  return [...word].map((letter, i) => ({
    letter,
    shown: state.revealed.includes(i) || !'AEIOU'.includes(letter),
  }));
}

/** Type one letter into the current guess (ignored past the word's length). */
export function typeLetter(state, letter) {
  if (state.screen !== SCREEN_PLAY) return;
  const { word } = currentWord(state);
  if (state.current.length < word.length) state.current += letter;
}

/** Delete the last typed letter. */
export function backspace(state) {
  if (state.screen !== SCREEN_PLAY) return;
  state.current = state.current.slice(0, -1);
}

/**
 * Submit the typed word. Returns 'solved', 'failed', 'wrong' or 'short' (too few
 * letters, which changes nothing). A solved word banks its points and moves on;
 * a word that runs out of attempts costs a life.
 */
export function submitGuess(state) {
  if (state.screen !== SCREEN_PLAY) return 'short';
  const { word } = currentWord(state);
  if (state.current.length !== word.length) return 'short';
  const guess = state.current;
  const feedback = scoreGuess(guess, word);
  state.guesses.push({ guess, feedback });
  state.current = '';
  if (guess === word) {
    const attemptsLeft = MAX_ATTEMPTS - state.guesses.length;
    const points = 100 + 15 * attemptsLeft + 2 * Math.max(0, Math.round(state.secondsLeft)) + state.streak * 25;
    state.score += points;
    state.solved += 1;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.lastRound = { word, points, solved: true };
    advance(state);
    return 'solved';
  }
  if (state.guesses.length >= MAX_ATTEMPTS) {
    state.failed += 1;
    state.streak = 0;
    state.lives -= 1;
    state.lastRound = { word, points: 0, solved: false };
    advance(state);
    return 'failed';
  }
  state.message = `${feedback.filter((f) => f === FEEDBACK_RIGHT).length} letter${feedback.filter((f) => f === FEEDBACK_RIGHT).length === 1 ? '' : 's'} in place — keep going`;
  return 'wrong';
}

/** Buy one missing vowel back for HINT_COST points (at most two a word). */
export function buyHint(state) {
  if (state.screen !== SCREEN_PLAY) return false;
  if (state.hintsUsed >= MAX_HINTS_PER_WORD || state.score < HINT_COST) return false;
  const { word } = currentWord(state);
  const hidden = [...word].map((letter, i) => i).filter((i) => 'AEIOU'.includes(word[i]) && !state.revealed.includes(i));
  if (hidden.length === 0) return false;
  state.revealed.push(hidden[0]);
  state.hintsUsed += 1;
  state.score -= HINT_COST;
  state.message = `Bought back the ${word[hidden[0]]} for ${HINT_COST} points`;
  return true;
}

/** One second of the clock. Returns true when the word timed out. */
export function tick(state) {
  if (state.screen !== SCREEN_PLAY) return false;
  state.secondsLeft -= 1;
  if (state.secondsLeft > 0) return false;
  state.failed += 1;
  state.streak = 0;
  state.lives -= 1;
  state.lastRound = { word: currentWord(state).word, points: 0, solved: false };
  advance(state);
  return true;
}

/** Move to the next round, or to the game-over screen when the run is done. */
function advance(state) {
  state.message = '';
  if (state.lives <= 0 || state.round >= TOTAL_ROUNDS) {
    state.screen = SCREEN_OVER;
    return;
  }
  state.round += 1;
  state.guesses = [];
  state.current = '';
  state.secondsLeft = SECONDS_PER_WORD;
  state.hintsUsed = 0;
  state.revealed = [];
}
