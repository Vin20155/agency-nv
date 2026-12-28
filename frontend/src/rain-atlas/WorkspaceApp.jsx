import React, { useEffect, useRef, useState } from 'react';
import { createRainEngine } from './original-engine';
import { scenes, getSceneAsset } from './original-scenes';
import { useFocusSession } from './use-focus-session';
import FocusSession from './FocusSession';
import FocusRoom from './FocusRoom';
import HeaderMenu from './HeaderMenu';
import './workspace.css';

function safeGet(key, fallback = '') { try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; } }
function Drop() { return <svg viewBox="0 0 24 28" fill="none" aria-hidden="true"><path d="M12 2C9 7 3 13 3 18a9 9 0 0018 0c0-5-6-11-9-16Z" stroke="currentColor" strokeWidth="1.4" /></svg>; }

export default function WorkspaceApp() {
  const timer = useFocusSession();
  const [selected, setSelected] = useState(() => Math.max(0, scenes.findIndex(s => s.id === safeGet('rain-atlas:scene'))));
  const scene = scenes[selected];
  const [previews, setPreviews] = useState({ tokyo: scenes[0].image });
  const [ready, setReady] = useState(false), [loading, setLoading] = useState(true), [failure, setFailure] = useState('');
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [immersed, setImmersed] = useState(false);
  const [panel, setPanel] = useState(null), [retry, setRetry] = useState(0);
  const [notes, setNotes] = useState(() => Object.fromEntries(scenes.map(s => [s.id, safeGet(`rain-atlas:note:${s.id}`)])));
  const [saved, setSaved] = useState(true);
  const canvas = useRef(null), renderer = useRef(null), selectionVersion = useRef(0), pauseRef = useRef(paused), dialog = useRef(null), field = useRef(null), radioRefs = useRef([]);
  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Rain Atlas — your rainy workspace';
    return () => { document.title = prevTitle; };
  }, []);
  useEffect(() => {
    try { renderer.current = createRainEngine(canvas.current); } catch { setFailure('Showing the still view — WebGL2 is unavailable'); }
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const motionChange = event => setPaused(event.matches);
    const element = canvas.current;
    const lost = event => { event.preventDefault(); setReady(false); setFailure('The rain renderer stopped — reload to restore it'); };
    element.addEventListener('webglcontextlost', lost); media.addEventListener('change', motionChange);
    return () => { element.removeEventListener('webglcontextlost', lost); renderer.current?.dispose(); renderer.current = null; media.removeEventListener('change', motionChange); };
  }, []);
  useEffect(() => {
    let alive = true;
    scenes.forEach(item => getSceneAsset(item).then(asset => { if (alive) setPreviews(previous => ({ ...previous, [item.id]: asset.preview })); }).catch(() => {}));
    return () => { alive = false; };
  }, []);
  useEffect(() => {
    const version = ++selectionVersion.current;
    setLoading(true);
    getSceneAsset(scene).then(asset => {
      if (selectionVersion.current !== version) return;
      if (renderer.current) { renderer.current.setScene(asset.image); renderer.current.setPaused(pauseRef.current); setReady(true); }
      setLoading(false);
    }).catch(() => { if (selectionVersion.current === version) { setLoading(false); setReady(false); setFailure('This view could not load — try again'); } });
    try { localStorage.setItem('rain-atlas:scene', scene.id); } catch { /* Selection remains usable. */ }
    return () => { selectionVersion.current++; };
  }, [scene, retry]);
  useEffect(() => { pauseRef.current = paused; renderer.current?.setPaused(paused); }, [paused]);
  useEffect(() => {
    if (panel && !dialog.current.open) { dialog.current.showModal(); field.current?.focus(); }
    if (!panel && dialog.current.open) dialog.current.close();
  }, [panel]);
  function changeNote(value) {
    setNotes(previous => ({ ...previous, [scene.id]: value }));
    try { localStorage.setItem(`rain-atlas:note:${scene.id}`, value); setSaved(true); } catch { setSaved(false); }
  }
  function choose(index) { setSelected(index); if (failure.includes('could not load')) setFailure(''); }
  function start(mode) { timer.startMode(mode); setImmersed(true); }
  function primary() { const enter = ['ready', 'paused'].includes(timer.session.phase); timer.primary(); if (enter) setImmersed(true); }
  function radioKey(event, index) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    let next;
    if (['ArrowRight', 'ArrowDown'].includes(event.key)) next = (index + 1) % scenes.length;
    else if (['ArrowLeft', 'ArrowUp'].includes(event.key)) next = (index + scenes.length - 1) % scenes.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = scenes.length - 1;
    else return;
    event.preventDefault(); choose(next); radioRefs.current[next]?.focus();
  }
  return <div className="rain-atlas-root">
    <main className={`atlas ${immersed ? 'is-immersed' : ''}`} style={{ '--accent': scene.accent }} data-scene={scene.id}>
      <div className="window" onPointerMove={event => renderer.current?.setPointer(event.clientX / innerWidth * 2 - 1, event.clientY / innerHeight * 2 - 1)} onPointerLeave={() => renderer.current?.setPointer(0, 0)}>
        <div className="still-views" aria-hidden="true">{scenes.map(item => <div className={`still ${scene.id === item.id ? 'active' : ''}`} key={item.id} style={{ backgroundImage: previews[item.id] ? `url(${previews[item.id]})` : undefined }} />)}</div>
        <canvas className={`rain ${ready ? 'ready' : ''}`} ref={canvas} aria-hidden="true" />
        <header className="topbar interface"><a className="brand" href="#" aria-label="Rain Atlas home" onClick={event => { event.preventDefault(); choose(0); }}><Drop /><span>rain atlas</span></a><HeaderMenu scenes={scenes} previews={previews} selected={selected} onScene={choose} onStart={start} onPanel={setPanel} onQuiet={() => setImmersed(true)} onReset={timer.reset} /></header>
        <div className="workspace-shell"><section className="hero-copy interface" aria-label="Your rainy workspace"><h1>FIND YOUR<br /><span>FOCUS</span></h1><p className="description">A little room for your next big thing.</p></section><FocusSession timer={timer} scene={scene} onPrimary={primary} /></div>
        <div className="bottom-area interface"><div className="scene-caption"><h2>Choose your atmosphere</h2><span>Same rain, a different view</span></div><div className="scene-picker" role="radiogroup" aria-label="Choose an atmosphere">{scenes.map((item, i) => <button key={item.id} ref={el => radioRefs.current[i] = el} className={`scene-card ${selected === i ? 'selected' : ''}`} role="radio" aria-checked={selected === i} tabIndex={selected === i ? 0 : -1} aria-label={item.name} onKeyDown={event => radioKey(event, i)} onClick={() => choose(i)}><img className="scene-thumb" src={previews[item.id]} alt="" /><span className="card-copy"><strong>{item.name}</strong><span>{item.caption}</span></span><span className="card-indicator" aria-hidden="true">↗</span></button>)}</div><footer className="footer"><p>Your focus, at your own pace</p><button className="playback-button" aria-pressed={paused} onClick={() => setPaused(value => !value)}>{loading ? 'Opening your window' : paused ? 'Resume rain' : 'Pause rain'}<span aria-hidden="true">{paused ? '▷' : 'Ⅱ'}</span></button></footer></div>
        {failure && <div className="notice" role="status">{failure}{failure.includes('load') && <button onClick={() => { setFailure(''); setRetry(value => value + 1); }}>Try again</button>}</div>}
        <span className="sr-only" aria-live="polite">{scene.name} atmosphere selected</span>
      </div>
      <FocusRoom open={immersed} onClose={() => setImmersed(false)} timer={timer} scene={scene} onNotes={() => setPanel('notes')} onTask={() => setPanel('task')} />
      <dialog ref={dialog} className="atlas-dialog" onClose={() => setPanel(null)} onClick={event => { if (event.target === event.currentTarget) setPanel(null); }} aria-labelledby="dialog-title"><div className="dialog-content"><button className="dialog-close" aria-label="Close dialog" onClick={() => setPanel(null)}>×</button><p className="eyebrow">Rain Atlas · {scene.name}</p><h2 id="dialog-title">{panel === 'notes' ? 'Workspace notes' : panel === 'task' ? 'One thing at a time' : 'A window for focused work'}</h2>{panel === 'notes' ? <><p>Keep ideas and next steps beside your work.</p><label className="sr-only" htmlFor="workspace-notes">Workspace notes for {scene.name}</label><textarea ref={field} id="workspace-notes" maxLength={4000} value={notes[scene.id]} onChange={event => changeNote(event.target.value)} placeholder="Ideas, next steps, things to come back to" /><div className="note-footer"><span role="status">{saved ? 'Saved on this device' : 'Storage unavailable — keep a copy'}</span><button onClick={() => changeNote('')}>Clear</button></div></> : panel === 'task' ? <><label htmlFor="room-task">What needs your attention?</label><input ref={field} className="dialog-task" id="room-task" maxLength={120} value={timer.session.task} onChange={event => timer.setTask(event.target.value)} placeholder="Write your next task" /><label className="task-check"><input type="checkbox" checked={timer.session.taskDone} disabled={!timer.session.task.trim()} onChange={event => timer.completeTask(event.target.checked)} />Mark task complete</label><button className="dialog-done" onClick={() => setPanel(null)}>Done</button></> : <><p>Choose an atmosphere, write one task and start a 25, 45 or 60 minute session. The workspace fades into frosted glass while your timer stays in focus.</p><p>Pause or resume whenever you need. The Break tab gives you five minutes away and keeps your paused focus session ready to return to.</p><p>Your task, timer and notes stay on this device. The original Rainy Notes backgrounds and all 17 captured rain settings are preserved.</p><p className="credits">Rain effect adapted from the owner's Rainy Notes output, created with Kimi</p></>}</div></dialog>
    </main>
  </div>;
}
