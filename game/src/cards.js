// Emberfall Archive — the card library. Every card is an original verse,
// ward or rite of the Archivist. Effects are plain data; combat.js reads them.
// Fields: dmg, hits, block, draw, energy, poison, vuln, weak, str, heal,
// aoe (hits all), exhaust, selfDmg, gold, retainBlock, thorns.
export const CARDS = {
  // ---- starting deck ----
  ember_spark: { name: 'Ember Spark', cost: 1, type: 'attack', rarity: 'starter', icon: '✦', dmg: 6, text: 'Deal 6 damage.' },
  paper_ward: { name: 'Paper Ward', cost: 1, type: 'skill', rarity: 'starter', icon: '▣', block: 5, text: 'Gain 5 Block.' },
  ink_lash: { name: 'Ink Lash', cost: 1, type: 'attack', rarity: 'starter', icon: '∿', dmg: 4, weak: 1, text: 'Deal 4 damage. Apply 1 Weak.' },
  marginalia: { name: 'Marginalia', cost: 0, type: 'skill', rarity: 'starter', icon: '✎', draw: 1, text: 'Draw 1 card.' },
  // ---- common attacks ----
  cinder_arc: { name: 'Cinder Arc', cost: 1, type: 'attack', rarity: 'common', icon: '◠', dmg: 8, text: 'Deal 8 damage.' },
  twin_quills: { name: 'Twin Quills', cost: 1, type: 'attack', rarity: 'common', icon: '⚔', dmg: 4, hits: 2, text: 'Deal 4 damage twice.' },
  soot_bomb: { name: 'Soot Bomb', cost: 1, type: 'attack', rarity: 'common', icon: '●', dmg: 5, aoe: true, text: 'Deal 5 damage to ALL enemies.' },
  venom_footnote: { name: 'Venom Footnote', cost: 1, type: 'attack', rarity: 'common', icon: '☠', dmg: 3, poison: 3, text: 'Deal 3 damage. Apply 3 Poison.' },
  heavy_tome: { name: 'Heavy Tome', cost: 2, type: 'attack', rarity: 'common', icon: '▤', dmg: 14, text: 'Deal 14 damage.' },
  glass_dagger: { name: 'Glass Dagger', cost: 0, type: 'attack', rarity: 'common', icon: '†', dmg: 4, text: 'Deal 4 damage.' },
  scorch_mark: { name: 'Scorch Mark', cost: 1, type: 'attack', rarity: 'common', icon: '♨', dmg: 6, vuln: 2, text: 'Deal 6 damage. Apply 2 Vulnerable.' },
  // ---- common skills ----
  wax_seal: { name: 'Wax Seal', cost: 1, type: 'skill', rarity: 'common', icon: '◉', block: 8, text: 'Gain 8 Block.' },
  dust_shroud: { name: 'Dust Shroud', cost: 1, type: 'skill', rarity: 'common', icon: '≋', block: 6, weak: 1, aoe: true, text: 'Gain 6 Block. ALL enemies gain 1 Weak.' },
  quick_index: { name: 'Quick Index', cost: 1, type: 'skill', rarity: 'common', icon: '☰', draw: 2, text: 'Draw 2 cards.' },
  candlelight: { name: 'Candlelight', cost: 0, type: 'skill', rarity: 'common', icon: '♱', energy: 1, exhaust: true, text: 'Gain 1 Energy. Exhaust.' },
  binding_thread: { name: 'Binding Thread', cost: 1, type: 'skill', rarity: 'common', icon: '⌘', block: 4, draw: 1, text: 'Gain 4 Block. Draw 1 card.' },
  second_wind: { name: 'Second Wind', cost: 1, type: 'skill', rarity: 'common', icon: '↻', heal: 4, exhaust: true, text: 'Heal 4 HP. Exhaust.' },
  // ---- uncommon ----
  firestorm_page: { name: 'Firestorm Page', cost: 2, type: 'attack', rarity: 'uncommon', icon: '♜', dmg: 9, aoe: true, text: 'Deal 9 damage to ALL enemies.' },
  needle_rain: { name: 'Needle Rain', cost: 1, type: 'attack', rarity: 'uncommon', icon: '☂', dmg: 2, hits: 4, text: 'Deal 2 damage 4 times.' },
  plague_verse: { name: 'Plague Verse', cost: 1, type: 'skill', rarity: 'uncommon', icon: '☣', poison: 5, text: 'Apply 5 Poison.' },
  iron_margin: { name: 'Iron Margin', cost: 2, type: 'skill', rarity: 'uncommon', icon: '⬢', block: 14, text: 'Gain 14 Block.' },
  blood_ink: { name: 'Blood Ink', cost: 0, type: 'skill', rarity: 'uncommon', icon: '♦', selfDmg: 3, energy: 2, exhaust: true, text: 'Lose 3 HP. Gain 2 Energy. Exhaust.' },
  deep_study: { name: 'Deep Study', cost: 1, type: 'skill', rarity: 'uncommon', icon: '◎', draw: 3, text: 'Draw 3 cards.' },
  rending_chapter: { name: 'Rending Chapter', cost: 2, type: 'attack', rarity: 'uncommon', icon: '✂', dmg: 11, vuln: 2, text: 'Deal 11 damage. Apply 2 Vulnerable.' },
  ember_heart: { name: 'Ember Heart', cost: 1, type: 'power', rarity: 'uncommon', icon: '♥', str: 2, text: 'Gain 2 Strength for this combat.' },
  thorn_binding: { name: 'Thorn Binding', cost: 1, type: 'power', rarity: 'uncommon', icon: '✿', thorns: 3, text: 'Whenever an enemy hits you, it takes 3 damage.' },
  gilded_verse: { name: 'Gilded Verse', cost: 1, type: 'attack', rarity: 'uncommon', icon: '♛', dmg: 7, gold: 12, text: 'Deal 7 damage. Gain 12 gold.' },
  // ---- rare ----
  apocalypse_folio: { name: 'Apocalypse Folio', cost: 3, type: 'attack', rarity: 'rare', icon: '☀', dmg: 24, aoe: true, exhaust: true, text: 'Deal 24 damage to ALL enemies. Exhaust.' },
  phoenix_rewrite: { name: 'Phoenix Rewrite', cost: 2, type: 'skill', rarity: 'rare', icon: '♞', heal: 14, draw: 2, exhaust: true, text: 'Heal 14 HP. Draw 2 cards. Exhaust.' },
  living_archive: { name: 'Living Archive', cost: 2, type: 'power', rarity: 'rare', icon: '♝', str: 3, block: 8, text: 'Gain 3 Strength and 8 Block.' },
  time_margin: { name: 'Time Margin', cost: 0, type: 'skill', rarity: 'rare', icon: '◷', energy: 2, draw: 2, exhaust: true, text: 'Gain 2 Energy. Draw 2 cards. Exhaust.' },
  final_sentence: { name: 'Final Sentence', cost: 2, type: 'attack', rarity: 'rare', icon: '§', dmg: 18, poison: 4, text: 'Deal 18 damage. Apply 4 Poison.' },
  unburnable: { name: 'Unburnable', cost: 2, type: 'power', rarity: 'rare', icon: '⬣', block: 10, retainBlock: true, text: 'Gain 10 Block. Your Block no longer expires.' },
  chorus_of_ash: { name: 'Chorus of Ash', cost: 1, type: 'attack', rarity: 'rare', icon: '♫', dmg: 3, hits: 3, aoe: false, text: 'Deal 3 damage 3 times.' },
};
export const STARTER_DECK = [
  'ember_spark', 'ember_spark', 'ember_spark', 'ember_spark',
  'paper_ward', 'paper_ward', 'paper_ward', 'paper_ward',
  'ink_lash', 'marginalia',
];
export function cardDef(instance) {
  const base = CARDS[instance.id];
  if (!instance.up) return { ...base, id: instance.id, up: false };
  const d = { ...base, id: instance.id, up: true, name: base.name + '+' };
  if (d.dmg) d.dmg += 3;
  if (d.block) d.block += 3;
  if (d.poison) d.poison += 2;
  if (d.heal) d.heal += 4;
  if (d.draw && d.type === 'skill' && !d.energy) d.draw += 1;
  if (d.cost > 1 && !d.dmg) d.cost -= 1;
  d.text = describeCard(d);
  return d;
}
export function describeCard(d) {
  const parts = [];
  if (d.selfDmg) parts.push(`Lose ${d.selfDmg} HP.`);
  if (d.dmg) parts.push(`Deal ${d.dmg} damage${d.hits > 1 ? ` ${d.hits} times` : ''}${d.aoe ? ' to ALL enemies' : ''}.`);
  if (d.block) parts.push(`Gain ${d.block} Block.`);
  if (d.poison) parts.push(`Apply ${d.poison} Poison.`);
  if (d.vuln) parts.push(`Apply ${d.vuln} Vulnerable.`);
  if (d.weak) parts.push(`Apply ${d.weak} Weak${d.aoe && !d.dmg ? ' to ALL enemies' : ''}.`);
  if (d.str) parts.push(`Gain ${d.str} Strength.`);
  if (d.thorns) parts.push(`Gain ${d.thorns} Thorns.`);
  if (d.heal) parts.push(`Heal ${d.heal} HP.`);
  if (d.energy) parts.push(`Gain ${d.energy} Energy.`);
  if (d.draw) parts.push(`Draw ${d.draw} card${d.draw > 1 ? 's' : ''}.`);
  if (d.gold) parts.push(`Gain ${d.gold} gold.`);
  if (d.retainBlock) parts.push('Block no longer expires.');
  if (d.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}
export function rewardPool(rng, elite) {
  const ids = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
  const picks = [];
  while (picks.length < 3) {
    const roll = rng();
    const want = roll < (elite ? 0.22 : 0.08) ? 'rare' : roll < 0.45 ? 'uncommon' : 'common';
    const pool = ids.filter((id) => CARDS[id].rarity === want && !picks.includes(id));
    picks.push(pool[Math.floor(rng() * pool.length)]);
  }
  return picks;
}
