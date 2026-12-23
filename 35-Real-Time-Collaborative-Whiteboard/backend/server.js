/* Real-Time Collaborative Whiteboard Server */
import express from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import fs from 'fs';
import path from 'path';

const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

// Ensure data directory exists
const DATA_DIR = path.join(process.cwd(), 'whiteboard-data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// In-memory storage for whiteboard rooms
const rooms = {}; // roomId -> { drawing: { userId, path }[], cursors: {} }

// Helper: save room data to file
function saveRoom(roomId) {
  const room = rooms[roomId];
  if (!room) return;
  fs.writeFileSync(
    path.join(DATA_DIR, `${roomId}.json`),
    JSON.stringify(room, null, 2)
  );
}

// Helper: load room data from file
function loadRoom(roomId) {
  const filePath = path.join(DATA_DIR, `${roomId}.json`);
  if (fs.existsSync(filePath)) {
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    // Merge with in-memory, file takes precedence for persistence
    rooms[roomId] = { ...rooms[roomId], ...data };
  }
}

// API: list rooms
app.get('/api/rooms', (req, res) => {
  const roomList = Object.keys(rooms).map(id => ({
    id,
    userCount: Object.keys(rooms[id].cursors || {}).length
  }));
  res.json(roomList);
});

// Serve static files from the whiteboard app (dev)
app.use(express.static('public'));

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Create or join a room
  socket.on('create-room', (roomId, callback) => {
    if (rooms[roomId]) {
      callback({ success: false, error: 'Room already exists' });
    } else {
      rooms[roomId] = { drawing: [], cursors: {} };
      saveRoom(roomId);
      socket.join(roomId);
      socket.roomId = roomId;
      io.to(roomId).emit('room-created', roomId);
      callback({ success: true });
    }
  });

  socket.on('join-room', (roomId, callback) => {
    if (!rooms[roomId]) {
      callback({ success: false, error: 'Room not found' });
      return;
    }
    socket.join(roomId);
    socket.roomId = roomId;
    // Send existing drawing data to the new user
    callback({ success: true, drawing: rooms[roomId].drawing });
    io.to(roomId).emit('user-joined', socket.id);
    // Send current cursors to new user
    io.to(roomId).emit('cursors-update', rooms[roomId].cursors);
    // Send current user count
    io.to(roomId).emit('room-users-update', Object.keys(rooms[roomId].cursors).length);
  });

  // Drawing events
  socket.on('draw', (roomId, { userId, path }) => {
    if (!rooms[roomId]) return;
    if (!rooms[roomId].drawing) rooms[roomId].drawing = [];
    rooms[roomId].drawing.push({ userId, path });
    saveRoom(roomId);
    // Broadcast drawing to all other users in the room
    socket.to(roomId).emit('draw', { userId, path });
  });

  // Cursor move events
  socket.on('set-cursor', (roomId, { userId, position }) => {
    if (!rooms[roomId]) return;
    if (!rooms[roomId].cursors) rooms[roomId].cursors = {};
    rooms[roomId].cursors[userId] = position;
    saveRoom(roomId);
    socket.to(roomId).emit('cursor-set', { userId, position });
  });

  // User disconnect
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
    // Remove user from all rooms
    for (const roomId in rooms) {
      const room = rooms[roomId];
      if (room.cursors && room.cursors[socket.id]) {
        delete room.cursors[socket.id];
        saveRoom(roomId);
      }
      // Remove drawing entries for this user
      if (room.drawing) {
        room.drawing = room.drawing.filter(d => d.userId !== socket.id);
        saveRoom(roomId);
      }
      io.to(roomId).emit('cursors-update', room.cursors);
      io.to(roomId).emit('room-users-update', Object.keys(room.cursors).length);
    }
  });
});

// Start server
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Whiteboard server running at http://localhost:${PORT}`);
});
