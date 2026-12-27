'use client';
import { useEffect, useRef, useState } from 'react';
import { Expand, X, Sun, Moon } from 'lucide-react';
import { useSite } from './site-context';
import { useScenery } from './skyline';
import { createScene } from '@/lib/skyline/scene';

export function Postcard() {
  const { language, theme } = useSite();
  const zh = language === 'zh';
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [night, setNight] = useState(false);
  const { playing, control } = useScenery();
  const canvas = useRef<HTMLCanvasElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const time = useRef(0);

  useEffect(() => {
    if (!open) return;
    const image = photo.current!;
    const surface = canvas.current!;
    let frame = 0;
    let last = 0;
    let draw: ReturnType<typeof createScene> | null = null;
    function paint(now: number) {
      if (document.hidden) return;
      if (!last || now - last >= 32) {
        if (last && playing) time.current += Math.min(0.1, (now - last) / 1000);
        last = now;
        try {
          draw ??= createScene(surface, image, night);
          draw(time.current);
        } catch {
          surface.width = 0;
          return;
        }
      }
      if (playing) frame = requestAnimationFrame(paint);
    }
    const start = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (
        !document.hidden &&
        image.naturalWidth &&
        (playing || time.current > 0)
      )
        frame = requestAnimationFrame(paint);
    };
    const load = () => {
      surface.width = 0;
      draw = null;
      start();
    };
    image.addEventListener('load', load);
    document.addEventListener('visibilitychange', start);
    start();
    return () => {
      image.removeEventListener('load', load);
      document.removeEventListener('visibilitychange', start);
      cancelAnimationFrame(frame);
    };
  }, [open, night, playing]);

  const path = '/media/chongqing-' + (night ? 'night' : 'day');
  return (
    <>
      <button
        className="postcard-link"
        aria-haspopup="dialog"
        onClick={() => {
          setNight(theme === 'dark');
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        <picture>
          <img
            loading="lazy"
            alt=""
            src={
              '/media/chongqing-' +
              (theme === 'dark' ? 'night' : 'day') +
              '.webp'
            }
          />
        </picture>
        <span>
          {zh ? '来自重庆的明信片' : 'A postcard from Chongqing'}
          <Expand size={17} />
        </span>
      </button>
      <dialog
        className="postcard"
        ref={dialog}
        aria-label={zh ? '来自重庆的明信片' : 'A postcard from Chongqing'}
        onClose={() => setOpen(false)}
        closedby="any"
      >
        {open && (
          <figure>
            <picture key={path}>
              <source
                media="(max-aspect-ratio:1/1)"
                srcSet={path + '-tall.webp'}
              />
              <img
                ref={photo}
                src={path + '.webp'}
                alt={
                  zh
                    ? '重庆江边的少年、红桥和渡船'
                    : 'A young man watching a ferry by a red bridge in Chongqing'
                }
              />
            </picture>
            <canvas
              key={path + '-canvas'}
              ref={canvas}
              width={0}
              height={0}
              aria-hidden="true"
            />
            <div className="postcard-tools">
              {control}
              <button
                aria-label={
                  zh
                    ? night
                      ? '切换日景'
                      : '切换夜景'
                    : night
                      ? 'Day view'
                      : 'Night view'
                }
                onClick={() => setNight(!night)}
              >
                {night ? <Sun size={19} /> : <Moon size={18} />}
              </button>
              <button
                aria-label={zh ? '关闭' : 'Close'}
                onClick={() => dialog.current?.close()}
              >
                <X size={22} />
              </button>
            </div>
          </figure>
        )}
      </dialog>
    </>
  );
}
