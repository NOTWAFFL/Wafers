// Game loop, input, buttons, area changes.
import * as THREE from 'three';
import { CONFIG, SETTINGS, loadSettings, saveSettings } from './config.js';
import { buildArea, critter, settingsLines, LEVELS } from './levels.js';
import { createPlayer, stepArms, stepWalk, VR_BODY, WALK_BODY, add, sub, len } from './physics.js';
import { buildAreaObjects, createArms, disposeGroup, setCritter, meshFromBoxes, createMikuCompanion } from './scene.js';
import { sfx, unlockAudio } from './sound.js';
import { ITEMS } from './characters.js';
const awaitlessItems = () => ITEMS;

const $ = id => document.getElementById(id);
loadSettings();

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.xr.enabled = true;
renderer.xr.setReferenceSpaceType('local-floor');
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.add(new THREE.HemisphereLight(0xc7eaff, 0x253044, 1.7));
const keyLight = new THREE.DirectionalLight(0xfff2d9, 2.2);
keyLight.position.set(-4, 8, 5); scene.add(keyLight);
const fillLight = new THREE.PointLight(0x55eee5, 1.15, 7); fillLight.position.set(0, 1.8, 0.25);
const rig = new THREE.Group(); // moves and turns the player; the camera sits inside it
const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.05, 80);
camera.rotation.order = 'YXZ';
rig.add(camera); scene.add(rig);

const controllers = [0, 1].map(i => {
  const grip = renderer.xr.getControllerGrip(i);
  grip.addEventListener('connected', e => { grip.userData.source = e.data; });
  grip.addEventListener('disconnected', () => { grip.userData.source = null; });
  rig.add(grip);
  return grip;
});

const arms = createArms(SETTINGS.color);
arms.group.visible = false;
scene.add(arms.group);

// Black sphere around the head, used for loading transitions (works in VR too).
const fade = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8),
  new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.BackSide, transparent: true, opacity: 0, depthTest: false, fog: false }));
fade.renderOrder = 999; fade.visible = false;
scene.add(fade);

let area, objects, solids, player, yaw = 0, pitch = 0, pageIndex = {}, outfit = {}, tint = null;
const ECONOMY_KEY = 'lodgeCrawlers.economy.v1';
let economy = { coins: 1800, owned: [] };
try { economy = { ...economy, ...JSON.parse(localStorage.getItem(ECONOMY_KEY) || '{}') }; } catch {}
const saveEconomy = () => { try { localStorage.setItem(ECONOMY_KEY, JSON.stringify(economy)); } catch {} updateCoinHud(); };
function updateCoinHud() { const el = document.getElementById('coinHud'); if (el) el.textContent = `🪙 ${economy.coins.toLocaleString()} CRAWLER COINS`; }
let playing = false, warmup = 0, lastLocal = null, transition = null, respawnTimer = 0, snapReady = true;
let currentLevel = 0, hitCooldown = 0;
const miku = createMikuCompanion();
scene.add(miku);
miku.add(fillLight);
let mikuMoodTimer = 0, mikuMoodIndex = 0;
const completedLevels = new Set();

function loadArea(id, at, facing) {
  if (objects) { scene.remove(objects.group); disposeGroup(objects.group); }
  area = buildArea(id, SETTINGS, outfit);
  if (at) { area.spawn = at; area.yaw = facing || 0; } // arrive beside the door you used
  objects = buildAreaObjects(area);
  scene.add(objects.group);
  scene.background = new THREE.Color(area.background);
  scene.fog = new THREE.Fog(area.background, 18, 60);
  solids = area.boxes.filter(b => b.solid);
  pageIndex = {};
  dress();
  respawn();
}

function respawn() {
  player = createPlayer(area.spawn, renderer.xr.isPresenting ? VR_BODY : WALK_BODY);
  yaw = area.yaw; pitch = 0; lastLocal = null; warmup = 3;
}

function goTo({ area: id, at, yaw: facing }) {
  if (transition) return;
  sfx.door();
  transition = { id, at, facing, t: 0, loaded: false };
}

function press(button) {
  const a = button.action;
  button.flash = 0.25;
  sfx.button();
  if (a.type === 'go') goTo(a);
  if (a.type === 'computer') $('computerPanel').style.display = 'block';
  if (a.type === 'page') {
    const pages = area.pages[a.id];
    pageIndex[a.id] = ((pageIndex[a.id] || 0) + 1) % pages.length;
    objects.signs[a.id].userData.redraw(pages[pageIndex[a.id]]);
  }
  if (a.type === 'setting') {
    const cycle = (list, v) => list[(list.indexOf(v) + 1) % list.length];
    if (a.key === 'turnMode') SETTINGS.turnMode = cycle(['smooth', 'snap', 'off'], SETTINGS.turnMode);
    if (a.key === 'turnSpeed') SETTINGS.turnSpeed = cycle([60, 90, 120, 160, 200], SETTINGS.turnSpeed);
    if (a.key === 'armLength') SETTINGS.armLength = cycle([1, 1.1, 1.25, 1.4], SETTINGS.armLength);
    if (a.key === 'sound') SETTINGS.sound = !SETTINGS.sound;
    saveSettings();
    objects.signs.settings.userData.redraw(settingsLines(SETTINGS));
  }
  if (a.type === 'color') { SETTINGS.color = a.color; tint = null; saveSettings(); arms.setColor(a.color); dress(); }
  if (a.type === 'preview') { Object.assign(outfit, a.look); if (a.color) tint = a.color; dress(); }
  if (a.type === 'purchase') {
    const already = economy.owned.includes(a.itemId);
    const item = (awaitlessItems()).find(q => q.id === a.itemId);
    if (!item) return;
    if (!already && economy.coins < item.price) { const msg = document.getElementById('coinHud'); if (msg) msg.textContent = `NOT ENOUGH COINS · NEED ${item.price}`; return; }
    if (!already) { economy.coins -= item.price; economy.owned.push(a.itemId); saveEconomy(); }
    outfit[a.slot] = a.itemId; tint = null; dress();
    const msg = document.getElementById('coinHud'); if (msg) msg.textContent = already ? `EQUIPPED · ${item.label}` : `PURCHASED · ${item.label}`;
  }
  if (a.type === 'dailyReward') {
    const day = new Date().toISOString().slice(0,10);
    if (localStorage.getItem('lodgeCrawlers.daily') !== day) { economy.coins += 250; localStorage.setItem('lodgeCrawlers.daily', day); saveEconomy(); }
  }
  if (a.type === 'clear') { outfit = {}; tint = null; dress(); }
}

// Redraws the try-on character with the current colour and previewed items.
function dress() {
  const parts = critter({ color: tint || SETTINGS.color, look: outfit });
  for (const holder of objects.tryOns) setCritter(holder, parts);
}

// --- screen preview input ---------------------------------------------------
const keys = {};
let jumpQueued = false, move = null, look = null;
addEventListener('keydown', e => { keys[e.code] = true; if (e.code === 'Space') jumpQueued = true; });
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
const canvas = renderer.domElement;
canvas.addEventListener('pointerdown', e => {
  if (!playing || renderer.xr.isPresenting) return;
  canvas.setPointerCapture(e.pointerId);
  const p = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, time: performance.now(), travel: 0 };
  if (e.pointerType === 'touch' && e.clientX < innerWidth / 2 && !move) move = p; else if (!look) look = p;
});
canvas.addEventListener('pointermove', e => {
  for (const p of [move, look]) {
    if (!p || p.id !== e.pointerId) continue;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.travel += Math.abs(dx) + Math.abs(dy);
    if (p === look) { yaw -= dx * 0.005; pitch = Math.max(-1.4, Math.min(1.4, pitch - dy * 0.005)); }
    p.x = e.clientX; p.y = e.clientY;
  }
});
function endPointer(e) {
  for (const p of [move, look]) {
    if (!p || p.id !== e.pointerId) continue;
    if (e.type === 'pointerup' && p.travel < 12 && performance.now() - p.time < 400) tapAt(e.clientX, e.clientY);
    if (p === move) move = null; else look = null;
  }
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);

const ray = new THREE.Raycaster();
function tapAt(x, y) {
  camera.updateMatrixWorld();
  ray.setFromCamera(new THREE.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), camera);
  const hits = ray.intersectObjects(objects.buttons.map(b => b.object), true);
  if (!hits.length || hits[0].distance > 9) return;
  press(objects.buttons.find(b => b.object === hits[0].object.parent));
}

function updatePreview(dt) {
  let fwd = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  let side = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  if (move) { side += (move.x - move.x0) / 55; fwd -= (move.y - move.y0) / 55; }
  const m = Math.hypot(fwd, side);
  if (m > 1) { fwd /= m; side /= m; }
  const wish = [-Math.sin(yaw) * fwd + Math.cos(yaw) * side, -Math.cos(yaw) * fwd - Math.sin(yaw) * side];
  stepWalk(player, solids, dt, wish, jumpQueued);
  jumpQueued = false;
  rig.position.set(0, 0, 0); rig.rotation.y = 0;
  camera.position.set(...player.head);
  camera.rotation.set(pitch, yaw, 0);
}

// --- VR input ----------------------------------------------------------------
const UP = new THREE.Vector3(0, 1, 0);
const rotate = v => v.clone().applyAxisAngle(UP, yaw).toArray();

// Places the rig so the camera lands exactly on the physics head position.
function alignRig(local) {
  const o = rotate(local);
  rig.position.set(player.head[0] - o[0], player.head[1] - o[1], player.head[2] - o[2]);
  rig.rotation.y = yaw;
}

function updateVR(dt) {
  // three.js writes the headset pose into camera before this callback runs
  const local = camera.position.clone();
  if (warmup > 0) { // wait for real headset data after entering VR or changing area
    warmup--; alignRig(local); arms.arms.forEach(a => { a.hand.visible = a.arm.visible = false; });
    return;
  }
  const jumpRoom = lastLocal && local.distanceTo(lastLocal) > 0.4; // headset recentre
  const headMove = lastLocal && !jumpRoom ? rotate(local.clone().sub(lastLocal)) : [0, 0, 0];
  lastLocal = local;

  let respawnHeld = false;
  for (const c of controllers) {
    const src = c.userData.source, pad = src && src.gamepad;
    if (!pad) continue;
    if (pad.buttons[5] && pad.buttons[5].pressed) respawnHeld = true;
    if (src.handedness !== 'right') continue;
    const x = pad.axes.length > 2 ? pad.axes[2] : 0;
    if (SETTINGS.turnMode === 'smooth' && Math.abs(x) > 0.2) yaw -= x * THREE.MathUtils.degToRad(SETTINGS.turnSpeed) * dt;
    if (SETTINGS.turnMode === 'snap') {
      if (snapReady && Math.abs(x) > 0.7) { yaw -= Math.sign(x) * THREE.MathUtils.degToRad(CONFIG.snapAngle); snapReady = false; }
      if (Math.abs(x) < 0.3) snapReady = true;
    }
  }
  respawnTimer = respawnHeld ? respawnTimer + dt : 0;
  if (respawnTimer > 1) { respawnTimer = -1e9; respawn(); return; }

  const offsets = [null, null];
  for (const c of controllers) {
    const src = c.userData.source;
    if (!src || !c.visible || src.handedness === 'none') continue;
    const i = src.handedness === 'left' ? 0 : 1;
    offsets[i] = rotate(c.position.clone().sub(local).multiplyScalar(SETTINGS.armLength));
    arms.arms[i].hand.quaternion.setFromAxisAngle(UP, yaw).multiply(c.quaternion);
  }
  for (const e of stepArms(player, solids, dt, headMove, offsets)) {
    sfx.tap();
    const c = controllers.find(c => c.userData.source && c.userData.source.handedness === (e.hand ? 'right' : 'left'));
    const haptic = c && c.userData.source.gamepad && c.userData.source.gamepad.hapticActuators;
    if (haptic && haptic[0]) haptic[0].pulse(0.4, 30);
  }

  alignRig(local);

  // draw hands and arms
  const headQ = new THREE.Quaternion().setFromAxisAngle(UP, yaw).multiply(camera.quaternion);
  const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(headQ);
  const heading = Math.atan2(-forward.x, -forward.z);
  arms.arms.forEach((a, i) => {
    const h = player.hands[i];
    a.hand.visible = a.arm.visible = !!h.pos;
    if (!h.pos) return;
    a.hand.position.set(...h.pos);
    const shoulder = new THREE.Vector3(a.side * 0.2, -0.28, 0.05).applyAxisAngle(UP, heading).add(new THREE.Vector3(...player.head));
    a.arm.position.copy(shoulder).lerp(a.hand.position, 0.5);
    a.arm.scale.z = Math.max(0.01, shoulder.distanceTo(a.hand.position));
    a.arm.lookAt(a.hand.position);
  });

  // touch buttons with your hands
  for (const b of objects.buttons) {
    const near = player.hands.some(h => h.pos && len(sub(h.pos, b.pos.map((v, i) => Math.min(Math.max(h.pos[i], v - b.half[i]), v + b.half[i])))) < CONFIG.handRadius + 0.02);
    if (near && !b.held && !transition) press(b);
    b.held = near;
  }
}

// Safe-zone checks, checkpoint progression and simple monster AI.
function inZone(pos, zones = area.safeZones || []) {
  return zones.some(z => pos[0] >= z.min[0] && pos[0] <= z.max[0] && pos[1] >= z.min[1] && pos[1] <= z.max[1] && pos[2] >= z.min[2] && pos[2] <= z.max[2]);
}
function updateMikuCompanion(dt) {
  if (!player || !miku) return;
  const px = player.head[0], pz = player.head[2];
  const tx = px + Math.sin(yaw) * 1.65;
  const tz = pz + Math.cos(yaw) * 1.65;
  const ty = Math.max(0, player.head[1] - 1.28);
  const dx = tx - miku.position.x, dz = tz - miku.position.z;
  const distance = Math.hypot(dx, dz);
  const follow = distance > 8 ? 1 : 1 - Math.exp(-dt * (distance > 2.4 ? 3.8 : 1.8));
  miku.position.x += dx * follow;
  miku.position.z += dz * follow;
  miku.position.y += (ty - miku.position.y) * Math.min(1, dt * 7);
  const towardPlayer = Math.atan2(-(px - miku.position.x), -(pz - miku.position.z));
  miku.rotation.y += Math.atan2(Math.sin(towardPlayer - miku.rotation.y), Math.cos(towardPlayer - miku.rotation.y)) * Math.min(1, dt * 5);
  const moving = distance > 0.28;
  const bob = Math.sin(performance.now() * 0.006) * (moving ? 0.045 : 0.018);
  miku.position.y = ty + bob;
  const tails = miku.userData.pigtails || [];
  tails.forEach((tail, i) => { tail.rotation.z = (i ? -1 : 1) * (0.08 + Math.sin(performance.now() * 0.004 + i * 2) * (moving ? 0.18 : 0.07)); tail.rotation.x = Math.sin(performance.now() * 0.003 + i) * 0.08; });
  if (miku.userData.halo) miku.userData.halo.rotation.z += dt * 0.55;
  if (miku.userData.tag) miku.userData.tag.quaternion.copy(camera.quaternion).premultiply(miku.quaternion.clone().invert());
  mikuMoodTimer -= dt;
  if (mikuMoodTimer <= 0) {
    mikuMoodTimer = 7.5;
    const lines = ['MIKU: Let’s explore together!', 'MIKU: I’ll stay close!', 'MIKU: I think I heard something…', 'MIKU: You lead, I’ll follow!', 'MIKU: We can do this!'];
    const nearMonster = (objects.monsters || []).some(m => m.holder.position.distanceTo(miku.position) < 8);
    $('mikuHud').textContent = nearMonster ? 'MIKU: Stay close to me…' : lines[mikuMoodIndex++ % lines.length];
  }
}

function updateWorldSystems(dt) {
  const safe = inZone(player.head);
  $('safeHud').style.display = safe ? 'block' : 'none';
  if (hitCooldown > 0) hitCooldown -= dt;
  for (const m of (objects.monsters || [])) {
    const p = m.holder.position;
    const dx = player.head[0] - p.x, dz = player.head[2] - p.z;
    const d = Math.hypot(dx, dz);
    if (!safe && d > 1.25 && d < 28) {
      const step = Math.min(m.speed * dt, d - 1.05);
      const nx = p.x + dx / (d || 1) * step, nz = p.z + dz / (d || 1) * step;
      // The monster is physically prevented from crossing a safe-zone boundary.
      if (!inZone([nx, 1, nz])) { p.x = nx; p.z = nz; }
      m.holder.rotation.y = Math.atan2(dx, dz);
    }
    if (!safe && d < 1.15 && hitCooldown <= 0) {
      hitCooldown = 1.8;
      const msg = $('coinHud'); msg.textContent = 'TAGGED BY THE STALKER · RESPAWNING';
      const flash = $('hitFlash'); flash.style.display = 'flex'; setTimeout(() => { flash.style.display = 'none'; }, 420);
      respawn();
    }
  }
  const zones = area.levelZones || [];
  for (let i = 0; i < zones.length; i++) {
    const z = zones[i];
    if (player.head[0] >= z.min[0] && player.head[0] <= z.max[0] && player.head[2] >= z.min[2] && player.head[2] <= z.max[2]) currentLevel = i;
  }
  for (const z of zones) if (z.goal && Math.hypot(player.head[0] - z.goal[0], player.head[2] - z.goal[2]) < 1.35) completedLevels.add(z.id);
  const label = $('levelHud');
  if (label) label.textContent = `${(zones[currentLevel]?.name || (area.name === 'Monster Mode Arena' ? 'MONSTER MODE' : 'FREE ROAM')).toUpperCase()} · ${completedLevels.size}/3 CHECKPOINTS`; 
}

$('computerClose').onclick = () => $('computerPanel').style.display = 'none';
const keyboardRows = ['1234567890','QWERTYUIOP','ASDFGHJKL','ZXCVBNM'];
for (const row of keyboardRows) for (const ch of row) {
  const key = document.createElement('button'); key.textContent = ch;
  key.onclick = () => { const t = $('computerText'); t.value += ch.toLowerCase(); t.focus(); };
  $('computerKeys').appendChild(key);
}
for (const [label, fn] of [['SPACE', () => $('computerText').value += ' '], ['⌫', () => $('computerText').value = $('computerText').value.slice(0,-1)], ['CLEAR', () => $('computerText').value = ''], ['ENTER', () => $('computerText').value += '\n']]) {
  const key = document.createElement('button'); key.textContent = label; key.className = 'wide'; key.onclick = fn; $('computerKeys').appendChild(key);
}

// --- loop ----------------------------------------------------------------------
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 1 / 30);
  if (!area) return;
  if (playing && !transition && dt > 0) {
    if (renderer.xr.isPresenting) updateVR(dt); else updatePreview(dt);
    if (player.head[1] < -4) respawn();
    updateWorldSystems(dt);
    updateMikuCompanion(dt);
    for (const t of area.triggers || []) if (player.head.every((v, i) => v > t.min[i] && v < t.max[i])) goTo(t.action);
  } else if (!playing) {
    camera.position.set(...add(area.spawn, [0, 0.4, 0]));
    camera.rotation.set(-0.08, 0, 0);
  }
  if (transition) {
    transition.t += dt;
    if (!transition.loaded && transition.t >= 0.35) { loadArea(transition.id, transition.at, transition.facing); transition.loaded = true; }
    fade.material.opacity = Math.max(0, Math.min(1, 1.3 * (1 - Math.abs(transition.t - 0.4) / 0.35)));
    if (transition.t > 0.8) transition = null;
    // in VR keep the rig aligned while the screen is dark
    if (renderer.xr.isPresenting && transition && transition.loaded) {
      alignRig(camera.position);
      lastLocal = null; arms.arms.forEach(a => { a.hand.visible = a.arm.visible = false; });
    }
  }
  fade.visible = !!transition;
  if (fade.visible) { rig.updateMatrixWorld(true); camera.getWorldPosition(fade.position); }
  for (const s of objects.spinners) s.rotation.y += dt * 0.7;
  if (objects.displays.mirror) objects.displays.mirror.rotation.y = objects.displays.mirrorYaw + Math.sin(performance.now() / 1400) * 0.5;
  for (const b of objects.buttons) {
    b.flash = Math.max(0, b.flash - dt);
    b.object.scale.setScalar(b.flash > 0 ? 0.9 : 1);
  }
  renderer.render(scene, camera);
});

addEventListener('resize', () => {
  if (renderer.xr.isPresenting) return;
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// --- menu ------------------------------------------------------------------------
function startPreview() {
  unlockAudio();
  playing = true;
  $('menu').style.display = 'none';
  document.body.classList.add('playing');
}
function showMenu() {
  playing = false; move = look = null; transition = null; fade.visible = false; $('computerPanel').style.display = 'none';
  $('menu').style.display = 'flex';
  document.body.classList.remove('playing');
}
$('play').onclick = () => { respawn(); startPreview(); };
$('back').onclick = showMenu;
const monsterModeButton = document.createElement('button'); monsterModeButton.textContent = 'Enter Monster Mode Arena'; monsterModeButton.onclick = () => { loadArea('monster'); startPreview(); }; $('menu').insertBefore(monsterModeButton, $('msg'));
$('jump').addEventListener('pointerdown', () => { jumpQueued = true; });

$('vr').onclick = async () => {
  unlockAudio();
  try {
    const session = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'] });
    session.addEventListener('end', () => {
      arms.group.visible = false;
      camera.position.set(0, 0, 0); camera.quaternion.identity();
      camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
      renderer.setSize(innerWidth, innerHeight);
      respawn(); showMenu();
    });
    renderer.xr.setFramebufferScaleFactor(1.0);
    await renderer.xr.setSession(session);
    if (session.supportedFrameRates && session.updateTargetFrameRate && [...session.supportedFrameRates].includes(72)) {
      session.updateTargetFrameRate(72).catch(() => {});
    }
    respawn(); arms.group.visible = true; startPreview();
  } catch (err) {
    $('msg').textContent = 'Could not start VR: ' + err.message;
  }
};

loadArea('world');
miku.position.set(area.spawn[0] + 1.6, 0, area.spawn[2] + 1.6);
updateCoinHud();
$('play').disabled = false;
$('msg').textContent = '';
const vrReady = navigator.xr ? navigator.xr.isSessionSupported('immersive-vr') : Promise.resolve(false);
vrReady.catch(() => false).then(ok => {
  $('vr').disabled = !ok;
  $('vr').textContent = ok ? 'Enter VR' : 'VR: open this page on your Quest';
});
