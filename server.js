// TikTok LIVE comment -> TTS server
// Connects to a TikTok LIVE stream, forwards chat comments to the browser
// over Socket.IO. The browser speaks them with the built-in speech engine.

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { WebcastPushConnection } = require('tiktok-live-connector');

const PORT = process.env.PORT || 3000;
const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

let connection = null;

function disconnect() {
  if (connection) {
    try { connection.disconnect(); } catch (_) {}
    connection = null;
  }
}

io.on('connection', (socket) => {
  socket.on('connect-tiktok', async (username) => {
    username = String(username || '').replace('@', '').trim();
    if (!username) return socket.emit('status', 'Enter a TikTok username first.');

    disconnect();
    socket.emit('status', `Connecting to @${username} ...`);

    connection = new WebcastPushConnection(username);

    try {
      const state = await connection.connect();
      socket.emit('status', `Connected to @${username} (room ${state.roomId})`);
    } catch (err) {
      socket.emit('status', `Could not connect: ${err.message || err}. Is @${username} LIVE right now?`);
      connection = null;
      return;
    }

    connection.on('chat', (data) => {
      io.emit('comment', {
        user: data.nickname || data.uniqueId,
        text: data.comment,
      });
    });

    connection.on('member', (data) => {
      io.emit('join', { user: data.nickname || data.uniqueId });
    });

    connection.on('gift', (data) => {
      // Only emit at the end of a streak so a gift isn't announced repeatedly
      if (data.giftType === 1 && !data.repeatEnd) return;
      io.emit('gift', {
        user: data.nickname || data.uniqueId,
        gift: data.giftName,
        count: data.repeatCount || 1,
      });
    });

    connection.on('streamEnd', () => {
      io.emit('status', 'The stream has ended.');
      disconnect();
    });

    connection.on('disconnected', () => io.emit('status', 'Disconnected from TikTok.'));
  });

  socket.on('disconnect-tiktok', () => {
    disconnect();
    socket.emit('status', 'Disconnected.');
  });
});

server.listen(PORT, () => {
  console.log(`TTS server running: http://localhost:${PORT}`);
});
