// All tuning numbers in one place. Edit these to change how the game feels.
export const CONFIG = {
  gravity: 9.8,
  armLength: 1.25,        // 1 = real arm length
  handRadius: 0.07,
  unstickDistance: 0.7,   // a stuck hand lets go if your real hand drifts this far
  jumpMultiplier: 1.15,
  jumpThreshold: 0.8,     // push speed (m/s) needed to launch
  maxSpeed: 6.5,
  turnSpeed: 120,         // degrees per second
  snapAngle: 45,
  walkSpeed: 3.2,         // screen preview only
};

export const PLAYER_COLORS = [
  ['Moss', '#5f9e4a'], ['Sky', '#3f8fd8'], ['Ember', '#d8552f'],
  ['Plum', '#8d55b8'], ['Sun', '#e3b82d'], ['Snow', '#dfe3e6'],
];

const KEY = 'lodgeCrawlers.v1';
export const SETTINGS = { turnMode: 'smooth', turnSpeed: CONFIG.turnSpeed, armLength: CONFIG.armLength, color: '#5f9e4a', sound: true };

export function loadSettings() {
  try { Object.assign(SETTINGS, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* storage blocked: use defaults */ }
}
export function saveSettings() {
  try { localStorage.setItem(KEY, JSON.stringify(SETTINGS)); } catch (e) { /* ignore */ }
}
