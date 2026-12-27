'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Pause, Play } from 'lucide-react';
import { useSite } from './site-context';
import { createRooftop } from '@/lib/rooftop/scene';

const motionKey = 'wc-scenery';

let memoryChoice: string | null = null;
let supported: boolean | undefined;
function sceneryPreference() {
  supported ??= !!document.createElement('canvas').getContext('2d');
  if (!supported) return null;
  let choice = memoryChoice;
  try {
    choice = localStorage.getItem(motionKey) ?? choice;
  } catch {
    /* Use the current tab. */
  }
  return (
    choice === 'play' ||
    (choice !== 'pause' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  );
}
function subscribe(sync: () => void) {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  preference.addEventListener('change', sync);
  window.addEventListener('scenery-change', sync);
  window.addEventListener('storage', sync);
  return () => {
    preference.removeEventListener('change', sync);
    window.removeEventListener('scenery-change', sync);
    window.removeEventListener('storage', sync);
  };
}
export function useScenery() {
  const { language } = useSite();
  const preference = useSyncExternalStore(
    subscribe,
    sceneryPreference,
    () => null,
  );
  const playing = preference === true;
  function toggle() {
    const choice = playing ? 'pause' : 'play';
    try {
      localStorage.setItem(motionKey, choice);
      memoryChoice = null;
    } catch {
      memoryChoice = choice;
    }
    window.dispatchEvent(new Event('scenery-change'));
  }
  const label =
    language === 'zh'
      ? playing
        ? '暂停背景动画'
        : '播放背景动画'
      : playing
        ? 'Pause scenery'
        : 'Play scenery';
  const control = preference !== null && (
    <button
      type="button"
      className="motion-switch"
      title={label}
      aria-label={label}
      onClick={toggle}
    >
      {playing ? (
        <Pause size={16} fill="currentColor" />
      ) : (
        <Play size={16} fill="currentColor" />
      )}
    </button>
  );
  return { playing, control };
}

export function Skyline({ playing }: { playing: boolean }) {
  const { theme } = useSite();
  const night = theme === 'dark';
  const painting = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  const [loaded, setLoaded] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const target = painting.current!;
    const check = () => setLoaded(target.naturalWidth > 0);
    target.addEventListener('load', check);
    check();
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(target);
    return () => {
      target.removeEventListener('load', check);
      observer.disconnect();
    };
  }, []);

  const renderer = useRef<ReturnType<typeof createRooftop> | null>(null);
  useEffect(() => {
    renderer.current = null;
  }, [night]);
  useEffect(() => {
    if (!visible || !loaded) return;
    const surface = canvas.current!;
    let frame = 0,
      last = 0,
      next = 0;
    const paint = (now: number) => {
      if (document.hidden) return;
      if (now >= next) {
        if (last && playing)
          elapsed.current += Math.min(0.1, (now - last) / 1000);
        last = now;
        next = Math.max(next + 1000 / 30, now + 1000 / 60);
        try {
          renderer.current ??= createRooftop(surface, painting.current!, night);
          renderer.current(elapsed.current);
        } catch {
          // Always leave the static scene and links usable in a restricted browser.
          surface
            .getContext('2d')
            ?.clearRect(0, 0, surface.width, surface.height);
          return;
        }
      }
      if (playing) frame = requestAnimationFrame(paint);
    };
    function sync() {
      cancelAnimationFrame(frame);
      last = next = 0;
      if (!document.hidden && (playing || elapsed.current))
        frame = requestAnimationFrame(paint);
    }
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [loaded, visible, playing, night]);
  return (
    <div
      className={'skyline' + (night ? ' visible-sky' : '')}
      aria-hidden="true"
    >
      <svg className="grading" width="0" height="0" focusable="false">
        <filter
          id="midnight"
          x="0"
          y="0"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feComponentTransfer>
            <feFuncR
              type="table"
              tableValues="0.008 0.028 0.038 0.062 0.085 0.12 0.18 0.3 0.58"
            />
            <feFuncG
              type="table"
              tableValues="0.016 0.065 0.10 0.17 0.23 0.35 0.48 0.78 1"
            />
            <feFuncB
              type="table"
              tableValues="0.035 0.08 0.17 0.28 0.46 0.66 0.88 0.98 1"
            />
          </feComponentTransfer>
          <feColorMatrix
            type="matrix"
            values="1 0.3 -0.22 0 0  0.16 0.85 0.11 0 0  0.41 0.18 0.86 0 0  0 0 0 1 0"
          />
        </filter>
      </svg>
      <div className="sky-layer">
        <picture>
          <img
            ref={painting}
            alt=""
            src="/media/rooftop.webp"
            fetchPriority="high"
            width={1672}
            height={941}
          />
        </picture>
        <canvas ref={canvas} width={1672} height={941} />
      </div>
    </div>
  );
}
