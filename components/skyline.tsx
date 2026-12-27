'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Pause, Play } from 'lucide-react';
import { useSite } from './site-context';
import { drawRiverSky } from '@/lib/river-sky';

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
  const [layout, setLayout] = useState<'wide' | 'tall' | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const target = painting.current!;
    const check = () => {
      if (target.naturalWidth > 0)
        setLayout(target.naturalWidth < target.naturalHeight ? 'tall' : 'wide');
    };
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

  useEffect(() => {
    if (!visible || !layout) return;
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
          drawRiverSky(surface, elapsed.current, night);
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
  }, [layout, visible, playing, night]);
  return (
    <div
      className={'skyline' + (night ? ' visible-sky' : '')}
      aria-hidden="true"
    >
      <div className="sky-layer">
        <picture>
          <source
            media="(max-aspect-ratio: 17/20)"
            srcSet={
              night
                ? '/media/skyride-tall-night.webp'
                : '/media/skyride-tall.webp'
            }
          />
          <img
            ref={painting}
            alt=""
            src={night ? '/media/skyride-night.webp' : '/media/skyride.webp'}
            fetchPriority="high"
            width={1672}
            height={941}
          />
        </picture>
        <canvas
          ref={canvas}
          width={layout === 'tall' ? 941 : 1672}
          height={layout === 'tall' ? 1672 : 941}
        />
      </div>
    </div>
  );
}
