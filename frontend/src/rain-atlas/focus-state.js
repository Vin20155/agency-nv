export const SESSION_KEY = 'rain-atlas:focus:v1';
export const DURATIONS = [25, 45, 60];
export function newSession(minutes = 25, task = '', mode = 'focus') {
  return { version: 1, duration: minutes * 60, remaining: minutes * 60, deadline: null, phase: 'ready', task, taskDone: false, mode, focusMinutes: mode === 'focus' ? minutes : 25 };
}
export function secondsRemaining(session, now = Date.now()) {
  return session.phase === 'running'
    ? Math.max(0, Math.min(session.duration, Math.ceil((session.deadline - now) / 1000)))
    : session.remaining;
}
export function restoreSession(raw, now = Date.now()) {
  try {
    const value = JSON.parse(raw);
    const mode = value?.mode === 'break' ? 'break' : 'focus';
    if (value?.version !== 1 || !(mode === 'break' ? value.duration === 300 : DURATIONS.includes(value.duration / 60)) ||
      !['ready', 'running', 'paused', 'complete'].includes(value.phase) ||
      !Number.isFinite(value.remaining) || value.remaining < 0 || value.remaining > value.duration ||
      (value.phase === 'running' && !Number.isFinite(value.deadline))) return newSession();
    const session = { ...newSession(value.duration / 60, '', mode), ...value, mode,
      focusMinutes: DURATIONS.includes(value.focusMinutes) ? value.focusMinutes : mode === 'focus' ? value.duration / 60 : 25,
      task: typeof value.task === 'string' ? value.task.slice(0, 120) : '', taskDone: value.taskDone === true };
    if (session.phase === 'running' && secondsRemaining(session, now) === 0)
      return { ...session, remaining: 0, phase: 'complete', deadline: null };
    return session;
  } catch { return newSession(); }
}
export function switchSessionMode(session, mode, now = Date.now()) {
  if (mode === session.mode || (mode === 'focus' && !session.mode)) return session;
  if (mode === 'break') {
    const focus = pauseSession(session, now);
    return { ...newSession(5, session.task, 'break'), taskDone: session.taskDone, focusMinutes: session.duration / 60,
      focusResume: { remaining: focus.remaining, phase: focus.phase } };
  }
  const next = { ...newSession(session.focusMinutes || 25, session.task), taskDone: session.taskDone };
  const saved = session.focusResume;
  if (saved && Number.isFinite(saved.remaining) && saved.remaining >= 0 && saved.remaining <= next.duration) {
    next.remaining = saved.remaining;
    next.phase = saved.remaining === 0 ? 'complete' : saved.phase === 'ready' ? 'ready' : 'paused';
  }
  return next;
}
export function startSession(session, now = Date.now()) {
  if (!['ready', 'paused'].includes(session.phase)) return session;
  return { ...session, phase: 'running', deadline: now + session.remaining * 1000 };
}
export function pauseSession(session, now = Date.now()) {
  if (session.phase !== 'running') return session;
  const remaining = secondsRemaining(session, now);
  return { ...session, phase: remaining ? 'paused' : 'complete', remaining, deadline: null };
}
export function formatTime(seconds) {
  const value = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
}
