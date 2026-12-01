// Lightweight room-code server for Lodge Crawlers. Run: npm install && npm start
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer, WebSocket } = require('ws');
const ROOT = __dirname;
const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml' };
const server = http.createServer((req, res) => {
  let pathname = decodeURIComponent((req.url || '/').split('?')[0]);
  if (pathname === '/') pathname = '/index.html';
  const file = path.resolve(ROOT, '.' + pathname);
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end('Not found'); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(file).pipe(res);
});
const wss = new WebSocketServer({ server, path: '/ws' });
const rooms = new Map();
const makeCode = () => { const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c; do { c = Array.from({length:6},()=>chars[Math.floor(Math.random()*chars.length)]).join(''); } while (rooms.has(c)); return c; };
function broadcast(room) {
  const players = [...room.clients].filter(c => c.readyState === WebSocket.OPEN).map(c => ({ id:c.id, ...(c.state || {}) }));
  for (const c of room.clients) if (c.readyState === WebSocket.OPEN) c.send(JSON.stringify({ type:'players', players }));
}
wss.on('connection', ws => {
  ws.id = Math.random().toString(36).slice(2,10); ws.room = null; ws.state = {};
  ws.on('message', raw => {
    let m; try { m = JSON.parse(raw.toString()); } catch { return; }
    if (m.type === 'create' || m.type === 'join') {
      if (ws.room) return;
      const code = m.type === 'create' ? makeCode() : String(m.code || '').toUpperCase();
      let room = rooms.get(code);
      if (m.type === 'join' && !room) return ws.send(JSON.stringify({type:'error',message:'Room code not found.'}));
      if (!room) { room = { clients:new Set() }; rooms.set(code, room); }
      if (room.clients.size >= 8) return ws.send(JSON.stringify({type:'error',message:'Room is full (8 players maximum).'}));
      ws.room = code; room.clients.add(ws);
      ws.send(JSON.stringify({ type:'room', code, id:ws.id })); broadcast(room);
    } else if (m.type === 'state' && ws.room) {
      ws.state = { x:Number(m.state?.x)||0, y:Number(m.state?.y)||0, z:Number(m.state?.z)||0, yaw:Number(m.state?.yaw)||0, color:String(m.state?.color||'#5f9e4a').slice(0,16) };
      const room = rooms.get(ws.room); if (room) broadcast(room);
    }
  });
  ws.on('close', () => { const room = rooms.get(ws.room); if (room) { room.clients.delete(ws); if (!room.clients.size) rooms.delete(ws.room); else broadcast(room); } });
});
const port = Number(process.env.PORT || 8080);
server.listen(port, '0.0.0.0', () => console.log(`Lodge Crawlers running at http://localhost:${port}`));
