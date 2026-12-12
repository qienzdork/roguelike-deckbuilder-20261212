// Emberfall Archive — combat engine: turns, energy, intents, statuses.
// The Archivist draws 5, spends 3 Energy, then every enemy executes the
// intent it telegraphed. Poison ticks, Vulnerable amplifies, Weak dulls.
import { cardDef } from './cards.js';
import { ENEMIES } from './enemies.js';

export function shuffle(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function spawnEnemy(key, floor, rng) {
  const base = ENEMIES[key];
  const scale = base.boss ? 1 : base.elite ? 1 + floor * 0.03 : 1 + floor * 0.055;
  const hp = Math.round(base.hp * scale * (0.92 + rng() * 0.16));
  return {
    key, name: base.name, hue: base.hue, shape: base.shape,
    hp, maxHp: hp, block: 0, str: 0, poison: 0, vuln: 0, weak: 0,
    pattern: base.pattern, intentIdx: Math.floor(rng() * base.pattern.length),
    gold: base.gold, elite: !!base.elite, boss: !!base.boss,
  };
}
export function currentIntent(enemy) {
  return enemy.pattern[enemy.intentIdx % enemy.pattern.length];
}
export function makeCombat(G, enemyKeys, rng) {
  const relic = (id) => G.relics.includes(id);
  return {
    enemies: enemyKeys.map((k) => spawnEnemy(k, G.floor, rng)),
    drawPile: shuffle(G.deck, rng), hand: [], discard: [], exhausted: [],
    energy: 3 + (relic('everlit_candle') ? 1 : 0), maxEnergy: 3,
    heroBlock: relic('brass_bookmark') ? 6 : 0,
    heroStr: relic('iron_quill') ? 1 : 0,
    thorns: relic('thorn_crown') ? 2 : 0,
    retainBlock: false, heroWeak: 0, heroVuln: 0,
    turn: 1, selected: -1, over: false, log: [],
    firstDrawBonus: relic('glass_eye') ? 1 : 0,
  };
}
export function drawCards(G, C, n, rng) {
  for (let i = 0; i < n; i++) {
    if (C.hand.length >= 10) return;
    if (!C.drawPile.length) {
      if (!C.discard.length) return;
      C.drawPile = shuffle(C.discard, rng);
      C.discard = [];
    }
    C.hand.push(C.drawPile.pop());
  }
}
function hurtEnemy(G, C, enemy, raw, hooks) {
  let dmg = raw;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  hooks.float(enemy, dealt > 0 ? `-${dealt}` : 'Blocked', dealt > 0 ? 'hurt' : 'blk');
  if (dealt > 0) hooks.sfx.hit();
  return dealt;
}
export function hurtHero(G, C, raw, hooks, source) {
  let dmg = raw;
  if (source && source.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (C.heroVuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(C.heroBlock, dmg);
  C.heroBlock -= blocked;
  const dealt = dmg - blocked;
  G.hp -= dealt;
  hooks.float('hero', dealt > 0 ? `-${dealt}` : 'Blocked', dealt > 0 ? 'hurt' : 'blk');
  if (dealt > 0) {
    hooks.sfx.hurt();
    if (C.thorns > 0 && source && source.hp > 0) hurtEnemy(G, C, source, C.thorns, hooks);
  } else hooks.sfx.block();
  return dealt;
}
export function needsTarget(def) {
  return !def.aoe && (def.dmg || def.poison || def.vuln || (def.weak && !def.block));
}
export function playCard(G, C, handIdx, targetIdx, rng, hooks) {
  const inst = C.hand[handIdx];
  if (!inst) return false;
  const def = cardDef(inst);
  if (def.cost > C.energy) { hooks.toast(`Not enough Energy — ${def.name} costs ${def.cost}.`); return false; }
  const alive = C.enemies.filter((e) => e.hp > 0);
  let targets = alive;
  if (needsTarget(def)) {
    const t = C.enemies[targetIdx];
    if (!t || t.hp <= 0) { hooks.toast('Choose a target enemy.'); return false; }
    targets = [t];
  }
  C.energy -= def.cost;
  C.hand.splice(handIdx, 1);
  C.selected = -1;
  hooks.sfx.play();
  hooks.log(`You play ${def.name}.`);
  if (def.selfDmg) { G.hp -= def.selfDmg; hooks.float('hero', `-${def.selfDmg}`, 'hurt'); }
  if (def.block) { C.heroBlock += def.block; hooks.float('hero', `+${def.block} Block`, 'blk'); hooks.sfx.block(); }
  if (def.str) C.heroStr += def.str;
  if (def.thorns) C.thorns += def.thorns;
  if (def.retainBlock) C.retainBlock = true;
  if (def.heal) { G.hp = Math.min(G.maxHp, G.hp + def.heal); hooks.float('hero', `+${def.heal}`, 'heal'); }
  if (def.energy) C.energy += def.energy;
  if (def.gold) { G.gold += def.gold; hooks.sfx.gold(); }
  for (const t of targets) {
    if (def.dmg) {
      const hits = def.hits || 1;
      for (let h = 0; h < hits && t.hp > 0; h++) {
        let raw = def.dmg + C.heroStr;
        if (C.heroWeak > 0) raw = Math.floor(raw * 0.75);
        hurtEnemy(G, C, t, Math.max(0, raw), hooks);
      }
    }
    if (t.hp > 0) {
      if (def.poison) t.poison += def.poison;
      if (def.vuln) t.vuln += def.vuln;
      if (def.weak) t.weak += def.weak;
    }
  }
  if (def.draw) { drawCards(G, C, def.draw, rng); hooks.sfx.draw(); }
  if (def.exhaust || def.type === 'power') C.exhausted.push(inst);
  else C.discard.push(inst);
  return true;
}
export function endPlayerTurn(G, C, rng, hooks) {
  C.discard.push(...C.hand);
  C.hand = [];
  C.selected = -1;
  for (const e of C.enemies) {
    if (e.hp <= 0 || G.hp <= 0) continue;
    if (e.poison > 0) {
      e.hp -= e.poison;
      hooks.float(e, `-${e.poison} poison`, 'heal');
      hooks.log(`${e.name} takes ${e.poison} poison.`);
      e.poison = Math.max(0, e.poison - 1);
      if (e.hp <= 0) continue;
    }
    e.block = 0;
    const intent = currentIntent(e);
    e.intentIdx++;
    if (intent.kind === 'atk') {
      const hits = intent.hits || 1;
      for (let h = 0; h < hits && G.hp > 0 && e.hp > 0; h++) {
        hurtHero(G, C, intent.dmg + e.str, hooks, e);
      }
      if (intent.poison) hooks.log(`${e.name} spits ink — you feel sluggish.`);
      hooks.log(`${e.name} attacks for ${intent.dmg + e.str}${hits > 1 ? ` × ${hits}` : ''}.`);
    } else if (intent.kind === 'block') {
      e.block += intent.amt;
      hooks.log(`${e.name} guards (+${intent.amt} Block).`);
    } else if (intent.kind === 'buff') {
      e.str += intent.str;
      hooks.log(`${e.name} gathers power (+${intent.str} Strength).`);
    } else {
      if (intent.weak) C.heroWeak += intent.weak;
      if (intent.vuln) C.heroVuln += intent.vuln;
      hooks.log(`${e.name} curses you.`);
    }
    if (e.vuln > 0) e.vuln--;
    if (e.weak > 0) e.weak--;
  }
  if (C.heroWeak > 0) C.heroWeak--;
  if (C.heroVuln > 0) C.heroVuln--;
  C.turn++;
  C.energy = C.maxEnergy;
  if (!C.retainBlock) C.heroBlock = 0;
  drawCards(G, C, 5, rng);
  hooks.sfx.turn();
}
export function combatWon(C) { return C.enemies.every((e) => e.hp <= 0); }
export function combatGold(C, G, rng) {
  let gold = 0;
  for (const e of C.enemies) gold += e.gold[0] + Math.floor(rng() * (e.gold[1] - e.gold[0] + 1));
  if (G.relics.includes('deep_pockets')) gold = Math.round(gold * 1.5);
  return gold;
}
