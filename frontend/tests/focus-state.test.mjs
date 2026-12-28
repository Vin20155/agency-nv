import test from 'node:test';
import assert from 'node:assert/strict';
import { newSession, startSession, pauseSession, restoreSession, secondsRemaining, formatTime, switchSessionMode } from '../src/rain-atlas/focus-state.js';

test('elapsed wall-clock time counts correctly after a background tab stops ticking', () => {
  const running = startSession(newSession(), 10_000);
  assert.equal(secondsRemaining(running, 610_000), 900);
  assert.equal(secondsRemaining(running, 1_510_000), 0);
  assert.equal(secondsRemaining(running, 2_510_000), 0);
});
test('pause freezes remaining time and resume creates a new deadline', () => {
  const paused = pauseSession(startSession(newSession(), 1000), 16_000);
  assert.equal(paused.remaining, 1485);
  assert.equal(secondsRemaining(paused, 999_000), 1485);
  const resumed = startSession(paused, 1_000_000);
  assert.equal(secondsRemaining(resumed, 1_010_000), 1475);
});
test('reload restores a live session and finishes one that expired while closed', () => {
  const running = startSession({ ...newSession(45, 'Write a proposal'), taskDone: false }, 1000);
  const restored = restoreSession(JSON.stringify(running), 61_000);
  assert.equal(restored.task, 'Write a proposal');
  assert.equal(secondsRemaining(restored, 61_000), 2640);
  assert.equal(restoreSession(JSON.stringify(running), 3_000_000).phase, 'complete');
});
test('malformed persisted data recovers without NaN timers or invalid durations', () => {
  for (const value of [null, '{}', '{', JSON.stringify({ ...newSession(), phase: 'running', deadline: null }), JSON.stringify({ ...newSession(), remaining: -5 }), JSON.stringify({ ...newSession(), duration: 1 })])
    assert.deepEqual(restoreSession(value), newSession());
  assert.equal(formatTime(0), '00:00'); assert.equal(formatTime(1500), '25:00');
});
test('a completed session cannot restart with an invalid zero-duration deadline', () => {
  const complete = pauseSession(startSession(newSession(), 0), 1_600_000);
  assert.equal(complete.phase, 'complete'); assert.equal(startSession(complete, 1_700_000), complete);
});
test('taking a break preserves the exact remaining focus time through reload', () => {
  const focus = startSession(newSession(45, 'Write the proposal'), 1000);
  const rest = switchSessionMode(focus, 'break', 62_000);
  assert.equal(rest.duration, 300); assert.equal(rest.mode, 'break');
  assert.equal(rest.focusResume.remaining, 2639);
  const reloaded = restoreSession(JSON.stringify(startSession(rest, 70_000)), 90_000);
  assert.equal(secondsRemaining(reloaded, 90_000), 280);
  const returned = switchSessionMode(reloaded, 'focus', 90_000);
  assert.equal(returned.phase, 'paused'); assert.equal(returned.duration, 2700);
  assert.equal(returned.remaining, 2639); assert.equal(returned.task, 'Write the proposal');
});
test('legacy focus data still restores and invalid break durations recover safely', () => {
  const legacy = newSession(); delete legacy.mode; delete legacy.focusMinutes;
  assert.equal(restoreSession(JSON.stringify(legacy)).mode, 'focus');
  assert.deepEqual(restoreSession(JSON.stringify({ ...newSession(), mode: 'break' })), newSession());
  const expired = restoreSession(JSON.stringify(startSession(newSession(5, '', 'break'), 0)), 400_000);
  assert.equal(expired.phase, 'complete');
});
