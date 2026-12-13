# Emberwick: The Ashen Greenhouse

An original roguelike deckbuilder for the make.fun best-roguelike-deckbuilder-game
bounty. You are Wren, an ember alchemist climbing a glass greenhouse that burned a
century ago and never cooled: choose a branching path across ten floors — battles,
elites, rests, shops and strange events — build a deck of fire, venom and glass,
read every enemy's intent before you act, and drown the Kiln Heart under the dome.

- Combat: draw 5 cards, spend 3 Energy. The badge above each enemy is its intent —
  exactly what it will do after your turn. Block absorbs damage and expires.
- Ember Heat: chaining attack cards builds Heat (max 5); attacks deal +1 damage
  per Heat and it cools by 1 each turn — sequence your hand to stoke the kiln.
- Deckbuilding: after each battle add 1 of 3 reward cards (or skip); elites drop
  relics; rest nodes heal or upgrade a card; shops sell cards, relics and removal.
- 36 original cards, 9 enemy types with distinct intent patterns, 8 relics, 4 events,
  a boss that enrages at half HP, synthesized WebAudio sound, `?seed=` replayable runs.
- Controls: click a card, then a target. Keys 1-9 play/select, E/Space end turn,
  M map, Esc cancel.

Play locally: `node serve.ts` then open http://localhost:8080
Hand in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

Source layout: game/src/cards.js (card pool and rewards), enemies.js (roster and
intent patterns), world.js (relics, events, branching map), combat.js (turn engine),
render.js (combat/map/shop/rest/event/deck views), art.js (SVG portraits/backdrop),
main.js (run state machine and
input), rng.js (seeded random), audio.js (WebAudio synth).

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/q295273425/emberwick-ashen-greenhouse/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/q295273425/emberwick-ashen-greenhouse/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Built for the [make.fun roguelike deckbuilder game bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).
