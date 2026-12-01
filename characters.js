// Original rounded "lodge crawler" characters, cosmetics and monsters.
// Shapes face +Z. Heights are measured from the surface the character stands on.

export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = s => Math.min(255, Math.round(((n >> s) & 255) * f)).toString(16).padStart(2, '0');
  return '#' + c(16) + c(8) + c(0);
}

export const ball = (x, y, z, rx, ry, rz, color, opts = {}) => ({ type: 'ball', c: [x, y, z], r: [rx, ry, rz], color, ...opts });
export const cyl = (a, b, r, r2, color, opts = {}) => ({ type: 'cyl', a, b, r, r2, color, ...opts });
export const block = (x, y, z, w, h, d, color, opts = {}) => ({ min: [x - w / 2, y, z - d / 2], max: [x + w / 2, y + h, z + d / 2], color, ...opts });

// Every item sold in the shop: id, label, price in coins, slot.
export const ITEMS = [
  ['cap', 'RED CAP', 500, 'hat'], ['tophat', 'TOP HAT', 900, 'hat'], ['crown', 'CROWN', 2000, 'hat'], ['cowboy', 'RANCH HAT', 750, 'hat'],
  ['party', 'PARTY HAT', 400, 'hat'], ['beanie', 'BEANIE', 450, 'hat'], ['chef', 'CHEF HAT', 600, 'hat'], ['wizard', 'WIZARD HAT', 1200, 'hat'],
  ['horns', 'RAIDER HELM', 1500, 'hat'], ['hardhat', 'HARD HAT', 650, 'hat'], ['bucket', 'BUCKET', 350, 'hat'], ['bunny', 'BUNNY EARS', 800, 'hat'],
  ['shades', 'SHADES', 500, 'face'], ['patch', 'EYE PATCH', 400, 'face'], ['bandana', 'BANDANA', 500, 'neck'], ['tie', 'NECK TIE', 450, 'neck'],
  ['chain', 'GOLD CHAIN', 1800, 'neck'], ['bowtie', 'BOW TIE', 400, 'neck'], ['straps', 'SUSPENDERS', 550, 'neck'], ['wings', 'WINGS', 2500, 'back'],
  ['shell', 'TURTLE SHELL', 750, 'back'], ['jetpack', 'ROCKET PACK', 2200, 'back'],
].map(([id, label, price, slot]) => ({ id, label, price, slot }));

// head centre is at y = 0.80, torso centre at y = 0.42
function cosmetic(id) {
  const out = [];
  const B = (...a) => out.push(ball(...a)), C = (...a) => out.push(cyl(...a)), K = (...a) => out.push(block(...a));
  const disc = (y, r, h, color, r2 = r, seg = 10) => C([0, y, 0], [0, y + h, 0], r, r2, color, { seg });
  switch (id) {
    case 'cap': B(0, 0.95, -0.01, 0.2, 0.12, 0.2, '#c8362e'); K(0, 0.94, 0.22, 0.22, 0.025, 0.16, '#a92b25'); break;
    case 'tophat': disc(0.97, 0.27, 0.03, '#17171b'); disc(1.0, 0.16, 0.28, '#17171b'); disc(1.02, 0.168, 0.06, '#8f2630'); break;
    case 'crown': disc(0.97, 0.17, 0.08, '#f2c233'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = Math.cos(a) * 0.155, z = Math.sin(a) * 0.155; C([x, 1.04, z], [x, 1.15, z], 0.035, 0, '#ffd84a', { seg: 4 }); } break;
    case 'cowboy': disc(0.97, 0.32, 0.025, '#7a4a26'); disc(0.99, 0.17, 0.16, '#8a572e', 0.13); disc(1.0, 0.175, 0.035, '#3b2314'); break;
    case 'party': disc(0.97, 0.14, 0.32, '#e8b52c', 0); B(0, 1.3, 0, 0.045, 0.045, 0.045, '#d83b36'); disc(1.04, 0.115, 0.04, '#d83b36', 0.095); break;
    case 'beanie': B(0, 0.95, 0, 0.215, 0.15, 0.215, '#b8332e'); disc(0.93, 0.22, 0.05, '#e9e4da'); B(0, 1.12, 0, 0.07, 0.07, 0.07, '#e9e4da'); break;
    case 'chef': disc(0.96, 0.15, 0.14, '#eeeae0'); B(0, 1.15, 0, 0.21, 0.11, 0.21, '#f4f1e8'); break;
    case 'wizard': disc(0.96, 0.3, 0.025, '#44307a'); disc(0.98, 0.17, 0.38, '#523a94', 0); disc(1.0, 0.17, 0.045, '#e8b52c', 0.15); break;
    case 'horns': B(0, 0.96, 0, 0.22, 0.13, 0.22, '#8d949a'); for (const s of [-1, 1]) C([s * 0.18, 0.99, 0], [s * 0.34, 1.18, 0], 0.055, 0, '#e8dcc0'); break;
    case 'hardhat': B(0, 0.96, 0, 0.22, 0.14, 0.22, '#e9bf1f'); disc(0.95, 0.26, 0.025, '#d8ac12'); break;
    case 'bucket': disc(0.9, 0.24, 0.26, '#a7b0b6', 0.18); disc(1.1, 0.19, 0.02, '#7e878d'); break;
    case 'bunny': for (const s of [-1, 1]) { B(s * 0.09, 1.16, 0, 0.055, 0.2, 0.04, '#e9e4da'); B(s * 0.09, 1.16, 0.032, 0.028, 0.15, 0.015, '#e59aa8'); } break;
    case 'shades': for (const s of [-1, 1]) K(s * 0.085, 0.8, 0.215, 0.14, 0.085, 0.03, '#08090c'); K(0, 0.86, 0.215, 0.05, 0.015, 0.025, '#08090c'); break;
    case 'patch': B(0.085, 0.84, 0.205, 0.07, 0.065, 0.025, '#111114'); K(0, 0.89, 0.17, 0.4, 0.015, 0.05, '#111114'); break;
    case 'bandana': disc(0.6, 0.19, 0.05, '#c8362e'); C([0, 0.62, 0.2], [0, 0.45, 0.26], 0.13, 0, '#c8362e', { seg: 4 }); break;
    case 'tie': K(0, 0.55, 0.23, 0.09, 0.07, 0.04, '#a8242c'); C([0, 0.56, 0.25], [0, 0.24, 0.29], 0.035, 0.075, '#c8362e', { seg: 4 }); break;
    case 'chain': for (let i = -5; i <= 5; i++) B(i * 0.035, 0.37 + i * i * 0.0085, 0.265 - i * i * 0.0022, 0.025, 0.025, 0.018, '#ffd23c'); K(0, 0.28, 0.26, 0.07, 0.09, 0.03, '#ffd23c'); break;
    case 'bowtie': for (const s of [-1, 1]) C([0, 0.58, 0.23], [s * 0.14, 0.58, 0.23], 0.015, 0.065, '#c8362e', { seg: 4 }); B(0, 0.58, 0.24, 0.035, 0.035, 0.03, '#8f2630'); break;
    case 'straps': for (const s of [-1, 1]) { C([s * 0.13, 0.2, 0.24], [s * 0.15, 0.55, 0.215], 0.022, 0.022, '#1b1c20'); B(s * 0.13, 0.22, 0.26, 0.032, 0.032, 0.02, '#d8b24a'); } break;
    case 'wings': for (const s of [-1, 1]) for (let i = 0; i < 6; i++) C([s * 0.12, 0.52 - i * 0.025, -0.2], [s * (0.68 - i * 0.07), 0.84 - i * 0.13, -0.26], 0.055, 0.012, i % 2 ? '#ddd8ca' : '#f6f2e6', { seg: 4 }); break;
    case 'shell': B(0, 0.42, -0.2, 0.27, 0.29, 0.17, '#4d7a34'); B(0, 0.42, -0.33, 0.14, 0.15, 0.07, '#6f9c45'); break;
    case 'jetpack': for (const s of [-1, 1]) { C([s * 0.13, 0.2, -0.27], [s * 0.13, 0.62, -0.27], 0.095, 0.095, '#c9ced2'); C([s * 0.13, 0.34, -0.27], [s * 0.13, 0.4, -0.27], 0.102, 0.102, '#c8362e'); C([s * 0.13, 0.2, -0.27], [s * 0.13, 0.1, -0.27], 0.05, 0.08, '#35393d'); } break;
  }
  return out;
}

// style: full (with arms) or bust (shop mannequin). look: { hat, face, neck, back }
export function critter({ color, monster = null, bust = false, look = {} }) {
  // Long-limbed, spider-monkey-inspired crawler. Shapes face +Z.
  const out = [];
  const B = (...a) => out.push(ball(...a)), C = (...a) => out.push(cyl(...a));
  const dark = shade(color, 0.62), light = shade(color, 1.22), muzzle = '#d8b49a';
  // compact torso, shoulder mantle and warm face mask
  B(0, 0.43, -0.015, 0.245, 0.29, 0.205, color);
  B(0, 0.56, -0.025, 0.29, 0.13, 0.19, light);
  B(0, 0.38, 0.155, 0.135, 0.16, 0.075, shade(color, 1.42));
  B(0, 0.83, 0.025, 0.205, 0.205, 0.19, color);
  // rounded ears with inner fur
  for (const side of [-1, 1]) {
    B(side * 0.205, 0.85, 0.005, 0.075, 0.09, 0.055, dark);
    B(side * 0.218, 0.85, 0.047, 0.041, 0.055, 0.018, '#d58f83');
  }
  // expressive eye sockets, eyes, pupils and brows
  for (const side of [-1, 1]) {
    B(side * 0.075, 0.875, 0.181, 0.064, 0.068, 0.027, shade(color, 0.48));
    B(side * 0.075, 0.877, 0.204, 0.043, 0.049, 0.018, '#fff4d5');
    B(side * 0.071, 0.876, 0.219, 0.019, 0.027, 0.012, '#24201c');
    B(side * 0.064, 0.889, 0.229, 0.008, 0.01, 0.006, '#ffffff');
    C([side * 0.075, 0.948, 0.17], [side * 0.12, 0.956, 0.16], 0.018, 0.015, dark);
  }
  // broad muzzle, nose and smile
  B(0, 0.765, 0.195, 0.13, 0.085, 0.065, muzzle);
  B(0, 0.803, 0.245, 0.045, 0.026, 0.02, '#49302b');
  for (const side of [-1, 1]) B(side * 0.025, 0.786, 0.255, 0.009, 0.007, 0.006, '#20191a');
  C([-0.045, 0.727, 0.238], [0, 0.716, 0.25], 0.008, 0.008, '#70433d');
  C([0, 0.716, 0.25], [0.045, 0.727, 0.238], 0.008, 0.008, '#70433d');
  if (!bust) {
    // Extra-long arms, tapered forearms, palms and separated fingers.
    for (const side of [-1, 1]) {
      C([side * 0.25, 0.57, 0], [side * 0.39, 0.39, 0.015], 0.085, 0.068, color);
      B(side * 0.39, 0.39, 0.015, 0.071, 0.075, 0.07, light);
      C([side * 0.39, 0.39, 0.015], [side * 0.53, 0.13, 0.09], 0.066, 0.047, color);
      B(side * 0.54, 0.105, 0.105, 0.075, 0.055, 0.075, dark);
      for (let f = -1; f <= 2; f++) {
        const fx = side * (0.50 + (f + 1.5) * 0.025);
        C([fx, 0.105, 0.13], [fx + side * (f - 0.5) * 0.018, 0.045, 0.19], 0.014, 0.009, dark, { seg: 6 });
      }
      // Long bent legs and broad gripping feet
      C([side * 0.12, 0.31, -0.005], [side * 0.17, 0.18, 0.015], 0.085, 0.062, color);
      C([side * 0.17, 0.18, 0.015], [side * 0.205, 0.055, 0.14], 0.058, 0.045, dark);
      B(side * 0.205, 0.045, 0.19, 0.085, 0.04, 0.12, dark);
      for (let toe = -1; toe <= 1; toe++) C([side * 0.205 + toe * 0.035, 0.045, 0.22], [side * 0.205 + toe * 0.045, 0.035, 0.29], 0.014, 0.008, dark, { seg: 6 });
    }
    // Long curling prehensile tail built from tapered articulated-looking segments.
    const tail = [[0,0.34,-0.17],[0.05,0.19,-0.34],[0.13,0.12,-0.52],[0.25,0.17,-0.65],[0.31,0.31,-0.69],[0.27,0.43,-0.64],[0.19,0.45,-0.58]];
    for (let i = 0; i < tail.length - 1; i++) C(tail[i], tail[i+1], 0.052 - i*0.004, 0.048 - i*0.004, i % 2 ? dark : color, { seg: 8 });
    B(0.19, 0.45, -0.58, 0.052, 0.052, 0.052, dark);
  }
  if (monster) {
    for (let i = -2; i <= 2; i++) C([i * 0.032, 0.75, 0.225], [i * 0.032, 0.69, 0.23], 0.015, 0, '#f6f0dc', { seg: 4 });
    if (monster === 'horned') for (const side of [-1, 1]) C([side * 0.13, 0.94, 0], [side * 0.32, 1.24, 0.06], 0.065, 0, '#e8dcc0');
    if (monster === 'stalker') for (let i = -3; i <= 3; i++) C([i * 0.05, 0.96, -0.05], [i * 0.1, 1.3 - Math.abs(i) * 0.055, -0.12], 0.025, 0, '#d5dde0', { seg: 4 });
  }
  for (const slot of ['hat', 'face', 'neck', 'back']) if (look[slot]) out.push(...cosmetic(look[slot]));
  return out;
}

// The player's own mitt and arm (the arm is 1 m long so it can be stretched).
export function handParts(color, side) {
  const dark = shade(color, 0.72);
  return {
    hand: [ball(0, 0, 0, 0.065, 0.042, 0.07, dark),
      ...[-1, 0, 1].map(i => cyl([i * 0.036, 0, -0.04], [i * 0.042, 0, -0.14], 0.021, 0.017, dark)),
      cyl([-side * 0.045, 0, 0], [-side * 0.105, 0, -0.065], 0.023, 0.017, dark)],
    arm: [cyl([0, 0, -0.5], [0, 0, 0.5], 0.044, 0.044, color, { seg: 10 })],
  };
}

// Moves, scales and turns (around Y) a list of shapes into the room.
export function place(shapes, [x, y, z], yaw = 0, scale = 1) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const tf = p => [x + (p[0] * c + p[2] * s) * scale, y + p[1] * scale, z + (-p[0] * s + p[2] * c) * scale];
  const out = [];
  for (const q of shapes) {
    if (q.type === 'cyl') out.push({ ...q, a: tf(q.a), b: tf(q.b), r: q.r * scale, r2: q.r2 * scale, shadow: false });
    else if (q.type === 'ball') {
      const turned = Math.abs(s) > 0.7; // balls swap width and depth on quarter turns
      out.push({ ...q, c: tf(q.c), r: [q.r[turned ? 2 : 0] * scale, q.r[1] * scale, q.r[turned ? 0 : 2] * scale], shadow: false });
    } else { // boxes stay axis aligned (use quarter-turn yaw only)
      const a = tf(q.min), b = tf(q.max);
      out.push({ ...q, min: [0, 1, 2].map(i => Math.min(a[i], b[i])), max: [0, 1, 2].map(i => Math.max(a[i], b[i])), shadow: false, solid: false });
    }
  }
  return out;
}
