// The card pool of Emberwick. Every card is data: an effect bag the combat engine interprets,
// plus an upgrade bag merged over it. Text is generated from the bags so numbers never drift.
const C = (id, name, cost, type, rarity, icon, fx, up, flavor) =>
  ({ id, name, cost, type, rarity, icon, fx, up: up || {}, flavor: flavor || '' });

export const CARDS = [
  // --- starter deck ---
  C('spark', 'Spark Jab', 1, 'attack', 'starter', '✦', { dmg: 7 }, { dmg: 10 }, 'A coal, flicked like a coin.'),
  C('glassguard', 'Glass Guard', 1, 'skill', 'starter', '🛡', { block: 6 }, { block: 9 }, 'Panes remember being walls.'),
  C('embertoss', 'Ember Toss', 1, 'attack', 'starter', '🔥', { dmg: 4, burn: 2 }, { dmg: 6, burn: 3 }, 'It keeps burning after you stop watching.'),
  C('kindle', 'Kindle', 0, 'skill', 'starter', '🕯', { energy: 1, exhaust: true }, { energy: 2 }, 'One breath, borrowed.'),
  // --- common attacks ---
  C('cinderarc', 'Cinder Arc', 1, 'attack', 'common', '☄', { dmg: 5, all: true }, { dmg: 8 }, 'Sweep the ash sideways.'),
  C('thornlash', 'Thorn Lash', 1, 'attack', 'common', '🌿', { dmg: 3, hits: 2 }, { dmg: 4 }, 'The greenhouse still gardens itself.'),
  C('venomdart', 'Venom Dart', 1, 'attack', 'common', '🪡', { dmg: 3, venom: 3 }, { venom: 5 }, 'Sap from the black orchids.'),
  C('shardfan', 'Shard Fan', 2, 'attack', 'common', '🪭', { dmg: 4, hits: 3 }, { dmg: 5 }, 'Three panes, one opinion.'),
  C('lowblow', 'Ashen Low Blow', 1, 'attack', 'common', '🌫', { dmg: 7, weak: 1 }, { dmg: 10 }, 'Hard to swing through smoke.'),
  C('crack', 'Crack the Pane', 1, 'attack', 'common', '💥', { dmg: 5, vuln: 1 }, { dmg: 7, vuln: 2 }, 'Everything breaks along old lines.'),
  // --- common skills ---
  C('mistveil', 'Mist Veil', 1, 'skill', 'common', '🌁', { block: 7 }, { block: 10 }, 'Condensation as armour.'),
  C('quickhands', 'Quick Hands', 0, 'skill', 'common', '🃏', { draw: 2, exhaust: true }, { draw: 3 }, 'Shuffle faster than doubt.'),
  C('sapdraught', 'Sap Draught', 1, 'skill', 'common', '🧪', { heal: 4, exhaust: true }, { heal: 7 }, 'Tastes of honey and warning.'),
  C('smokebomb', 'Smoke Bomb', 1, 'skill', 'common', '💨', { block: 4, weakAll: 1 }, { block: 7 }, 'Now you see the gardener—'),
  C('oilflask', 'Oil Flask', 1, 'skill', 'common', '🛢', { burnAll: 2 }, { burnAll: 3 }, 'Everything here is already flammable.'),
  C('steadybreath', 'Steady Breath', 1, 'skill', 'common', '🍃', { block: 5, draw: 1 }, { block: 8 }, 'In through the nose, out through the fire.'),
  // --- uncommon ---
  C('wildfire', 'Wildfire Waltz', 2, 'attack', 'uncommon', '💃', { dmg: 6, all: true, burn: 2 }, { dmg: 8, burn: 3 }, 'Dance partners: everyone.'),
  C('executioner', 'Kiln Hook', 2, 'attack', 'uncommon', '🪝', { dmg: 14 }, { dmg: 19 }, 'For dragging pots — and other things — out.'),
  C('stoke', 'Stoke the Coals', 1, 'power', 'uncommon', '♨', { str: 2 }, { str: 3 }, 'Anger, banked properly.'),
  C('ironbark', 'Ironbark Skin', 1, 'power', 'uncommon', '🪵', { thorns: 3 }, { thorns: 5 }, 'Touch the gardener, keep the splinter.'),
  C('emberheart', 'Ember Heart', 2, 'power', 'uncommon', '❤‍🔥', { ember: 2 }, { ember: 3 }, 'Your pulse, audible in the next room.'),
  C('glassdome', 'Glass Dome', 2, 'skill', 'uncommon', '🔮', { block: 14 }, { block: 19 }, 'A roof you can carry.'),
  C('secondwind', 'Second Wind', 1, 'skill', 'uncommon', '🌬', { energy: 1, draw: 1 }, { energy: 2 }, 'The draft finds you.'),
  C('venombloom', 'Venom Bloom', 2, 'skill', 'uncommon', '🌸', { venomAll: 4 }, { venomAll: 6 }, 'It flowers exactly once, at you.'),
  C('mirrorpane', 'Mirror Pane', 1, 'skill', 'uncommon', '🪞', { block: 6, retain: true }, { block: 9 }, 'Hold it until the moment is right.'),
  C('furnacedoor', 'Furnace Door Slam', 2, 'attack', 'uncommon', '🚪', { dmg: 9, block: 6 }, { dmg: 12, block: 9 }, 'Knock knock.'),
  C('ashfall', 'Ashfall', 1, 'skill', 'uncommon', '❄', { vulnAll: 2, exhaust: true }, { vulnAll: 3 }, 'Grey snow, warm to the touch.'),
  // --- rare ---
  C('suninajar', 'Sun in a Jar', 3, 'attack', 'rare', '☀', { dmg: 16, all: true, burn: 3 }, { dmg: 21, burn: 4 }, 'Do not shake. Do not drop. Do throw.'),
  C('phoenix', 'Phoenix Down', 2, 'skill', 'rare', '🪶', { heal: 10, draw: 2, exhaust: true }, { heal: 14 }, 'It remembers the way back.'),
  C('cathedral', 'Cathedral of Glass', 3, 'power', 'rare', '⛪', { ward: 6, str: 1 }, { ward: 9, str: 2 }, 'Every pane a prayer, every prayer a wall.'),
  C('lastmatch', 'The Last Match', 0, 'attack', 'rare', '🧨', { dmg: 12, exhaust: true }, { dmg: 17 }, 'Spend it like it matters.'),
  C('overgrowth', 'Overgrowth', 2, 'power', 'rare', '🌳', { thorns: 2, ember: 1, heal: 5 }, { thorns: 4, ember: 2, heal: 8 }, 'The garden fights on your side now.'),
  C('bellows', 'Bellows Breath', 0, 'skill', 'common', '♨', { heat: 2 }, { heat: 3 }, 'The coals lean closer.'),
  C('whitehot', 'White-Hot Edge', 1, 'attack', 'uncommon', '🗡', { dmg: 6, heat: 1 }, { dmg: 9 }, 'It cuts before it touches.'),
  C('furnaceheart', 'Furnace Heart', 2, 'power', 'rare', '❤‍🔥', { heat: 3, str: 1 }, { heat: 5 }, 'Your ribs, a kiln door.'),
  C('starglass', 'Starglass Lens', 1, 'skill', 'rare', '🔭', { draw: 3, energy: 1, exhaust: true }, { draw: 4 }, 'Focus is just fire, aimed.'),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export const STARTER_DECK = [
  'spark', 'spark', 'spark', 'spark',
  'glassguard', 'glassguard', 'glassguard', 'glassguard',
  'embertoss', 'kindle',
];

let uidCounter = 1;
export function makeInstance(id, up = false) {
  return { uid: uidCounter++, id, up };
}

// Effective numbers for an instance (upgrade bag merged over base).
export function fxOf(inst) {
  const def = CARD_BY_ID[inst.id];
  return inst.up ? { ...def.fx, ...def.up } : def.fx;
}
export function costOf(inst) {
  const def = CARD_BY_ID[inst.id];
  return inst.up && def.up.cost !== undefined ? def.up.cost : def.cost;
}
export function nameOf(inst) {
  const def = CARD_BY_ID[inst.id];
  return def.name + (inst.up ? '+' : '');
}
export function needsTarget(inst) {
  const def = CARD_BY_ID[inst.id];
  const fx = fxOf(inst);
  return def.type === 'attack' && !fx.all;
}

// Human-readable rules text, generated from the effect bag.
export function textOf(inst) {
  const fx = fxOf(inst);
  const parts = [];
  if (fx.dmg) parts.push(`Deal ${fx.dmg}${fx.hits > 1 ? ` × ${fx.hits}` : ''} damage${fx.all ? ' to ALL enemies' : ''}.`);
  if (fx.block) parts.push(`Gain ${fx.block} Block.`);
  if (fx.burn) parts.push(`Apply ${fx.burn} Burn${fx.all ? ' to ALL' : ''}.`);
  if (fx.burnAll) parts.push(`Apply ${fx.burnAll} Burn to ALL enemies.`);
  if (fx.venom) parts.push(`Apply ${fx.venom} Venom.`);
  if (fx.venomAll) parts.push(`Apply ${fx.venomAll} Venom to ALL enemies.`);
  if (fx.vuln) parts.push(`Apply ${fx.vuln} Vulnerable.`);
  if (fx.vulnAll) parts.push(`Apply ${fx.vulnAll} Vulnerable to ALL enemies.`);
  if (fx.weak) parts.push(`Apply ${fx.weak} Weak.`);
  if (fx.weakAll) parts.push(`Apply ${fx.weakAll} Weak to ALL enemies.`);
  if (fx.str) parts.push(`Gain ${fx.str} Strength.`);
  if (fx.thorns) parts.push(`Gain ${fx.thorns} Thorns.`);
  if (fx.ember) parts.push(`At turn start, apply ${fx.ember} Burn to ALL enemies.`);
  if (fx.ward) parts.push(`At turn start, gain ${fx.ward} Block.`);
  if (fx.draw) parts.push(`Draw ${fx.draw} card${fx.draw > 1 ? 's' : ''}.`);
  if (fx.energy) parts.push(`Gain ${fx.energy} Energy.`);
  if (fx.heat) parts.push(`Gain ${fx.heat} Ember Heat.`);
  if (fx.heal) parts.push(`Heal ${fx.heal} HP.`);
  if (fx.retain) parts.push('Retain.');
  if (fx.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}

export function rewardChoices(rng, count = 3, elite = false) {
  const pool = CARDS.filter((c) => c.rarity !== 'starter');
  const out = [];
  const used = new Set();
  while (out.length < count) {
    const roll = rng.next();
    const rarity = elite
      ? (roll < 0.35 ? 'rare' : roll < 0.8 ? 'uncommon' : 'common')
      : (roll < 0.08 ? 'rare' : roll < 0.42 ? 'uncommon' : 'common');
    const options = pool.filter((c) => c.rarity === rarity && !used.has(c.id));
    if (!options.length) continue;
    const chosen = rng.pick(options);
    used.add(chosen.id);
    out.push(makeInstance(chosen.id));
  }
  return out;
}
