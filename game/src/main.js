// Emberfall Archive — a roguelike deckbuilder.
// You are the last Archivist. The library is burning floor by floor and
// Vexal, the First Burner, waits at the top. Build a deck of verses,
// read every enemy's telegraphed intent, and climb the branching map.
import { CARDS, STARTER_DECK, cardDef, rewardPool } from './cards.js';
import { NORMAL_POOL, ELITE_POOL, RELICS, intentLabel } from './enemies.js';
import { buildMap, nodeById, ROOM_META } from './map.js';
import { makeCombat, drawCards, playCard, endPlayerTurn, needsTarget, combatWon, combatGold, currentIntent } from './combat.js';
import { portrait, heroPortrait } from './art.js';
import { sfx } from './audio.js';

const $stage = document.getElementById('stage');
const $top = document.getElementById('topbar');
const $overlay = document.getElementById('overlay');
const $toast = document.getElementById('toast');
const params = new URLSearchParams(location.search);
let seed = Number(params.get('seed') || (Date.now() % 100000));
function rng() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
const pick = (arr) => arr[Math.floor(rng() * arr.length)];

let G = null;   // run state
let C = null;   // combat state
let rewardCards = [];
let pendingNode = null;

function newRun() {
  G = {
    hp: 72, maxHp: 72, gold: 60, floor: 0,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [], map: buildMap(rng), cur: null, kills: 0, turns: 0,
  };
  C = null;
}
function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
let toastTimer = null;
function toast(msg) {
  $toast.textContent = msg; $toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $toast.hidden = true; }, 2200);
}
function renderTop() {
  if (!G) { $top.innerHTML = '<span class="brand">Emberfall Archive</span>'; return; }
  const relics = G.relics.map((r) => `<span class="pill" title="${esc(RELICS[r].name)}: ${esc(RELICS[r].text)}">${RELICS[r].icon} ${esc(RELICS[r].name)}</span>`).join('');
  $top.innerHTML = `<span class="brand">Emberfall Archive</span>
    <span class="stat">♥ HP <b>${Math.max(0, G.hp)}/${G.maxHp}</b></span>
    <span class="stat">◉ Gold <b>${G.gold}</b></span>
    <span class="stat">Floor <b>${Math.min(9, G.floor + 1)} / 9</b></span>
    ${relics}<span class="spacer"></span>
    <span class="pill" id="deckbtn">▤ Deck (${G.deck.length})</span>
    <span class="pill" id="mapbtn">☰ Map</span>`;
  document.getElementById('deckbtn').onclick = () => showPile('Your Deck', G.deck);
  document.getElementById('mapbtn').onclick = () => { if (G && !C) renderMap(); else toast('Finish this fight first — the map waits.'); };
}
function cardHtml(inst, idx, playable) {
  const d = cardDef(inst);
  const rot = C && idx >= 0 ? (idx - (C.hand.length - 1) / 2) * 4 : 0;
  return `<div class="card ${d.type} ${d.rarity} ${playable === false ? 'unplayable' : ''} ${C && C.selected === idx ? 'selected' : ''}"
    data-hand="${idx}" style="transform:rotate(${rot}deg) translateY(${Math.abs(rot) * 1.6}px)">
    <div class="cost">${d.cost}</div>
    <div class="cname">${esc(d.name)}</div>
    <div class="cart">${d.icon}</div>
    <div class="ctype">${d.type} · ${d.rarity}</div>
    <div class="ctext">${esc(d.text)}</div>
    ${idx >= 0 ? `<div class="keyhint">${idx + 1}</div>` : ''}
  </div>`;
}
function showPile(title, cards) {
  $overlay.innerHTML = `<div class="sheet"><h2>${esc(title)} (${cards.length})</h2>
    <div class="deckgrid">${cards.map((c) => cardHtml(c, -1, true)).join('') || '<p>Empty.</p>'}</div>
    <p style="margin-top:16px"><button class="btn" id="closeov">Close</button></p></div>`;
  $overlay.hidden = false;
  document.getElementById('closeov').onclick = () => { $overlay.hidden = true; };
  $overlay.onclick = (e) => { if (e.target === $overlay) $overlay.hidden = true; };
}
const hooks = {
  toast, sfx,
  log(msg) { if (C) { C.log.unshift(msg); C.log = C.log.slice(0, 5); } },
  float(who, text, cls) {
    requestAnimationFrame(() => {
      const el = document.querySelector(who === 'hero' ? '.fighter.hero' : `[data-enemy="${C.enemies.indexOf(who)}"]`);
      if (!el) return;
      const f = document.createElement('div');
      f.className = `floatnum ${cls || ''}`; f.textContent = text;
      f.style.left = `${40 + rng() * 90}px`; f.style.top = '30px';
      el.appendChild(f); setTimeout(() => f.remove(), 1050);
      el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit');
    });
  },
};

// ---------------- screens ----------------
function renderTitle() {
  renderTop();
  $stage.innerHTML = `<div class="title-screen">
    <div class="flames">♨ ♨ ♨</div>
    <h1>Emberfall Archive</h1>
    <h2>The great library burns floor by floor. You are its last Archivist,
    armed with a deck of living verses. Read every enemy's intent, spend your
    Energy wisely, grow your deck — and face <b>Vexal, the First Burner</b> at the top.</h2>
    <div class="howto">
      <div><b>⚔ Fight</b>Draw 5 cards, spend 3 Energy. Click a card, then click its target. Keys 1–9 play, E ends turn.</div>
      <div><b>☰ Climb</b>Choose your road on the branching map: fights, elites, rests, treasure, mysteries.</div>
      <div><b>▤ Build</b>Draft 1 of 3 cards after every fight, upgrade at rests, collect relics. No two runs alike.</div>
    </div>
    <button class="btn" id="startbtn">Begin the Climb</button>
    <p style="color:#a89478">Keyboard + mouse · plays fully offline</p>
  </div>`;
  document.getElementById('startbtn').onclick = () => { newRun(); sfx.win(); renderMap(); };
}
function reachableIds() {
  if (!G.cur) return G.map.floors[0].map((n) => n.id);
  return nodeById(G.map, G.cur).next;
}
function renderMap() {
  C = null; renderTop();
  const reach = reachableIds();
  const W = 1060, H = 505;
  const pos = (n) => [n.x * W, H - 34 - n.y * (H - 72)];
  let lines = '';
  for (const n of G.map.nodes) for (const id of n.next) {
    const t = nodeById(G.map, id); const [x1, y1] = pos(n); const [x2, y2] = pos(t);
    const live = reach.includes(id) && (G.cur === n.id || !G.cur);
    lines += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${live ? '#e8b34b' : 'rgba(216,201,168,.28)'}" stroke-width="${live ? 4 : 2.5}" stroke-dasharray="7 6"/>`;
  }
  const nodes = G.map.nodes.map((n) => {
    const [x, y] = pos(n); const meta = ROOM_META[n.kind];
    const cls = ['node', n.kind, reach.includes(n.id) ? 'reachable' : '', n.done ? 'done' : '', G.cur === n.id ? 'current' : ''].join(' ');
    return `<div class="${cls}" data-node="${n.id}" style="left:${x}px;top:${y}px" title="${meta.label}">${n.done ? '✓' : meta.icon}<small>${meta.label}</small></div>`;
  }).join('');
  $stage.innerHTML = `<div class="mapwrap">
    <h1>The Burning Stacks</h1>
    <p>${G.cur ? 'Choose your next room — the fire climbs behind you.' : 'Pick a door on the first floor to begin the run.'}
    The road ends at <b style="color:#ff8a8a">Vexal, the First Burner</b>.</p>
    <div class="mapboard"><svg viewBox="0 0 ${W} ${H}">${lines}</svg>${nodes}</div>
    <div class="legend"><span>⚔ Fight</span><span>♜ Elite (relic!)</span><span>♨ Rest / upgrade</span><span>♛ Treasure</span><span>? Mystery</span><span>☠ Boss — ends the run</span></div>
  </div>`;
  $stage.querySelectorAll('.node.reachable').forEach((el) => {
    el.onclick = () => enterNode(el.dataset.node);
  });
}
function enterNode(id) {
  const node = nodeById(G.map, id);
  pendingNode = node;
  G.floor = node.floor;
  sfx.play();
  if (node.kind === 'fight') startFight(normalEncounter(node.floor));
  else if (node.kind === 'elite') startFight([pick(ELITE_POOL)]);
  else if (node.kind === 'boss') startFight(['first_burner']);
  else if (node.kind === 'rest') renderRest();
  else if (node.kind === 'treasure') renderTreasure();
  else renderEvent();
}
function normalEncounter(floor) {
  const pool = NORMAL_POOL.slice(0, floor < 2 ? 4 : NORMAL_POOL.length);
  if (floor >= 3 && rng() < 0.55) return [pick(pool), pick(pool)];
  if (floor >= 6 && rng() < 0.3) return [pick(pool), pick(pool), pick(['ash_moth', 'soot_imp'])];
  return [pick(pool)];
}
function finishNode() {
  if (pendingNode) { pendingNode.done = true; G.cur = pendingNode.id; pendingNode = null; }
}
function startFight(keys) {
  C = makeCombat(G, keys, rng);
  drawCards(G, C, 5 + C.firstDrawBonus, rng);
  hooks.log(`${C.enemies.map((e) => e.name).join(' and ')} blocks the stacks!`);
  renderCombat();
}
function badgesHtml(e) {
  const b = [];
  if (e.block) b.push(`<span class="badge block">▣ ${e.block} Block</span>`);
  if (e.str) b.push(`<span class="badge str">↑ ${e.str} Str</span>`);
  if (e.poison) b.push(`<span class="badge poison">☠ ${e.poison} Poison</span>`);
  if (e.vuln) b.push(`<span class="badge vuln">◎ ${e.vuln} Vulnerable</span>`);
  if (e.weak) b.push(`<span class="badge weak">☾ ${e.weak} Weak</span>`);
  return b.join('');
}
function renderCombat() {
  renderTop();
  const enemyHtml = C.enemies.map((e, i) => {
    if (e.hp <= 0) return '';
    const intent = intentLabel(currentIntent(e), e.str);
    const right = 6 + i * 19;
    return `<div class="fighter enemy ${C.selected >= 0 ? 'targetable' : ''}" data-enemy="${i}" style="right:${right}%">
      <div class="intent ${currentIntent(e).kind === 'atk' ? 'atk' : ''}">${intent.icon} ${intent.main}<small>${intent.sub} — intent</small></div>
      <div class="body">${portrait(e.shape, e.hue)}</div>
      <div class="name">${esc(e.name)}${e.elite ? ' ♜' : ''}${e.boss ? ' ☠' : ''}</div>
      <div class="hpbar"><div class="hpfill" style="width:${Math.max(0, e.hp / e.maxHp * 100)}%"></div><span>♥ ${Math.max(0, e.hp)} / ${e.maxHp}</span></div>
      <div class="badges">${badgesHtml(e)}</div>
    </div>`;
  }).join('');
  const heroBadges = [
    C.heroBlock ? `<span class="badge block">▣ ${C.heroBlock} Block</span>` : '',
    C.heroStr ? `<span class="badge str">↑ ${C.heroStr} Str</span>` : '',
    C.thorns ? `<span class="badge poison">✿ ${C.thorns} Thorns</span>` : '',
    C.heroWeak ? `<span class="badge weak">☾ ${C.heroWeak} Weak</span>` : '',
    C.heroVuln ? `<span class="badge vuln">◎ ${C.heroVuln} Vulnerable</span>` : '',
  ].join('');
  $stage.innerHTML = `<div class="arena"><div class="shelves"></div><div class="floorline"></div>
    <div class="turnbanner">Turn <b>${C.turn}</b> · ${C.selected >= 0 ? 'Choose a target enemy' : 'Play cards, then End Turn'} · enemies act on their shown <b>intent</b></div>
    <div class="logline">${C.log.map((l) => `<div>· ${esc(l)}</div>`).join('')}</div>
    <div class="fighter hero">
      <div class="body">${heroPortrait()}</div>
      <div class="name">The Archivist</div>
      <div class="hpbar"><div class="hpfill" style="width:${Math.max(0, G.hp / G.maxHp * 100)}%"></div><span>♥ ${Math.max(0, G.hp)} / ${G.maxHp}</span></div>
      <div class="badges">${heroBadges}</div>
    </div>
    ${enemyHtml}
    <div class="energyorb"><b>${C.energy}/${C.maxEnergy}</b><small>Energy</small></div>
    <div class="pile draw" id="drawpile"><div class="stack">▤</div><label>Draw pile · ${C.drawPile.length}</label></div>
    <div class="handzone"><div class="hand">${C.hand.map((inst, i) => cardHtml(inst, i, cardDef(inst).cost <= C.energy)).join('')}</div></div>
    <button class="btn endturn" id="endturn">End Turn ⏎</button>
    <div class="pile exhaust" id="exhaustpile"><div class="stack">♨</div><label>Exhaust · ${C.exhausted.length}</label></div>
    <div class="pile discard" id="discardpile"><div class="stack">▦</div><label>Discard · ${C.discard.length}</label></div>
  </div>`;
  $stage.querySelectorAll('[data-hand]').forEach((el) => {
    el.onclick = () => clickCard(Number(el.dataset.hand));
  });
  $stage.querySelectorAll('[data-enemy]').forEach((el) => {
    el.onclick = () => clickEnemy(Number(el.dataset.enemy));
  });
  document.getElementById('endturn').onclick = doEndTurn;
  document.getElementById('drawpile').onclick = () => showPile('Draw Pile', C.drawPile);
  document.getElementById('discardpile').onclick = () => showPile('Discard Pile', C.discard);
  document.getElementById('exhaustpile').onclick = () => showPile('Exhausted', C.exhausted);
}
function clickCard(i) {
  const def = cardDef(C.hand[i]);
  if (def.cost > C.energy) { toast(`Not enough Energy — ${def.name} costs ${def.cost}, you have ${C.energy}.`); return; }
  if (needsTarget(def) && C.enemies.filter((e) => e.hp > 0).length > 1) {
    C.selected = C.selected === i ? -1 : i;
    renderCombat();
    return;
  }
  const target = C.enemies.findIndex((e) => e.hp > 0);
  if (playCard(G, C, i, target, rng, hooks)) afterAction();
}
function clickEnemy(i) {
  if (C.selected < 0) { toast('Pick a card from your hand first.'); return; }
  if (playCard(G, C, C.selected, i, rng, hooks)) afterAction();
}
function afterAction() {
  if (G.hp <= 0) return renderEnd(false);
  if (combatWon(C)) return winCombat();
  renderCombat();
}
function doEndTurn() {
  if (!C || C.over) return;
  G.turns++;
  endPlayerTurn(G, C, rng, hooks);
  afterAction();
}
function winCombat() {
  const wasBoss = C.enemies.some((e) => e.boss);
  const wasElite = C.enemies.some((e) => e.elite);
  G.kills += C.enemies.length;
  const gold = combatGold(C, G, rng);
  G.gold += gold;
  if (G.relics.includes('phoenix_feather')) G.hp = Math.min(G.maxHp, G.hp + 6);
  sfx.gold();
  finishNode();
  C = null;
  if (wasBoss) return renderEnd(true);
  rewardCards = rewardPool(rng, wasElite);
  renderReward(gold, wasElite);
}
function renderReward(gold, elite) {
  renderTop();
  $stage.innerHTML = `<div class="panelwrap">
    <h1>${elite ? 'Elite Felled!' : 'Victory!'}</h1>
    <p>The stacks quiet. You pocket <b style="color:#e8b34b">◉ ${gold} gold</b>${elite ? ' and pry a relic from the ashes' : ''}.
    Draft <b>one card</b> into your deck — or skip to keep it lean.</p>
    <div class="choices">${rewardCards.map((id, i) => `<div data-reward="${i}">${cardHtml({ id, up: false }, -1, true)}</div>`).join('')}</div>
    <button class="btn" id="skipbtn">Skip — keep deck lean</button>
  </div>`;
  $stage.querySelectorAll('[data-reward]').forEach((el) => {
    el.onclick = () => {
      const id = rewardCards[Number(el.dataset.reward)];
      G.deck.push({ id, up: false });
      toast(`${CARDS[id].name} added to your deck.`);
      if (elite) grantRelic(); else renderMap();
    };
  });
  document.getElementById('skipbtn').onclick = () => { if (elite) grantRelic(); else renderMap(); };
}
function grantRelic() {
  const options = Object.keys(RELICS).filter((r) => !G.relics.includes(r));
  if (!options.length) return renderMap();
  const id = pick(options);
  G.relics.push(id);
  if (RELICS[id].maxHp) { G.maxHp += RELICS[id].maxHp; G.hp += RELICS[id].maxHp; }
  renderTop();
  $stage.innerHTML = `<div class="panelwrap"><h1>Relic Claimed</h1>
    <div class="choicebox"><div class="big">${RELICS[id].icon}</div><h3>${esc(RELICS[id].name)}</h3><p>${esc(RELICS[id].text)}</p></div>
    <button class="btn" id="contbtn">Back to the Map</button></div>`;
  document.getElementById('contbtn').onclick = renderMap;
}
function renderRest() {
  renderTop();
  const healAmt = Math.round(G.maxHp * 0.3);
  $stage.innerHTML = `<div class="panelwrap"><h1>♨ A Quiet Alcove</h1>
    <p>Embers drift past a reading nook the fire has not found yet. Rest, or sharpen a verse.</p>
    <div class="choices">
      <div class="choicebox" id="restheal"><div class="big">♥</div><h3>Rest</h3><p>Heal ${healAmt} HP (30% of max).</p></div>
      <div class="choicebox" id="restup"><div class="big">✎</div><h3>Annotate</h3><p>Upgrade a card in your deck forever.</p></div>
    </div></div>`;
  document.getElementById('restheal').onclick = () => {
    G.hp = Math.min(G.maxHp, G.hp + healAmt); sfx.win(); finishNode(); renderMap();
  };
  document.getElementById('restup').onclick = () => {
    const upgradable = G.deck.map((c, i) => [c, i]).filter(([c]) => !c.up);
    if (!upgradable.length) { toast('Every card is already upgraded.'); return; }
    $overlay.innerHTML = `<div class="sheet"><h2>Choose a card to upgrade</h2>
      <div class="deckgrid">${upgradable.map(([c, i]) => `<div data-up="${i}" style="cursor:pointer">${cardHtml(c, -1, true)}</div>`).join('')}</div></div>`;
    $overlay.hidden = false;
    $overlay.querySelectorAll('[data-up]').forEach((el) => {
      el.onclick = () => {
        G.deck[Number(el.dataset.up)].up = true;
        $overlay.hidden = true; sfx.gold(); finishNode(); renderMap();
      };
    });
  };
}
function renderTreasure() {
  renderTop();
  $stage.innerHTML = `<div class="panelwrap"><h1>♛ Sealed Cache</h1>
    <p>A brass-bound chest hums with old magic between the shelves.</p>
    <div class="choicebox" id="openchest"><div class="big">♛</div><h3>Open it</h3><p>A relic and a purse of gold, surely.</p></div></div>`;
  document.getElementById('openchest').onclick = () => {
    const gold = 35 + Math.floor(rng() * 30);
    G.gold += gold; sfx.gold(); finishNode();
    toast(`+${gold} gold!`);
    grantRelic();
  };
}
function renderEvent() {
  renderTop();
  const events = [
    { title: 'The Margin Scribe', text: 'A ghostly scribe offers to rewrite one of your verses — for a price in blood.',
      a: ['Pay 6 HP: upgrade a random card', () => { G.hp -= 6; const c = pick(G.deck.filter((x) => !x.up)) || pick(G.deck); c.up = true; }],
      b: ['Walk away', () => {}] },
    { title: 'Falling Shelf', text: 'A shelf crashes down, spilling gilded first editions across the aisle.',
      a: ['Grab what you can: +45 gold', () => { G.gold += 45; }],
      b: ['Search carefully: heal 10 HP', () => { G.hp = Math.min(G.maxHp, G.hp + 10); }] },
    { title: 'Whispering Index', text: 'The great index whispers a verse you have never read. It wants a memory in return.',
      a: ['Learn it: add a rare card', () => { G.deck.push({ id: pick(rewardPool(rng, true)), up: false }); }],
      b: ['Refuse: +20 gold from a dropped purse', () => { G.gold += 20; }] },
  ];
  const ev = pick(events);
  $stage.innerHTML = `<div class="panelwrap"><h1>? ${esc(ev.title)}</h1><p>${esc(ev.text)}</p>
    <div class="choices">
      <div class="choicebox" id="eva"><div class="big">✦</div><h3>Choose</h3><p>${esc(ev.a[0])}</p></div>
      <div class="choicebox" id="evb"><div class="big">☾</div><h3>Or</h3><p>${esc(ev.b[0])}</p></div>
    </div></div>`;
  const done = (fn) => () => { fn(); sfx.gold(); if (G.hp <= 0) return renderEnd(false); finishNode(); renderMap(); };
  document.getElementById('eva').onclick = done(ev.a[1]);
  document.getElementById('evb').onclick = done(ev.b[1]);
}
function renderEnd(won) {
  C = null; renderTop();
  if (won) sfx.win(); else sfx.lose();
  $stage.innerHTML = `<div class="panelwrap">
    <div class="flames">${won ? '✦ ✦ ✦' : '♨ ♨ ♨'}</div>
    <h1>${won ? 'The Archive Endures!' : 'The Archive Burns'}</h1>
    <p>${won
      ? 'Vexal, the First Burner, crumbles to harmless ash. Dawn light finds the stacks still standing — because you read every intent and answered with the right verse.'
      : 'Your verses scatter as embers. Somewhere below, another Archivist opens a fresh deck…'}</p>
    <p>Floor reached <b>${Math.min(9, G.floor + 1)}</b> · Enemies felled <b>${G.kills}</b> ·
    Turns taken <b>${G.turns}</b> · Deck size <b>${G.deck.length}</b> · Gold <b>${G.gold}</b> · Relics <b>${G.relics.length}</b></p>
    <button class="btn" id="againbtn">New Run — reshuffle fate</button>
  </div>`;
  document.getElementById('againbtn').onclick = () => { seed = Date.now() % 100000; newRun(); renderMap(); };
}
document.addEventListener('keydown', (e) => {
  if (!$overlay.hidden && e.key === 'Escape') { $overlay.hidden = true; return; }
  if (!C) return;
  if (e.key >= '1' && e.key <= '9') {
    const i = Number(e.key) - 1;
    if (i < C.hand.length) clickCard(i);
  } else if (e.key.toLowerCase() === 'e' || e.key === ' ') {
    e.preventDefault(); doEndTurn();
  }
});
// ---------------- screenshot scenes (?shot=...) ----------------
function shotSetup(kind) {
  newRun();
  if (kind === 'map') {
    G.deck.push({ id: 'firestorm_page', up: false }, { id: 'ember_heart', up: true }, { id: 'wax_seal', up: false });
    G.relics = ['everlit_candle'];
    G.hp = 58; G.gold = 132;
    const first = G.map.floors[0][1];
    first.done = true; G.cur = first.id; G.floor = 0;
    renderMap();
  } else if (kind === 'reward') {
    G.hp = 49; G.gold = 148; G.floor = 3;
    G.deck.push({ id: 'cinder_arc', up: false }, { id: 'quick_index', up: false });
    rewardCards = ['apocalypse_folio', 'needle_rain', 'iron_margin'];
    renderReward(23, false);
  } else if (kind === 'boss') {
    G.hp = 54; G.gold = 210; G.floor = 8;
    G.relics = ['everlit_candle', 'iron_quill'];
    G.deck = ['apocalypse_folio', 'ember_heart', 'firestorm_page', 'iron_margin', 'needle_rain',
      'plague_verse', 'deep_study', 'wax_seal', 'final_sentence', 'cinder_arc', 'twin_quills', 'blood_ink']
      .map((id, i) => ({ id, up: i % 3 === 0 }));
    startFight(['first_burner']);
    C.enemies[0].hp = 96; C.enemies[0].poison = 4; C.enemies[0].vuln = 2;
    C.heroBlock = 9; C.heroStr = 2; C.turn = 4; C.energy = 3;
    renderCombat();
  } else { // combat — the cover
    G.hp = 63; G.gold = 97; G.floor = 4;
    G.relics = ['brass_bookmark'];
    G.deck = ['firestorm_page', 'scorch_mark', 'wax_seal', 'needle_rain', 'venom_footnote',
      'quick_index', 'ember_spark', 'paper_ward', 'twin_quills', 'candlelight', 'heavy_tome', 'dust_shroud']
      .map((id, i) => ({ id, up: i === 0 }));
    startFight(['page_wraith', 'ink_serpent']);
    C.hand = [{ id: 'firestorm_page', up: true }, { id: 'scorch_mark', up: false },
      { id: 'wax_seal', up: false }, { id: 'needle_rain', up: false }, { id: 'venom_footnote', up: false }];
    C.enemies[0].hp = 21; C.enemies[0].block = 9;
    C.enemies[1].poison = 3; C.enemies[1].vuln = 2;
    C.heroBlock = 6; C.turn = 3;
    hooks.log('Page Wraith guards (+9 Block).');
    hooks.log('You play Venom Footnote.');
    renderCombat();
  }
}
const shot = params.get('shot');
if (shot) shotSetup(shot);
else renderTitle();
