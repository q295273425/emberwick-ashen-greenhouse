// The denizens of the Ashen Greenhouse. Each enemy cycles a readable intent pattern:
// attack / defend / buff / debuff, shown to the player BEFORE they commit a single card.
const E = (id, name, icon, hp, tier, pattern, flavor) => ({ id, name, icon, hp, tier, pattern, flavor });

export const ENEMIES = [
  E('sprout', 'Cinder Sprout', '🌱', 26, 'normal',
    [{ kind: 'attack', n: 6 }, { kind: 'attack', n: 8 }, { kind: 'defend', n: 6 }],
    'It germinated in a fireplace.'),
  E('moth', 'Lantern Moth', '🦋', 22, 'normal',
    [{ kind: 'attack', n: 5, hits: 2 }, { kind: 'debuff', status: 'weak', n: 1 }, { kind: 'attack', n: 9 }],
    'Drawn to your light. Armed, somehow.'),
  E('tortoise', 'Kilnback Tortoise', '🐢', 44, 'normal',
    [{ kind: 'defend', n: 10 }, { kind: 'attack', n: 10 }, { kind: 'buff', n: 2 }, { kind: 'attack', n: 12 }],
    'Its shell is a working oven.'),
  E('wisp', 'Soot Wisp', '👻', 20, 'normal',
    [{ kind: 'debuff', status: 'vuln', n: 1 }, { kind: 'attack', n: 7 }, { kind: 'attack', n: 7 }, { kind: 'defend', n: 5 }],
    'Smoke with a grudge.'),
  E('bramble', 'Bramble Hound', '🐺', 34, 'normal',
    [{ kind: 'attack', n: 9 }, { kind: 'attack', n: 6, hits: 2 }, { kind: 'buff', n: 2 }],
    'Good boy. Terrible dog.'),
  E('orchid', 'Black Orchid', '🖤', 30, 'normal',
    [{ kind: 'debuff', status: 'weak', n: 2 }, { kind: 'attack', n: 8 }, { kind: 'defend', n: 8 }, { kind: 'attack', n: 11 }],
    'It blooms for an audience of one.'),
  E('golem', 'Terracotta Golem', '🗿', 58, 'elite',
    [{ kind: 'attack', n: 11 }, { kind: 'defend', n: 12 }, { kind: 'attack', n: 8, hits: 2 }, { kind: 'buff', n: 3 }],
    'Fired at 1200 degrees. Still warm.'),
  E('widow', 'Glass Widow', '🕷', 48, 'elite',
    [{ kind: 'debuff', status: 'vuln', n: 2 }, { kind: 'attack', n: 7, hits: 3 }, { kind: 'attack', n: 13 }, { kind: 'defend', n: 10 }],
    'Her web is spun from windowpanes.'),
  E('heart', 'THE KILN HEART', '🌋', 118, 'boss',
    [{ kind: 'attack', n: 12 }, { kind: 'buff', n: 2 }, { kind: 'attack', n: 8, hits: 2 },
     { kind: 'defend', n: 14 }, { kind: 'debuff', status: 'weak', n: 2 }, { kind: 'attack', n: 16 }],
    'The fire that ate the greenhouse, still hungry.'),
];

export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

// Encounter tables by depth: deeper floors field meaner combinations.
export function encounterFor(rng, nodeType, floor) {
  const normals = ENEMIES.filter((e) => e.tier === 'normal').map((e) => e.id);
  if (nodeType === 'boss') return ['heart'];
  if (nodeType === 'elite') {
    const elite = rng.pick(ENEMIES.filter((e) => e.tier === 'elite')).id;
    return floor >= 6 ? [elite, rng.pick(normals)] : [elite];
  }
  const count = floor <= 2 ? rng.int(1, 2) : floor <= 5 ? 2 : rng.int(2, 3);
  const picks = [];
  for (let i = 0; i < count; i++) picks.push(rng.pick(normals));
  return picks;
}

let enemyUid = 1;
export function spawnEnemy(id, floor, rng) {
  const def = ENEMY_BY_ID[id];
  const scale = def.tier === 'boss' ? 1 : 1 + Math.max(0, floor - 1) * 0.05;
  const hp = Math.round(def.hp * scale * (0.92 + rng.next() * 0.16));
  return {
    uid: enemyUid++, id, name: def.name, icon: def.icon, tier: def.tier, flavor: def.flavor,
    hp, maxHp: hp, block: 0, str: 0, burn: 0, venom: 0, vuln: 0, weak: 0,
    pattern: def.pattern, moveIndex: rng.int(0, def.pattern.length - 1),
    enraged: false, dead: false, flash: 0,
  };
}

export function intentOf(enemy) {
  return enemy.pattern[enemy.moveIndex % enemy.pattern.length];
}

// What the intent badge says — readable at a glance, before the player acts.
export function intentLabel(enemy) {
  const move = intentOf(enemy);
  if (move.kind === 'attack') {
    let n = move.n + enemy.str;
    if (enemy.weak > 0) n = Math.floor(n * 0.75);
    return { icon: '🗡', text: `Attack ${n}${move.hits > 1 ? `×${move.hits}` : ''}`, cls: 'atk' };
  }
  if (move.kind === 'defend') return { icon: '🛡', text: `Defend ${move.n}`, cls: 'def' };
  if (move.kind === 'buff') return { icon: '⬆', text: `Strength +${move.n}`, cls: 'buff' };
  return { icon: '☠', text: move.status === 'weak' ? `Weaken ${move.n}` : `Expose ${move.n}`, cls: 'deb' };
}
