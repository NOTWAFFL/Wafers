// Every area in the game is described here as data. Units are metres. -Z is "north".
import { PLAYER_COLORS } from './config.js';

function area(name, spawn, background, ambient) {
  const a = { name, spawn, yaw: 0, background, ambient, boxes: [], lamps: [], signs: [], buttons: [], displays: [] };
  // box by centre x, bottom y, centre z, then size
  a.box = (x, y, z, w, h, d, color, opts = {}) => {
    a.boxes.push({ min: [x - w / 2, y, z - d / 2], max: [x + w / 2, y + h, z + d / 2], color, solid: true, shadow: true, glow: false, ...opts });
  };
  a.sign = (x, y, z, yaw, w, h, lines, opts = {}) => {
    const s = { x, y, z, yaw, w, h, lines, bg: '#15181b', fg: '#e8f0e4', ...opts };
    a.signs.push(s); return s;
  };
  a.button = (x, y, z, yaw, label, action, color = '#f2c230', w = 0.5, h = 0.22) => {
    const side = Math.abs(Math.sin(yaw)) > 0.5;
    a.buttons.push({ pos: [x, y, z], yaw, half: side ? [0.06, h / 2, w / 2] : [w / 2, h / 2, 0.06], w, h, label, action, color });
  };
  a.lamp = (x, y, z, power = 0.7, range = 8, panel = true) => {
    a.lamps.push({ pos: [x, y - 0.12, z], power, range });
    if (panel) a.box(x, y - 0.08, z, 1.2, 0.08, 0.4, '#fff6d8', { glow: true, shadow: false });
  };
  return a;
}

// Places furniture parts rotated in quarter turns (0 faces north, 1 west, 2 south, 3 east).
function placer(a, x, y, z, turn) {
  return (dx, dy, dz, w, h, d, color) => {
    const [rx, rz] = [[dx, dz], [dz, -dx], [-dx, -dz], [-dz, dx]][turn];
    a.box(x + rx, y + dy, z + rz, turn % 2 ? d : w, h, turn % 2 ? w : d, color);
  };
}

function chair(a, x, z, turn = 0, y = 0) {
  const p = placer(a, x, y, z, turn);
  const wood = '#8a5a30', dark = '#6b4322';
  p(0, 0.42, 0, 0.48, 0.07, 0.48, wood);
  for (const sx of [-0.2, 0.2]) {
    p(sx, 0, -0.2, 0.07, 0.42, 0.07, dark);
    p(sx, 0, 0.2, 0.07, 0.95, 0.07, dark);
  }
  p(0, 0.62, 0.2, 0.34, 0.1, 0.05, wood);
  p(0, 0.8, 0.2, 0.34, 0.14, 0.05, wood);
}

function couch(a, x, z, turn, color, y = 0) {
  const p = placer(a, x, y, z, turn);
  p(0, 0.08, 0, 2.2, 0.3, 0.9, color);
  p(0, 0.38, 0.32, 2.2, 0.6, 0.28, color);
  for (const sx of [-1.0, 1.0]) p(sx, 0.38, -0.12, 0.24, 0.3, 0.64, color);
  for (const sx of [-0.44, 0.44]) p(sx, 0.38, -0.13, 0.84, 0.13, 0.62, shade(color, 1.18));
  for (const sx of [-0.95, 0.95]) for (const sz of [-0.35, 0.35]) p(sx, 0, sz, 0.1, 0.08, 0.1, '#3a2616');
}

export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = s => Math.min(255, Math.round(((n >> s) & 255) * f)).toString(16).padStart(2, '0');
  return '#' + c(16) + c(8) + c(0);
}

// A wooden door mounted flat on a wall.
function woodDoor(a, x, z, turn, y = 0) {
  const p = placer(a, x, y, z, turn);
  p(0, 0, 0, 1.4, 2.35, 0.08, '#4c2f19');
  p(0, 0, 0.05, 1.16, 2.22, 0.06, '#9a6535');
  for (const dy of [0.25, 1.25]) p(0, dy, 0.09, 0.8, 0.75, 0.03, '#7f5029');
  p(0.42, 1.05, 0.13, 0.09, 0.09, 0.08, '#e0bb52');
}

// Industrial doorway with hazard stripes. With an action it gets a working button.
function hazardDoor(a, x, z, title, sub, action) {
  for (const sx of [-1.25, 1.25]) for (let i = 0; i < 9; i++)
    a.box(x + sx, i * 0.32, z + 0.08, 0.28, 0.32, 0.16, i % 2 ? '#17181a' : '#f2c230', { shadow: false });
  for (let i = 0; i < 9; i++) a.box(x - 1.12 + i * 0.28, 2.88, z + 0.08, 0.28, 0.24, 0.16, i % 2 ? '#f2c230' : '#17181a', { shadow: false });
  a.box(x, 0, z + 0.03, 2.2, 2.88, 0.06, action ? '#55616a' : '#33383c', { shadow: false });
  a.box(x, 0, z + 0.075, 0.05, 2.88, 0.03, '#17181a', { shadow: false });
  a.sign(x, 3.55, z + 0.12, 0, 2.7, 0.7, [title, sub], { fg: action ? '#9dff9a' : '#ff9a85' });
  if (action) a.button(x + 0.65, 0.85, z + 0.16, 0, 'OPEN', action, '#4fd06a', 0.55, 0.28);
}

// Original blocky critter used for avatars, previews and monster statues.
export function critter({ color, hat = 'none', monster = null }) {
  const out = [];
  const b = (x, y, z, w, h, d, c) => out.push({ min: [x - w / 2, y, z - d / 2], max: [x + w / 2, y + h, z + d / 2], color: c });
  const dark = shade(color, 0.65);
  for (const s of [-1, 1]) {
    b(s * 0.16, 0, 0, 0.18, 0.28, 0.22, dark);
    b(s * 0.38, 0.22, 0, 0.14, monster === 'stalker' ? 0.75 : 0.5, 0.16, color);
    b(s * 0.38, monster === 'stalker' ? 0.08 : 0.1, 0.03, 0.2, 0.15, 0.22, dark);
  }
  b(0, 0.25, 0, 0.56, 0.5, 0.36, color);
  b(0, 0.32, 0.19, 0.34, 0.34, 0.03, shade(color, 1.3));
  b(0, 0.75, 0.02, 0.46, 0.38, 0.4, color);
  const eye = monster ? '#ff2b1c' : '#101214';
  for (const s of [-1, 1]) b(s * 0.11, 0.93, 0.23, 0.09, monster ? 0.05 : 0.09, 0.03, eye);
  b(0, 0.79, 0.23, 0.24, 0.07, 0.04, dark);
  if (monster === 'horned') for (const s of [-1, 1]) { b(s * 0.2, 1.1, 0, 0.1, 0.22, 0.1, '#e8dfc4'); b(s * 0.26, 1.3, 0, 0.07, 0.14, 0.07, '#e8dfc4'); }
  if (monster === 'stalker') for (let i = -2; i <= 2; i++) b(i * 0.09, 1.12, -0.05, 0.04, 0.16 + (2 - Math.abs(i)) * 0.07, 0.04, '#cfd6da');
  if (monster) for (let i = -2; i <= 2; i++) b(i * 0.045, 0.82, 0.26, 0.025, 0.05, 0.02, '#f4f1e6');
  if (hat === 'cap') { b(0, 1.12, 0, 0.48, 0.13, 0.42, '#c83a32'); b(0, 1.12, 0.29, 0.3, 0.04, 0.2, '#c83a32'); }
  if (hat === 'tophat') { b(0, 1.12, 0, 0.56, 0.05, 0.52, '#1b1b20'); b(0, 1.17, 0, 0.32, 0.34, 0.3, '#1b1b20'); b(0, 1.2, 0, 0.34, 0.07, 0.32, '#8d55b8'); }
  if (hat === 'crown') { b(0, 1.12, 0, 0.4, 0.09, 0.36, '#f4c431'); for (const x of [-0.16, 0, 0.16]) b(x, 1.21, 0.14, 0.07, 0.13, 0.07, '#f4c431'); }
  if (hat === 'shades') { b(0, 0.9, 0.26, 0.4, 0.12, 0.03, '#0b0c10'); b(0, 0.99, 0.275, 0.4, 0.02, 0.02, '#52e0e8'); }
  return out;
}

function shell(a, w, d, h, floor, wall) {
  a.box(0, -0.5, 0, w + 1, 0.5, d + 1, floor, { shadow: false });
  a.box(0, h, 0, w + 1, 0.4, d + 1, shade(wall, 0.55), { shadow: false });
  for (const s of [-1, 1]) {
    a.box(s * (w / 2 + 0.25), 0, 0, 0.5, h, d + 1, wall, { shadow: false });
    a.box(0, 0, s * (d / 2 + 0.25), w, h, 0.5, wall, { shadow: false });
  }
}

function terminal(a, x, z, yaw, lines) {
  const turn = yaw > 0 ? 1 : 3;
  const p = placer(a, x, 0, z, turn);
  p(0, 0, 0, 1.5, 0.62, 0.6, '#4b5258');
  p(0, 0.62, 0, 1.6, 0.07, 0.7, '#6a737a');
  p(0, 0.75, -0.2, 1.5, 1.1, 0.14, '#25282c');
  for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) p(-0.45 + c * 0.1, 0.69, 0.06 + r * 0.09, 0.075, 0.025, 0.065, '#15171a');
  const dir = yaw > 0 ? 1 : -1;
  return a.sign(x - dir * 0.12, 1.3, z, yaw, 1.36, 0.94, lines, { bg: '#06231a', fg: '#7dffb0' });
}

export const INFO_PAGES = [
  ['HOW TO MOVE', 'Push hands on the floor', 'Flick down and back to leap', 'Touch walls to climb', 'Right stick turns'],
  ['GAME MODES', 'Solo practice: OPEN', 'Monster mode: Stage 2', 'Multiplayer: Stage 4', 'Private rooms: Stage 4'],
  ['THE LODGE', 'Chair rows and couches', 'Stairs to the balcony', 'Side lounge', 'Exit door on south wall'],
];

export function settingsLines(s) {
  return ['SETTINGS', `Turning: ${s.turnMode}`, `Turn speed: ${s.turnSpeed}`, `Arm length: ${s.armLength.toFixed(2)}`, `Sound: ${s.sound ? 'on' : 'off'}`];
}

function lobby(settings) {
  const a = area('Lobby', [0, 1.3, 4], '#0d0f11', 0.46);
  shell(a, 16, 14, 5, '#34373b', '#80878c');
  for (let x = -6; x <= 6; x += 4) a.box(x, 4.6, 0, 0.25, 0.4, 14, '#454b50', { shadow: false });
  for (const x of [-4, 4]) for (const z of [-3.5, 2.5]) a.lamp(x, 4.6, z, 0.62, 9);
  for (const x of [-7.8, 7.8]) for (const z of [-6.8, -2.3, 2.3, 6.8]) a.box(x, 0, z, 0.4, 5, 0.4, '#596066');
  for (const x of [-7.9, 7.9]) a.box(x, 3.6, 0, 0.16, 0.16, 13.6, '#a8673a', { shadow: false });
  a.box(0, 0, 4, 2.4, 0.02, 2.4, '#4f565c', { solid: false, shadow: false });
  hazardDoor(a, -4.6, -7, 'THE LODGE', 'Solo practice', { type: 'go', area: 'lodge' });
  hazardDoor(a, 0, -7, 'COSMETIC SHOP', 'Previews and colours', { type: 'go', area: 'shop' });
  hazardDoor(a, 4.6, -7, 'MONSTER MODE', 'Sealed until Stage 2', null);
  const info = terminal(a, -7.35, -0.2, Math.PI / 2, INFO_PAGES[0]);
  info.id = 'info';
  a.button(-6.85, 0.95, 0.95, Math.PI / 2, 'NEXT', { type: 'info' });
  const set = terminal(a, 7.35, -0.2, -Math.PI / 2, settingsLines(settings));
  set.id = 'settings';
  [['TURN MODE', 'turnMode'], ['TURN SPEED', 'turnSpeed'], ['ARM LENGTH', 'armLength'], ['SOUND', 'sound']].forEach(([label, key], i) =>
    a.button(6.8, 1.45 - i * 0.28, 1.15, -Math.PI / 2, label, { type: 'setting', key }, '#6fc8ff', 0.6, 0.22));
  a.sign(0, 2.4, 6.98, Math.PI, 4.2, 1.8, ['WELCOME', 'Walk to a striped door', 'and touch OPEN'], { fg: '#f2c230' });
  a.sign(-7.98, 2.5, 4, Math.PI / 2, 2.8, 1.5, ['PLAYERS', 'You (solo)', 'Online rooms: Stage 4']);
  for (const [x, z] of [[-6.6, 5.6], [-5.6, 5.9], [6.4, 5.6]]) {
    a.box(x, 0, z, 0.8, 0.8, 0.8, '#7b5a36');
    a.box(x, 0.8, z, 0.86, 0.08, 0.86, '#5d4228');
  }
  a.box(-6.4, 0.88, 5.7, 0.55, 0.55, 0.55, '#8c6a42');
  couch(a, 3.6, 6.1, 0, '#3d6f9e');
  a.displays.push({ pos: [6.3, 0.35, -5.4], spin: false, yaw: -0.7, parts: critter({ color: settings.color }), mirror: true });
  a.box(6.3, 0, -5.4, 1.1, 0.35, 1.1, '#565d63');
  a.sign(7.98, 2.5, -4.8, -Math.PI / 2, 2, 0.6, ['YOUR AVATAR']);
  return a;
}

function shop(settings) {
  const a = area('Cosmetic Shop', [0, 1.3, 4.2], '#0d0f11', 0.4);
  shell(a, 16, 12, 4.6, '#2c2f33', '#6d747a');
  for (const x of [-5, 0, 5]) a.lamp(x, 4.6, 1, 0.6, 8);
  const pedestal = (x, z, label, look, spin = true) => {
    a.box(x, 0, z, 1.1, 0.14, 1.1, '#f2c230');
    a.box(x, 0.14, z, 0.9, 0.4, 0.9, '#4b5258');
    a.lamp(x, 3.4, z + 0.8, 0.3, 4, false);
    a.displays.push({ pos: [x, 0.54, z], spin, yaw: 0, parts: critter(look) });
    a.sign(x, 2.15, z, 0, 1.3, 0.36, [label]);
  };
  [['cap', 'RED CAP'], ['tophat', 'TOP HAT'], ['shades', 'SHADES'], ['crown', 'CROWN']].forEach(([hat, label], i) => {
    const x = -5.4 + i * 2.4;
    pedestal(x, -2.4, label, { color: settings.color, hat });
    a.button(x, 0.72, -1.62, 0, 'TRY ON', { type: 'preview', look: { hat } });
  });
  pedestal(5.4, -4.2, 'LIMITED: GOLD', { color: '#e9b824', hat: 'crown' });
  a.button(5.4, 0.72, -3.42, 0, 'TRY ON', { type: 'preview', look: { hat: 'crown', color: '#e9b824' } });
  a.sign(5.4, 2.62, -4.2, 0, 1.6, 0.4, ['Preview only for now'], { fg: '#ff9a85' });
  pedestal(-6.6, 1.2, 'HORNED BRUTE', { color: '#8e2f2a', monster: 'horned' });
  pedestal(-6.6, 3.8, 'PALE STALKER', { color: '#9aa6ac', monster: 'stalker' });
  a.box(5.2, 0, 1.4, 1.5, 0.3, 1.5, '#565d63');
  a.displays.push({ id: 'mannequin', pos: [5.2, 0.3, 1.4], spin: true, yaw: 0, parts: critter({ color: settings.color }) });
  a.sign(5.2, 2.2, 1.4, 0, 1.7, 0.4, ['PREVIEW STAGE'], { fg: '#f2c230' });
  PLAYER_COLORS.forEach(([label, color], i) => a.button(-2.75 + i * 1.1, 1.15, -5.88, 0, label, { type: 'color', color }, color, 0.85, 0.5));
  a.sign(-0.0, 2.9, -5.98, 0, 5, 0.9, ['PICK YOUR COLOUR', 'Saved on this device'], { fg: '#f2c230' });
  terminal(a, 7.35, 3.6, -Math.PI / 2, ['SHOP TERMINAL', 'Previews are free', 'Coins, buying and', 'inventory: Stage 3']);
  a.button(0, 1.0, 5.9, Math.PI, 'BACK TO LOBBY', { type: 'go', area: 'lobby' }, '#4fd06a', 1.3, 0.36);
  return a;
}

function lodge() {
  const a = area('The Lodge', [0, 1.3, 10.5], '#1a1b10', 0.54);
  shell(a, 24, 28, 7, '#c8b18a', '#a9ad45');
  // wainscot trim
  for (const s of [-1, 1]) {
    a.box(s * 11.95, 0, 0, 0.1, 0.9, 28, '#6d4a2a', { shadow: false });
    a.box(0, 0, s * 13.95, 23.8, 0.9, 0.1, '#6d4a2a', { shadow: false });
  }
  for (const x of [-6, 0, 6]) for (const z of [-5, 4]) a.lamp(x, 6.9, z, 0.62, 11);
  for (const x of [-9, 0, 9]) a.lamp(x, 2.75, -12.2, 0.4, 6, false);
  a.lamp(0, 6.9, -11.5, 0.5, 8);
  a.lamp(9.5, 2.8, 8.5, 0.45, 6, false);
  // upper balcony: north side and west side, top surface at 3.2 m
  a.box(0, 3.0, -12, 24, 0.2, 4, '#8b6236');
  a.box(-10.25, 3.0, -2, 3.5, 0.2, 16, '#8b6236');
  for (const x of [-8.4, -4, 0, 4, 8.4]) a.box(x, 0, -10.2, 0.3, 3.0, 0.3, '#5c3c20');
  for (const z of [-5, 0, 5.8]) a.box(-8.65, 0, z, 0.3, 3.0, 0.3, '#5c3c20');
  const rail = (x, z, w, d) => {
    a.box(x, 4.05, z, w, 0.1, d, '#6b4322');
    const n = Math.floor(Math.max(w, d) / 0.8);
    for (let i = 0; i <= n; i++) {
      const t = i / n - 0.5;
      a.box(x + (w > d ? t * (w - 0.1) : 0), 3.2, z + (d > w ? t * (d - 0.1) : 0), 0.08, 0.85, 0.08, '#7b5030');
    }
  };
  rail(-0.65, -10.05, 15.7, 0.1);        // north rail (gap at the east end for the stairs)
  rail(11.1, -10.05, 1.8, 0.1);
  rail(-8.55, -2, 0.1, 15.9);
  rail(-10.25, 5.95, 3.4, 0.1);
  // staircase: 16 steps of 0.2 m rising northwards to the balcony
  for (let i = 0; i < 16; i++) a.box(8.7, 0, -3.8 - i * 0.4, 2.9, (i + 1) * 0.2, 0.4, i % 2 ? '#8f6438' : '#9d7042');
  // side rail posts
  for (let i = 0; i < 16; i += 3) a.box(7.3, (i + 1) * 0.2, -3.8 - i * 0.4, 0.09, 0.8, 0.09, '#5c3c20');
  // chair rows with a centre aisle
  for (const z of [-5.5, -3.7, -1.9, -0.1, 1.7]) for (const x of [-5.4, -4.4, -3.4, -2.4, -1.4, 1.4, 2.4, 3.4, 4.4, 5.4]) chair(a, x, z);
  // couches and tables
  couch(a, -4.5, 8.2, 2, '#3f7a45'); couch(a, -4.5, 11.4, 0, '#35619b');
  a.box(-4.5, 0.36, 9.8, 1.3, 0.08, 0.8, '#7a4c28'); a.box(-4.5, 0, 9.8, 0.15, 0.36, 0.15, '#4c2f19');
  couch(a, -11.2, -2, 3, '#3f7a45'); couch(a, -11.2, 2.5, 3, '#35619b');
  couch(a, -3, -13.2, 2, '#35619b'); couch(a, 3, -13.2, 2, '#3f7a45');
  couch(a, -11.2, -3.5, 3, '#35619b', 3.2);
  chair(a, -10.5, 2, 3, 3.2); chair(a, -10.5, 3.2, 3, 3.2);
  // side lounge walls with a wide doorway
  a.box(6.0, 0, 7.0, 0.3, 3.3, 3.0, '#9a9e3e'); a.box(6.0, 0, 12.5, 0.3, 3.3, 3.0, '#9a9e3e');
  a.box(6.0, 2.5, 9.75, 0.3, 0.8, 2.5, '#9a9e3e');
  a.box(10.5, 0, 5.65, 3.0, 3.3, 0.3, '#9a9e3e'); a.box(6.9, 0, 5.65, 1.5, 3.3, 0.3, '#9a9e3e');
  couch(a, 11.2, 9.5, 1, '#3f7a45'); couch(a, 8.8, 13.2, 0, '#35619b');
  a.box(8.8, 0, 9.5, 1.1, 0.45, 1.1, '#7a4c28');
  // wooden doors
  for (const x of [-9, -6, 6, 9]) woodDoor(a, x, -13.9, 0);
  for (const x of [-6, 0, 6]) woodDoor(a, x, -13.9, 0, 3.2);
  for (const z of [-7, 6.5, 11]) woodDoor(a, -11.9, z, 1);
  woodDoor(a, 11.9, -1, 3); woodDoor(a, 11.9, 2.5, 3);
  // decorations: framed pictures, plants, bookshelf, clock
  for (const z of [-3.5, 4.3]) {
    a.box(11.94, 1.7, z, 0.08, 1.0, 1.4, '#4c2f19');
    a.box(11.88, 1.8, z, 0.06, 0.8, 1.2, z > 0 ? '#5b8a9c' : '#a8704a');
  }
  for (const [x, z] of [[-11, 13], [5.2, 13], [-11, -13], [11, -13], [-7, 8]]) {
    a.box(x, 0, z, 0.5, 0.45, 0.5, '#a85a38');
    a.box(x, 0.45, z, 0.75, 0.45, 0.75, '#3d7a38'); a.box(x, 0.9, z, 0.45, 0.4, 0.45, '#4f9446');
  }
  a.box(1.5, 0, 13.7, 2.4, 2.2, 0.45, '#5c3c20');
  for (let s = 0; s < 3; s++) for (let i = 0; i < 11; i++)
    a.box(0.5 + i * 0.2, 0.35 + s * 0.62, 13.43, 0.14, 0.38 + (i % 3) * 0.05, 0.1, ['#a83a32', '#35619b', '#d8b24a', '#3f7a45'][(i + s) % 4]);
  a.box(0, 5.2, -13.9, 1.1, 1.1, 0.1, '#4c2f19'); a.box(0, 5.32, -13.83, 0.85, 0.85, 0.06, '#eee6cc');
  a.box(0, 5.72, -13.79, 0.05, 0.35, 0.03, '#17181a'); a.box(0.12, 5.72, -13.79, 0.28, 0.05, 0.03, '#17181a');
  a.box(0, 0.005, 4.5, 2.2, 0.015, 3.2, '#8c3f34', { solid: false, shadow: false });
  a.sign(-1.8, 2.75, 13.9, Math.PI, 2.2, 0.6, ['EXIT TO LOBBY'], { fg: '#9dff9a' });
  woodDoor(a, -1.8, 13.9, 2);
  a.button(-1.8, 0.9, 13.7, Math.PI, 'EXIT', { type: 'go', area: 'lobby' }, '#4fd06a', 0.6, 0.3);
  return a;
}

export function buildArea(id, settings) {
  return { lobby, shop, lodge }[id](settings);
}
