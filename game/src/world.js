// Relics, events and the branching greenhouse map: ten floors of glass, ending at the Kiln Heart.
export const RELICS = [
  { id: 'brasskey', name: 'Brass Watering Key', icon: '🗝', text: 'Start each combat with 6 Block.' },
  { id: 'coalsack', name: 'Coal Sack', icon: '🎒', text: '+1 Energy on the first turn of combat.' },
  { id: 'seedvault', name: 'Seed Vault', icon: '🌰', text: 'Draw 1 extra card on the first turn.' },
  { id: 'honeycomb', name: 'Smoked Honeycomb', icon: '🍯', text: 'Heal 5 HP after every battle.' },
  { id: 'copperring', name: 'Copper Ring', icon: '💍', text: 'Start each combat with 1 Strength.' },
  { id: 'gildedpruner', name: 'Gilded Pruner', icon: '✂', text: 'Gain 40% more gold from battles.' },
  { id: 'heartwood', name: 'Heartwood Charm', icon: '🪵', text: '+12 Max HP (and heal 12).' },
  { id: 'thorncrown', name: 'Thorn Crown', icon: '👑', text: 'Start each combat with 3 Thorns.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export const EVENTS = [
  {
    id: 'fountain', title: 'The Boiling Fountain', icon: '⛲',
    text: 'A fountain still runs, a century on — but the water steams. Something glints at the bottom.',
    choices: [
      { label: 'Reach in (lose 6 HP, gain a relic)', fx: 'fountainRelic' },
      { label: 'Drink carefully (heal 12 HP)', fx: 'heal12' },
      { label: 'Walk away', fx: 'nothing' },
    ],
  },
  {
    id: 'gardener', title: 'The Last Gardener', icon: '🧑‍🌾',
    text: 'A figure of ash tends a row of glass roses. It offers you a rose, or its pruning shears.',
    choices: [
      { label: 'Take the rose (upgrade a random card)', fx: 'upgradeRandom' },
      { label: 'Take the shears (remove a random card)', fx: 'removeRandom' },
      { label: 'Bow and leave (gain 40 gold)', fx: 'gold40' },
    ],
  },
  {
    id: 'shrine', title: 'Shrine of Coals', icon: '🔥',
    text: 'Offerings of coal surround a cold altar. The inscription reads: FEED ME, AND BE FED.',
    choices: [
      { label: 'Offer 50 gold (gain a rare card)', fx: 'buyRare' },
      { label: 'Offer blood (lose 8 HP, +6 Max HP)', fx: 'bloodMax' },
      { label: 'Leave the coals cold', fx: 'nothing' },
    ],
  },
  {
    id: 'aviary', title: 'The Broken Aviary', icon: '🕊',
    text: 'Glass birds nest in the rafters. One drops a shining seed at your feet, then another, then—',
    choices: [
      { label: 'Gather seeds (gain 70 gold)', fx: 'gold70' },
      { label: 'Scatter feed (heal 8, draw luck: upgrade random card)', fx: 'healUpgrade' },
    ],
  },
];

export const NODE_META = {
  battle: { icon: '🗡', label: 'Battle' },
  elite: { icon: '💀', label: 'Elite — relic!' },
  rest: { icon: '🛌', label: 'Rest' },
  shop: { icon: '🛒', label: 'Shop' },
  event: { icon: '❓', label: 'Event' },
  boss: { icon: '🌋', label: 'THE KILN HEART' },
};

// Ten rows: row 0 at the greenhouse door, row 9 the boss alone under the dome.
export function generateMap(rng) {
  const rows = [];
  const nodes = [];
  let id = 0;
  for (let row = 0; row < 10; row++) {
    const count = row === 9 ? 1 : row === 8 ? 2 : rng.int(3, 4);
    const rowNodes = [];
    for (let col = 0; col < count; col++) {
      let type;
      if (row === 9) type = 'boss';
      else if (row === 8) type = 'rest';
      else if (row === 0) type = 'battle';
      else {
        const roll = rng.next();
        type = roll < 0.48 ? 'battle' : roll < 0.62 ? 'event' : roll < 0.76 ? 'elite'
          : roll < 0.89 ? 'shop' : 'rest';
      }
      const node = {
        id: id++, row, col, type, visited: false, edges: [],
        x: count === 1 ? 0.5 : 0.14 + (0.72 * col) / (count - 1) + (rng.next() - 0.5) * 0.05,
        y: row / 9,
      };
      rowNodes.push(node);
      nodes.push(node);
    }
    rows.push(rowNodes);
  }
  // Guarantee at least one shop and one elite in the middle rows.
  const mid = nodes.filter((n) => n.row >= 3 && n.row <= 6);
  if (!mid.some((n) => n.type === 'shop')) rng.pick(mid).type = 'shop';
  if (!mid.some((n) => n.type === 'elite')) rng.pick(mid).type = 'elite';
  // Edges: each node links to the nearest one or two nodes on the row above.
  for (let row = 0; row < 9; row++) {
    for (const node of rows[row]) {
      const above = rows[row + 1].slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.edges.push(above[0].id);
      if (above[1] && rng.chance(0.55)) node.edges.push(above[1].id);
    }
    // No orphan above: every upper node needs at least one path in.
    for (const up of rows[row + 1]) {
      if (!rows[row].some((n) => n.edges.includes(up.id))) {
        const nearest = rows[row].slice().sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.edges.push(up.id);
      }
    }
  }
  return { rows, nodes, currentId: null };
}

export function reachableIds(map) {
  if (map.currentId === null) return map.rows[0].map((n) => n.id);
  const current = map.nodes.find((n) => n.id === map.currentId);
  return current ? current.edges.slice() : [];
}
