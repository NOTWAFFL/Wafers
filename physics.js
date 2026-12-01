// Collision and gorilla-style arm locomotion. Pure JavaScript (no graphics).
// World solids are axis-aligned boxes: { min:[x,y,z], max:[x,y,z] }.
import { CONFIG } from './config.js';

export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const len = a => Math.hypot(a[0], a[1], a[2]);

export const VR_BODY = [{ y: 0, r: 0.15 }, { y: -0.45, r: 0.25 }];
export const WALK_BODY = [{ y: 0, r: 0.15 }, { y: -0.95, r: 0.25 }];

// Pushes a sphere out of every box it overlaps. Mutates p, returns contact normals.
export function resolveSphere(p, r, solids) {
  const normals = [];
  for (let pass = 0; pass < 3; pass++) {
    let moved = false;
    for (const b of solids) {
      if (p[0] + r <= b.min[0] || p[0] - r >= b.max[0] || p[1] + r <= b.min[1] ||
          p[1] - r >= b.max[1] || p[2] + r <= b.min[2] || p[2] - r >= b.max[2]) continue;
      const c = [0, 1, 2].map(i => Math.min(Math.max(p[i], b.min[i]), b.max[i]));
      const d = sub(p, c);
      const dist = len(d);
      if (dist >= r - 1e-5) continue;
      let n, push;
      if (dist > 1e-6) { n = mul(d, 1 / dist); push = r - dist; }
      else { // centre is inside the box: leave through the nearest face
        let best = Infinity;
        for (let i = 0; i < 3; i++) {
          for (const [depth, s] of [[p[i] - b.min[i], -1], [b.max[i] - p[i], 1]]) {
            if (depth < best) { best = depth; n = [0, 0, 0]; n[i] = s; }
          }
        }
        push = best + r;
      }
      p[0] += n[0] * push; p[1] += n[1] * push; p[2] += n[2] * push;
      normals.push(n);
      moved = true;
    }
    if (!moved) break;
  }
  return normals;
}

// Moves a sphere and stops at the first thing it touches.
export function sweepHand(from, to, r, solids) {
  const delta = sub(to, from);
  const steps = Math.max(1, Math.ceil(len(delta) / (r * 0.5)));
  for (let i = 1; i <= steps; i++) {
    const p = add(from, mul(delta, i / steps));
    const normals = resolveSphere(p, r, solids);
    if (normals.length) return { hit: true, pos: p, normal: normals[0] };
  }
  return { hit: false, pos: to.slice(), normal: null };
}

// Moves the whole body, sliding along surfaces.
export function moveBody(head, delta, body, solids) {
  const steps = Math.max(1, Math.ceil(len(delta) / 0.08));
  const part = mul(delta, 1 / steps);
  let p = head.slice();
  const normals = [];
  for (let i = 0; i < steps; i++) {
    p = add(p, part);
    for (let pass = 0; pass < 2; pass++) {
      for (const s of body) {
        const c = [p[0], p[1] + s.y, p[2]];
        const n = resolveSphere(c, s.r, solids);
        if (n.length) { p = [c[0], c[1] - s.y, c[2]]; normals.push(...n); }
      }
    }
  }
  return { pos: p, normals };
}

export function createPlayer(spawn, body = VR_BODY) {
  const hand = () => ({ pos: null, touching: false, normal: null });
  return { head: spawn.slice(), vel: [0, 0, 0], body, hands: [hand(), hand()], history: [], wasTouching: false, grounded: false };
}

// offsets: world-space vectors from head to each real hand (null if not tracked).
// headMove: how far the real head moved in the room this frame.
export function stepArms(player, solids, dt, headMove, offsets) {
  const events = [];
  const R = CONFIG.handRadius;
  const start = moveBody(player.head, headMove, player.body, solids).pos;

  player.vel[1] -= CONFIG.gravity * dt;
  const desired = mul(player.vel, dt);
  let correction = [0, 0, 0];
  let count = 0;

  player.hands.forEach((h, i) => {
    const off = offsets[i];
    if (!off) { h.touching = false; h.pos = null; return; }
    if (!h.pos) h.pos = sweepHand(start, add(start, off), R, solids).pos;
    const real = add(start, off);
    const target = add(real, desired);
    if (h.touching && dot(sub(real, h.pos), h.normal) <= 0.001) {
      correction = add(correction, sub(h.pos, target)); count++;
      return;
    }
    const hit = sweepHand(h.pos, target, R, solids);
    if (hit.hit) {
      if (!h.touching) events.push({ type: 'tap', hand: i });
      h.touching = true; h.normal = hit.normal; h.pos = hit.pos;
      correction = add(correction, sub(hit.pos, target)); count++;
    } else h.touching = false;
  });

  let delta = desired;
  if (count) delta = add(delta, mul(correction, 1 / count));
  if (len(delta) > 0.5) delta = mul(delta, 0.5 / len(delta));
  const moved = moveBody(start, delta, player.body, solids);
  player.head = moved.pos;
  player.grounded = moved.normals.some(n => n[1] > 0.6);

  player.hands.forEach((h, i) => {
    const off = offsets[i];
    if (!off) return;
    const real = add(player.head, off);
    if (h.touching) {
      if (len(sub(real, h.pos)) > CONFIG.unstickDistance) {
        h.touching = false;
        h.pos = sweepHand(player.head, real, R, solids).pos;
      }
    } else {
      const hit = sweepHand(h.pos, real, R, solids);
      // If the hand is snagged far behind the controller, bring it back from the head.
      h.pos = len(sub(hit.pos, real)) > CONFIG.unstickDistance ? sweepHand(player.head, real, R, solids).pos : hit.pos;
    }
  });

  const touching = player.hands.some(h => h.touching);
  if (touching) {
    // Remember how fast the arms are pushing us, ignoring real-room head motion.
    player.history.push(mul(sub(player.head, start), 1 / dt));
    if (player.history.length > 8) player.history.shift();
    player.vel = [0, 0, 0];
  } else {
    if (player.wasTouching && player.history.length) {
      const avg = mul(player.history.reduce(add, [0, 0, 0]), 1 / player.history.length);
      let v = len(avg) > CONFIG.jumpThreshold ? mul(avg, CONFIG.jumpMultiplier) : mul(avg, 0.4);
      if (len(v) > CONFIG.maxSpeed) v = mul(v, CONFIG.maxSpeed / len(v));
      player.vel = v;
    }
    player.history.length = 0;
    applyContacts(player, moved.normals, dt);
  }
  player.wasTouching = touching;
  return events;
}

function applyContacts(player, normals, dt) {
  for (const n of normals) {
    const into = dot(player.vel, n);
    if (into < 0) player.vel = sub(player.vel, mul(n, into));
  }
  if (player.grounded) {
    const f = Math.max(0, 1 - 8 * dt);
    player.vel[0] *= f; player.vel[2] *= f;
  }
}

// Simple walking used by the phone/desktop preview.
export function stepWalk(player, solids, dt, wish, jump) {
  if (jump && player.grounded) { player.vel[1] = 4.45; player.grounded = false; }
  const control = player.grounded ? 13.5 : 4.0;
  const targetX = wish[0] * CONFIG.walkSpeed, targetZ = wish[1] * CONFIG.walkSpeed;
  const blend = Math.min(1, control * dt);
  player.vel[0] += (targetX - player.vel[0]) * blend;
  player.vel[2] += (targetZ - player.vel[2]) * blend;
  if (Math.hypot(wish[0], wish[1]) < 0.01 && player.grounded) {
    const friction = Math.max(0, 1 - 10 * dt);
    player.vel[0] *= friction; player.vel[2] *= friction;
  }
  player.vel[1] -= CONFIG.gravity * dt;
  const delta = mul(player.vel, dt);
  let moved = moveBody(player.head, delta, player.body, solids);
  const wanted = Math.hypot(delta[0], delta[2]);
  const got = p => Math.hypot(p[0] - player.head[0], p[2] - player.head[2]);
  if (player.grounded && wanted > 0 && got(moved.pos) < wanted * 0.8) { // try stepping up
    const up = moveBody(player.head, [0, 0.28, 0], player.body, solids);
    const over = moveBody(up.pos, [delta[0], 0, delta[2]], player.body, solids);
    const down = moveBody(over.pos, [0, -0.28, 0], player.body, solids);
    if (got(down.pos) > got(moved.pos) + 0.002) moved = { pos: down.pos, normals: [[0, 1, 0]] };
  }
  player.head = moved.pos;
  player.grounded = moved.normals.some(n => n[1] > 0.6);
  for (const n of moved.normals) if (n[1] > 0.6 && player.vel[1] < 0) player.vel[1] = 0;
  if (moved.normals.some(n => n[1] < -0.6) && player.vel[1] > 0) player.vel[1] = 0;
}
