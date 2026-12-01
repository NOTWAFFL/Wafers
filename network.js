// Room-code multiplayer transport. Requires the included Node server (npm start).
export function connectRoom(mode, code, callbacks = {}) {
  return new Promise((resolve, reject) => {
    const scheme = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${scheme}//${location.host}/ws`);
    let settled = false;
    ws.addEventListener('open', () => ws.send(JSON.stringify({ type: mode, code: (code || '').trim().toUpperCase() })));
    ws.addEventListener('message', e => {
      let msg; try { msg = JSON.parse(e.data); } catch { return; }
      if (msg.type === 'room' && !settled) { settled = true; callbacks.status?.(`Room ${msg.code} ready · share this code`); resolve({ ws, id: msg.id, code: msg.code }); }
      else if (msg.type === 'error' && !settled) { settled = true; reject(new Error(msg.message)); }
      else if (msg.type === 'players') callbacks.players?.(msg.players || []);
    });
    ws.addEventListener('error', () => { if (!settled) reject(new Error('Could not reach multiplayer server. Start the included server first.')); });
    ws.addEventListener('close', () => callbacks.status?.('Disconnected from room'));
  });
}
export function sendRoomState(room, state) {
  if (room?.ws?.readyState === WebSocket.OPEN) room.ws.send(JSON.stringify({ type: 'state', state }));
}
