// Emberwick — run state machine and input. Screens: title/map/combat/reward/rest/shop/event/end.
// Screenshot modes (?shot=cover|battle|map|reward) stage rich mid-run states from the real game.
import { makeRng, seedFromUrl } from './rng.js';
import { CARDS, STARTER_DECK, makeInstance, rewardChoices } from './cards.js';
import { EVENTS, RELICS, generateMap, reachableIds } from './world.js';
import {
  checkCombatEnd, endPlayerTurn, enemyPhaseSteps, hasRelic, log, playCard, startCombat, startPlayerTurn,
} from './combat.js';
import { render } from './render.js';
import { setMuted, sfx } from './audio.js';

const params = new URLSearchParams(location.search);
let g = null;

function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng,
    screen: 'map', showTitle: true, showHelp: false, showDeck: false, mapOpen: false, muted: false,
    hp: 80, maxHp: 80, gold: 99, floor: 0,
    deck: STARTER_DECK.map((id) => makeInstance(id)),
    relics: [], map: generateMap(rng),
    combat: null, reward: null, shop: null, event: null, eventResult: null, restMode: null,
    result: null, banner: null, shake: 0, lastPlayed: null,
    log: [], floaters: [], floaterSeq: 0,
    stats: { kills: 0, cardsPlayed: 0, damageDealt: 0, damageTaken: 0, battlesWon: 0 },
  };
}

let bannerTimer = null;
function showBanner(text, ms = 1500) {
  g.banner = text;
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => { g.banner = null; draw(); }, ms);
}
function draw() {
  render(g);
  if (g.floaters.length && !params.get('shot')) {
    const ids = new Set(g.floaters.map((f) => f.id));
    setTimeout(() => {
      g.floaters = g.floaters.filter((f) => !ids.has(f.id));
      if (g.screen === 'combat') draw();
    }, 1300);
  }
}

function gainRelic(id) {
  if (!id || g.relics.includes(id)) return null;
  g.relics.push(id);
  if (id === 'heartwood') { g.maxHp += 12; g.hp += 12; }
  return id;
}
function randomRelic() {
  const left = RELICS.filter((r) => !g.relics.includes(r.id));
  return left.length ? g.rng.pick(left).id : null;
}

function chooseNode(nodeId) {
  if (!reachableIds(g.map).includes(nodeId)) return;
  const node = g.map.nodes.find((n) => n.id === nodeId);
  node.visited = true;
  g.map.currentId = node.id;
  g.floor = node.row + 1;
  g.mapOpen = false;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    g.screen = 'combat';
    g.result = null;
    startCombat(g, node.type);
    showBanner(g.banner, 1600);
    sfx.turn();
  } else if (node.type === 'rest') {
    g.screen = 'rest'; g.restMode = null;
  } else if (node.type === 'shop') {
    g.screen = 'shop';
    g.shop = {
      mode: null,
      cards: rewardChoices(g.rng, 3).map((inst) => ({
        inst, sold: false, price: g.rng.int(45, 95),
      })),
      relic: randomRelic(), relicPrice: g.rng.int(130, 170), relicSold: false,
      removePrice: 75,
    };
  } else {
    g.screen = 'event';
    g.event = g.rng.pick(EVENTS);
    g.eventResult = null;
  }
  draw();
}

function afterCombatVictory() {
  const nodeType = g.combat.nodeType;
  g.stats.battlesWon++;
  if (hasRelic(g, 'honeycomb')) g.hp = Math.min(g.maxHp, g.hp + 5);
  if (nodeType === 'boss') {
    g.screen = 'end';
    sfx.win();
    draw();
    return;
  }
  let gold = nodeType === 'elite' ? g.rng.int(55, 85) : g.rng.int(18, 38);
  if (hasRelic(g, 'gildedpruner')) gold = Math.round(gold * 1.4);
  g.gold += gold;
  g.reward = {
    gold,
    cards: rewardChoices(g.rng, 3, nodeType === 'elite'),
    relic: nodeType === 'elite' ? gainRelic(randomRelic()) : null,
  };
  g.screen = 'reward';
  sfx.gold();
  draw();
}

function finishCombatIfOver() {
  if (!g.combat || !g.combat.over) return false;
  if (g.result === 'defeat') {
    g.screen = 'end';
    sfx.lose();
    setTimeout(draw, 650);
  } else {
    setTimeout(afterCombatVictory, 750);
  }
  draw();
  return true;
}

function tryPlayCard(uid, targetUid = null) {
  const before = g.stats.cardsPlayed;
  const result = playCard(g, uid, targetUid);
  if (result === 'target') { draw(); return; }
  if (result && g.stats.cardsPlayed > before) { sfx.play(); sfx.hit(); }
  draw();
  finishCombatIfOver();
}

function endTurn() {
  const c = g.combat;
  if (!c || c.busy || c.over || g.screen !== 'combat') return;
  endPlayerTurn(g);
  c.busy = true;
  showBanner('ENEMY TURN', 800);
  draw();
  const steps = enemyPhaseSteps(g);
  let i = 0;
  const step = () => {
    if (i < steps.length) {
      const hpBefore = g.hp;
      steps[i++]();
      if (g.hp < hpBefore) sfx.hurt();
      draw();
      if (checkCombatEnd(g)) { c.busy = false; finishCombatIfOver(); return; }
      setTimeout(step, 620);
    } else {
      c.busy = false;
      if (checkCombatEnd(g)) { finishCombatIfOver(); return; }
      startPlayerTurn(g);
      showBanner(g.banner, 900);
      sfx.draw();
      draw();
    }
  };
  setTimeout(step, 520);
}

function applyEvent(fx) {
  const rng = g.rng;
  switch (fx) {
    case 'fountainRelic': {
      g.hp = Math.max(1, g.hp - 6);
      const relic = gainRelic(randomRelic());
      return relic ? `Scalding water, worth it: you fish out a relic! (-6 HP)` : 'Only hot coins: +60 gold. (-6 HP)';
    }
    case 'heal12': g.hp = Math.min(g.maxHp, g.hp + 12); return 'Warm, mineral, oddly comforting. +12 HP.';
    case 'upgradeRandom': {
      const options = g.deck.filter((c) => !c.up);
      if (!options.length) return 'Every card already gleams.';
      rng.pick(options).up = true;
      return 'The glass rose grafts itself onto a card. One card upgraded!';
    }
    case 'removeRandom': {
      if (g.deck.length <= 5) return 'Your deck is too lean to prune.';
      g.deck.splice(rng.int(0, g.deck.length - 1), 1);
      return 'Snip. One card composted forever.';
    }
    case 'gold40': g.gold += 40; return 'It bows back, and presses 40 gold into your hand.';
    case 'gold70': g.gold += 70; return 'Shining seeds, heavier than they look. +70 gold.';
    case 'buyRare': {
      if (g.gold < 50) return 'The altar stays cold. (You need 50 gold.)';
      g.gold -= 50;
      const rare = rng.pick(CARDS.filter((c) => c.rarity === 'rare'));
      g.deck.push(makeInstance(rare.id));
      return 'The coals flare — a rare card is yours!';
    }
    case 'bloodMax':
      g.hp = Math.max(1, g.hp - 8); g.maxHp += 6; g.hp += 6;
      return 'The altar drinks, then gives back more. +6 Max HP.';
    case 'healUpgrade': {
      g.hp = Math.min(g.maxHp, g.hp + 8);
      const options = g.deck.filter((c) => !c.up);
      if (options.length) rng.pick(options).up = true;
      return 'The birds approve. +8 HP and a card upgraded!';
    }
    default: return 'You leave it be. The greenhouse approves of caution, probably.';
  }
}

const actions = {
  'start-run': () => { g.showTitle = false; sfx.play(); draw(); },
  'restart': () => { g = newRun((Math.random() * 0xffffffff) >>> 0); g.showTitle = false; draw(); },
  'toggle-help': () => { g.showHelp = !g.showHelp; draw(); },
  'toggle-mute': () => { g.muted = !g.muted; setMuted(g.muted); draw(); },
  'open-deck': () => { g.showDeck = true; draw(); },
  'close-deck': () => { g.showDeck = false; draw(); },
  'open-map': () => { if (g.screen !== 'map') { g.mapOpen = true; draw(); } },
  'close-map': () => { g.mapOpen = false; draw(); },
  'choose-node': (el) => chooseNode(Number(el.dataset.id)),
  'play-card': (el) => tryPlayCard(Number(el.dataset.uid)),
  'target-enemy': (el) => {
    if (g.combat && g.combat.selectedUid !== null) tryPlayCard(g.combat.selectedUid, Number(el.dataset.uid));
  },
  'end-turn': () => endTurn(),
  'take-reward': (el) => {
    const inst = g.reward.cards.find((c) => c.uid === Number(el.dataset.uid));
    if (inst) { g.deck.push(inst); log(g, `Added ${inst.id} to your deck.`); }
    g.reward = null; g.screen = 'map'; sfx.gold(); draw();
  },
  'skip-reward': () => { g.reward = null; g.screen = 'map'; draw(); },
  'rest-heal': () => {
    g.hp = Math.min(g.maxHp, g.hp + Math.floor(g.maxHp * 0.3));
    g.screen = 'map'; sfx.gold(); draw();
  },
  'rest-temper': () => { g.restMode = 'upgrade'; draw(); },
  'rest-back': () => { g.restMode = null; draw(); },
  'rest-upgrade': (el) => {
    const inst = g.deck.find((c) => c.uid === Number(el.dataset.uid));
    if (inst) inst.up = true;
    g.restMode = null; g.screen = 'map'; sfx.gold(); draw();
  },
  'shop-buy-card': (el) => {
    const item = g.shop.cards.find((c) => c.inst.uid === Number(el.dataset.uid));
    if (item && !item.sold && g.gold >= item.price) {
      g.gold -= item.price; item.sold = true; g.deck.push(item.inst); sfx.gold();
    }
    draw();
  },
  'shop-buy-relic': () => {
    if (g.shop.relic && !g.shop.relicSold && g.gold >= g.shop.relicPrice) {
      g.gold -= g.shop.relicPrice; g.shop.relicSold = true; gainRelic(g.shop.relic); sfx.gold();
    }
    draw();
  },
  'shop-remove': () => { g.shop.mode = 'remove'; draw(); },
  'shop-back': () => { g.shop.mode = null; draw(); },
  'shop-remove-card': (el) => {
    if (g.gold >= g.shop.removePrice && g.deck.length > 5) {
      g.gold -= g.shop.removePrice;
      g.deck = g.deck.filter((c) => c.uid !== Number(el.dataset.uid));
      g.shop.mode = null; sfx.gold();
    }
    draw();
  },
  'leave-shop': () => { g.shop = null; g.screen = 'map'; draw(); },
  'event-choice': (el) => {
    const choice = g.event.choices[Number(el.dataset.i)];
    g.eventResult = applyEvent(choice.fx);
    sfx.gold(); draw();
  },
  'leave-event': () => { g.event = null; g.eventResult = null; g.screen = 'map'; draw(); },
};

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.action];
  if (fn) fn(el);
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'escape') {
    if (g.combat) g.combat.selectedUid = null;
    g.showHelp = false; g.showDeck = false; g.mapOpen = false;
    draw();
    return;
  }
  if (g.showTitle && (key === 'enter' || key === ' ')) { actions['start-run'](); return; }
  if (key === 'm') { g.mapOpen = !g.mapOpen && g.screen !== 'map'; draw(); return; }
  if (g.screen !== 'combat' || !g.combat) return;
  if (key === 'e' || key === ' ') { event.preventDefault(); endTurn(); return; }
  const n = Number(key);
  if (n >= 1 && n <= 9) {
    if (g.combat.selectedUid !== null) {
      const alive = g.combat.enemies.filter((e) => !e.dead);
      if (alive[n - 1]) tryPlayCard(g.combat.selectedUid, alive[n - 1].uid);
    } else if (g.combat.hand[n - 1]) {
      tryPlayCard(g.combat.hand[n - 1].uid);
    }
  }
});

// --- Screenshot staging: real mid-run states, built through the same engine ---
function stageMidRun() {
  g.showTitle = false;
  g.floor = 5;
  g.hp = 54; g.maxHp = 84; g.gold = 187;
  g.relics = ['brasskey', 'copperring', 'honeycomb'];
  const extra = ['wildfire', 'stoke', 'venombloom', 'glassdome', 'crack', 'quickhands'];
  for (const id of extra) g.deck.push(makeInstance(id, id === 'wildfire'));
  // Mark a walked path up the map so the map shot shows progress toward the boss.
  let node = g.map.rows[0][1];
  for (let row = 0; row < 5; row++) {
    node.visited = true;
    g.map.currentId = node.id;
    const nextId = node.edges[0];
    node = g.map.nodes.find((n) => n.id === nextId);
  }
  g.floor = 5;
  return node;
}

function stageCombat(cover) {
  const node = stageMidRun();
  node.visited = true;
  g.map.currentId = node.id;
  g.screen = 'combat';
  startCombat(g, 'battle');
  const c = g.combat;
  // A readable mid-fight: three enemies, statuses ticking, a full hand, energy partly spent.
  while (c.enemies.length < 3) {
    c.enemies.push({ ...c.enemies[0], uid: 900 + c.enemies.length, name: 'Lantern Moth', icon: '🦋', id: 'moth' });
  }
  c.enemies[0].burn = 4; c.enemies[0].hp = Math.floor(c.enemies[0].maxHp * 0.62);
  c.enemies[1].venom = 3; c.enemies[1].vuln = 1;
  c.enemies[2].block = 6;
  c.block = 9; c.str = 2; c.turn = 3; c.energy = 2; c.heat = 3;
  c.hand = ['wildfire', 'embertoss', 'glassguard', 'venomdart', 'kindle']
    .map((id) => makeInstance(id, id === 'wildfire'));
  c.discard = [makeInstance('spark'), makeInstance('spark'), makeInstance('glassguard')];
  c.exhaust = [makeInstance('quickhands')];
  g.log = ['You play Wildfire Waltz+.', '🔥 Burn ticks on Cinder Sprout.', 'Read the intents: block the big hit!'];
  g.floaters = [
    { id: 1, target: `enemy-${c.enemies[0].uid}`, text: '-13', cls: 'crit', x: -8 },
    { id: 2, target: `enemy-${c.enemies[1].uid}`, text: '☠ Venom 3', cls: 'status', x: 6 },
    { id: 3, target: 'player', text: '🛡 +9', cls: 'block', x: 0 },
  ];
  g.floaterSeq = 3;
  g.banner = null;
  if (cover) g.showTitle = true;
}

function boot() {
  if (params.get('shot')) document.body.classList.add('shot-mode');
  g = newRun(seedFromUrl());
  const shot = params.get('shot');
  if (shot === 'cover') stageCombat(true);
  else if (shot === 'battle') stageCombat(false);
  else if (shot === 'map') { stageMidRun(); g.screen = 'map'; }
  else if (shot === 'reward') {
    stageCombat(false);
    g.floaters = [];
    g.reward = { gold: 64, cards: rewardChoices(g.rng, 3, true), relic: 'thorncrown' };
    if (!g.relics.includes('thorncrown')) g.relics.push('thorncrown');
    g.screen = 'reward';
  }
  draw();
  // Freeze screenshot states: no banner/floater timers may redraw them away.
  if (shot) { clearTimeout(bannerTimer); g.banner = null; render(g); }
}

boot();
