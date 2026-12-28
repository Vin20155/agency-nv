import React, { useEffect, useRef, useState } from 'react';
import { formatTime } from './focus-state';

export default function FocusRoom({ open, onClose, timer, scene, onNotes, onTask }) {
  const dialog = useRef(null), pause = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    let frame, timeout;
    if (open) {
      if (!dialog.current.open) dialog.current.showModal();
      frame = requestAnimationFrame(() => { setVisible(true); pause.current?.focus({ preventScroll: true }); });
    } else {
      setVisible(false);
      timeout = setTimeout(() => dialog.current?.close(), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 620);
    }
    return () => { cancelAnimationFrame(frame); clearTimeout(timeout); };
  }, [open]);
  const { session, remaining } = timer;
  const progress = Math.max(0, Math.min(1, 1 - remaining / session.duration));
  const angle = (135 + progress * 270) * Math.PI / 180;
  const label = session.phase === 'complete' ? 'Session complete' : session.phase === 'paused' ? 'Paused' : session.mode === 'break' ? 'Take a breath' : 'Focus';
  return <dialog ref={dialog} className={`focus-room ${visible ? 'is-open' : ''}`} aria-label="Focus session" onCancel={event => { event.preventDefault(); onClose(); }}>
    <header className="room-header"><span className="room-brand">rain atlas</span><span className="room-status"><span />{session.phase === 'running' ? session.mode === 'break' ? 'ON A BREAK' : 'FOCUSING' : session.phase === 'paused' ? 'PAUSED' : 'YOUR QUIET SPACE'}</span><button className="room-close" aria-label="Return to workspace" onClick={onClose}>×</button></header>
    <div className="room-location"><strong>{scene.name}</strong><span>{scene.caption}</span></div>
    <div className="room-orbit">
      <svg className="orbit-ring" viewBox="0 0 600 600" aria-hidden="true"><circle cx="300" cy="300" r="260" pathLength="100" className="orbit-track" transform="rotate(135 300 300)" /><circle cx="300" cy="300" r="260" pathLength="100" className="orbit-progress" strokeDasharray={`${75 * progress} 100`} transform="rotate(135 300 300)" /><circle className="orbit-dot" cx={300 + 260 * Math.cos(angle)} cy={300 + 260 * Math.sin(angle)} r="5" /></svg>
      <div className="orbit-content">
        <div className="room-modes" role="group" aria-label="Timer mode"><button aria-pressed={session.mode !== 'break'} onClick={() => timer.setMode('focus')}>Focus</button><button aria-pressed={session.mode === 'break'} onClick={() => timer.setMode('break')}>Break</button></div>
        <div className="room-time" role="timer" aria-label="Focus time remaining" aria-live="off" data-seconds={remaining}>{formatTime(remaining)}</div>
        <h2>{label}</h2>
        <button ref={pause} className="room-primary" onClick={timer.primary}>{session.phase === 'running' ? 'Pause' : session.phase === 'paused' ? 'Resume' : session.phase === 'complete' ? 'New session' : session.mode === 'break' ? 'Start break' : 'Start focus'}</button>
      </div>
    </div>
    <footer className="room-footer"><button className="room-return" onClick={onClose}>← Workspace</button><p>{session.task || 'One thing at a time'}</p><div><button onClick={onNotes}>Notes</button><button onClick={onTask}>Task</button></div></footer>
  </dialog>;
}
