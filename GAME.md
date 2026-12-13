# Emberwick: The Ashen Greenhouse

An original roguelike deckbuilder. You are Wren, an ember alchemist climbing a glass
greenhouse that burned a century ago and never cooled. Choose a branching path across
ten floors — battles, elites, rests, shops and strange events — build a deck of fire,
venom and glass, read every enemy's intent before you act, and drown the Kiln Heart
under the dome.

## How to play

- **Map:** click a glowing reachable room. Every path ends at the 🌋 Kiln Heart on
  floor 10; the run ends there, in victory or ash.
- **Combat:** draw 5 cards, spend ⚡ 3 Energy. The badge above each enemy is its
  **intent** — exactly what it will do after your turn (Attack N, Defend, Strength+,
  Weaken/Expose). Block absorbs damage and expires next turn.
- **Statuses:** 🔥 Burn and ☠ Venom damage enemies before they act; 💔 Vulnerable is
  +50% damage taken; 🌀 Weak is −25% attack damage; 💪 Strength adds to every hit.
  Powers (Strength/Thorns/Ember Heart/Ward) stay in play all combat; Exhaust cards leave.
- **Deckbuilding:** after each battle add 1 of 3 reward cards (or skip to stay lean).
  Elites drop relics. Rest nodes heal 30% or upgrade a card; shops sell cards, relics
  and card removal; events offer risky trades.
- **Controls:** click a card, then a target enemy. Keys: `1`–`9` play/select a card,
  `1`–`3` pick a target, `E`/`Space` end turn, `M` map, `Esc` cancel. 🔊 toggles sound.
- **Seeds:** add `?seed=anything` to replay the exact same run.

## Features

- 36 original cards (attack/skill/power, common/uncommon/rare, all upgradeable),
  9 enemy types with distinct intent patterns, 2 elites, a boss that enrages at half HP.
- 8 relics, 4 events, branching 10-floor map, gold economy, run stats on the end screen.
- Card hover lift, played-card animation, floating damage numbers, screen shake on big
  hits, turn banners, synthesized WebAudio sound (no audio files, mutable).
- Static files only, zero network requests, no external assets — all art is hand-drawn inline SVG (portraits, greenhouse backdrop,
  card motifs) plus CSS. Run locally with `node serve.ts`, then open http://localhost:8080.

## Layout

- `game/index.html`, `game/style.css` — page shell and the greenhouse look.
- `game/src/cards.js` — card pool, effect bags, generated rules text, rewards.
- `game/src/enemies.js` — enemy roster, intent patterns, encounter tables.
- `game/src/world.js` — relics, events, branching map generation.
- `game/src/combat.js` — turn-based combat engine (pure state transitions).
- `game/src/render.js` — DOM rendering of combat, map, shop, rest, event, deck views.
- `game/src/main.js` — run state machine, input, screenshot staging (`?shot=`).
- `game/src/rng.js`, `game/src/audio.js` — seeded RNG and the WebAudio synth.
