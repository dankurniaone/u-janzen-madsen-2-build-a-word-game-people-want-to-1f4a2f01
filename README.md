# Vowel Heist

[![make.fun bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dankurniaone/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dankurniaone/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A word game built for the [make.fun bounty](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01): the Vowel Burglar stole every A, E, I, O and U in town. Read the clue, look at the consonants left behind, and type the whole word back before the clock runs out.

## How to play

- **Read the clue** and the skeleton: consonants stay, vowels are blank.
- **Type the full word** with your keyboard or the on-screen keys, then press Enter.
- **Green** means the letter is right and in place, **amber** means the letter is in the word but in the wrong spot, **grey** means it is not in the word.
- **5 guesses** per word and **75 seconds** on the clock. Run out of either and you lose a life — you have 3.
- Stuck? Press **H** to buy a vowel back for 25 points. Solving fast and in a row pays more: 10 rounds, 120 words, and no two games deal the same words.

## Play it

Serve `game/` with any static server and open `index.html` — no install, no network:

```sh
cd game && python3 -m http.server 8080
```

## Files

- `game/` — the game itself: `index.html`, `style.css`, and `src/` split by job (`words.js` the word bank, `game.js` the rules, `render.js` the screens, `input.js` the keyboard and clock, `shots.js` the screenshot scenes, `main.js` the bootstrap).
- `screenshots/` — three real renders of the game: the title screen, a round in progress, and the game-over screen.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `vendor/makefun-game.ts` — the dossier house library, unchanged from the kit.
