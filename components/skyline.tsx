'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useSite } from './site-context';
import { createScene } from '@/lib/skyline/scene';

const motionKey = 'wc-scenery';
export function useScenery() {
  const { language } = useSite();
  const [playing, setPlaying] = useState(false);
  const [supported, setSupported] = useState(false);
  useEffect(() => {
    if (!document.createElement('canvas').getContext('2d')) return;
    setSupported(true);
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    function sync() {
      let choice = null;
      try {
        choice = localStorage.getItem(motionKey);
      } catch {
        /* Only use the system preference. */
      }
      setPlaying(
        choice === 'play' || (choice !== 'pause' && !preference.matches),
      );
    }
    sync();
    preference.addEventListener('change', sync);
    return () => preference.removeEventListener('change', sync);
  }, []);
  const toggle = () => {
    setPlaying(!playing);
    try {
      localStorage.setItem(motionKey, playing ? 'pause' : 'play');
    } catch {
      /* In-memory preference. */
    }
  };
  const label =
    language === 'zh'
      ? playing
        ? '暂停背景动画'
        : '播放背景动画'
      : playing
        ? 'Pause scenery'
        : 'Play scenery';
  const control = supported && (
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

interface LayerProps {
  night: boolean;
  active: boolean;
  playing: boolean;
  time: { current: number };
}

function SkyLayer({ night, active, playing, time }: LayerProps) {
  const photo = useRef<HTMLImageElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  const [source, setSource] = useState('');
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);
  const path = '/media/chongqing-' + (night ? 'night' : 'day');

  useEffect(() => {
    const image = photo.current!;
    const loaded = () => {
      if (image.naturalWidth) setSource(image.currentSrc);
    };
    image.addEventListener('load', loaded);
    loaded();
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(image);
    return () => {
      image.removeEventListener('load', loaded);
      observer.disconnect();
    };
  }, []);

  const render = useRef<ReturnType<typeof createScene> | null>(null);
  useEffect(() => {
    render.current = null;
    // A new art direction also needs a new set of masks.
    surface.current!.width = 0;
  }, [source]);

  useEffect(() => {
    if (!source || !visible || !active || failed) return;
    const canvas = surface.current!;
    const image = photo.current!;
    let frame = 0;
    let last = 0;
    let next = 0;
    const paint = (now: number) => {
      if (document.hidden || source !== image.currentSrc) return;
      if (now >= next) {
        if (last && playing) time.current += Math.min((now - last) / 1000, 0.1);
        last = now;
        // Cap at 30 frames per second without drifting on 60/90/120 Hz screens.
        next = Math.max(next + 1000 / 30, now + 1000 / 60);
        try {
          render.current ??= createScene(canvas, image, night);
          render.current(time.current);
        } catch {
          // Keep the original responsive painting if canvas is restricted.
          canvas.width = 0;
          setFailed(true);
          return;
        }
      }
      if (playing) frame = requestAnimationFrame(paint);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      last = next = 0;
      if (!document.hidden && (playing || time.current > 0))
        frame = requestAnimationFrame(paint);
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [source, visible, active, night, playing, time, failed]);
  return (
    <div
      className={
        'sky-layer' +
        (night ? ' night-view' + (active && source ? ' visible-sky' : '') : '')
      }
    >
      <picture>
        <source media="(max-aspect-ratio: 1/1)" srcSet={path + '-tall.webp'} />
        <img ref={photo} fetchPriority="high" alt="" src={path + '.webp'} />
      </picture>
      <canvas ref={surface} width={0} height={0} />
    </div>
  );
}

export function Skyline({ playing }: { playing: boolean }) {
  const { theme } = useSite();
  const night = theme === 'dark';
  const [visited, setVisited] = useState(false);
  const time = useRef(0);
  useEffect(() => {
    if (night) setVisited(true);
  }, [night]);
  return (
    <div className="skyline" aria-hidden="true">
      <SkyLayer night={false} active={!night} playing={playing} time={time} />
      {(visited || night) && (
        <SkyLayer night active={night} playing={playing} time={time} />
      )}
    </div>
  );
}
