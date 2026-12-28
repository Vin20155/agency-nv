import { useEffect, useState } from 'react';
import { SESSION_KEY, newSession, restoreSession, secondsRemaining, startSession, pauseSession, switchSessionMode } from './focus-state';

export function useFocusSession() {
  const [session, setSession] = useState(() => {
    try { return restoreSession(localStorage.getItem(SESSION_KEY)); } catch { return newSession(); }
  });
  const [now, setNow] = useState(Date.now), [storageAvailable, setStorageAvailable] = useState(true);
  const remaining = secondsRemaining(session, session.phase === 'running' ? Date.now() : now);
  useEffect(() => {
    try { localStorage.setItem(SESSION_KEY, JSON.stringify(session)); setStorageAvailable(true); }
    catch { setStorageAvailable(false); }
  }, [session]);
  useEffect(() => {
    if (session.phase !== 'running') return;
    const tick = () => setNow(Date.now());
    const interval = setInterval(tick, 500);
    window.addEventListener('focus', tick); document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(interval); window.removeEventListener('focus', tick); document.removeEventListener('visibilitychange', tick); };
  }, [session.phase]);
  useEffect(() => {
    if (session.phase === 'running' && remaining === 0)
      setSession(previous => ({ ...previous, phase: 'complete', remaining: 0, deadline: null }));
  }, [remaining, session.phase]);
  return { session, remaining, storageAvailable,
    primary() { setSession(previous => previous.phase === 'running' ? pauseSession(previous) : previous.phase === 'complete' ? { ...previous, ...newSession(previous.duration / 60, previous.task, previous.mode), focusMinutes: previous.focusMinutes, focusResume: previous.focusResume, taskDone: previous.taskDone } : startSession(previous)); },
    reset() { setSession(previous => ({ ...previous, ...newSession(previous.duration / 60, previous.task, previous.mode), focusMinutes: previous.focusMinutes, focusResume: previous.focusResume, taskDone: previous.taskDone })); },
    setMode(mode) { setSession(previous => switchSessionMode(previous, mode)); },
    startMode(mode) { setSession(previous => { let next = switchSessionMode(previous, mode); if (next.phase === 'complete') next = { ...next, phase: 'ready', remaining: next.duration }; return startSession(next); }); },
    setDuration(minutes) { setSession(previous => ['ready', 'complete'].includes(previous.phase) ? { ...newSession(minutes, previous.task), taskDone: previous.taskDone } : previous); },
    setTask(task) { setSession(previous => ({ ...previous, task, taskDone: false })); },
    completeTask(done) { setSession(previous => ({ ...(done && previous.phase === 'running' ? pauseSession(previous) : previous), taskDone: done })); },
  };
}
