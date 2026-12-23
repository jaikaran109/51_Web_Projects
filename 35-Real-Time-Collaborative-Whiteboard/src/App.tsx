import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import './App.css';

const socket = io('http://localhost:3001');

function App() {
  const [roomId, setRoomId] = useState('');
  const [joinMode, setJoinMode] = useState<'create' | 'join' | ''>('');
  const [drawing, setDrawing] = useState<Array<{ userId: string; path: any }>>([]);
  const [cursors, setCursors] = useState<Record<string, { x: number; y: number }>>({});
  const [roomUsers, setRoomUsers] = useState(0);
  const [err, setErr] = useState<string>('');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const [currentTool, setCurrentTool] = useState<'pen' | 'eraser' | 'circle' | 'rect' | 'line'>('pen');
  const [color, setColor] = useState('#000000');
  const [lineWidth, setLineWidth] = useState(2);
  const [isDrawing, setIsDrawing] = useState(false);
  const [lastPos, setLastPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    ctxRef.current = ctx;

    // Set canvas size
    function resizeCanvas() {
      canvas.width = canvas.getBoundingClientRect().width;
      canvas.height = canvas.getBoundingClientRect().height;
      // Reset coordinate system to top-left
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Drawing logic
    const startDraw = (e: MouseEvent) => {
      setIsDrawing(true);
      setLastPos({ x: e.clientX, y: e.clientY });
    };

    const draw = (e: MouseEvent) => {
      if (!isDrawing || !ctxRef.current) return;
      const newPos = { x: e.clientX, y: e.clientY };
      const last = lastPos;
      ctxRef.current.strokeStyle = color;
      ctxRef.current.lineWidth = lineWidth;
      ctxRef.current.lineCap = 'round';

      if (currentTool === 'pen') {
        ctxRef.current.beginPath();
        ctxRef.current.moveTo(last.x, last.y);
        ctxRef.current.lineTo(newPos.x, newPos.y);
        ctxRef.current.stroke();
      } else if (currentTool === 'eraser') {
        ctxRef.current.clearRect(newPos.x - lineWidth, newPos.y - lineWidth, lineWidth * 2, lineWidth * 2);
      }

      // Send to server
      const path = {
        type: currentTool,
        color,
        lineWidth,
        from: { x: last.x, y: last.y },
        to: { x: newPos.x, y: newPos.y }
      };
      socket.emit('draw', socket.roomId!, { userId: socket.id, path });
      setLastPos(newPos);
    };

    const stopDraw = () => {
      setIsDrawing(false);
    };

    canvas.addEventListener('mousedown', startDraw);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDraw);
    canvas.addEventListener('mouseleave', stopDraw);

    // Handle incoming draw events
    const drawHandler = (e: { userId: string; path: any }) => {
      if (e.userId === socket.id) return;
      const newPaths = drawing.filter(p => p.userId !== e.userId);
      // Add the new path (limit to last 50 for performance)
      const paths = [...newPaths, e.path].slice(-50);
      setDrawing(paths);
    };
    socket.on('draw', drawHandler);

    // Handle cursor events
    const cursorHandler = (e: { userId: string; position: { x: number; y: number } }) => {
      if (e.userId === socket.id) return;
      setCursors(prev => ({ ...prev, [e.userId]: e.position }));
    };
    socket.on('cursor-set', cursorHandler);

    // Room users update
    const usersHandler = (count: number) => setRoomUsers(count);
    socket.on('room-users-update', usersHandler);

    // Cleanup
    return () => {
      canvas.removeEventListener('mousedown', startDraw);
      canvas.removeEventListener('mousemove', draw);
      canvas.removeEventListener('mouseup', stopDraw);
      canvas.removeEventListener('mouseleave', stopDraw);
      socket.off('draw', drawHandler);
      socket.off('cursor-set', cursorHandler);
      socket.off('room-users-update', usersHandler);
    };
  }, []);

  // Load existing drawing when joining a room
  useEffect(() => {
    if (!roomId) return;
    // Drawing is already received via socket events from the server
    // Load cursors
    socket.emit('join-room', roomId, (res: any) => {
      if (res && res.drawing) {
        setDrawing(res.drawing);
      }
      if (res && res.cursors) {
        setCursors(res.cursors);
      }
    });
  }, [roomId]);

  const createRoom = () => {
    setJoinMode('create');
    setErr('');
    socket.emit('create-room', roomId, (callback: any) => {
      if (callback && callback.error) {
        setErr(callback.error);
      } else {
        setRoomId(callback.roomId || roomId);
        setJoinMode('join');
      }
    });
  };

  const joinRoom = (id: string) => {
    setJoinMode('join');
    setErr('');
    socket.emit('join-room', id, (callback: any) => {
      if (callback && callback.error) {
        setErr(callback.error);
      }
    });
  };

  return (
    <div className="app">
      <header>
        <h1>🖌️ Real-Time Collaborative Whiteboard</h1>
        <p>Draw together with others in real-time</p>
      </header>

      <section className="room-controls">
        {joinMode === 'create' ? (
          <>
            <input
              type="text"
              id="room-input"
              value={roomId}
              onChange={e => setRoomId(e.target.value)}
              placeholder="Room name"
              disabled={roomId.length > 0}
              aria-label="Room name"
            />
            <button onClick={createRoom} disabled={!roomId}>Create Room</button>
            {err && <p className="error">{err}</p>}
          </>
        ) : joinMode === 'join' ? (
          <>
            <input
              type="text"
              id="room-input"
              value={roomId}
              onChange={e => setRoomId(e.target.value)}
              placeholder="Enter room name"
              disabled={roomId.length > 0}
              aria-label="Room name"
            />
            <button onClick={() => joinRoom(roomId)}>Join Room</button>
            {err && <p className="error">{err}</p>}
          </>
        ) : (
          <>
            <button onClick={() => setJoinMode('create')}>Create New Room</button>
            <button onClick={() => setJoinMode('join')}>Join Existing Room</button>
          </>
        )}
      </section>

      <section className="whiteboard">
        <canvas
          ref={canvasRef}
          className="canvas"
          aria-label={`Whiteboard drawing area for room ${roomId}`}
        />
        {roomUsers > 0 && (
          <div className="cursors-panel">
            <h3>Online ({roomUsers})</h3>
            {Object.entries(cursors).map(([userId, pos]) => (
              <div
                key={userId}
                className="cursor-mark"
                style={{
                  left: pos.x - 8,
                  top: pos.y - 8
                }}
                aria-label={`Cursor of user ${userId}`}
              >
                <div className="cursor-dot" />
                <div className="cursor-name">{userId.substring(0, 4)}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="tools">
        <div className="tool-group">
          <h4>Tools</h4>
          <button
            className={`tool-btn ${currentTool === 'pen' ? 'active' : ''}`}
            onClick={() => setCurrentTool('pen')}
            aria-label="Pen tool"
          >
            ✏️
          </button>
          <button
            className={`tool-btn ${currentTool === 'eraser' ? 'active' : ''}`}
            onClick={() => setCurrentTool('eraser')}
            aria-label="Eraser"
          >
            erasers
          </button>
        </div>
        <div className="tool-group">
          <h4>Color</h4>
          <input
            type="color"
            value={color}
            onChange={e => setColor(e.target.value)}
            aria-label="Color picker"
          />
          <input
            type="number"
            min="1"
            max="20"
            value={lineWidth}
            onChange={e => setLineWidth(Number(e.target.value))}
            aria-label="Line width"
          />
        </div>
      </section>
    </div>
  );
}

export default App;
