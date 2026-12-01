// Building blocks shared by all areas. Units are metres. -Z is "north".
import { ball, cyl, shade } from './characters.js';
export { ball, cyl, shade };

export function area(name, spawn, background, ambient) {
  const a = { name, spawn, yaw: 0, background, ambient, boxes: [], shapes: [], lamps: [], signs: [], buttons: [], displays: [], triggers: [] };
  // box by centre x, bottom y, centre z, then size
  a.box = (x, y, z, w, h, d, color, opts = {}) => {
    a.boxes.push({ min: [x - w / 2, y, z - d / 2], max: [x + w / 2, y + h, z + d / 2], color, solid: true, shadow: true, glow: false, ...opts });
  };
  a.deco = (x, y, z, w, h, d, color, opts = {}) => a.box(x, y, z, w, h, d, color, { solid: false, shadow: false, ...opts });
  a.solid = (x, y, z, w, h, d) => a.box(x, y, z, w, h, d, '#000000', { hidden: true, shadow: false }); // invisible collider
  a.cyl = (p, q, r, r2, color, opts = {}) => a.shapes.push(cyl(p, q, r, r2, color, opts));
  a.ball = (x, y, z, rx, ry, rz, color, opts = {}) => a.shapes.push(ball(x, y, z, rx, ry, rz, color, opts));
  a.sign = (x, y, z, yaw, w, h, lines, opts = {}) => {
    const s = { x, y, z, yaw, w, h, lines, bg: '#101215', fg: '#e8ece4', ...opts };
    a.signs.push(s); return s;
  };
  a.button = (x, y, z, yaw, label, action, color = '#f2c230', w = 0.5, h = 0.22) => {
    const side = Math.abs(Math.sin(yaw)) > 0.5;
    a.buttons.push({ pos: [x, y, z], yaw, half: side ? [0.06, h / 2, w / 2] : [w / 2, h / 2, 0.06], w, h, label, action, color });
  };
  // walking into a trigger zone moves you to another area
  a.trigger = (x, z, w, d, action) => a.triggers.push({ min: [x - w / 2, -1, z - d / 2], max: [x + w / 2, 3, z + d / 2], action });
  a.lamp = (x, y, z, power = 0.7, range = 8, tint) => a.lamps.push({ pos: [x, y, z], power, range, tint });
  // square ceiling light with a black frame (y = ceiling height)
  a.panel = (x, y, z, power = 0.6, range = 9, tint) => {
    a.deco(x, y - 0.05, z, 1.05, 0.05, 1.05, '#121315', { glow: true });
    a.deco(x, y - 0.07, z, 0.85, 0.02, 0.85, '#fffaf0', { glow: true });
    a.lamp(x, y - 0.45, z, power, range, tint);
  };
  // hanging eight-sided lamp
  a.octa = (x, y, z, power = 0.55, range = 8) => {
    for (const s of [-0.25, 0.25]) a.cyl([x + s, y - 0.5, z], [x + s, y, z], 0.012, 0.012, '#0c0d0e');
    a.cyl([x, y - 0.68, z], [x, y - 0.48, z], 0.62, 0.45, '#17181a');
    a.cyl([x, y - 0.7, z], [x, y - 0.68, z], 0.5, 0.5, '#fff8ea', { glow: true });
    a.lamp(x, y - 0.95, z, power, range);
  };
  return a;
}

// A wall along 'x' (fixed z) or 'z' (fixed x) with doorways: openings = [[from, to, height]]
export function wall(a, axis, fixed, from, to, h, color, openings = [], opts = {}) {
  const put = (s, e, y, top) => {
    if (e - s < 0.01 || top - y < 0.01) return;
    const c = (s + e) / 2, o = { grain: 0.13, ...opts };
    if (axis === 'x') a.box(c, y, fixed, e - s, top - y, 0.4, color, o); else a.box(fixed, y, c, 0.4, top - y, e - s, color, o);
  };
  let at = from;
  for (const [s, e, oh] of [...openings].sort((p, q) => p[0] - q[0])) { put(at, s, 0, h); put(s, e, oh, h); at = e; }
  put(at, to, 0, h);
}

// Places furniture parts rotated in quarter turns (0 faces north, 1 west, 2 south, 3 east).
export function placer(a, x, y, z, turn) {
  return (dx, dy, dz, w, h, d, color, opts) => {
    const [rx, rz] = [[dx, dz], [dz, -dx], [-dx, -dz], [-dz, dx]][turn];
    a.box(x + rx, y + dy, z + rz, turn % 2 ? d : w, h, turn % 2 ? w : d, color, opts);
  };
}

export function chair(a, x, z, turn = 0, y = 0) {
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

export function couch(a, x, z, turn, color, y = 0) {
  const p = placer(a, x, y, z, turn);
  p(0, 0.08, 0, 2.2, 0.3, 0.9, color);
  p(0, 0.38, 0.32, 2.2, 0.6, 0.28, color);
  for (const sx of [-1.0, 1.0]) p(sx, 0.38, -0.12, 0.24, 0.3, 0.64, color);
  for (const sx of [-0.44, 0.44]) p(sx, 0.38, -0.13, 0.84, 0.13, 0.62, shade(color, 1.18));
  for (const sx of [-0.95, 0.95]) for (const sz of [-0.35, 0.35]) p(sx, 0, sz, 0.1, 0.08, 0.1, '#3a2616');
}

// A wooden door mounted flat on a wall.
export function woodDoor(a, x, z, turn, y = 0) {
  const p = placer(a, x, y, z, turn);
  p(0, 0, 0, 1.4, 2.35, 0.08, '#4c2f19');
  p(0, 0, 0.05, 1.16, 2.22, 0.06, '#9a6535');
  for (const dy of [0.25, 1.25]) p(0, dy, 0.09, 0.8, 0.75, 0.03, '#7f5029');
  p(0.42, 1.05, 0.13, 0.09, 0.09, 0.08, '#e0bb52');
}
