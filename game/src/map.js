// Emberfall Archive — the branching map of the burning stacks.
// 8 floors of rooms, then the boss chamber that ends the run.
// Room kinds: fight, elite, rest, treasure, event, boss.
export const ROOM_META = {
  fight: { icon: '⚔', label: 'Fight' },
  elite: { icon: '♜', label: 'Elite' },
  rest: { icon: '♨', label: 'Rest' },
  treasure: { icon: '♛', label: 'Treasure' },
  event: { icon: '?', label: 'Mystery' },
  boss: { icon: '☠', label: 'Vexal' },
};
const FLOOR_PLAN = [
  ['fight', 'fight', 'fight'],
  ['fight', 'event', 'fight', 'treasure'],
  ['fight', 'elite', 'rest', 'fight'],
  ['event', 'fight', 'fight', 'rest'],
  ['elite', 'fight', 'treasure', 'fight'],
  ['fight', 'rest', 'elite', 'event'],
  ['fight', 'fight', 'rest', 'elite'],
  ['rest', 'treasure', 'rest'],
];
export function buildMap(rng) {
  const floors = FLOOR_PLAN.map((kinds, f) => {
    const shuffled = [...kinds].sort(() => rng() - 0.5);
    return shuffled.map((kind, i) => ({
      id: `f${f}n${i}`, floor: f, kind,
      x: (i + 1) / (shuffled.length + 1) + (rng() - 0.5) * 0.05,
      y: f / 8, next: [], done: false,
    }));
  });
  const boss = { id: 'boss', floor: 8, kind: 'boss', x: 0.5, y: 1, next: [], done: false };
  for (let f = 0; f < floors.length; f++) {
    const cur = floors[f];
    const nxt = f + 1 < floors.length ? floors[f + 1] : [boss];
    cur.forEach((node, i) => {
      // each room leads to the 1-2 nearest rooms on the next floor
      const sorted = [...nxt].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next = sorted.slice(0, i % 2 === 0 ? 2 : 1).map((n) => n.id);
    });
    // guarantee every next-floor room is reachable from somewhere
    nxt.forEach((target) => {
      if (!cur.some((n) => n.next.includes(target.id))) {
        const nearest = [...cur].sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    });
  }
  return { floors, boss, nodes: [...floors.flat(), boss] };
}
export function nodeById(map, id) { return map.nodes.find((n) => n.id === id); }
