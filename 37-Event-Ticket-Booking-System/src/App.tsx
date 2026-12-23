import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
const [events, setEvents] = useState<any[]>([]);
const [selectedEvent, setSelectedEvent] = useState<any | null>(null);
const [seatStatus, setSeatStatus] = useState<any[]>([]);
const [bookingError, setBookingError] = useState<string>('');
const [bookingSuccess, setBookingSuccess] = useState<string>('');

useEffect(() => {
  axios.get('/api/events').then(r => setEvents(r.data)).catch(e => console.error(e));
}, []);

const loadEvent = (id: string) => {
  axios.get(`/api/events/${id}`).then(r => {
    setSelectedEvent(r.data.event);
    setSeatStatus(r.data.seatStatus);
    setBookingError('');
    setBookingSuccess('');
  }).catch(e => setBookingError('Failed to load event details'));
};

const handleBook = async (seatNumber: number) => {
  if (!selectedEvent) return;
  setBookingError('');
  setBookingSuccess('');
  try {
    const res = await axios.post('/api/book', { eventId: selectedEvent.id, seatNumber });
    setBookingSuccess(`Seat ${seatNumber} booked successfully! Booking ID: ${res.data.bookingId}`);
    // Refresh seat status
    axios.get(`/api/events/${selectedEvent.id}`).then(r => setSeatStatus(r.data.seatStatus));
  } catch (e: any) {
    if (e.response?.status === 409) setBookingError('Seat already booked - another user took it!');
    else if (e.response?.status === 400) setBookingError(e.response.data.error || 'No seats available');
    else setBookingError('Failed to book seat');
  }
};

return (
  <div className="app">
    <header>
      <h1>🎫 Event Ticket Booking System</h1>
      <p>Select an event and book a seat</p>
    </header>

    <section className="events-list">
      {events.map((event: any) => (
        <div key={event.id} className="event-item" onClick={() => loadEvent(event.id)}>
          <h3>{event.title}</h3>
          <p>Seats: {event.bookedSeats}/{event.totalSeats} available</p>
        </div>
      ))}
    </section>

    {selectedEvent && (
      <section className="event-details">
        <h2>{selectedEvent.title}</h2>
        <p>{selectedEvent.description || 'No description'}</p>
        <div className="seat-grid">
          {seatStatus.map((s: any) => (
            <div
              key={s.seat}
              className={`seat ${s.booked ? 'booked' : 'available'}`}
              onClick={() => !s.booked && handleBook(s.seat)}
              aria-label={s.booked ? 'Seat already booked' : `Book seat ${s.seat}`}
            >
              {s.booked ? '✓' : '🎫'}
            </div>
          ))}
        </div>
        {bookingError && <p className="error">{bookingError}</p>}
        {bookingSuccess && <p className="success">{bookingSuccess}</p>}
      </section>
    )}
  </div>
);
}

export default App;
