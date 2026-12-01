// Connected world builder. The lobby, shop and Lodge are merged into one
// collision/render scene. Monster mode remains a separate arena.
import { lobby } from './lobby.js';
import { shop } from './shop.js';
import { lodge } from './lodge.js';
import { area } from './kit.js';
import { critter } from './characters.js';
export { INFO_PAGES, settingsLines } from './lobby.js';
export { critter, handParts, ITEMS } from './characters.js';

export const LEVELS = [
  { id: 'warehouse', name: '1 · Warehouse Run', hint: 'Cross the cargo yard and reach the green checkpoint.' },
  { id: 'lodge', name: '2 · Lodge Climb', hint: 'Climb the balcony and reach the upper landing.' },
  { id: 'forest', name: '3 · Moonlit Forest', hint: 'Navigate the trees and reach the lantern shrine.' },
];

function movePart(p, dx, dz) {
  if (p.min && p.max) { p.min[0] += dx; p.max[0] += dx; p.min[2] += dz; p.max[2] += dz; }
  else if (p.type === 'ball' && p.c) { p.c[0] += dx; p.c[2] += dz; }
  else if (p.type === 'cyl' && p.a && p.b) { p.a[0] += dx; p.a[2] += dz; p.b[0] += dx; p.b[2] += dz; }
  return p;
}
function mergeWorld(settings, look) {
  const parts = [
    [lobby(settings), 0, 0],
    [shop(settings, look), 0, -20],
    [lodge(), -22.2, -37.5],
  ];
  const world = { name: 'The Connected Lodge', spawn: [0, 1.3, 5], yaw: 0, background: '#25262a', ambient: 0.4,
    boxes: [], shapes: [], lamps: [], signs: [], buttons: [], displays: [], triggers: [], pages: {}, safeZones: [], levelZones: [], monsters: [] };
  for (const [src, dx, dz] of parts) {
    world.boxes.push(...src.boxes.map(b => movePart({ ...b, min: b.min.slice(), max: b.max.slice() }, dx, dz)));
    world.shapes.push(...src.shapes.map(s => movePart({ ...s, ...(s.c ? { c: s.c.slice() } : {}), ...(s.a ? { a: s.a.slice() } : {}), ...(s.b ? { b: s.b.slice() } : {}), ...(s.min ? { min: s.min.slice(), max: s.max.slice() } : {}) }, dx, dz)));
    world.lamps.push(...src.lamps.map(l => ({ ...l, pos: [l.pos[0] + dx, l.pos[1], l.pos[2] + dz] })));
    world.signs.push(...src.signs.map(s => ({ ...s, x: s.x + dx, z: s.z + dz })));
    world.buttons.push(...src.buttons.filter(b => b.action?.type !== 'go').map(b => ({ ...b, pos: [b.pos[0] + dx, b.pos[1], b.pos[2] + dz] })));
    world.displays.push(...src.displays.map(d => ({ ...d, pos: [d.pos[0] + dx, d.pos[1], d.pos[2] + dz], parts: d.parts.map(p => movePart({ ...p, ...(p.c ? { c: p.c.slice() } : {}), ...(p.a ? { a: p.a.slice() } : {}), ...(p.b ? { b: p.b.slice() } : {}), ...(p.min ? { min: p.min.slice(), max: p.max.slice() } : {}) }, dx, dz)) })));
    if (src.pages) Object.assign(world.pages, src.pages);
  }
  // Physical corridor through the east shop doorway into the forest extension.
  world.boxes.push({ min: [11.8, -0.5, -23.1], max: [27.5, 0, -16.9], color: '#4b5044', solid: true, shadow: true });
  // A clearly marked safe lobby zone: monsters are not allowed to enter it.
  world.safeZones.push({ min: [-8, -1, -6], max: [8, 4, 8], name: 'SAFE ZONE' });
  // Three real checkpoint regions in the continuous map.
  world.levelZones.push(
    { id: 'warehouse', name: LEVELS[0].name, min: [-29.5, -1, -23.5], max: [-12.5, 3, -10.5], goal: [-20, 0.15, -17] },
    { id: 'lodge', name: LEVELS[1].name, min: [-34.5, -1, -51.5], max: [-10, 8, -24], goal: [-22, 3.1, -47] },
    { id: 'forest', name: LEVELS[2].name, min: [26, -1, -38], max: [58, 8, -8], goal: [53, 0.1, -23] },
  );
  for (const [i, z] of world.levelZones.entries()) {
    const [gx, gy, gz] = z.goal;
    world.boxes.push({ min: [gx - 1.1, gy, gz - 1.1], max: [gx + 1.1, gy + 0.08, gz + 1.1], color: ['#75d7a2', '#e3bd58', '#9bcfff'][i], solid: false, shadow: false, glow: true });
    world.signs.push({ x: gx, y: gy + 2.1, z: gz - 1.25, yaw: 0, w: 2.6, h: 0.55, lines: [`LEVEL ${i + 1} CHECKPOINT`, 'STEP ON THE GLOWING PAD'], bg: '#111820', fg: '#e7f6ff' });
  }
  // Moonlit Forest extension, physically attached to the shop's east side.
  const f = area('Moonlit Forest', [32, 1.3, -22], '#101a20', 0.32);
  f.box(42, -0.5, -23, 34, 0.5, 32, '#354b35', { grain: 0.18 });
  f.box(42, 5.8, -23, 34, 0.3, 32, '#17231d', { shadow: false });
  for (let i = 0; i < 22; i++) {
    const x = 28 + ((i * 17) % 29), z = -37 + ((i * 11) % 28), h = 3.8 + (i % 5) * 0.55;
    f.cyl([x, 0, z], [x, h, z], 0.18 + (i % 3) * 0.04, 0.12, '#493b2a');
    f.ball(x, h + 0.6, z, 1.1 + (i % 3) * 0.25, 1.25, 1.05, i % 2 ? '#315b3c' : '#426c42');
    f.solid(x, 0, z, 0.45, h, 0.45);
  }
  for (let i = 0; i < 9; i++) f.box(30 + i * 3, 0, -11 - (i % 3) * 2, 1.1, 0.35 + (i % 2) * 0.25, 1.1, '#6b6045');
  // Glowing mushrooms and tiny lanterns make the forest path easier to read.
  for (let i = 0; i < 14; i++) {
    const x = 28 + ((i * 9) % 30), z = -35 + ((i * 13) % 25);
    const tint = i % 3 === 0 ? '#f19acb' : (i % 3 === 1 ? '#80e8d7' : '#b4c6ff');
    f.cyl([x, 0.02, z], [x, 0.24, z], 0.065, 0.045, '#d5c7a7');
    f.ball(x, 0.27, z, 0.18, 0.10, 0.18, tint, { glow: true, seg: 9 });
    f.ball(x, 0.34, z, 0.055, 0.025, 0.055, '#fff4d6', { glow: true, seg: 8 });
  }
  for (let i = 0; i < 6; i++) {
    const x = 31 + i * 4.2, z = -18 - (i % 2) * 5;
    f.cyl([x, 2.2, z], [x, 3.3, z], 0.025, 0.025, '#343a43');
    f.ball(x, 2.05, z, 0.14, 0.19, 0.14, '#9be9ff', { glow: true, seg: 9 });
    f.lamp(x, 2.05, z, 0.55, 5.5, '#86dcff');
  }
  f.lamp(53, 3.4, -23, 1.1, 13, '#a8d8ff');
  f.cyl([53, 0, -23], [53, 1.1, -23], 1.1, 0.9, '#4d5b48', { seg: 8 });
  f.cyl([53, 1.1, -23], [53, 1.2, -23], 0.95, 0.95, '#d8c477', { glow: true, seg: 8 });
  f.sign(53, 2.5, -25, 0, 3.2, 0.8, ['FOREST CHECKPOINT', 'LEVEL 3'], { fg: '#cce9ff' });
  world.boxes.push(...f.boxes); world.shapes.push(...f.shapes); world.lamps.push(...f.lamps); world.signs.push(...f.signs);
  // Add a creature to the Lodge wing. It patrols only outside the safe zone.
  world.monsters.push({ pos: [-22.2, 0, -43], color: '#9aa6ac', speed: 1.55, name: 'Pale Stalker' });
  // Safe-zone floor markers and signage.
  world.boxes.push({ min: [-7.8, 0.005, -5.8], max: [7.8, 0.025, 7.8], color: '#244b4a', solid: false, shadow: false, glow: true });
  world.signs.push({ x: 0, y: 2.7, z: 7.7, yaw: Math.PI, w: 3.5, h: 0.65, lines: ['SAFE ZONE', 'MONSTERS CANNOT ENTER'], bg: '#123a38', fg: '#8dfff0' });
  return world;
}

function monsterArena(settings) {
  const a = area('Monster Mode Arena', [0, 1.3, 10], '#101319', 0.28);
  a.safeZones = []; a.monsters = [];
  a.box(0, -0.5, 0, 46, 0.5, 46, '#34383b');
  for (const x of [-23, 23]) a.box(x, 0, 0, 0.5, 6, 46, '#252a30');
  for (const z of [-23, 23]) a.box(0, 0, z, 46, 6, 0.5, '#252a30');
  for (let i = 0; i < 14; i++) { const x = -17 + (i * 13) % 34, z = -17 + (i * 7) % 34; a.box(x, 0, z, 2, 2 + (i % 3), 2, '#555b60'); }
  a.sign(0, 4, -21.5, 0, 5, 1, ['MONSTER MODE', 'CHASE · ESCAPE · SURVIVE'], { fg: '#ff9c86' });
  a.sign(0, 2.8, 20.5, Math.PI, 3, 0.7, ['RETURN TO THE LODGE'], { fg: '#9dff9a' });
  a.button(0, 1.0, 20.2, Math.PI, 'EXIT ARENA', { type: 'go', area: 'world' }, '#4fd06a', 1.0, 0.3);
  a.safeZones.push({ min: [-5, -1, 7], max: [5, 4, 17], name: 'SAFE START' });
  a.monsters.push({ pos: [0, 0, -12], color: '#9aa6ac', speed: 2.2, name: 'Arena Stalker' });
  return a;
}

export function buildArea(id, settings, look) {
  if (id === 'world' || id === 'lobby') return mergeWorld(settings, look);
  if (id === 'monster') return monsterArena(settings);
  if (id === 'shop') return shop(settings, look);
  if (id === 'lodge') return lodge();
  return lobby(settings);
}
