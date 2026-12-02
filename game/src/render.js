// Everything the player sees: the title screen with the rules, the play screen
// with the clue, the skeleton, the guess grid and the keyboard, and the game-over
// screen. Rebuilt from the game state on every change, so the screen is always
// exactly what the state says it is.
import {
  FEEDBACK_CLOSE,
  FEEDBACK_MISS,
  FEEDBACK_RIGHT,
  HINT_COST,
  MAX_ATTEMPTS,
  MAX_LIVES,
  SCREEN_OVER,
  SCREEN_PLAY,
  SCREEN_TITLE,
  SECONDS_PER_WORD,
  TOTAL_ROUNDS,
  currentWord,
  rankTitle,
  skeletonTiles,
} from './game.js';

const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
const VOWELS = 'AEIOU';

/** The best feedback a letter has earned anywhere in this round's guesses. */
function letterMarks(state) {
  const marks = {};
  for (const { guess, feedback } of state.guesses) {
    for (let i = 0; i < guess.length; i += 1) {
      const letter = guess[i];
      const mark = feedback[i];
      if (marks[letter] !== FEEDBACK_RIGHT) marks[letter] = mark;
    }
  }
  return marks;
}

function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function headerHtml(state) {
  const hearts = Array.from({ length: MAX_LIVES }, (_, i) => `<span class="heart ${i < state.lives ? 'on' : 'off'}">♥</span>`).join('');
  return `<header class="topbar">
    <div class="brand">VOWEL HEIST</div>
    <div class="stats">
      <span class="stat">Score <b>${state.score}</b></span>
      <span class="stat">Round <b>${Math.min(state.round, TOTAL_ROUNDS)}/${TOTAL_ROUNDS}</b></span>
      <span class="stat">Streak <b>${state.streak}🔥</b></span>
      <span class="lives">${hearts}</span>
    </div>
  </header>`;
}

function titleHtml(state) {
  return `<main class="screen title-screen">
    <p class="kicker">A word game in ten rounds</p>
    <h1>VOWEL<br>HEIST</h1>
    <p class="story">The Vowel Burglar struck overnight and stole every A, E, I, O and U in town.
      You are the detective. Read the clue, look at the consonants that are left, and
      type the whole word back before the clock runs out.</p>
    <section class="howto">
      <h2>How to play</h2>
      <ol>
        <li><b>Read the clue</b> and the skeleton: consonants stay, vowels are blank.</li>
        <li><b>Type the full word</b> with your keyboard or the keys below, then press Enter.</li>
        <li><b>Green</b> means the letter is right and in place, <b class="amber">amber</b> means the letter is in the word but in the wrong spot, <b class="grey">grey</b> means it is not in the word at all.</li>
        <li><b>5 guesses</b> per word and <b>75 seconds</b> on the clock. Run out of either and you lose a life — you have 3.</li>
        <li>Stuck? Press <b>H</b> to buy a vowel back for <b>${HINT_COST} points</b>. Solving fast and in a row pays more.</li>
      </ol>
    </section>
    <button class="big-btn" data-action="start">Start the heist</button>
    <p class="fine">10 rounds · 3 lives · 120 words · no two games deal the same words</p>
  </main>`;
}

function playHtml(state) {
  const { word, entry, tier } = currentWord(state);
  const tiles = skeletonTiles(state)
    .map((t) => `<span class="tile skel ${t.shown ? 'shown' : 'blank'}">${t.shown ? esc(t.letter) : '·'}</span>`)
    .join('');
  const marks = letterMarks(state);
  const rows = [];
  for (let r = 0; r < MAX_ATTEMPTS; r += 1) {
    const done = state.guesses[r];
    let cells = '';
    for (let c = 0; c < word.length; c += 1) {
      if (done) {
        cells += `<span class="tile guess ${done.feedback[c]}">${esc(done.guess[c])}</span>`;
      } else if (r === state.guesses.length) {
        const letter = state.current[c] ?? '';
        cells += `<span class="tile guess typing ${letter ? 'filled' : ''}">${esc(letter)}</span>`;
      } else {
        cells += `<span class="tile guess empty"></span>`;
      }
    }
    rows.push(`<div class="guess-row">${cells}</div>`);
  }
  const keyboard = KEY_ROWS.map((row) => `<div class="key-row">${[...row]
    .map((letter) => `<button class="key ${marks[letter] ?? ''} ${VOWELS.includes(letter) ? 'vowel' : ''}" data-key="${letter}">${letter}</button>`)
    .join('')}</div>`).join('');
  const timerPct = Math.max(0, (state.secondsLeft / SECONDS_PER_WORD) * 100);
  const last = state.lastRound;
  const toast = last && state.guesses.length === 0
    ? `<p class="toast">${last.solved ? `Solved ${esc(last.word)} — +${last.points} points` : `The word was ${esc(last.word)} — a life lost`}</p>`
    : (state.message ? `<p class="toast">${esc(state.message)}</p>` : '<p class="toast">&nbsp;</p>');
  return `<main class="screen play-screen">
    <div class="timer"><div class="timer-fill ${state.secondsLeft <= 15 ? 'low' : ''}" style="width:${timerPct}%"></div><span class="timer-label">${Math.ceil(state.secondsLeft)}s</span></div>
    <section class="clue">
      <div class="clue-top"><span class="tier">${esc(tier.name)}</span><span class="cat">${esc(word.length)} letters · ${esc(entry.cat)}</span></div>
      <p class="clue-text">${esc(entry.clue)}</p>
    </section>
    <div class="skeleton">${tiles}</div>
    ${toast}
    <div class="grid">${rows.join('')}</div>
    <div class="keyboard">${keyboard}
      <div class="key-row">
        <button class="key wide" data-key="Backspace">⌫ Delete</button>
        <button class="key wide hint" data-key="Hint">H Hint −${HINT_COST}</button>
        <button class="key wide enter" data-key="Enter">Enter ↵</button>
      </div>
    </div>
  </main>`;
}

function overHtml(state) {
  return `<main class="screen over-screen">
    <p class="kicker">The burglar got away… or did he?</p>
    <h1>${esc(rankTitle(state.score))}</h1>
    <p class="final-score">${state.score} <span>points</span></p>
    <div class="results">
      <div class="result"><b>${state.solved}</b><span>words solved</span></div>
      <div class="result"><b>${state.failed}</b><span>words lost</span></div>
      <div class="result"><b>${state.bestStreak}</b><span>best streak</span></div>
      <div class="result"><b>${TOTAL_ROUNDS}</b><span>rounds played</span></div>
    </div>
    <p class="story">Ten rounds, ${state.solved} words rescued from the burglar. Every round deals
      fresh words, so the next heist plays differently.</p>
    <button class="big-btn" data-action="again">Play again</button>
  </main>`;
}

/** Draw the whole screen for `state` into `root`. */
export function render(state, root) {
  let body = '';
  if (state.screen === SCREEN_TITLE) body = titleHtml(state);
  else if (state.screen === SCREEN_PLAY) body = playHtml(state);
  else if (state.screen === SCREEN_OVER) body = overHtml(state);
  root.innerHTML = headerHtml(state) + body;
}
