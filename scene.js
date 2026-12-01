// Everything that creates Three.js objects.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { critter } from './characters.js';
import { buildMesh, rgb } from './mesher.js';
import { handParts } from './levels.js';

THREE.ColorManagement.enabled = false; // colours appear exactly as written in levels.js

export function meshFromBoxes(boxes, light, cell = 0.45) {
  const data = buildMesh(boxes, light, cell);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(data.position, 3));
  g.setAttribute('color', new THREE.BufferAttribute(data.color, 3));
  g.setIndex(new THREE.BufferAttribute(data.index, 1));
  g.computeBoundingSphere();
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true }));
}

function textTexture(lines, w, h, bg, fg) {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = Math.max(64, Math.round(512 * h / w));
  const texture = new THREE.CanvasTexture(canvas);
  drawText(canvas, lines, bg, fg);
  return { canvas, texture };
}

function drawText(canvas, lines, bg, fg) {
  const c = canvas.getContext('2d');
  c.clearRect(0, 0, canvas.width, canvas.height);
  if (bg) {
    c.fillStyle = bg; c.fillRect(0, 0, canvas.width, canvas.height);
    c.strokeStyle = fg; c.lineWidth = 4; c.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);
  }
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
  const row = (canvas.height - 24) / lines.length;
  lines.forEach((text, i) => {
    let size = Math.min(row * 0.76, bg ? (i === 0 ? 76 : 52) : 400);
    c.font = `bold ${size}px system-ui, sans-serif`;
    const wide = c.measureText(text).width;
    if (wide > canvas.width - 36) c.font = `bold ${size * (canvas.width - 36) / wide}px system-ui, sans-serif`;
    c.fillText(text, canvas.width / 2, 12 + row * (i + 0.5));
  });
}

function panel(lines, w, h, bg, fg) {
  const t = textTexture(lines, w, h, bg, fg);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t.texture, transparent: !bg }));
  mesh.userData.redraw = next => { drawText(t.canvas, next, bg, fg); t.texture.needsUpdate = true; };
  return mesh;
}

export function buildAreaObjects(area) {
  const group = new THREE.Group();
  group.add(meshFromBoxes([...area.boxes, ...area.shapes], { lamps: area.lamps, ambient: area.ambient, fast: area.name === 'The Connected Lodge' }, area.name === 'The Connected Lodge' ? 1.1 : 0.45));
  const signs = {}, displays = {}, spinners = [], buttons = [], tryOns = [], monsters = [];
  for (const s of area.signs) {
    const m = panel(s.lines, s.w, s.h, s.bg, s.fg);
    m.position.set(s.x, s.y, s.z); m.rotation.y = s.yaw;
    group.add(m);
    if (s.id) signs[s.id] = m;
  }
  for (const b of area.buttons) {
    const holder = new THREE.Group();
    holder.position.set(...b.pos); holder.rotation.y = b.yaw;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, 0.1), new THREE.MeshBasicMaterial({ color: b.color }));
    const [r, g, bl] = rgb(b.color);
    const ink = r * 0.3 + g * 0.6 + bl * 0.1 > 0.4 ? '#0d0f11' : '#f2f2ec'; // readable on any plate
    const text = panel([].concat(b.label), b.w * 0.92, b.h * 0.82, b.color, ink);
    text.position.z = 0.052;
    holder.add(cap, text);
    group.add(holder);
    buttons.push({ ...b, object: holder, held: false, flash: 0 });
  }
  for (const d of area.displays) {
    const holder = new THREE.Group();
    holder.position.set(...d.pos); holder.rotation.y = d.yaw;
    holder.scale.setScalar(d.scale || 1);
    holder.add(meshFromBoxes(d.parts));
    group.add(holder);
    if (d.spin) spinners.push(holder);
    if (d.look) tryOns.push(holder); // shows your colour and previewed items
    if (d.mirror) {
      displays.mirror = holder; displays.mirrorYaw = d.yaw;
      const mirror = new Reflector(new THREE.PlaneGeometry(1.9, 2.25), {
        clipBias: 0.003, textureWidth: 512, textureHeight: 512, color: 0x9aa6ad,
      });
      mirror.position.set(d.pos[0], 1.35, d.pos[2] - 0.42);
      mirror.rotation.y = d.yaw;
      group.add(mirror);
    }
  }
  for (const m of (area.monsters || [])) {
    const holder = new THREE.Group();
    holder.position.set(...m.pos);
    holder.add(meshFromBoxes(critter({ color: m.color, monster: 'stalker' })));
    group.add(holder);
    monsters.push({ holder, spawn: m.pos.slice(), speed: m.speed || 1.5, name: m.name || 'Crawler' });
  }
  return { group, signs, displays, spinners, buttons, tryOns, monsters };
}

export function setCritter(holder, parts) {
  for (const child of [...holder.children]) { child.geometry.dispose(); child.material.dispose(); holder.remove(child); }
  holder.add(meshFromBoxes(parts));
}

export function disposeGroup(group) {
  group.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
  });
}

// The player's own mitts and arms.
export function createArms(color) {
  const group = new THREE.Group();
  const arms = [-1, 1].map(side => {
    const hand = new THREE.Group(), arm = new THREE.Group();
    group.add(hand, arm);
    return { hand, arm, side };
  });
  const setColor = c => arms.forEach(({ hand, arm, side }) => {
    const parts = handParts(c, side);
    setCritter(hand, parts.hand); setCritter(arm, parts.arm);
  });
  setColor(color);
  return { group, arms, setColor };
}

// A friendly, anime-inspired Hatsune Miku companion. Built from lightweight
// Three.js primitives so it works on mobile browsers and Quest-class hardware.
export function createMikuCompanion() {
  const root = new THREE.Group();
  const hair = new THREE.MeshStandardMaterial({ color: 0x16c8c5, roughness: 0.42, metalness: 0.08, emissive: 0x063c40, emissiveIntensity: 0.22 });
  const hairLight = new THREE.MeshStandardMaterial({ color: 0x55f1e7, roughness: 0.38, emissive: 0x0b5552, emissiveIntensity: 0.18 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xffd8c9, roughness: 0.78 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x202638, roughness: 0.58 });
  const black = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.5, metalness: 0.15 });
  const white = new THREE.MeshStandardMaterial({ color: 0xf2f5fa, roughness: 0.72 });
  const teal = new THREE.MeshStandardMaterial({ color: 0x19c7c4, roughness: 0.5, metalness: 0.08 });
  const pink = new THREE.MeshStandardMaterial({ color: 0xff6fae, roughness: 0.5, emissive: 0x4a102d, emissiveIntensity: 0.15 });
  const eye = new THREE.MeshStandardMaterial({ color: 0x16aeb7, roughness: 0.25, emissive: 0x075d68, emissiveIntensity: 0.35 });
  const sphere = (parent, material, pos, scale, segments = 16) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, segments, Math.max(8, segments >> 1)), material);
    m.position.set(...pos); m.scale.set(...scale); m.castShadow = true; parent.add(m); return m;
  };
  const box = (parent, material, pos, scale, rot = [0,0,0]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...scale), material);
    m.position.set(...pos); m.rotation.set(...rot); m.castShadow = true; parent.add(m); return m;
  };
  const rod = (parent, material, a, b, r1, r2 = r1) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, d.length(), 9), material);
    m.position.copy(A.add(B).multiplyScalar(0.5)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), d.normalize());
    m.castShadow = true; parent.add(m); return m;
  };

  // Shoes, legs, pleated skirt and fitted jacket.
  sphere(root, black, [-0.13,0.10,-0.015], [0.16,0.10,0.25]);
  sphere(root, black, [0.13,0.10,-0.015], [0.16,0.10,0.25]);
  rod(root, dark, [-0.13,0.18,0], [-0.13,0.70,0], 0.075, 0.09);
  rod(root, dark, [0.13,0.18,0], [0.13,0.70,0], 0.075, 0.09);
  sphere(root, dark, [0,0.78,0], [0.30,0.22,0.19]);
  sphere(root, white, [0,1.13,0], [0.27,0.36,0.18]);
  box(root, dark, [0,1.05,0.005], [0.43,0.10,0.36]);
  sphere(root, teal, [0,1.30,-0.012], [0.105,0.23,0.045]);
  sphere(root, pink, [0,1.27,-0.052], [0.035,0.07,0.018]);
  // Sleeves, arms, gloves and small cyan cuffs.
  for (const s of [-1,1]) {
    rod(root, white, [s*0.23,1.30,0], [s*0.34,0.91,-0.015], 0.085, 0.065);
    rod(root, skin, [s*0.34,0.91,-0.015], [s*0.36,0.78,-0.07], 0.055, 0.045);
    sphere(root, teal, [s*0.35,0.93,-0.01], [0.075,0.055,0.075]);
    sphere(root, skin, [s*0.36,0.76,-0.07], [0.065,0.07,0.06]);
  }
  // Head and face; the character's face points toward local -Z.
  sphere(root, skin, [0,1.70,0], [0.31,0.36,0.28], 20);
  sphere(root, hair, [0,1.91,0.035], [0.33,0.22,0.30], 18);
  sphere(root, hair, [0,1.76,-0.235], [0.30,0.19,0.075], 16);
  for (const s of [-1,1]) {
    const e = sphere(root, eye, [s*0.115,1.72,-0.259], [0.045,0.075,0.025], 12);
    sphere(root, white, [s*0.125,1.75,-0.281], [0.012,0.02,0.009], 8);
    sphere(root, pink, [s*0.205,1.61,-0.22], [0.055,0.025,0.018], 10);
    // Headphones and ear pieces.
    sphere(root, black, [s*0.31,1.78,-0.005], [0.075,0.13,0.09]);
    box(root, teal, [s*0.34,1.78,-0.01], [0.07,0.16,0.12]);
    box(root, pink, [s*0.345,1.78,-0.075], [0.035,0.055,0.015]);
  }
  // Iconic long twin-tails with segmented strands that sway during movement.
  const pigtails = [];
  for (const s of [-1,1]) {
    const tail = new THREE.Group(); tail.position.set(s*0.27,1.91,0.055); root.add(tail); pigtails.push(tail);
    sphere(tail, hairLight, [s*0.08,-0.04,0.015], [0.12,0.13,0.12]);
    rod(tail, hair, [s*0.08,-0.05,0.02], [s*0.27,-0.38,0.05], 0.105, 0.085);
    rod(tail, hair, [s*0.27,-0.38,0.05], [s*0.40,-0.76,0.09], 0.085, 0.045);
    rod(tail, hairLight, [s*0.40,-0.76,0.09], [s*0.46,-0.95,0.11], 0.045, 0.008);
    box(tail, black, [s*0.12,-0.08,0.01], [0.16,0.09,0.12]);
    box(tail, pink, [s*0.12,-0.08,-0.06], [0.08,0.035,0.025]);
  }
  // A subtle floating companion halo and name tag.
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.018, 6, 40), new THREE.MeshBasicMaterial({ color: 0x5cf6ed, transparent: true, opacity: 0.62 }));
  halo.position.set(0,2.20,0); halo.rotation.x = Math.PI/2.6; root.add(halo);
  const tagCanvas = document.createElement('canvas'); tagCanvas.width = 512; tagCanvas.height = 128;
  const ctx = tagCanvas.getContext('2d'); ctx.fillStyle = 'rgba(8,22,32,.78)'; ctx.roundRect(4,4,504,120,26); ctx.fill();
  ctx.strokeStyle = '#62f5e9'; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = '#dfffff'; ctx.font = 'bold 68px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('HATSUNE MIKU',256,67);
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(1.25,0.31), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(tagCanvas), transparent: true, depthWrite: false }));
  tag.position.set(0,2.36,0); root.add(tag);
  root.userData.pigtails = pigtails; root.userData.halo = halo; root.userData.tag = tag;
  return root;
}
