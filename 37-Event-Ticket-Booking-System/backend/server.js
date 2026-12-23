/* Event Ticket Booking System Server with SQLite */
import express from 'express';
import http from 'http';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';

async function setupDB() {
  const db = await open({
    filename: path.join(process.cwd(), 'events.db'),
    driver: sqlite3.Database
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      totalSeats INTEGER NOT NULL,
      bookedSeats INTEGER DEFAULT 0,
      createdAt TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      eventId TEXT NOT NULL,
      seatNumber INTEGER NOT NULL,
      userId TEXT NOT NULL,
      bookedAt TEXT DEFAULT (datetime('now'))
    );
  `);
  console.log('Database ready');
  return db;
}

const app = express();
app.use(express.json());

// API: Get all events
app.get('/api/events', async (req, res) => {
  const db = await setupDB();
  const events = await db.all('SELECT id, title, totalSeats, bookedSeats FROM events');
  res.json(events);
});

// API: Get event details with seat status
app.get('/api/events/:id', async (req, res) => {
  const db = await setupDB();
  const event = await db.get('SELECT * FROM events WHERE id = ?', [req.params.id]);
  if (!event) return res.status(404).json({ error: 'Event not found' });

  const bookings = await db.all('SELECT seatNumber FROM bookings WHERE eventId = ?', [req.params.id]);
  const seatStatus = Array.from({ length: event.totalSeats }, (_, i) => i + 1).map(seat => ({
    seat: seat,
    booked: bookings.some(b => b.seat === seat)
  }));

  res.json({ event, seatStatus });
});

// API: Book a seat (with transaction to prevent race conditions)
app.post('/api/book', async (req, res) => {
  const { eventId, seatNumber } = req.body;
  if (!eventId || seatNumber === undefined) return res.status(400).json({ error: 'Missing eventId or seatNumber' });

  const db = await setupDB();

  await db.run('BEGIN TRANSACTION');

  // Check if seat is already booked
  const alreadyBooked = await db.get('SELECT 1 FROM bookings WHERE eventId = ? AND seatNumber = ?', [eventId, seatNumber]);
  if (alreadyBooked) {
    await db.run('ROLLBACK');
    return res.status(409).json({ error: 'Seat already booked' });
  }

  // Check event exists and has available seats
  const event = await db.get('SELECT totalSeats, bookedSeats FROM events WHERE id = ?', [eventId]);
  if (!event) {
    await db.run('ROLLBACK');
    return res.status(404).json({ error: 'Event not found' });
  }
  if (event.bookedSeats >= event.totalSeats) {
    await db.run('ROLLBACK');
    return res.status(400).json({ error: 'No seats available' });
  }

  // Book the seat
  const bookingId = `booking-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const userId = `user-${Math.random().toString(36).substr(2, 9)}`;
  await db.run('INSERT INTO bookings (id, eventId, seatNumber, userId) VALUES (?, ?, ?, ?)', [bookingId, eventId, seatNumber, userId]);
  await db.run('UPDATE events SET bookedSeats = bookedSeats + 1 WHERE id = ?', [eventId]);

  await db.run('COMMIT');
  res.json({ success: true, bookingId, seatNumber, userId });
});

// API: Get booking history
app.get('/api/bookings/history', async (req, res) => {
  const db = await setupDB();
  const bookings = await db.all(`
    SELECT b.seatNumber, b.bookedAt, e.title as eventTitle
    FROM bookings b
    JOIN events e ON b.eventId = e.id
    ORDER BY b.bookedAt DESC
  `);
  res.json(bookings);
});

// Start server
let server;
async function startServer() {
  const db = await setupDB();
  server = app.listen(process.env.PORT || 3003, async () => {
    console.log(`Event ticket server running at http://localhost:${process.env.PORT || 3003}`);
  });
}

startServer();

// Graceful shutdown
process.on('SIGTERM', async () => {
  if (server) server.close();
  process.exit(0);
});
