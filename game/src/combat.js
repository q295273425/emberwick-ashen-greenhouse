// Turn-based combat engine. Pure state transitions on the run object `g`; visual consequences
// are queued as floaters so the renderer can animate damage numbers, shakes and banners.
import { CARD_BY_ID, costOf, fxOf, nameOf, needsTarget } from './cards.js';
import { encounterFor, intentOf, spawnEnemy } from './enemies.js';

export function hasRelic(g, id) { return g.relics.includes(id); }

export function startCombat(g, nodeType) {
  const ids = encounterFor(g.rng, nodeType, g.floor);
  g.combat = {
    nodeType,
    enemies: ids.map((id) => spawnEnemy(id, g.floor, g.rng)),
    drawPile: g.rng.shuffle(g.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    energy: 3, maxEnergy: 3, block: 0, str: 0, weak: 0, vuln: 0, heat: 0,
    powers: { thorns: 0, ember: 0, ward: 0 },
    turn: 1, selectedUid: null, busy: false, over: false,
  };
  if (hasRelic(g, 'brasskey')) g.combat.block += 6;
  if (hasRelic(g, 'copperring')) g.combat.str += 1;
  if (hasRelic(g, 'thorncrown')) g.combat.powers.thorns += 3;
  if (hasRelic(g, 'coalsack')) g.combat.energy += 1;
  drawCards(g, 5 + (hasRelic(g, 'seedvault') ? 1 : 0));
  g.banner = nodeType === 'boss' ? '🌋 THE KILN HEART AWAKENS' : nodeType === 'elite' ? '💀 ELITE!' : `⚔ Floor ${g.floor}`;
  log(g, `Enemies ahead: ${g.combat.enemies.map((e) => e.name).join(', ')}. Read their intents!`);
}

export function log(g, text) {
  g.log.push(text);
  if (g.log.length > 6) g.log.shift();
}

export function floater(g, target, text, cls) {
  g.floaters.push({ id: ++g.floaterSeq, target, text, cls, x: g.rng.int(-26, 26) });
}

export function drawCards(g, n) {
  const c = g.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = g.rng.shuffle(c.discard);
      c.discard = [];
      log(g, 'Discard pile shuffled into the deck.');
    }
    c.hand.push(c.drawPile.pop());
  }
}

function damageEnemy(g, enemy, raw, source) {
  if (enemy.dead) return;
  let amount = raw;
  if (enemy.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  enemy.flash = Date.now();
  g.stats.damageDealt += dealt;
  floater(g, `enemy-${enemy.uid}`, blocked && !dealt ? '🛡 Blocked' : `-${dealt}`, dealt >= 14 ? 'crit' : 'dmg');
  if (dealt >= 14) g.shake = Date.now();
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    enemy.hp = 0;
    g.stats.kills++;
    floater(g, `enemy-${enemy.uid}`, '💀 Slain!', 'kill');
    log(g, `${enemy.name} crumbles to ash.`);
  } else if (enemy.tier === 'boss' && !enemy.enraged && enemy.hp <= enemy.maxHp / 2) {
    enemy.enraged = true;
    enemy.str += 3;
    g.banner = '🌋 THE KILN HEART ENRAGES! Strength +3';
    log(g, 'The Kiln Heart cracks open — it hits harder now!');
  }
  if (source) log(g, `${source} hits ${enemy.name} for ${dealt}.`);
}

function damagePlayer(g, raw, sourceName) {
  const c = g.combat;
  let amount = raw;
  if (c.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(c.block, amount);
  c.block -= blocked;
  const dealt = amount - blocked;
  g.hp -= dealt;
  g.stats.damageTaken += dealt;
  floater(g, 'player', blocked && !dealt ? '🛡 Blocked' : `-${dealt}`, 'hurt');
  if (dealt >= 12) g.shake = Date.now();
  log(g, `${sourceName} hits you for ${dealt}${blocked ? ` (${blocked} blocked)` : ''}.`);
  return dealt;
}

export function livingEnemies(g) { return g.combat.enemies.filter((e) => !e.dead); }

// Play a hand card. Returns 'target' if the player must still pick an enemy, else true/false.
export function playCard(g, uid, targetUid = null) {
  const c = g.combat;
  if (!c || c.busy || c.over) return false;
  const index = c.hand.findIndex((card) => card.uid === uid);
  if (index < 0) return false;
  const inst = c.hand[index];
  const def = CARD_BY_ID[inst.id];
  const fx = fxOf(inst);
  const cost = costOf(inst);
  if (cost > c.energy) { log(g, `Not enough Energy for ${nameOf(inst)}.`); return false; }
  const alive = livingEnemies(g);
  let target = null;
  if (needsTarget(inst)) {
    target = alive.find((e) => e.uid === targetUid) || (alive.length === 1 ? alive[0] : null);
    if (!target) { c.selectedUid = uid; return 'target'; }
  }
  c.energy -= cost;
  c.hand.splice(index, 1);
  c.selectedUid = null;
  g.stats.cardsPlayed++;
  g.lastPlayed = { uid, icon: def.icon, name: nameOf(inst), at: Date.now() };
  log(g, `You play ${nameOf(inst)}.`);

  const targets = fx.all || fx.burnAll || fx.venomAll || fx.vulnAll || fx.weakAll
    ? alive : target ? [target] : [];
  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (const enemy of targets) {
      for (let h = 0; h < hits; h++) {
        let dmg = fx.dmg + c.str + (c.heat || 0); // Ember Heat: chained attacks hit harder
        if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
        damageEnemy(g, enemy, Math.max(0, dmg), h === 0 ? nameOf(inst) : null);
      }
    }
  }
  for (const enemy of targets) {
    if (fx.burn) { enemy.burn += fx.burn; floater(g, `enemy-${enemy.uid}`, `🔥 Burn ${enemy.burn}`, 'status'); }
    if (fx.burnAll) { enemy.burn += fx.burnAll; floater(g, `enemy-${enemy.uid}`, `🔥 Burn ${enemy.burn}`, 'status'); }
    if (fx.venom) { enemy.venom += fx.venom; floater(g, `enemy-${enemy.uid}`, `☠ Venom ${enemy.venom}`, 'status'); }
    if (fx.venomAll) { enemy.venom += fx.venomAll; floater(g, `enemy-${enemy.uid}`, `☠ Venom ${enemy.venom}`, 'status'); }
    if (fx.vuln) enemy.vuln += fx.vuln;
    if (fx.vulnAll) enemy.vuln += fx.vulnAll;
    if (fx.weak) enemy.weak += fx.weak;
    if (fx.weakAll) enemy.weak += fx.weakAll;
  }
  if (fx.block) { c.block += fx.block; floater(g, 'player', `🛡 +${fx.block}`, 'block'); }
  if (fx.str) { c.str += fx.str; floater(g, 'player', `💪 Str ${c.str}`, 'status'); }
  if (fx.thorns) c.powers.thorns += fx.thorns;
  if (fx.ember) c.powers.ember += fx.ember;
  if (fx.ward) c.powers.ward += fx.ward;
  if (fx.energy) { c.energy += fx.energy; floater(g, 'player', `⚡ +${fx.energy}`, 'status'); }
  if (fx.heal) {
    const healed = Math.min(g.maxHp - g.hp, fx.heal);
    g.hp += healed;
    floater(g, 'player', `💚 +${healed}`, 'heal');
  }
  if (fx.draw) drawCards(g, fx.draw);
  if (fx.heat) { c.heat = Math.min(5, (c.heat || 0) + fx.heat); floater(g, 'player', `🔥 Heat ${c.heat}`, 'status'); }
  // Ember Heat builds as you chain attacks in a turn and cools between turns.
  if (def.type === 'attack') c.heat = Math.min(5, (c.heat || 0) + 1);

  if (def.type === 'power' || fx.exhaust) c.exhaust.push(inst);
  else c.discard.push(inst);
  checkCombatEnd(g);
  return true;
}

export function checkCombatEnd(g) {
  const c = g.combat;
  if (!c || c.over) return false;
  if (g.hp <= 0) { g.hp = 0; c.over = true; g.result = 'defeat'; return true; }
  if (!livingEnemies(g).length) { c.over = true; g.result = 'victory'; return true; }
  return false;
}

// Enemy phase, animated step by step by the caller via the returned step functions.
export function enemyPhaseSteps(g) {
  const c = g.combat;
  const steps = [];
  for (const enemy of livingEnemies(g)) {
    steps.push(() => {
      if (enemy.dead || g.hp <= 0) return;
      // Damage over time ticks before the enemy acts — burn and venom plans pay off here.
      if (enemy.burn > 0) { damageEnemy(g, enemy, enemy.burn, '🔥 Burn'); enemy.burn = Math.max(0, enemy.burn - 1); }
      if (!enemy.dead && enemy.venom > 0) damageEnemy(g, enemy, enemy.venom, '☠ Venom');
      if (enemy.dead) return;
      const move = intentOf(enemy);
      enemy.block = 0;
      if (move.kind === 'attack') {
        const hits = move.hits || 1;
        for (let h = 0; h < hits && g.hp > 0; h++) {
          let dmg = move.n + enemy.str;
          if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
          damagePlayer(g, Math.max(0, dmg), enemy.name);
          if (c.powers.thorns > 0 && !enemy.dead) damageEnemy(g, enemy, c.powers.thorns, '🌵 Thorns');
        }
      } else if (move.kind === 'defend') {
        enemy.block += move.n;
        floater(g, `enemy-${enemy.uid}`, `🛡 +${move.n}`, 'block');
        log(g, `${enemy.name} braces behind ${move.n} Block.`);
      } else if (move.kind === 'buff') {
        enemy.str += move.n;
        floater(g, `enemy-${enemy.uid}`, `💪 Str ${enemy.str}`, 'status');
        log(g, `${enemy.name} grows stronger (Strength ${enemy.str}).`);
      } else if (move.status === 'weak') {
        c.weak += move.n;
        floater(g, 'player', `🌀 Weak ${c.weak}`, 'status');
        log(g, `${enemy.name} saps your strength (Weak ${c.weak}).`);
      } else {
        c.vuln += move.n;
        floater(g, 'player', `💔 Exposed ${c.vuln}`, 'status');
        log(g, `${enemy.name} exposes you (Vulnerable ${c.vuln}).`);
      }
      enemy.moveIndex++;
      if (enemy.vuln > 0) enemy.vuln--;
      if (enemy.weak > 0) enemy.weak--;
    });
  }
  return steps;
}

export function startPlayerTurn(g) {
  const c = g.combat;
  c.turn++;
  c.heat = Math.max(0, (c.heat || 0) - 1);
  c.energy = c.maxEnergy;
  c.block = 0;
  if (c.powers.ward) c.block += c.powers.ward;
  if (c.powers.ember) {
    for (const enemy of livingEnemies(g)) {
      enemy.burn += c.powers.ember;
      floater(g, `enemy-${enemy.uid}`, `🔥 Burn ${enemy.burn}`, 'status');
    }
  }
  if (c.weak > 0) c.weak--;
  if (c.vuln > 0) c.vuln--;
  drawCards(g, 5);
  g.banner = `Turn ${c.turn}`;
}

export function endPlayerTurn(g) {
  const c = g.combat;
  const retained = [];
  for (const inst of c.hand) {
    if (fxOf(inst).retain) retained.push(inst);
    else c.discard.push(inst);
  }
  c.hand = retained;
  c.selectedUid = null;
}
