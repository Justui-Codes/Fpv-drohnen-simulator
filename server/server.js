#!/usr/bin/env node
/* FPV Drone Simulator: multiplayer relay server.
   - No dependencies: plain Node.js (>= 18), its own small WebSocket implementation.
   - Serves the game (index.html, icons, PWA files) and the WebSocket endpoint /ws on the same port.
   - Rooms with a 4-character code, up to 8 pilots. The host's game stays in charge (same protocol as the
     peer-to-peer mode); the server only relays messages and keeps a public list of open rooms.
   Start: node server/server.js   (PORT=8080 by default, HOST=0.0.0.0) */
'use strict';
const http = require('http'), crypto = require('crypto'), fs = require('fs'), path = require('path');

const PORT = +process.env.PORT || 8080, HOST = process.env.HOST || '0.0.0.0';
const ROOT = path.resolve(__dirname, '..');
const MAXP = 8, MAX_ROOMS = +process.env.MAX_ROOMS || 500, MAX_PER_IP = +process.env.MAX_PER_IP || 24;
const MAX_MSG = 64 * 1024, RATE = 240; /* messages per second per connection (burst bucket) */
const CH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const log = (...a) => console.log(new Date().toISOString(), ...a);

/* ---------------- static files ---------------- */
const FILES = { '/': 'index.html', '/index.html': 'index.html', '/sw.js': 'sw.js', '/manifest.webmanifest': 'manifest.webmanifest',
  '/icon-180.png': 'icon-180.png', '/icon-192.png': 'icon-192.png', '/icon-512.png': 'icon-512.png' };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
function serveStatic(req, res) {
  const url = new URL(req.url, 'http://x'), name = FILES[url.pathname];
  if (!name) { res.writeHead(404, { 'content-type': 'text/plain' }); res.end('Not found'); return; }
  const file = path.join(ROOT, name);
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404, { 'content-type': 'text/plain' }); res.end('Not found'); return; }
    /* mark the page so the game knows it can use this server for multiplayer */
    if (name === 'index.html') buf = Buffer.from(buf.toString('utf8').replace('<head>', '<head>\n<meta name="fpv-server" content="/ws">'));
    res.writeHead(200, { 'content-type': TYPES[path.extname(name)] || 'application/octet-stream', 'cache-control': name === 'index.html' || name === 'sw.js' ? 'no-cache' : 'public, max-age=86400' });
    res.end(req.method === 'HEAD' ? undefined : buf);
  });
}

/* ---------------- rooms ---------------- */
const rooms = new Map();      /* code -> { code, host: Client, peers: Map<pid, Client>, nextPid, meta, created } */
const ipCount = new Map();
function newCode() { for (let t = 0; t < 200; t++) { let c = ''; for (let i = 0; i < 4; i++) c += CH[crypto.randomInt(CH.length)]; if (!rooms.has(c)) return c; } return null; }
function roomList() {
  const out = [];
  for (const r of rooms.values()) {
    const m = r.meta || {}; if (m.private) continue;
    out.push({ code: r.code, name: String(m.name || 'Pilot').slice(0, 16), n: 1 + r.peers.size, max: MAXP, mode: String(m.mode || 'race').slice(0, 10), map: String(m.map || '').slice(0, 40), inGame: !!m.inGame });
  }
  return out.sort((a, b) => (a.inGame - b.inGame) || (b.n - a.n)).slice(0, 50);
}
function closeRoom(r, why) {
  rooms.delete(r.code);
  for (const p of r.peers.values()) { p.room = null; p.send({ op: 'closed', why }); }
  r.peers.clear(); log('room', r.code, 'closed:', why, '· rooms', rooms.size);
}
function leaveRoom(c) {
  const r = c.room; if (!r) return; c.room = null;
  if (r.host === c) closeRoom(r, 'host left');
  else if (r.peers.get(c.pid) === c) { r.peers.delete(c.pid); r.host.send({ op: 'gone', pid: c.pid }); }
}
function onMessage(c, msg) {
  let o; try { o = JSON.parse(msg); } catch (e) { return; }
  if (!o || typeof o !== 'object') return;
  const r = c.room;
  switch (o.op) {
    case 'host': {
      leaveRoom(c);
      if (rooms.size >= MAX_ROOMS) { c.send({ op: 'error', msg: 'Server full: too many rooms. Try again later.' }); return; }
      const code = newCode(); if (!code) { c.send({ op: 'error', msg: 'No free room code.' }); return; }
      const room = { code, host: c, peers: new Map(), nextPid: 1, meta: o.meta && typeof o.meta === 'object' ? o.meta : {}, created: Date.now() };
      rooms.set(code, room); c.room = room; c.send({ op: 'hosted', code }); log('room', code, 'opened · rooms', rooms.size);
      return;
    }
    case 'join': {
      leaveRoom(c);
      const room = rooms.get(String(o.code || '').toUpperCase());
      if (!room) { c.send({ op: 'nojoin', why: 'Room not found. Check the code. The host must keep the room open.' }); return; }
      if (room.peers.size + 1 >= MAXP) { c.send({ op: 'nojoin', why: 'The room is full (max. 8 pilots).' }); return; }
      const pid = room.nextPid++; c.pid = pid; c.room = room; room.peers.set(pid, c);
      room.host.send({ op: 'peer', pid }); c.send({ op: 'joined', code: room.code });
      return;
    }
    case 'leave': leaveRoom(c); return;
    case 'list': c.send({ op: 'rooms', rooms: roomList() }); return;
    case 'meta': if (r && r.host === c && o.meta && typeof o.meta === 'object') r.meta = o.meta; return;
    /* host -> one guest */
    case 'to': { if (!r || r.host !== c) return; const p = r.peers.get(o.pid); if (p) p.send({ op: 'down', m: o.m }); return; }
    /* host -> every guest (except one) */
    case 'all': { if (!r || r.host !== c) return; for (const [pid, p] of r.peers) if (pid !== o.except) p.send({ op: 'down', m: o.m }); return; }
    case 'kick': { if (!r || r.host !== c) return; const p = r.peers.get(o.pid); if (p) { r.peers.delete(o.pid); p.room = null; p.send({ op: 'closed', why: 'removed by host' }); } return; }
    /* guest -> host */
    case 'up': { if (!r || r.host === c) return; r.host.send({ op: 'from', pid: c.pid, m: o.m }); return; }
    case 'ping': c.send({ op: 'pong', t: o.t }); return;
  }
}

/* ---------------- minimal WebSocket (RFC 6455, text frames) ---------------- */
class Client {
  constructor(sock, ip) {
    this.sock = sock; this.ip = ip; this.buf = Buffer.alloc(0); this.frag = []; this.alive = true; this.room = null; this.pid = 0; this.closed = false;
    this.tokens = RATE; this.last = Date.now();
    sock.setNoDelay(true);
    sock.on('data', d => this.onData(d));
    sock.on('close', () => this.cleanup()); sock.on('error', () => this.cleanup());
  }
  frame(op, payload) {
    const n = payload.length; let head;
    if (n < 126) { head = Buffer.alloc(2); head[1] = n; }
    else if (n < 65536) { head = Buffer.alloc(4); head[1] = 126; head.writeUInt16BE(n, 2); }
    else { head = Buffer.alloc(10); head[1] = 127; head.writeBigUInt64BE(BigInt(n), 2); }
    head[0] = 0x80 | op; return Buffer.concat([head, payload]);
  }
  send(o) { if (this.closed) return; try { this.sock.write(this.frame(1, Buffer.from(JSON.stringify(o)))); } catch (e) { } }
  close(code) { if (this.closed) return; const b = Buffer.alloc(2); b.writeUInt16BE(code || 1000); try { this.sock.write(this.frame(8, b)); this.sock.end(); } catch (e) { } this.cleanup(); }
  cleanup() {
    if (this.closed) return; this.closed = true; leaveRoom(this);
    const n = (ipCount.get(this.ip) || 1) - 1; if (n > 0) ipCount.set(this.ip, n); else ipCount.delete(this.ip);
    try { this.sock.destroy(); } catch (e) { }
  }
  onData(d) {
    this.buf = this.buf.length ? Buffer.concat([this.buf, d]) : d;
    while (this.buf.length >= 2) {
      const b0 = this.buf[0], b1 = this.buf[1], fin = b0 & 0x80, op = b0 & 0x0f, masked = b1 & 0x80;
      let len = b1 & 0x7f, off = 2;
      if (len === 126) { if (this.buf.length < 4) return; len = this.buf.readUInt16BE(2); off = 4; }
      else if (len === 127) { if (this.buf.length < 10) return; const big = this.buf.readBigUInt64BE(2); if (big > BigInt(MAX_MSG)) { this.close(1009); return; } len = Number(big); off = 10; }
      if (len > MAX_MSG) { this.close(1009); return; }
      if (!masked) { this.close(1002); return; }  /* clients must mask */
      if (this.buf.length < off + 4 + len) return;
      const mask = this.buf.subarray(off, off + 4), data = Buffer.from(this.buf.subarray(off + 4, off + 4 + len));
      for (let i = 0; i < data.length; i++) data[i] ^= mask[i & 3];
      this.buf = this.buf.subarray(off + 4 + len);
      if (op === 8) { this.close(1000); return; }
      if (op === 9) { try { this.sock.write(this.frame(10, data)); } catch (e) { } continue; }
      if (op === 10) { this.alive = true; continue; }
      if (op === 1 || op === 0) {
        this.frag.push(data);
        if (!fin) { if (this.frag.reduce((s, x) => s + x.length, 0) > MAX_MSG) { this.close(1009); return; } continue; }
        const msg = Buffer.concat(this.frag).toString('utf8'); this.frag = [];
        /* token bucket against floods */
        const now = Date.now(); this.tokens = Math.min(RATE, this.tokens + (now - this.last) * RATE / 1000); this.last = now;
        if (this.tokens < 1) continue; this.tokens--;
        this.alive = true; onMessage(this, msg);
      } else if (op === 2) { /* binary: not used */ }
    }
  }
}

/* ---------------- HTTP server ---------------- */
const server = http.createServer((req, res) => {
  if (req.url === '/healthz' || req.url.startsWith('/healthz?')) {
    res.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'cache-control': 'no-store' });
    res.end(JSON.stringify({ fpv: true, ws: '/ws', rooms: rooms.size, max: MAX_ROOMS })); return;
  }
  if (req.url === '/rooms') {
    res.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'cache-control': 'no-store' });
    res.end(JSON.stringify(roomList())); return;
  }
  if (req.method === 'GET' || req.method === 'HEAD') return serveStatic(req, res);
  res.writeHead(405); res.end();
});
server.on('upgrade', (req, sock) => {
  const url = new URL(req.url, 'http://x'), key = req.headers['sec-websocket-key'];
  if (url.pathname !== '/ws' || !key || String(req.headers.upgrade || '').toLowerCase() !== 'websocket') { sock.end('HTTP/1.1 400 Bad Request\r\n\r\n'); return; }
  const ip = String(req.headers['x-forwarded-for'] || sock.remoteAddress || '').split(',')[0].trim();
  const n = ipCount.get(ip) || 0; if (n >= MAX_PER_IP) { sock.end('HTTP/1.1 429 Too Many Requests\r\n\r\n'); return; }
  ipCount.set(ip, n + 1);
  const accept = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
  const c = new Client(sock, ip); clients.add(c); sock.on('close', () => clients.delete(c));
  c.send({ op: 'hello', v: 1, maxPlayers: MAXP });
});
const clients = new Set();
/* heartbeat: drop dead connections (mobile networks) */
setInterval(() => {
  for (const c of clients) {
    if (!c.alive) { c.cleanup(); clients.delete(c); continue; }
    c.alive = false; try { c.sock.write(c.frame(9, Buffer.alloc(0))); } catch (e) { }
  }
}, 25000).unref();

server.listen(PORT, HOST, () => log('FPV multiplayer server on http://' + HOST + ':' + PORT + '  (game: /, WebSocket: /ws, health: /healthz)'));
const stop = () => { log('shutting down'); for (const r of [...rooms.values()]) closeRoom(r, 'server restart'); server.close(); setTimeout(() => process.exit(0), 300).unref(); };
process.on('SIGTERM', stop); process.on('SIGINT', stop);
module.exports = { server, rooms };
