// The cosmetic shop: pedestals, limited alcove, fitting room and bundle room.
import { area, wall, shade } from './kit.js';
import { critter, place, ITEMS } from './characters.js';
import { PLAYER_COLORS } from './config.js';

const UPPER = '#8b8984', LOWER = '#55565a', TRIM = '#f09a22', DARK = '#26272b', GOLD = '#c89a2c', FLOOR = '#9a978f';
const H = 4.8;

export function shop(settings, look = {}) {
  const a = area('Cosmetic Shop', [0, 1.3, 10], '#141416', 0.34);
  a.box(0, -0.5, -3, 46, 0.5, 31, FLOOR, { grain: 0.14 });
  a.box(0, H, -3, 46, 0.4, 31, '#6f6d68', { grain: 0.12 });
  const w = (axis, fixed, from, to, openings = []) => {
    wall(a, axis, fixed, from, to, H, UPPER, openings);
    // darker lower half with a glowing orange line, on both faces
    for (const face of [-0.22, 0.22]) {
      let at = from;
      for (const [s, e] of [...openings, [to, to]]) {
        if (s - at > 0.05) {
          const c = (s + at) / 2;
          for (const [y, h, col, o, t] of [[0, 1.55, LOWER, face, 0.05], [1.55, 0.035, TRIM, face * 1.1, 0.04]]) {
            const opts = { glow: col === TRIM, grain: 0.1 };
            if (axis === 'x') a.deco(c, y, fixed + o, s - at, h, t, col, opts); else a.deco(fixed + o, y, c, t, h, s - at, col, opts);
          }
        }
        at = e;
      }
    }
  };
  w('x', 12, -13, 13);
  w('x', -13, -13, 13, [[-3.2, 3.2, 3.6]]);
  w('z', -13, -13, 12, [[-3, 3, 3.5]]);
  w('z', 13, -13, 12, [[-3, 3, 3.5]]);

  // door frames with trim and gold lettering
  const frame = (x, z, yaw, width, h, title) => {
    const side = Math.abs(Math.sin(yaw)) > 0.5, n = [Math.round(Math.sin(yaw)), Math.round(Math.cos(yaw))];
    const bar = (off, y, bw, bh, col, o = 0.27, glow = false) => a.deco(x + (side ? n[0] * o : off), y, z + (side ? off : n[1] * o), side ? 0.1 : bw, bh, side ? bw : 0.1, col, { glow });
    bar(0, h, width + 0.6, 0.3, DARK); bar(0, h - 0.02, width, 0.04, TRIM, 0.33, true);
    for (const s of [-1, 1]) { bar(s * (width / 2 + 0.15), 0, 0.3, h, DARK); bar(s * (width / 2), 0, 0.04, h, TRIM, 0.33, true); }
    if (title) a.sign(x + n[0] * 0.36, h + 0.62, z + n[1] * 0.36, yaw, 2.8, 0.6, [title], { bg: null, fg: '#ffae2b' });
  };
  frame(0, -13, 0, 6.4, 3.6, 'LIMITED');
  frame(-13, 0, Math.PI / 2, 6, 3.5, 'FITTING');
  frame(13, 0, -Math.PI / 2, 6, 3.5, 'BUNDLES');

  // black carpet runners with gold edges
  const runner = (x, z, rw, rd) => {
    a.deco(x, 0.002, z, rw + 0.22, 0.006, rd + 0.22, GOLD);
    a.deco(x, 0.004, z, rw, 0.008, rd, '#1c1a19', { grain: 0.1 });
  };
  runner(0, -4.6, 2, 16.4);
  for (const x of [-6.2, 6.2]) runner(x, -6.5, 1.3, 11.5);
  for (let i = 0; i < 12; i++) a.deco(-1.32 + i * 0.24, 0.02, 11, 0.24, 0.006, 0.9, i % 2 ? '#17181a' : '#eab924');

  for (const x of [-9.5, 0, 9.5]) for (const z of [-9.5, -3, 8]) a.octa(x, H, z, x ? 0.5 : 0.42);
  for (const x of [-4.8, 4.8]) for (const z of [-7, 0, 6.5]) a.panel(x, H, z, 0.36, 7);

  // eight-sided pedestal with gold rim
  const pedestal = (x, z) => {
    a.solid(x, 0, z, 0.9, 0.92, 0.9);
    a.cyl([x, 0, z], [x, 0.1, z], 0.46, 0.42, '#202125');
    a.cyl([x, 0.1, z], [x, 0.78, z], 0.31, 0.36, '#34353a');
    for (const s of [-0.14, 0.14]) a.deco(x + s, 0.14, z + 0.335, 0.06, 0.55, 0.04, '#141517');
    a.cyl([x, 0.78, z], [x, 0.86, z], 0.5, 0.55, DARK);
    a.cyl([x, 0.86, z], [x, 0.9, z], 0.56, 0.56, GOLD);
    a.cyl([x, 0.9, z], [x, 0.92, z], 0.46, 0.46, '#1c1d20');
  };
  const slots = [];
  for (const z of [-11, -8, -5, -2]) for (const x of [-10.4, -7.8, -3.4, 3.4, 7.8, 10.4]) slots.push([x, z]);
  // front slots first so common hats are near the entrance
  slots.sort((p, q) => q[1] - p[1] || Math.abs(p[0]) - Math.abs(q[0]));
  ITEMS.forEach((item, i) => {
    const [x, z] = slots[i];
    pedestal(x, z);
    a.shapes.push(...place(critter({ color: '#b4b2ac', bust: true, look: { [item.slot]: item.id } }), [x, 0.82, z]));
    a.button(x, 0.68, z + 0.56, 0, [item.label, `${item.price} COINS - BUY`], { type: 'purchase', itemId: item.id, slot: item.slot, look: { [item.slot]: item.id } }, '#16171b', 0.72, 0.3);
  });

  // centre statue: gold crawler on a pile of coins
  a.cyl([0, 0, 3.6], [0, 0.18, 3.6], 1.75, 1.65, DARK, { seg: 8 });
  a.cyl([0, 0.18, 3.6], [0, 0.22, 3.6], 1.68, 1.68, GOLD, { seg: 8 });
  a.cyl([0, 0.22, 3.6], [0, 0.65, 3.6], 1.35, 0.35, '#9b7620', { seg: 10 });
  for (let i = 0; i < 80; i++) {
    const t = (i * 0.618) % 1, ang = i * 2.4, r = 0.3 + 1.25 * t, y = 0.24 + 0.42 * (1 - t);
    a.cyl([Math.cos(ang) * r, y, 3.6 + Math.sin(ang) * r], [Math.cos(ang) * r + 0.02, y + 0.045, 3.6 + Math.sin(ang) * r], 0.11, 0.11, i % 3 ? '#f2c233' : '#ffdf6b', { seg: 7 });
  }
  a.solid(0, 0, 3.6, 2.5, 0.65, 2.5);
  a.displays.push({ pos: [0, 0.6, 3.6], spin: true, yaw: 0, scale: 1.7, parts: critter({ color: '#e8b426', look: { hat: 'cowboy', neck: 'tie' } }) });
  a.lamp(0, 3.1, 5.4, 0.85, 4.5, '#ffd27a');
  a.button(0, 0.75, 5.45, 0, ['GOLD OUTFIT', 'TRY ON'], { type: 'preview', look: { hat: 'cowboy', neck: 'tie' }, color: '#e8b426' }, '#f2c233', 0.9, 0.34);

  // ---- limited alcove (north)
  wall(a, 'x', -18, -4, 4, H, DARK);
  for (const s of [-1, 1]) wall(a, 'z', s * 4, -18, -13, H, DARK);
  a.cyl([0, 0, -16], [0, 0.9, -16], 1.0, 0.75, '#4a4b50', { seg: 8 });
  a.solid(0, 0, -16, 1.4, 0.9, 1.4);
  a.cyl([0, 0.9, -16], [0, 0.95, -16], 0.8, 0.8, GOLD, { seg: 8 });
  a.displays.push({ pos: [0, 0.95, -16], spin: true, yaw: 0, scale: 1.25, parts: critter({ color: '#3f9e45', look: { hat: 'crown', neck: 'chain', back: 'wings' } }) });
  a.button(0, 0.85, -14.9, 0, ['LIMITED: FOREST KING', 'TRY ON'], { type: 'preview', look: { hat: 'crown', neck: 'chain', back: 'wings' }, color: '#3f9e45' }, '#ffe23c', 1.3, 0.36);
  for (const s of [-1, 1]) { a.deco(s * 3.7, 0, -15.5, 0.05, 3.4, 0.05, TRIM, { glow: true }); a.lamp(s * 2, 3.6, -14.6, 0.55, 5, '#ffd8a0'); }
  a.deco(0, 0.002, -15.4, 3.4, 0.006, 4, '#1c1a19'); a.deco(0, 0.001, -15.4, 3.6, 0.006, 4.2, GOLD);

  // ---- fitting room (west): dark dot wall, try-on tube and colour buttons
  wall(a, 'x', -4.5, -22, -13, H, '#121315'); wall(a, 'x', 4.5, -22, -13, H, '#121315'); wall(a, 'z', -22, -4.5, 4.5, H, '#0b0c0e');
  for (let i = 0; i < 30; i++) for (let j = 0; j < 14; j++) {
    if ((i * 7 + j * 13) % 5 < 2) continue;
    a.deco(-21.76, 0.35 + j * 0.3, -4.1 + i * 0.28, 0.03, 0.035, 0.035, (i + j * 3) % 7 ? '#1f6b46' : '#58e89a', { glow: true });
  }
  const tx = -18.2;
  a.cyl([tx, 0, 0], [tx, 0.55, 0], 0.95, 0.85, '#e6e3da', { seg: 14 });
  a.cyl([tx, 0.2, 0], [tx, 0.36, 0], 0.96, 0.94, '#17181a', { seg: 14 });
  a.solid(tx, 0, 0, 1.4, 0.55, 1.4);
  for (const [dx, dz] of [[-0.8, -0.5], [-0.8, 0.5]]) a.cyl([tx + dx, 0.55, dz], [tx + dx, 2.7, dz], 0.04, 0.04, '#4b4e53');
  a.cyl([tx, 2.7, 0], [tx, 2.95, 0], 0.95, 0.8, DARK, { seg: 8 });
  a.cyl([tx, 2.67, 0], [tx, 2.7, 0], 0.7, 0.7, '#fff8ea', { glow: true, seg: 8 });
  a.displays.push({ pos: [tx, 0.55, 0], spin: true, yaw: Math.PI / 2, scale: 1.15, look: true, parts: critter({ color: settings.color, look }) });
  a.lamp(tx + 1.5, 2.6, 0, 0.8, 5);
  a.lamp(-15, 3.8, 0, 0.45, 6);
  a.sign(tx + 1.02, 0.3, 0, Math.PI / 2, 1.1, 0.2, ['TRY ON'], { bg: '#e6e3da', fg: '#111111' });
  PLAYER_COLORS.forEach(([label, color], i) => a.button(-20.2 + i * 1.05, 1.15, -4.22, 0, label, { type: 'color', color }, color, 0.8, 0.42));
  a.button(-16, 1.1, 4.22, Math.PI, 'REMOVE ITEMS', { type: 'clear' }, '#ff8a75', 1.2, 0.36);
  a.sign(-17.5, 2.4, -4.27, 0, 3.6, 0.6, ['PICK YOUR COLOUR'], { fg: '#ffae2b' });
  a.sign(-18.4, 2.2, 4.27, Math.PI, 3.2, 1.0, ['FITTING ROOM', 'Previews are free', 'Buying opens in Stage 3']);

  // ---- bundle room (east)
  wall(a, 'x', -6, 13, 22, H, LOWER); wall(a, 'x', 6, 13, 22, H, LOWER); wall(a, 'z', 22, -6, 6, H, LOWER);
  const bundles = [
    ['GOLD BOSS', 5000, '#e8b426', { hat: 'tophat', neck: 'tie', face: 'shades' }],
    ['SITE CREW', 1800, '#d8552f', { hat: 'hardhat', neck: 'straps' }],
    ['SKY RAIDER', 4200, '#3f8fd8', { hat: 'horns', back: 'jetpack', face: 'patch' }],
  ];
  bundles.forEach(([title, price, color, outfit], i) => {
    const z = -3.4 + i * 3.4, x = 19.4;
    a.cyl([x, 0, z], [x, 0.75, z], 0.95, 0.72, '#3a3b40', { seg: 8 });
    a.cyl([x, 0.75, z], [x, 0.9, z], 0.82, 0.82, '#a9a69d', { seg: 8 });
    a.solid(x, 0, z, 1.35, 0.9, 1.35);
    a.displays.push({ pos: [x, 0.9, z], spin: true, yaw: -Math.PI / 2, scale: 1.05, parts: critter({ color, look: outfit }) });
    a.button(x - 1.05, 0.6, z, -Math.PI / 2, [title, `${price} coins - TRY`], { type: 'preview', look: outfit, color }, '#e8e4da', 0.9, 0.34);
    a.octa(x - 0.6, H, z, 0.45, 5);
  });
  a.lamp(15, 4, 0, 0.5, 7);

  // entrance wall: exit, info and "your look" stage
  a.button(0, 1.15, 11.72, Math.PI, 'BACK TO LOBBY', { type: 'go', area: 'lobby', at: [0, 1.3, -3.6], yaw: Math.PI }, '#4fd06a', 1.5, 0.4);
  a.sign(0, 2.5, 11.76, Math.PI, 3.4, 0.8, ['EXIT', 'Back to the lobby'], { fg: '#9dff9a' });
  a.cyl([5, 0, 8.6], [5, 0.35, 8.6], 0.8, 0.7, '#4a4b50', { seg: 8 });
  a.solid(5, 0, 8.6, 1.2, 0.35, 1.2);
  a.displays.push({ pos: [5, 0.35, 8.6], spin: true, yaw: 0, look: true, parts: critter({ color: settings.color, look }) });
  a.sign(5, 2.15, 8.6, 0, 1.5, 0.38, ['YOUR LOOK'], { fg: '#ffae2b' });
  a.lamp(5, 2.8, 9.8, 0.55, 4);
  a.sign(-6, 2.5, 11.76, Math.PI, 3.2, 1.2, ['HOW IT WORKS', 'Touch a price plate', 'to try an item on']);
  // hanging vines
  for (let i = 0; i < 26; i++) {
    const side = i % 2 ? 1 : -1, z = -12 + (i >> 1) * 1.75;
    if (Math.abs(z) < 3.6) continue;
    const len = 0.6 + (i * 37 % 11) / 10;
    a.deco(side * 12.7, H - len, z, 0.04, len, 0.04, '#2f4426');
    for (let k = 0; k < 5; k++) a.deco(side * 12.66, H - len + k * len / 5, z + (k % 2 ? 0.08 : -0.08), 0.05, 0.09, 0.14, '#41602f');
  }
  return a;
}
