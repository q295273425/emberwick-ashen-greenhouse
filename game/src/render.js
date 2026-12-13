// DOM renderer: the whole greenhouse is drawn with CSS gradients, arches and unicode glyphs —
// no images, no network. render() rebuilds the stage from run state; clicks are delegated
// through data-action attributes handled in main.js.
import { CARD_BY_ID, costOf, nameOf, textOf } from './cards.js';
import { intentLabel } from './enemies.js';
import { NODE_META, RELIC_BY_ID, reachableIds } from './world.js';
import { portraitHtml, cardArtHtml, backdropHtml } from './art.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

export function cardHtml(inst, opts = {}) {
  const def = CARD_BY_ID[inst.id];
  const cls = ['card', `rarity-${def.rarity}`, `type-${def.type}`];
  if (opts.selected) cls.push('selected');
  if (opts.unaffordable) cls.push('unaffordable');
  if (opts.small) cls.push('small');
  const attrs = opts.action ? `data-action="${opts.action}" data-uid="${inst.uid}"` : '';
  const price = opts.price !== undefined ? `<div class="card-price">🪙 ${opts.price}</div>` : '';
  return `<button class="${cls.join(' ')}" ${attrs} ${opts.disabled ? 'disabled' : ''}
      title="${esc(def.flavor)}">
    <span class="card-cost">${costOf(inst)}</span>
    <span class="card-name">${esc(nameOf(inst))}</span>
    <span class="card-art">${cardArtHtml(def)}</span>
    <span class="card-type">${def.type} · ${def.rarity}</span>
    <span class="card-text">${esc(textOf(inst))}</span>
    <span class="card-flavor">${esc(def.flavor)}</span>
    ${price}
  </button>`;
}

function hpBar(hp, maxHp, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div>
    <span class="hptext">❤ ${hp} / ${maxHp}</span></div>`;
}

function statusChips(list) {
  const chips = list.filter(([, v]) => v > 0)
    .map(([icon, v, label]) => `<span class="chip" title="${label}">${icon} ${v}</span>`).join('');
  return chips ? `<div class="chips">${chips}</div>` : '';
}

function floatersHtml(g, target) {
  return g.floaters.filter((f) => f.target === target)
    .map((f) => `<span class="floater ${f.cls}" style="--fx:${f.x}px">${esc(f.text)}</span>`).join('');
}

function headerHtml(g) {
  const relics = g.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</span>`;
  }).join('');
  return `<header id="topbar">
    <div class="brand">🔥 EMBERWICK</div>
    <div class="stat" title="Health">❤ ${g.hp}/${g.maxHp}</div>
    <div class="stat" title="Gold">🪙 ${g.gold}</div>
    <div class="stat" title="Floor">🏛 Floor ${g.floor}/10</div>
    <div class="relics">${relics || '<span class="dim">no relics yet</span>'}</div>
    <button class="topbtn" data-action="open-deck">🂠 Deck (${g.deck.length})</button>
    <button class="topbtn" data-action="open-map">🗺 Map <kbd>M</kbd></button>
    <button class="topbtn" data-action="toggle-help">? Help</button>
    <button class="topbtn" data-action="toggle-mute">${g.muted ? '🔇' : '🔊'}</button>
  </header>`;
}

function playerHtml(g) {
  const c = g.combat;
  return `<div class="fighter player" id="player-fighter">
    <div class="floaters">${floatersHtml(g, 'player')}</div>
    <div class="avatar player-avatar">${portraitHtml('wren')}</div>
    <div class="fighter-name">WREN, EMBER ALCHEMIST</div>
    ${hpBar(g.hp, g.maxHp)}
    <div class="fighter-sub">
      ${c && c.block > 0 ? `<span class="blockbadge">🛡 ${c.block} Block</span>` : '<span class="dim">no block</span>'}
    </div>
    ${c ? statusChips([
      ['💪', c.str, 'Strength: attacks deal more'],
      ['🌀', c.weak, 'Weak: attacks deal 25% less'],
      ['💔', c.vuln, 'Vulnerable: take 50% more damage'],
      ['🌵', c.powers.thorns, 'Thorns'],
      ['❤‍🔥', c.powers.ember, 'Ember Heart'],
      ['🔮', c.powers.ward, 'Ward'],
    ]) : ''}
  </div>`;
}

function enemyHtml(g, enemy) {
  const intent = intentLabel(enemy);
  const targetable = g.combat && g.combat.selectedUid !== null && !enemy.dead;
  return `<div class="fighter enemy ${enemy.dead ? 'dead' : ''} ${targetable ? 'targetable' : ''}"
      ${targetable ? `data-action="target-enemy" data-uid="${enemy.uid}"` : ''}>
    <div class="floaters">${floatersHtml(g, `enemy-${enemy.uid}`)}</div>
    ${enemy.dead ? '<div class="intent gone">💀 slain</div>'
      : `<div class="intent ${intent.cls}" title="This enemy will do this after your turn">${intent.icon} ${intent.text}</div>`}
    <div class="avatar enemy-avatar tier-${enemy.tier} foe-${enemy.id}">${portraitHtml(enemy.id)}</div>
    <div class="fighter-name">${esc(enemy.name)}</div>
    ${hpBar(enemy.hp, enemy.maxHp, 'enemy-hp')}
    <div class="fighter-sub">
      ${enemy.block > 0 ? `<span class="blockbadge">🛡 ${enemy.block}</span>` : ''}
      ${enemy.enraged ? '<span class="chip rage">🌋 ENRAGED</span>' : ''}
    </div>
    ${statusChips([
      ['🔥', enemy.burn, 'Burn: takes this damage, then -1'],
      ['☠', enemy.venom, 'Venom: takes this damage every turn'],
      ['💔', enemy.vuln, 'Vulnerable: takes 50% more'],
      ['🌀', enemy.weak, 'Weak: attacks 25% less'],
      ['💪', enemy.str, 'Strength'],
    ])}
  </div>`;
}

function combatHtml(g) {
  const c = g.combat;
  const orbs = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<span class="orb ${i < c.energy ? 'full' : 'empty'}">⚡</span>`).join('');
  const hand = c.hand.map((inst, i) => {
    const wrap = cardHtml(inst, {
      action: 'play-card',
      selected: c.selectedUid === inst.uid,
      unaffordable: costOf(inst) > c.energy,
      disabled: c.busy || c.over,
    });
    return `<div class="hand-slot" style="--i:${i};--n:${c.hand.length}"><span class="hotkey">${i + 1}</span>${wrap}</div>`;
  }).join('');
  const targeting = c.selectedUid !== null;
  return `<section id="scene">
      ${backdropHtml()}
      <div id="fighters">
        ${playerHtml(g)}
        
        <div id="enemies">${c.enemies.map((e) => enemyHtml(g, e)).join('')}</div>
      </div>
      <div id="log">${g.log.slice(-3).map((line) => `<div>${esc(line)}</div>`).join('')}</div>
      ${targeting ? '<div id="target-hint">🎯 Choose a target enemy (click it, or press 1–3) · Esc cancels</div>' : ''}
    </section>
    <section id="handbar">
      <div class="piles">
        <div class="pile" title="Draw pile — your deck, shuffled"><span class="pile-icon">🂠</span><b>${c.drawPile.length}</b><small>DECK</small></div>
        <div class="pile" title="Discard pile"><span class="pile-icon">🗑</span><b>${c.discard.length}</b><small>DISCARD</small></div>
        <div class="pile" title="Exhaust pile — gone for this combat"><span class="pile-icon">🌫</span><b>${c.exhaust.length}</b><small>EXHAUST</small></div>
      </div>
      <div id="energy" title="Energy: spend it on cards, refills each turn">
        <div class="orbs">${orbs}</div>
        <div class="energy-num">⚡ ${c.energy}/${c.maxEnergy} ENERGY</div>
        <div class="heat-meter" title="Ember Heat: attacks deal +1 damage per Heat, chaining attacks builds it, it cools 1 each turn">
          <span class="heat-label">EMBER HEAT</span>
          <span class="heat-pips">${Array.from({ length: 5 }, (_, i) =>
            `<span class="heat-pip ${i < (c.heat || 0) ? 'lit' : ''}"></span>`).join('')}</span>
          <span class="heat-num">+${c.heat || 0} dmg</span>
        </div>
      </div>
      <div id="hand">${hand || '<div class="empty-hand">No cards in hand — end your turn.</div>'}</div>
      <div id="turnbox">
        <div class="turn-num">TURN ${c.turn}</div>
        <button id="end-turn" data-action="end-turn" ${c.busy || c.over ? 'disabled' : ''}>
          ${c.busy ? 'ENEMY TURN…' : 'END TURN ▸'}<small>press E</small>
        </button>
      </div>
    </section>`;
}

function mapHtml(g, overlayOnly) {
  const reach = new Set(reachableIds(g.map));
  const lines = [];
  for (const node of g.map.nodes) {
    for (const toId of node.edges) {
      const to = g.map.nodes.find((n) => n.id === toId);
      const walked = node.visited && to.visited;
      lines.push(`<line x1="${6 + node.x * 88}" y1="${7 + (1 - node.y) * 86}" x2="${6 + to.x * 88}" y2="${7 + (1 - to.y) * 86}"
        class="map-line ${walked ? 'walked' : ''} ${reach.has(to.id) && node.id === g.map.currentId ? 'open' : ''}"/>`);
    }
  }
  const nodes = g.map.nodes.map((node) => {
    const meta = NODE_META[node.type];
    const isReach = reach.has(node.id) && !overlayOnly;
    const cls = ['map-node', `node-${node.type}`];
    if (node.visited) cls.push('visited');
    if (node.id === g.map.currentId) cls.push('current');
    if (isReach) cls.push('reachable');
    return `<button class="${cls.join(' ')}" style="left:${6 + node.x * 88}%;top:${7 + (1 - node.y) * 86}%"
        ${isReach ? `data-action="choose-node" data-id="${node.id}"` : 'disabled'}
        title="Floor ${node.row + 1}: ${meta.label}">
      <span class="node-icon">${node.visited && node.id !== g.map.currentId ? '✓' : meta.icon}</span>
      <span class="node-label">${node.type === 'boss' ? 'KILN HEART' : meta.label.split(' ')[0]}</span>
    </button>`;
  }).join('');
  return `<div class="overlay"><div class="panel map-panel">
    <h2>🗺 The Ashen Greenhouse</h2>
    <p class="panel-sub">${overlayOnly
      ? 'Your path so far. The run ends at the Kiln Heart, under the dome.'
      : 'Choose your next room. Every path ends at the 🌋 Kiln Heart — pick fights, rests and shops to survive it.'}</p>
    <div id="map-board">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">${lines.join('')}</svg>
      ${nodes}
      <div class="map-floor top">FLOOR 10 · DOME</div>
      <div class="map-floor bottom">FLOOR 1 · DOOR</div>
    </div>
    <div class="legend">⚔ Battle &nbsp; ☠ Elite (relic) &nbsp; ☾ Rest &nbsp; ⚖ Shop &nbsp; ? Event &nbsp; ♥ Boss</div>
    ${overlayOnly ? '<button class="bigbtn" data-action="close-map">Close map</button>' : ''}
  </div></div>`;
}

function rewardHtml(g) {
  const r = g.reward;
  return `<div class="overlay"><div class="panel wide">
    <h2>🏆 Victory! <span class="gold-gain">+🪙 ${r.gold} gold</span></h2>
    ${r.relic ? `<p class="relic-gain">${RELIC_BY_ID[r.relic].icon} Relic gained: <b>${RELIC_BY_ID[r.relic].name}</b> — ${RELIC_BY_ID[r.relic].text}</p>` : ''}
    <p class="panel-sub">Add one card to your deck (${g.deck.length} cards), or skip to keep it lean:</p>
    <div class="choice-row">${r.cards.map((inst) => cardHtml(inst, { action: 'take-reward' })).join('')}</div>
    <button class="bigbtn ghost" data-action="skip-reward">Skip — keep deck lean ▸</button>
  </div></div>`;
}

function restHtml(g) {
  const heal = Math.floor(g.maxHp * 0.3);
  if (g.restMode === 'upgrade') {
    const options = g.deck.filter((inst) => !inst.up);
    return `<div class="overlay"><div class="panel wide">
      <h2>🔨 Temper a card</h2>
      <p class="panel-sub">Choose one card to upgrade permanently:</p>
      <div class="deck-grid">${options.map((inst) => cardHtml(inst, { action: 'rest-upgrade', small: true })).join('')
        || '<p>Every card is already upgraded.</p>'}</div>
      <button class="bigbtn ghost" data-action="rest-back">← Back</button>
    </div></div>`;
  }
  return `<div class="overlay"><div class="panel">
    <h2>🛌 A Quiet Alcove</h2>
    <p class="panel-sub">Moss, cool glass, a kettle that still works. Rest, or temper your deck?</p>
    <div class="choice-col">
      <button class="bigbtn" data-action="rest-heal">🛌 Rest — heal ${heal} HP (${g.hp}/${g.maxHp})</button>
      <button class="bigbtn" data-action="rest-temper">🔨 Temper — upgrade a card</button>
    </div>
  </div></div>`;
}

function shopHtml(g) {
  const s = g.shop;
  if (s.mode === 'remove') {
    return `<div class="overlay"><div class="panel wide">
      <h2>✂ Prune your deck</h2>
      <p class="panel-sub">Remove one card forever (🪙 ${s.removePrice}). You have 🪙 ${g.gold}.</p>
      <div class="deck-grid">${g.deck.map((inst) => cardHtml(inst, { action: 'shop-remove-card', small: true, disabled: g.gold < s.removePrice })).join('')}</div>
      <button class="bigbtn ghost" data-action="shop-back">← Back to shop</button>
    </div></div>`;
  }
  return `<div class="overlay"><div class="panel wide">
    <h2>🛒 The Potting Shed <span class="gold-gain">🪙 ${g.gold}</span></h2>
    <p class="panel-sub">“Everything must go,” says the ash merchant. “Especially you, eventually.”</p>
    <div class="choice-row">
      ${s.cards.map((item) => item.sold
        ? '<div class="sold-slot">SOLD</div>'
        : cardHtml(item.inst, { action: 'shop-buy-card', price: item.price, disabled: g.gold < item.price })).join('')}
    </div>
    <div class="choice-col">
      ${s.relic && !s.relicSold
        ? `<button class="bigbtn" data-action="shop-buy-relic" ${g.gold < s.relicPrice ? 'disabled' : ''}>
             ${RELIC_BY_ID[s.relic].icon} ${RELIC_BY_ID[s.relic].name} — ${RELIC_BY_ID[s.relic].text} · 🪙 ${s.relicPrice}</button>`
        : ''}
      <button class="bigbtn" data-action="shop-remove" ${g.gold < s.removePrice ? 'disabled' : ''}>✂ Remove a card from your deck · 🪙 ${s.removePrice}</button>
      <button class="bigbtn ghost" data-action="leave-shop">Leave the shed ▸</button>
    </div>
  </div></div>`;
}

function eventHtml(g) {
  const ev = g.event;
  return `<div class="overlay"><div class="panel">
    <h2>${ev.icon} ${esc(ev.title)}</h2>
    <p class="panel-sub">${esc(ev.text)}</p>
    ${g.eventResult ? `<p class="event-result">${esc(g.eventResult)}</p>
      <button class="bigbtn" data-action="leave-event">Continue ▸</button>`
    : `<div class="choice-col">${ev.choices.map((choice, i) =>
        `<button class="bigbtn" data-action="event-choice" data-i="${i}">${esc(choice.label)}</button>`).join('')}</div>`}
  </div></div>`;
}

function deckHtml(g) {
  const sorted = g.deck.slice().sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
  return `<div class="overlay"><div class="panel wide">
    <h2>🂠 Your Deck (${g.deck.length} cards)</h2>
    <p class="panel-sub">Drawn 5 a turn. A lean deck draws its best cards more often.</p>
    <div class="deck-grid scroll">${sorted.map((inst) => cardHtml(inst, { small: true })).join('')}</div>
    <button class="bigbtn" data-action="close-deck">Close</button>
  </div></div>`;
}

function endHtml(g) {
  const s = g.stats;
  const won = g.result === 'victory' && g.screen === 'end';
  return `<div class="overlay"><div class="panel">
    <h2>${won ? '🌅 THE GREENHOUSE COOLS' : '🌑 THE EMBER DIES'}</h2>
    <p class="panel-sub">${won
      ? 'The Kiln Heart cracks, sighs, and goes dark. For the first time in a century, rain sounds like rain.'
      : `Wren falls on floor ${g.floor}. The greenhouse keeps her lantern lit, just in case.`}</p>
    <div class="stats-grid">
      <div><b>${g.floor}</b><small>floor reached</small></div>
      <div><b>${s.kills}</b><small>enemies slain</small></div>
      <div><b>${s.cardsPlayed}</b><small>cards played</small></div>
      <div><b>${s.damageDealt}</b><small>damage dealt</small></div>
      <div><b>${g.deck.length}</b><small>cards in deck</small></div>
      <div><b>${g.relics.length}</b><small>relics</small></div>
    </div>
    <button class="bigbtn" data-action="restart">↻ New run (new seed)</button>
  </div></div>`;
}

function titleHtml(g) {
  return `<div class="overlay title-overlay"><div class="panel title-panel">
    <div class="title-kicker">A ROGUELIKE DECKBUILDER</div>
    <h1>🔥 EMBERWICK</h1>
    <div class="title-sub">The Ashen Greenhouse</div>
    <p class="panel-sub">Climb ten floors of burning glass. Read every enemy's <b>intent</b> before you act,
      spend <b>⚡ Energy</b> on fire, venom and glass, and build a deck that can drown the 🌋 Kiln Heart.</p>
    <div class="howto">
      <span>🖱 Click a card, then a target</span><span>⌨ 1–9 play · E end turn · M map</span><span>🗺 Choose your path</span><span>🔥 Chain attacks to build Ember Heat</span>
    </div>
    <button class="bigbtn huge" data-action="start-run">▶ Enter the greenhouse</button>
    <div class="seed-line">seed ${g.seed} · add ?seed=anything to replay a run</div>
  </div></div>`;
}

function helpHtml() {
  return `<div class="overlay"><div class="panel">
    <h2>📖 How to play</h2>
    <div class="help-text">
      <p><b>Goal:</b> climb the map to floor 10 and defeat the 🌋 Kiln Heart. If your HP hits 0, the run ends.</p>
      <p><b>Combat:</b> you draw 5 cards and get ⚡ 3 Energy each turn. The badge above each enemy is its
      <b>intent</b> — exactly what it will do after your turn. Block absorbs damage and expires next turn.</p>
      <p><b>Statuses:</b> 🔥 Burn and ☠ Venom damage enemies before they act. 💔 Vulnerable = +50% damage taken.
      🌀 Weak = −25% attack damage. 💪 Strength adds to every hit.</p>
      <p><b>Deckbuilding:</b> win battles to add 1 of 3 cards (or skip). Elites drop relics. Rest to heal or
      upgrade; shops sell cards, relics and card removal. Powers stay in play all combat; Exhaust cards leave.</p>
      <p><b>Keys:</b> 1–9 play/select a card, 1–3 pick a target, E or Space ends the turn, M opens the map, Esc cancels.</p>
    </div>
    <button class="bigbtn" data-action="toggle-help">Close</button>
  </div></div>`;
}

export function render(g) {
  const app = document.getElementById('app');
  let body = '';
  if (g.combat && ['combat', 'reward'].includes(g.screen)) body = combatHtml(g);
  else body = `<section id="scene">${backdropHtml()}
    <div id="idle-hero"><div class="avatar player-avatar big"><span class="avatar-glyph">🧙</span><span class="lantern">🏮</span></div>
    <div class="fighter-name">WREN, EMBER ALCHEMIST</div>${hpBar(g.hp, g.maxHp)}</div></section>
    <section id="handbar" class="idle-bar"><div class="idle-text">🂠 Deck ${g.deck.length} cards · 🪙 ${g.gold} gold · Floor ${g.floor}/10 — the greenhouse waits.</div></section>`;
  let overlay = '';
  if (g.showTitle) overlay = titleHtml(g);
  else if (g.showHelp) overlay = helpHtml();
  else if (g.showDeck) overlay = deckHtml(g);
  else if (g.screen === 'map') overlay = mapHtml(g, false);
  else if (g.mapOpen) overlay = mapHtml(g, true);
  else if (g.screen === 'reward') overlay = rewardHtml(g);
  else if (g.screen === 'rest') overlay = restHtml(g);
  else if (g.screen === 'shop') overlay = shopHtml(g);
  else if (g.screen === 'event') overlay = eventHtml(g);
  else if (g.screen === 'end') overlay = endHtml(g);
  const shakeCls = Date.now() - g.shake < 450 ? 'shake' : '';
  app.innerHTML = `${headerHtml(g)}
    <main id="stage" class="${shakeCls}">
      ${body}
      ${g.banner ? `<div id="banner">${esc(g.banner)}</div>` : ''}
      ${g.lastPlayed && Date.now() - g.lastPlayed.at < 700
        ? `<div id="played-card"><span>${g.lastPlayed.icon}</span>${esc(g.lastPlayed.name)}</div>` : ''}
      ${overlay}
    </main>`;
}
