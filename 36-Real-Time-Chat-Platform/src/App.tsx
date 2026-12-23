import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import './App.css';

const socket = io('http://localhost:3002');

function App() {
  const [roomId, setRoomId] = useState('');
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState<string>('');
  const [roomUsers, setRoomUsers] = useState(0);
  const [err, setErr] = useState<string>('');

  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const messagesDivRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll to bottom when messages update
    messagesDivRef.current!.scrollTop = messagesDivRef.current!.scrollHeight;
  }, [messages]);

  useEffect(() => {
    const handleTyping = () => {
      const timeout = setTimeout(() => setTyping(''), 1000);
      clearTimeout(timeout);
      setTyping(input);
    };
    textAreaRef.current?.addEventListener('input', handleTyping);
    return () => textAreaRef.current?.removeEventListener('input', handleTyping);
  }, [input]);

  const sendMessage = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    setInput('');
    socket.emit('chat-message', { room: roomId, text: trimmed, user: socket.id });
  };

  const joinRoom = (id: string) => {
    setRoomId(id);
    setErr('');
    socket.emit('join-chat', id, (callback: any) => {
      if (callback && callback.error) setErr(callback.error);
    });
  };

  socket.on('messages', (msgs: any[]) => {
    setMessages(msgs);
  });

  socket.on('message', (msg: any) => {
    setMessages(prev => [...prev, msg].slice(-100));
  });

  socket.on('room-users', (count: number) => setRoomUsers(count));

  socket.on('typing', (name: string) => setTyping(`${name} is typing...`));

  return (
    <div className="app">
      <header>
        <h1>💬 Real-Time Chat Platform</h1>
        <p>Socket.io powered messaging</p>
      </header>

      <section className="room-controls">
        {roomId ? (
          <>
            <span>Room: {roomId}</span>
            <button onClick={() => setRoomId('')}>Leave</button>
          </>
        ) : (
          <>
            <input
              type="text"
              placeholder="Enter room name"
              onChange={e => setRoomId(e.target.value)}
              aria-label="Room name"
            />
            <button onClick={() => joinRoom(roomId)}>Join Room</button>
          </>
        )}
        {err && <p className="error">{err}</p>}
      </section>

      <section className="chat-view">
        <div className="messages" ref={messagesDivRef}>
          {messages.map((msg, i) => {
            const isOwn = msg.user === socket.id;
            const isTyping = msg.typing;
            const time = msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString() : '';
            const [u, t] = isOwn ? ['You', ''] : [name || 'User', ''];
            return (
              <div key={i} className={`message ${isOwn ? 'own' : 'other'}`}>
                {isOwn ? null : <span className="username">{u}:</span>}
                <span className="text">{isOwn ? trimmed : msg.text}</span>
                <span className="time">{time}</span>
              </div>
            );
          })}
          {typing && <div className="typing"><em>{typing}</em></div>}
        </div>
        <div className="input-area">
          <textarea
            ref={textAreaRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Type a message..."
            rows={1}
            cols={30}
            aria-label="Message input"
          />
          <button onClick={sendMessage} aria-label="Send message">→</button>
        </div>
      </section>

      <section className="room-info">
        <p>Users in room: {roomUsers}</p>
      </section>
    </div>
  );
}

export default App;
