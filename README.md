[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/qienzdork/roguelike-deckbuilder-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/qienzdork/roguelike-deckbuilder-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

# Emberfall Archive

A complete, original roguelike deckbuilder that plays offline in a desktop browser.
The great library burns floor by floor; you are its last Archivist, armed with a
deck of living verses. Climb the branching map of the Burning Stacks — fights,
elites, rests, treasure and mysteries — draft a stronger deck after every victory,
and face **Vexal, the First Burner** in the chamber that ends the run.

## How to play

- **Map:** click a glowing room to enter it. The road branches; the boss waits at the top.
- **Combat:** you draw 5 cards and get 3 Energy each turn. Click a card to play it
  (click a target enemy when asked), or press keys **1–9**. Press **E** or Space, or
  click **End Turn**, when you are done.
- **Intents:** every enemy telegraphs its next move above its head — attack damage,
  guard, buff or curse — so you can plan Block and kills before the hit lands.
- **Deckbuilding:** after each fight draft 1 of 3 cards (or skip). Elites and treasure
  grant relics. Rests heal or upgrade a card forever. Poison, Vulnerable, Weak,
  Strength and Thorns combine into real plans.
- Click the draw / discard / exhaust piles (or Deck in the top bar) to inspect them.

34 original cards, 8 enemy types plus 2 elites and a boss, 8 relics, branching
9-floor runs, synthesized WebAudio sound, hand-drawn SVG portraits. No libraries,
no network requests — every asset lives under `game/`.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
node main.ts           # hand-in: copies game/ + screenshots/ to /output, writes dossier.json
```

Screenshot scenes: `?shot=combat`, `?shot=map`, `?shot=reward`, `?shot=boss`.
