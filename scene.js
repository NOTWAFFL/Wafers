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
