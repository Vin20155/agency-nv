import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { createRainEngine } from '../rain-atlas/original-engine';
import { scenes, getSceneAsset } from '../rain-atlas/original-scenes';

const STORAGE_KEY = 'agency-nv:rain-scene';

function safeGet(key, fallback = '') {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

const RainSceneContext = createContext({
  scenes,
  selected: 0,
  scene: scenes[0],
  previews: { tokyo: scenes[0].image },
  paused: false,
  loading: false,
  chooseScene: () => {},
  togglePaused: () => {},
});

export function RainSceneProvider({ children }) {
  const [selected, setSelected] = useState(() =>
    Math.max(0, scenes.findIndex((s) => s.id === safeGet(STORAGE_KEY)))
  );
  const scene = scenes[selected];
  const [previews, setPreviews] = useState({ tokyo: scenes[0].image });
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [paused, setPaused] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const canvasRef = useRef(null);
  const rendererRef = useRef(null);
  const versionRef = useRef(0);
  const pauseRef = useRef(paused);

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return undefined;

    try {
      rendererRef.current = createRainEngine(el);
    } catch {
      // Fallback smoothly to static background images if WebGL2 is unavailable
    }

    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = (e) => setPaused(e.matches);
    const onLost = (e) => {
      e.preventDefault();
      setReady(false);
    };

    const onPointerMove = (e) => {
      rendererRef.current?.setPointer(
        (e.clientX / window.innerWidth) * 2 - 1,
        (e.clientY / window.innerHeight) * 2 - 1
      );
    };
    const onPointerLeave = () => rendererRef.current?.setPointer(0, 0);

    el.addEventListener('webglcontextlost', onLost);
    media.addEventListener('change', onMotionChange);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });

    return () => {
      el.removeEventListener('webglcontextlost', onLost);
      media.removeEventListener('change', onMotionChange);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      rendererRef.current?.dispose();
      rendererRef.current = null;
    };
  }, []);

  useEffect(() => {
    let alive = true;
    scenes.forEach((item) => {
      getSceneAsset(item)
        .then((asset) => {
          if (alive) {
            setPreviews((prev) => ({ ...prev, [item.id]: asset.preview }));
          }
        })
        .catch(() => {});
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const version = ++versionRef.current;
    setLoading(true);
    getSceneAsset(scene)
      .then((asset) => {
        if (versionRef.current !== version) return;
        if (rendererRef.current) {
          rendererRef.current.setScene(asset.image);
          rendererRef.current.setPaused(pauseRef.current);
          setReady(true);
        }
        setLoading(false);
      })
      .catch(() => {
        if (versionRef.current === version) {
          setLoading(false);
          setReady(false);
        }
      });

    try {
      localStorage.setItem(STORAGE_KEY, scene.id);
    } catch {
      // Ignore storage errors
    }

    return () => {
      versionRef.current += 1;
    };
  }, [scene]);

  useEffect(() => {
    pauseRef.current = paused;
    rendererRef.current?.setPaused(paused);
  }, [paused]);

  return (
    <RainSceneContext.Provider
      value={{
        scenes,
        selected,
        scene,
        previews,
        paused,
        loading,
        chooseScene: (index) => setSelected(index),
        togglePaused: () => setPaused((v) => !v),
      }}
    >
      <div
        className="ra-site relative isolate min-h-screen bg-[#101719] text-white"
        style={{ '--accent': scene.accent }}
        data-scene={scene.id}
      >
        {/* Fixed Rain Atlas still views + live WebGL2 rain canvas */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#101719]" aria-hidden="true">
          {scenes.map((item) => (
            <div
              key={item.id}
              className={`absolute inset-0 bg-cover bg-center transition-opacity duration-700 ${
                scene.id === item.id ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                backgroundImage: previews[item.id] ? `url(${previews[item.id]})` : undefined,
              }}
            />
          ))}
        </div>
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 z-[1] h-[100svh] w-screen transition-opacity duration-700 ${
            ready ? 'opacity-100' : 'opacity-0'
          }`}
        />
        {/* Subtle readability scrim so text and cards always stay crisp */}
        <div
          className="pointer-events-none fixed inset-0 z-[2] bg-gradient-to-b from-[#0b1318]/45 via-[#0b1318]/30 to-[#0b1318]/65"
          aria-hidden="true"
        />
        <div className="relative z-10">{children}</div>
      </div>
    </RainSceneContext.Provider>
  );
}

export function useRainScene() {
  return useContext(RainSceneContext);
}
