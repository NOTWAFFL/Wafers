// The Lodge: the first gameplay map.
import { area, chair, couch, woodDoor, shade } from './kit.js';

function shell(a, w, d, h, floor, wall) {
  a.box(0, -0.5, 0, w + 1, 0.5, d + 1, floor, { shadow: false, grain: 0.1 });
  a.box(0, h, 0, w + 1, 0.4, d + 1, shade(wall, 0.9), { shadow: false, grain: 0.08 });
  for (const s of [-1, 1]) {
    a.box(s * (w / 2 + 0.25), 0, 0, 0.5, h, d + 1, wall, { shadow: false, grain: 0.08 });
    a.box(0, 0, s * (d / 2 + 0.25), w, h, 0.5, wall, { shadow: false, grain: 0.08 });
  }
}

export function lodge() {
  const a = area('The Lodge', [0, 1.3, 10.5], '#1a1b10', 0.54);
  // ceiling lamp with its glowing panel
  const lamp = (x, y, z, power, range, panel = true) => {
    a.lamp(x, y - 0.12, z, power, range);
    if (panel) a.deco(x, y - 0.08, z, 1.2, 0.08, 0.4, '#fff6d8', { glow: true });
  };
  shell(a, 24, 28, 7, '#c8b18a', '#a9ad45');
  // wainscot trim
  for (const s of [-1, 1]) {
    a.box(s * 11.95, 0, 0, 0.1, 0.9, 28, '#6d4a2a', { shadow: false });
    a.box(0, 0, s * 13.95, 23.8, 0.9, 0.1, '#6d4a2a', { shadow: false });
  }
  for (const x of [-6, 0, 6]) for (const z of [-5, 4]) lamp(x, 6.9, z, 0.62, 11);
  for (const x of [-9, 0, 9]) lamp(x, 2.75, -12.2, 0.4, 6, false);
  lamp(0, 6.9, -11.5, 0.5, 8);
  lamp(9.5, 2.8, 8.5, 0.45, 6, false);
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
  a.button(-1.8, 0.9, 13.7, Math.PI, 'EXIT', { type: 'go', area: 'lobby', at: [-24, 1.3, -20.5], yaw: Math.PI }, '#4fd06a', 0.6, 0.3);
  return a;
}
