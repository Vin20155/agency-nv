import React from 'react';
import { DURATIONS, formatTime } from './focus-state';

export default function FocusSession({ timer, onPrimary }) {
  const { session, remaining } = timer;
  const running = session.phase === 'running';
  return <aside className="focus-session minimal-session interface" aria-label="Focus timer">
    <label className="sr-only" htmlFor="focus-task">Focus task</label>
    <div className={`task-field ${session.taskDone ? 'task-done' : ''}`}><input id="focus-task" value={session.task} maxLength={120} onChange={event => timer.setTask(event.target.value)} placeholder="Your next task" autoComplete="off" /></div>
    <div className="timer-display" role="timer" aria-label="Time remaining" aria-live="off" data-seconds={remaining}>{formatTime(remaining)}</div>
    <label className="sr-only" htmlFor="session-duration">Session duration</label>
    <select className="duration-select" id="session-duration" value={session.duration / 60} disabled={['running', 'paused'].includes(session.phase) || session.mode === 'break'} onChange={event => timer.setDuration(Number(event.target.value))}>{session.mode === 'break' ? <option value={5}>5 minutes</option> : DURATIONS.map(minutes => <option key={minutes} value={minutes}>{minutes} minutes</option>)}</select>
    <button className="start-session" onClick={onPrimary}>{running ? 'Pause' : session.phase === 'paused' ? 'Resume' : session.phase === 'complete' ? 'New session' : 'Start'}</button>
    <span className="sr-only" role="status">{session.phase === 'complete' ? 'Session complete' : session.phase === 'paused' ? 'Session paused' : running ? 'Session running' : 'Ready to focus'}</span>
    {!timer.storageAvailable && <p className="storage-notice">Device storage unavailable</p>}
  </aside>;
}
