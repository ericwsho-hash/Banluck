const { WebSocketServer } = require('ws');
const port = process.env.PORT || 8080;
const wss = new WebSocketServer({ port });

const rooms = new Map();

wss.on('connection', (ws) => {
  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data);
      if (msg.type === 'join') {
        ws.roomCode = msg.roomCode;
        if (!rooms.has(msg.roomCode)) rooms.set(msg.roomCode, new Set());
        rooms.get(msg.roomCode).add(ws);
        broadcast(msg.roomCode, msg);
      } else if (ws.roomCode) {
        broadcast(ws.roomCode, msg);
      }
    } catch (e) {}
  });

  ws.on('close', () => {
    if (ws.roomCode && rooms.has(ws.roomCode)) {
      rooms.get(ws.roomCode).delete(ws);
    }
  });
});

function broadcast(roomCode, msg) {
  const clients = rooms.get(roomCode);
  if (!clients) return;
  const data = JSON.stringify(msg);
  clients.forEach(c => {
    if (c.readyState === 1) c.send(data);
  });
}

console.log('Relay running on port', port);