// Emberfall Archive — the things that nest in the burning stacks.
// Each enemy cycles a telegraphed intent pattern: the player always sees
// the next move (attack / block / buff / debuff) before it happens.
// Intent kinds: atk {dmg,hits}, block {amt}, buff {str}, hex {weak|vuln},
// summon is handled by the boss pattern flag.
export const ENEMIES = {
  ash_moth: { name: 'Ash Moth', hp: 22, hue: '#c9a86a', shape: 'moth', gold: [8, 14],
    pattern: [{ kind: 'atk', dmg: 6 }, { kind: 'atk', dmg: 4, hits: 2 }, { kind: 'block', amt: 6 }] },
  soot_imp: { name: 'Soot Imp', hp: 26, hue: '#ff7a3c', shape: 'imp', gold: [9, 15],
    pattern: [{ kind: 'atk', dmg: 7 }, { kind: 'hex', weak: 1 }, { kind: 'atk', dmg: 9 }] },
  page_wraith: { name: 'Page Wraith', hp: 30, hue: '#b8c7e8', shape: 'wraith', gold: [10, 17],
    pattern: [{ kind: 'atk', dmg: 8 }, { kind: 'block', amt: 9 }, { kind: 'atk', dmg: 5, hits: 2 }] },
  ink_serpent: { name: 'Ink Serpent', hp: 34, hue: '#3ec6b8', shape: 'serpent', gold: [11, 18],
    pattern: [{ kind: 'atk', dmg: 6, poison: 2 }, { kind: 'atk', dmg: 10 }, { kind: 'buff', str: 2 }] },
  candle_golem: { name: 'Candle Golem', hp: 44, hue: '#e8b34b', shape: 'golem', gold: [13, 20],
    pattern: [{ kind: 'block', amt: 12 }, { kind: 'atk', dmg: 12 }, { kind: 'atk', dmg: 7, hits: 2 }] },
  shelf_spider: { name: 'Shelf Spider', hp: 28, hue: '#9b7bff', shape: 'spider', gold: [10, 16],
    pattern: [{ kind: 'hex', vuln: 2 }, { kind: 'atk', dmg: 9 }, { kind: 'atk', dmg: 4, hits: 3 }] },
  dust_knight: { name: 'Dust Knight', hp: 52, hue: '#d8d3c3', shape: 'knight', gold: [16, 24],
    pattern: [{ kind: 'atk', dmg: 11 }, { kind: 'block', amt: 14 }, { kind: 'buff', str: 3 }, { kind: 'atk', dmg: 8, hits: 2 }] },
  bell_ringer: { name: 'Bell Ringer', hp: 38, hue: '#f0d48a', shape: 'ringer', gold: [14, 21],
    pattern: [{ kind: 'buff', str: 2 }, { kind: 'atk', dmg: 13 }, { kind: 'hex', weak: 2 }] },
  // elites
  index_warden: { name: 'The Index Warden', hp: 78, hue: '#e5484d', shape: 'warden', gold: [30, 42], elite: true,
    pattern: [{ kind: 'atk', dmg: 13 }, { kind: 'block', amt: 16 }, { kind: 'atk', dmg: 7, hits: 3 }, { kind: 'buff', str: 2 }] },
  pyre_matron: { name: 'Pyre Matron', hp: 88, hue: '#ff5a3c', shape: 'matron', gold: [34, 48], elite: true,
    pattern: [{ kind: 'hex', vuln: 2 }, { kind: 'atk', dmg: 16 }, { kind: 'atk', dmg: 9, hits: 2 }, { kind: 'block', amt: 18 }] },
  // the run-ender
  first_burner: { name: 'Vexal, the First Burner', hp: 150, hue: '#ff3c5a', shape: 'boss', gold: [90, 90], boss: true,
    pattern: [
      { kind: 'atk', dmg: 14 }, { kind: 'buff', str: 2 }, { kind: 'atk', dmg: 8, hits: 3 },
      { kind: 'block', amt: 22 }, { kind: 'hex', vuln: 2, weak: 1 }, { kind: 'atk', dmg: 22 },
    ] },
};
export const NORMAL_POOL = ['ash_moth', 'soot_imp', 'page_wraith', 'ink_serpent', 'shelf_spider', 'candle_golem', 'bell_ringer', 'dust_knight'];
export const ELITE_POOL = ['index_warden', 'pyre_matron'];
export const RELICS = {
  brass_bookmark: { name: 'Brass Bookmark', icon: '⚑', text: 'Start each combat with 6 Block.', startBlock: 6 },
  everlit_candle: { name: 'Everlit Candle', icon: '♱', text: '+1 Energy on your first turn of each combat.', firstEnergy: 1 },
  iron_quill: { name: 'Iron Quill', icon: '†', text: 'Start each combat with 1 Strength.', startStr: 1 },
  phoenix_feather: { name: 'Phoenix Feather', icon: '♞', text: 'Heal 6 HP after every combat.', healAfter: 6 },
  deep_pockets: { name: 'Deep Pockets', icon: '◉', text: 'Enemies drop 50% more gold.', goldBonus: 0.5 },
  glass_eye: { name: 'Glass Eye', icon: '◎', text: 'Draw 1 extra card on your first turn.', firstDraw: 1 },
  wax_heart: { name: 'Wax Heart', icon: '♥', text: '+12 Max HP, heal 12 now.', maxHp: 12 },
  thorn_crown: { name: 'Thorn Crown', icon: '✿', text: 'Start each combat with 2 Thorns.', startThorns: 2 },
};
export function intentLabel(intent, str) {
  if (intent.kind === 'atk') {
    const d = intent.dmg + (str || 0);
    return { icon: '⚔', main: intent.hits > 1 ? `${d} × ${intent.hits}` : `${d}`, sub: 'Attacking' };
  }
  if (intent.kind === 'block') return { icon: '▣', main: `${intent.amt}`, sub: 'Guarding' };
  if (intent.kind === 'buff') return { icon: '↑', main: `+${intent.str} Str`, sub: 'Gathering power' };
  return { icon: '☾', main: intent.vuln ? `${intent.vuln} Vuln` : `${intent.weak} Weak`, sub: 'Cursing you' };
}
