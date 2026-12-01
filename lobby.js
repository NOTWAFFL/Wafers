// The main lobby: spawn room, main hall and the staging warehouse.
import { area, wall, placer, couch, shade } from './kit.js';
import { critter, place, block } from './characters.js';

const WALL = '#cfccc4', FLOOR = '#aaa79f', BEAM = '#22201e', RUST = '#6e4530';

export const INFO_PAGES = [
  ["WHAT'S NEW", 'Page 1 of 3', 'New shop with 22 items', 'Fitting room: try it on', 'The Lodge is in the warehouse'],
  ['HOW TO MOVE', 'Page 2 of 3', 'Push hands on the floor', 'Flick down and back to leap', 'Right stick turns'],
  ['GAME MODES', 'Page 3 of 3', 'Solo practice: OPEN', 'Monster mode: Stage 2', 'Online rooms: Stage 4'],
];

export function settingsLines(s) {
  return ['LODGE-OS  SETTINGS', `Turning: ${s.turnMode}`, `Turn speed: ${s.turnSpeed}`, `Arm length: ${s.armLength.toFixed(2)}`, `Sound: ${s.sound ? 'on' : 'off'}`];
}

function crate(a, x, z, s = 0.8, y = 0) {
  a.box(x, y, z, s, s, s, '#8a5c32', { grain: 0.12 });
  for (const e of [0, s - 0.08]) a.deco(x, y + e, z, s + 0.04, 0.08, s + 0.04, '#5d3c1f');
}
function barrel(a, x, z, color) {
  a.solid(x, 0, z, 0.66, 1.05, 0.66);
  a.cyl([x, 0, z], [x, 1.05, z], 0.36, 0.36, color, { seg: 10 });
  for (const y of [0.22, 0.75]) a.cyl([x, y, z], [x, y + 0.05, z], 0.38, 0.38, shade(color, 0.6), { seg: 10 });
}
function shelf(a, x, z, turn) {
  const p = placer(a, x, 0, z, turn);
  for (const sx of [-1.25, 1.25]) for (const sz of [-0.35, 0.35]) p(sx, 0, sz, 0.09, 2.8, 0.09, '#555b61');
  for (const y of [0.35, 1.45, 2.55]) p(0, y, 0, 2.6, 0.08, 0.8, '#666d73');
  for (const [dx, y, s] of [[-0.75, 0.43, 0.75], [0.15, 0.43, 0.6], [0.75, 1.53, 0.7], [-0.5, 1.53, 0.55]]) {
    p(dx, y, 0, s, s, 0.65, '#8a5c32', { grain: 0.12 });
    p(dx, y + s * 0.45, 0, s + 0.03, 0.07, 0.68, '#5d3c1f');
  }
}
function plant(a, x, z) {
  a.solid(x, 0, z, 0.6, 0.55, 0.6);
  a.cyl([x, 0, z], [x, 0.55, z], 0.24, 0.34, '#777c7e');
  for (const [dx, y, dz, r] of [[0, 0.8, 0, 0.3], [0.16, 0.66, 0.1, 0.2], [-0.15, 0.7, -0.08, 0.22], [0.02, 1.05, 0.02, 0.18]]) a.ball(x + dx, y, z + dz, r, r * 0.85, r, '#47703a');
}
function pipe(a, from, to, r = 0.2, color = RUST) {
  a.cyl(from, to, r, r, color);
  const d = to.map((v, i) => v - from[i]), n = Math.max(2, Math.round(Math.hypot(...d) / 3.5));
  for (let k = 0; k <= n; k++) {
    const p = from.map((v, i) => v + d[i] * k / n), q = from.map((v, i) => v + d[i] * (k / n + 0.02));
    a.cyl(p, q, r * 1.28, r * 1.28, shade(color, 0.7));
  }
}
// black-framed board on a wall
function board(a, x, y, z, yaw, w, h, lines, opts) {
  const nx = Math.round(Math.sin(yaw)), nz = Math.round(Math.cos(yaw));
  a.deco(x, y - h / 2 - 0.1, z, nx ? 0.08 : w + 0.2, h + 0.2, nz ? 0.08 : w + 0.2, '#14161a');
  return a.sign(x + nx * 0.05, y, z + nz * 0.05, yaw, w, h, lines, opts);
}
function sconce(a, x, y, z, dz) {
  a.deco(x, y - 0.22, z + dz * 0.1, 0.22, 0.34, 0.16, '#ffc766', { glow: true });
  a.deco(x, y + 0.12, z + dz * 0.1, 0.3, 0.07, 0.22, '#191715'); a.deco(x, y - 0.28, z + dz * 0.1, 0.3, 0.06, 0.22, '#191715');
  a.lamp(x, y - 0.05, z + dz * 0.5, 0.55, 3.8, '#ffb45a');
}
function hazard(a, x, y, z, w, h, d) { // yellow and black chequered beam
  const along = w > d, len = along ? w : d, n = Math.round(len / 0.28);
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) {
    const t = -len / 2 + (i + 0.5) * len / n;
    a.deco(x + (along ? t : 0), y + j * h / 2, z + (along ? 0 : t), along ? len / n : w, h / 2, along ? d : len / n, (i + j) % 2 ? '#17181a' : '#eab924');
  }
}

export function lobby(settings) {
  const a = area('Lobby', [0, 1.3, 5], '#25262a', 0.4);
  // ---- floors and ceilings
  a.box(-8.2, -0.5, -8, 44.4, 0.5, 33, FLOOR, { grain: 0.16 });
  a.box(-8.2, 5.2, -8, 44.4, 0.4, 33, '#9b988f', { grain: 0.1 });
  // ---- spawn room: x -8..8, z -6..8
  wall(a, 'x', 8, -8, 8, 5.2, WALL);
  wall(a, 'x', -6, -8, 8, 5.2, WALL, [[-1.8, 1.8, 3.1]]);
  wall(a, 'z', 8, -6, 8, 5.2, WALL);
  // dividing wall between spawn room and hall, with two wide openings
  wall(a, 'z', -8, -10, 8, 5.2, WALL, [[-4.5, 0.5, 3.4], [3, 6.5, 3.4]]);
  for (let x = -6; x <= 6; x += 3) a.deco(x, 4.9, 1, 0.24, 0.3, 14, BEAM);
  for (const x of [-4.5, 1.5]) for (const z of [-2.5, 4]) a.panel(x + 0.0, 5.2, z, 0.55, 9);

  // shop entrance: a recess in the north wall with a gold statue glimpsed inside
  a.box(0, 0, -7.75, 4, 3.3, 0.2, '#2b2c30');
  for (const s of [-1, 1]) a.box(s * 1.95, 0, -6.9, 0.3, 3.1, 1.5, '#8d8a83', { grain: 0.1 });
  a.box(0, 3.1, -6.9, 4.2, 0.3, 1.5, '#8d8a83');
  a.deco(0, 0.0, -7.2, 1.3, 0.3, 0.8, '#5a4a1e');
  a.shapes.push(...place(critter({ color: '#e8b426', look: { hat: 'crown' } }), [0, 0.3, -7.2], 0, 1.35));
  a.lamp(0, 2.7, -6.6, 0.8, 3.5, '#ffd27a');
  a.sign(0, 3.95, -5.78, 0, 2.6, 0.9, ['SHOP'], { bg: null, fg: '#fffaf0' });
  for (const s of [-1, 1]) {
    sconce(a, s * 2.7, 2.5, -5.8, 1);
    a.cyl([s * 0.7, 4.75, -5.75], [s * 0.7, 4.55, -5.4], 0.04, 0.16, '#2a2c2e');
    a.lamp(s * 0.7, 4.4, -5.3, 0.5, 2.5);
  }
  a.trigger(0, -6.9, 3.4, 1.2, { type: 'go', area: 'shop' });
  a.button(1.45, 1.0, -5.72, 0, 'ENTER', { type: 'go', area: 'shop' }, '#4fd06a', 0.5, 0.26);

  // "SPAWN" lettering over the wide opening to the hall
  a.sign(-7.78, 4.15, -2, Math.PI / 2, 3.4, 1.0, ['SPAWN'], { bg: null, fg: '#3a3835' });
  sconce(a, -7.8, 2.4, 1.7, 0);
  // welcome board, players board and avatar stand
  board(a, 7.77, 2.2, 0, -Math.PI / 2, 2.6, 1.5, ['WELCOME', 'Straight ahead: SHOP', 'Left: HALL', 'Hall to warehouse: PLAY']);
  board(a, -4.9, 2.2, -5.76, 0, 2.2, 1.3, ['PLAYERS  1', 'You (solo)', 'Online rooms: Stage 4']);
  a.cyl([5.6, 0, -4], [5.6, 0.35, -4], 0.8, 0.7, '#4a4d52', { seg: 8 });
  a.solid(5.6, 0, -4, 1.2, 0.35, 1.2);
  a.displays.push({ pos: [5.6, 0.35, -4], spin: false, yaw: -0.7, mirror: true, look: true, parts: critter({ color: settings.color }) });
  a.sign(5.6, 2.3, -5.77, 0, 1.9, 0.45, ['YOUR AVATAR']);
  couch(a, 5.4, 7.2, 0, '#46545f');
  plant(a, -7.2, 7.2); plant(a, 7.2, 3.6);
  shelf(a, 7.35, -2.9, 3);
  crate(a, -6.8, -5.1); crate(a, -5.9, -5.2, 0.6);

  // ---- main hall: x -30..-8, z -10..8
  wall(a, 'x', 8, -30, -8, 5.2, WALL);
  wall(a, 'x', -10, -30, -8, 5.2, WALL, [[-24, -18, 3.3]]);
  wall(a, 'z', -30, -10, 8, 5.2, WALL);
  for (const x of [-26, -19, -12]) for (const z of [-5.5, 2.5]) a.panel(x, 5.2, z, 0.6, 10);
  for (const z of [-6.5, 4]) a.deco(-19, 4.85, z, 22, 0.35, 0.5, '#b7b4ac', { grain: 0.1 });
  // pillars
  for (const z of [-4, 2.5]) a.box(-19, 0, z, 0.9, 5.2, 0.9, WALL, { grain: 0.13 });

  // news board with page button, mode board, posters
  const info = board(a, -26, 2.15, 7.77, Math.PI, 2.6, 1.9, INFO_PAGES[0], { fg: '#e4eee0' });
  info.id = 'info';
  a.pages = { info: INFO_PAGES };
  a.button(-24.25, 1.35, 7.72, Math.PI, 'NEXT', { type: 'page', id: 'info' });
  a.button(-22.0, 1.35, 7.72, Math.PI, 'DAILY +250', { type: 'dailyReward' }, '#f2c233', 0.95, 0.28);
  board(a, -21.5, 2.15, 7.77, Math.PI, 2.4, 1.6, ['MODES', 'Solo practice: open', 'Monster: Stage 2', 'Multiplayer: Stage 4']);
  [['#6d2a2a', 'NIGHT SHIFT'], ['#2a4a5f', 'CLIMB HIGH'], ['#3f5a2a', 'STAY QUIET']].forEach(([bg, t], i) =>
    board(a, -17.4 + i * 1.7, 2.2, 7.77, Math.PI, 1.3, 1.7, ['LODGE', t], { bg }));

  // settings computer: desk, monitor and keyboard against the west wall
  a.box(-29.2, 0.72, 1.5, 1.2, 0.08, 3, '#38291d');
  for (const z of [0.15, 2.85]) a.box(-29.2, 0, z, 1.1, 0.72, 0.12, '#2a1f16');
  a.box(-29.5, 0.8, 1.5, 0.55, 1.02, 1.36, '#b9b6a8');
  const screen = a.sign(-29.21, 1.34, 1.5, Math.PI / 2, 1.2, 0.84, settingsLines(settings), { bg: '#04100a', fg: '#79ff9f' });
  screen.id = 'settings';
  a.deco(-28.8, 0.8, 1.5, 0.42, 0.035, 1.5, '#121315');
  for (let r = 0; r < 4; r++) for (let c = 0; c < 13; c++) a.deco(-28.95 + r * 0.095, 0.835, 0.84 + c * 0.11, 0.072, 0.035, 0.085, '#8f8d96');
  [['TURN MODE', 'turnMode'], ['TURN SPEED', 'turnSpeed'], ['ARM LENGTH', 'armLength'], ['SOUND', 'sound']].forEach(([label, key], i) =>
    a.button(-28.52, 0.62, 0.4 + i * 0.73, Math.PI / 2, label, { type: 'setting', key }, '#6fc8ff', 0.66, 0.2));
  a.button(-28.52, 0.62, 3.45, Math.PI / 2, 'OPEN KEYBOARD', { type: 'computer' }, '#69d6b0', 0.9, 0.22);

  // pipes, shelving and cargo
  pipe(a, [-29.55, 4.3, -9.8], [-29.55, 4.3, 7.8], 0.22);
  pipe(a, [-29.6, 4.1, -9.55], [-24.6, 4.1, -9.55], 0.18);
  pipe(a, [-9, 0, -9.4], [-9, 5.2, -9.4], 0.16, '#3f6b3c');
  shelf(a, -29.3, -3.2, 1); shelf(a, -29.3, -6.4, 1);
  crate(a, -29.1, 6.9, 1); crate(a, -28, 7.1, 0.7); crate(a, -29.1, 6.9, 0.65, 1.08);
  barrel(a, -10, 7.1, '#3b556e'); barrel(a, -10.9, 7.25, '#6d4a2c');
  plant(a, -9.2, 1.8); plant(a, -29.2, 4.6);

  // monster displays on red-lit stands
  for (const [x, color, monster, title] of [[-15.6, '#7e2924', 'horned', 'HORNED BRUTE'], [-12, '#9aa6ac', 'stalker', 'PALE STALKER']]) {
    a.cyl([x, 0, -8.7], [x, 0.5, -8.7], 0.95, 0.75, '#54575b', { seg: 8 });
    a.solid(x, 0, -8.7, 1.4, 0.5, 1.4);
    a.cyl([x, 0.5, -8.7], [x, 0.54, -8.7], 0.68, 0.68, '#ff2d20', { seg: 8, glow: true });
    a.shapes.push(...place(critter({ color, monster }), [x, 0.54, -8.7], 0, 1.15));
    for (const s of [-0.2, 0.2]) a.cyl([x + s, 3.8, -8.7], [x + s, 5.2, -8.7], 0.012, 0.012, '#111111');
    a.cyl([x, 3.65, -8.7], [x, 3.82, -8.7], 0.55, 0.42, '#1c1213', { seg: 8 });
    a.cyl([x, 3.63, -8.7], [x, 3.65, -8.7], 0.4, 0.4, '#ff3a2a', { seg: 8, glow: true });
    a.lamp(x, 2.9, -8.3, 0.75, 4, '#ff4030');
    a.sign(x, 2.45, -9.76, 0, 2, 0.4, [title], { fg: '#ff7b6a' });
  }

  // ---- warehouse (staging room): x -30..-12, z -24..-10, cool light and tiled floor
  wall(a, 'x', -24, -30, -12, 5.2, '#cdd4d8');
  wall(a, 'z', -30, -24, -10, 5.2, '#cdd4d8');
  wall(a, 'z', -12, -24, -10, 5.2, '#cdd4d8');
  for (let x = -28; x < -12; x += 2) a.deco(x, 0.001, -17, 0.03, 0.005, 13.6, '#767b7f');
  for (let z = -22; z < -10; z += 2) a.deco(-21, 0.002, z, 17.6, 0.005, 0.03, '#767b7f');
  for (const x of [-25.5, -17]) {
    a.deco(x, 4.9, -17, 0.28, 0.3, 14, BEAM);
  }
  for (const x of [-27, -21, -15]) for (const z of [-20.5, -14]) {
    a.deco(x, 5.13, z, 0.45, 0.07, 1.5, '#15171a', { glow: true });
    a.deco(x, 5.11, z, 0.26, 0.02, 1.3, '#f2f8ff', { glow: true });
    a.lamp(x, 4.7, z, 0.66, 8.5, '#d4e6ff');
  }
  hazard(a, -21, 3.3, -9.76, 6.4, 0.36, 0.1);
  hazard(a, -21, 3.3, -10.24, 6.4, 0.36, 0.1);
  a.sign(-21, 4.25, -9.76, 0, 3, 0.55, ['PLAY AREA'], { fg: '#ffd23c' });

  // industrial doors: the Lodge (open) and monster mode (sealed)
  const door = (x, z, turn, open) => {
    const p = placer(a, x, 0, z, turn), nz = { shadow: false };
    p(0, 0, 0, 2.5, 3.1, 0.12, '#3a3d40', nz);
    p(0, 0.3, 0.08, 1.9, 2.5, 0.06, open ? '#5d646a' : '#4a3432', nz);
    for (let i = 0; i < 6; i++) p(-0.6 + i * 0.24, 1.65, 0.13, 0.04, 0.85, 0.03, '#15171a', nz);
    for (let j = 0; j < 4; j++) p(0, 1.65 + j * 0.27, 0.14, 1.28, 0.04, 0.03, '#15171a', nz);
    for (let i = 0; i < 12; i++) p(-1.1 + i * 0.2, 0.02, 0.13, 0.2, 0.26, 0.03, i % 2 ? '#17181a' : '#eab924', nz);
    p(1.55, 1.3, 0.05, 0.16, 0.32, 0.08, open ? '#42e26a' : '#ff3326', { glow: true });
  };
  door(-24, -23.75, 0, true);
  a.sign(-24, 3.75, -23.75, 0, 3, 0.75, ['THE LODGE', 'Solo practice'], { fg: '#9dff9a' });
  a.button(-22.5, 0.95, -23.65, 0, 'OPEN', { type: 'go', area: 'lodge' }, '#4fd06a', 0.55, 0.28);
  door(-17, -23.75, 0, false);
  a.sign(-17, 3.75, -23.75, 0, 3, 0.75, ['MONSTER MODE', 'Sealed until Stage 2'], { fg: '#ff9a85' });
  // forklift and cargo
  const f = placer(a, -14, 0, -20.5, 1);
  f(0, 0.3, 0, 1.2, 0.7, 1.7, '#d8a41c'); f(0, 1.0, 0.45, 1.1, 0.35, 0.6, '#b98a12');
  for (const sx of [-0.55, 0.55]) { for (const sz of [-0.55, 0.55]) f(sx, 0, sz, 0.28, 0.5, 0.45, '#161719'); f(sx * 0.85, 1.0, -0.1, 0.08, 1.2, 0.08, '#202225'); }
  f(0, 2.2, 0.1, 1.1, 0.08, 0.7, '#202225');
  for (const sx of [-0.4, 0.4]) { f(sx, 0.1, -0.95, 0.12, 2.4, 0.1, '#2a2c30'); f(sx, 0.12, -1.45, 0.16, 0.07, 1, '#2a2c30'); }
  crate(a, -28.9, -22.8, 1.1); crate(a, -27.6, -23, 0.8); crate(a, -28.8, -22.8, 0.7, 1.18);
  barrel(a, -13, -11.2, '#9a8a22'); barrel(a, -13.9, -11, '#2f5c38'); barrel(a, -29.1, -11.3, '#3b556e');
  pipe(a, [-29.6, 4.65, -23.55], [-12.4, 4.65, -23.55], 0.16, '#4a423c');
  for (const z of [-12, -17]) { a.deco(-29.74, 1.5, z, 0.12, 0.5, 0.25, '#17181a'); a.deco(-29.68, 1.75, z, 0.05, 0.18, 0.18, '#ff3326', { glow: true }); }
  return a;
}
