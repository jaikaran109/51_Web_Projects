/* Real-Time Chat Platform Server */
import express from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';

const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

// Store: roomId -> { messages: [], users: Set, typing: Set }
const rooms = {};

io.on('connection', (socket) => {
  console.log(`Chat user connected: ${socket.id}`);

  socket.on('join-chat', (roomId, callback) => {
    if (!rooms[roomId]) {
      rooms[roomId] = { messages: [], users: new Set(), typing: new Set() };
    }
    socket.join(roomId);
    socket.data.roomId = roomId; // store for reference
    rooms[roomId].users.add(socket.id);

    // Send history
    const history = rooms[roomId].messages.slice(-50);
    callback({ success: true, history });

    // Notify others
    io.to(roomId).emit('room-users', rooms[roomId].users.size);
    io.to(roomId).emit('message', {
      user: 'system',
      text: `${socket.id.substring(0, 4)} has joined the room`,
      createdAt: new Date().toISOString()
    });
  });

  socket.on('chat-message', ({ room, text }) => {
    if (!rooms[room]) return;
    const msg = {
      user: socket.id,
      text,
      createdAt: new Date().toISOString()
    };
    rooms[room].messages.push(msg);
    // Keep only last 100 messages
    rooms[room].messages = rooms[room].messages.slice(-100);
    io.to(room).emit('message', msg);
  });

  socket.on('typing', () => {
    if (!socket.data.roomId) return;
    rooms[socket.data.roomId].typing.add(socket.id);
    socket.to(socket.data.roomId).emit('typing', socket.id.substring(0, 4));
  });

  socket.on('stop-typing', () => {
    if (!socket.data.roomId) return;
    rooms[socket.data.roomId].typing.delete(socket.id);
    socket.to(socket.data.roomId).emit('typing', '');
  });

  socket.on('disconnect', () => {
    console.log(`Chat user disconnected: ${socket.id}`);
    for (const roomId in rooms) {
      if (rooms[roomId].users.has(socket.id)) {
        rooms[roomId].users.delete(socket.id);
        io.to(roomId).emit('room-users', rooms[roomId].users.size);
        io.to(roomId).emit('message', {
          user: 'system',
          text: `${socket.id.substring(0, 4)} has left the room`,
          createdAt: new Date().toISOString()
        });
      }
    }
  });
});

// Health check
app.get('/', (req, res) => res.send('Chat server running'));

const PORT = process.env.PORT || 3002;
server.listen(PORT, () => {
  console.log(`Chat server running at http://localhost:${PORT}`);
});
