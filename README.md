# Contexto — Semantic Word Game

**[Play the live demo](https://contexto-on-python.vercel.app/)**

A semantic word guessing game using the project's original saved `all-MiniLM-L6-v2` embeddings. The web demo runs entirely in the browser: no backend, API keys, inference service, or server wake-up.

## Play locally

From this directory:

```sh
python -m http.server 8080 --directory web
```

Open http://localhost:8080. Alternatively open `web/index.html` directly. Optional Google Fonts fall back to system fonts if unavailable.

Daily mode rotates through 30 prepared puzzles at midnight UTC (repeats every 30 days). Practice mode explores the same bank. Guesses and hints persist locally per puzzle. Lower semantic rank is better; rank 1 is the answer. Hints count as guesses. A reveal finishes the puzzle without claiming a win. No global leaderboard is simulated.

## Deploy free on Vercel

Import this GitHub repository into Vercel, choose **Other** as the framework, and retain the repository root as Root Directory. `vercel.json` selects `web` as the output directory with no build command. No environment variables are needed. Vercel supplies a free HTTPS `vercel.app` URL. Pushes to the connected production branch deploy automatically.

Cloudflare Pages also works: no build command, output directory `web`. GitHub Pages can serve the contents of `web` through a deployment workflow.

## Rebuild puzzle data

```sh
python -m pip install numpy
python scripts/export_web.py
node --test tests/game.test.cjs
```

The export uses actual cosine similarity (not its absolute value) over the saved embeddings and forces each target to rank first. The compact rank tables are committed in `web/data.js`, so hosting never needs Python or the 30 MB embedding matrix. To change the puzzle bank, edit `targets` in the exporter and increment the data version if changing existing puzzle definitions so saved progress is reset.

Public browser data includes the answers. This is a casual demonstration, not a cheat-resistant competition. Embedding similarity is approximate and may produce surprising associations. This independent project is not affiliated with the original Contexto game.

The original Python scripts and historical lookup file are retained for reference.
