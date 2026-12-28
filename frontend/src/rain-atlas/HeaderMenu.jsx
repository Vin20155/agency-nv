import React, { useEffect, useRef, useState } from 'react';

const order = ['scenes', 'sessions', 'workspace'];
export default function HeaderMenu({ scenes, previews, selected, onScene, onStart, onPanel, onQuiet, onReset }) {
  const nav = useRef(null), shell = useRef(null), triggers = useRef({}), panels = useRef({}), closeTimer = useRef(null);
  const [active, setActive] = useState(null), [mobile, setMobile] = useState(false), [preview, setPreview] = useState(selected), [instant, setInstant] = useState(false);
  const [position, setPosition] = useState({ x: 0, width: 664, height: 350 }), [direction, setDirection] = useState(1);
  const current = useRef(null);
  function close() { clearTimeout(closeTimer.current); setActive(null); current.current = null; }
  function place(id) {
    const header = nav.current.closest('.topbar').getBoundingClientRect(), trigger = triggers.current[id].getBoundingClientRect();
    const panel = panels.current[id];
    const width = panel.offsetWidth, height = panel.offsetHeight;
    setPosition({ x: Math.max(12, Math.min(trigger.left - header.left - 20, header.width - width - 12)), width, height });
  }
  function open(id) {
    clearTimeout(closeTimer.current);
    if (current.current === id) return;
    setInstant(!current.current);
    setDirection(order.indexOf(id) >= order.indexOf(current.current) ? 1 : -1);
    place(id); current.current = id; setActive(id);
  }
  function choose(action) { close(); setMobile(false); action(); }
  useEffect(() => {
    function outside(event) { if (!nav.current.contains(event.target)) close(); }
    function key(event) { if (event.key === 'Escape') { setMobile(false); if (current.current) { const id = current.current; event.stopPropagation(); close(); triggers.current[id].focus(); } } }
    function resize() { if (current.current) place(current.current); if (innerWidth > 860) setMobile(false); }
    document.addEventListener('pointerdown', outside); document.addEventListener('keydown', key); window.addEventListener('resize', resize);
    return () => { clearTimeout(closeTimer.current); document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', key); window.removeEventListener('resize', resize); };
  }, []);
  return <>
    <div className={`menu-scrim ${active || mobile ? 'open' : ''}`} aria-hidden="true" onPointerDown={() => { close(); setMobile(false); }} />
    <nav ref={nav} className="desktop-nav" aria-label="Main" onPointerEnter={() => clearTimeout(closeTimer.current)} onPointerLeave={event => { if (event.pointerType === 'mouse') closeTimer.current = setTimeout(close, 140); }} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}>
      <div className="nav-links">{order.map(id => <button key={id} ref={el => triggers.current[id] = el} aria-expanded={active === id} aria-controls={`menu-${id}`} onPointerEnter={event => { if (event.pointerType === 'mouse') open(id); }} onClick={() => active === id ? close() : open(id)}>{id === 'scenes' ? 'Atmospheres' : id === 'sessions' ? 'Sessions' : 'Workspace'}<span className="chevron" aria-hidden="true">⌄</span></button>)}</div>
      <div ref={shell} className={`morph-menu ${active ? 'open' : ''} ${instant ? 'instant' : ''}`} style={{ '--menu-x': `${position.x}px`, '--menu-w': `${position.width}px`, '--menu-h': `${position.height}px`, '--direction': direction }}>
        <div ref={el => panels.current.scenes = el} id="menu-scenes" className={`morph-panel menu-scenes ${active === 'scenes' ? 'active' : ''}`} inert={active !== 'scenes'} aria-hidden={active !== 'scenes'}><div className="scene-menu-list">{scenes.map((scene, i) => <button key={scene.id} className={preview === i ? 'preview-active' : ''} onPointerEnter={() => setPreview(i)} onFocus={() => setPreview(i)} onClick={() => choose(() => onScene(i))}><strong>{scene.name}</strong><span>{scene.caption}</span></button>)}</div><div className="menu-media">{scenes.map((scene, i) => <img key={scene.id} src={previews[scene.id] || scene.image} alt="" className={preview === i ? 'active' : ''} />)}</div></div>
        <div ref={el => panels.current.sessions = el} id="menu-sessions" className={`morph-panel menu-sessions ${active === 'sessions' ? 'active' : ''}`} inert={active !== 'sessions'} aria-hidden={active !== 'sessions'}>{[{ mode: 'focus', name: 'Focus session', text: 'One task, at your own pace', scene: scenes[0] }, { mode: 'break', name: 'Take a break', text: 'Five minutes to step away', scene: scenes[2] }].map(card => <button className="menu-session-card" key={card.mode} onClick={() => choose(() => onStart(card.mode))}><img src={previews[card.scene.id] || card.scene.image} alt="" /><strong>{card.name}</strong><span>{card.text}</span></button>)}</div>
        <div ref={el => panels.current.workspace = el} id="menu-workspace" className={`morph-panel menu-workspace ${active === 'workspace' ? 'active' : ''}`} inert={active !== 'workspace'} aria-hidden={active !== 'workspace'}>{[['notes', 'Notes'], ['task', 'Task']].map(([id, label]) => <button key={id} onClick={() => choose(() => onPanel(id))}>{label}</button>)}<button onClick={() => choose(onReset)}>Reset timer</button><button onClick={() => choose(onQuiet)}>Focus view</button></div>
      </div>
    </nav>
    <div className="header-actions"><button className="mobile-menu-toggle" aria-label={mobile ? 'Close menu' : 'Open menu'} aria-expanded={mobile} onClick={() => setMobile(value => !value)}><span /><span /></button></div>
    {mobile && <div className="mobile-sheet"><h3>Atmospheres</h3>{scenes.map((scene, i) => <button key={scene.id} onClick={() => choose(() => onScene(i))}>{scene.name}</button>)}<h3>Sessions</h3><button onClick={() => choose(() => onStart('focus'))}>Start focus</button><button onClick={() => choose(() => onStart('break'))}>Take a break</button><h3>Workspace</h3>{[['notes', 'Notes'], ['task', 'Task']].map(([id, label]) => <button key={id} onClick={() => choose(() => onPanel(id))}>{label}</button>)}<button onClick={() => choose(onReset)}>Reset timer</button></div>}
  </>;
}
