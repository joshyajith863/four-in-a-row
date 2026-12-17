# Four in a Row

Drop discs into a 7×6 grid and line up four before the computer does, horizontally, vertically or diagonally.

## How to play

- Click or tap a column to drop your disc into it.
- Line up four of your discs horizontally, vertically or diagonally.
- The computer takes a winning move when it has one, blocks yours, and avoids setting you up.

## Run it

Open `index.html` in any browser. There's nothing to install and no build step.

To play it online, turn on GitHub Pages for this repo (**Settings → Pages → Deploy from a branch → `main`**). It will be at `https://<your-username>.github.io/four-in-a-row/`.

## How it works

The computer checks, in order: a move that wins now, a move that blocks your win, and then the safest move near the center that doesn't let you win on top of it. It's beatable but punishes careless play.

## Files

- `index.html`: page layout
- `style.css`: shared colors and buttons
- `game.js`: all the game logic
