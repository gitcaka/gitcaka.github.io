'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ArrowRight, X } from 'lucide-react';
import { useSite } from './site-context';
import { Pixel } from './pixels';
import type { Place } from './game/world';
import { Skyline } from './skyline';

const tour = [
  { id: 'car', name: ['协同驾驶', 'Driving'] },
  { id: 'arm', name: ['机械臂', 'Robotics'] },
  { id: 'screen', name: ['网页作品', 'Web apps'] },
  { id: 'me', name: ['打个招呼', 'Say hi!'] },
] as const;
const current = {
  id: 'me',
  tag: 'WUKANG CAO',
  title: ['你好，我是曹武康', 'Hi, I’m Wukang Cao'],
  photo: '/media/rooftop.webp',
  note: [
    '2020 年，我来重庆学交通。从在路口观察车流，到坐在电脑前让两辆车交换视野，我一直好奇，车能看见多少驾驶员看不见的东西？',
    'I came to Chongqing in 2020 to study transport. From watching traffic at a junction to connecting simulated cars, I keep asking what a car can see that its driver can’t.',
  ],
  href: '#about',
  action: ['读我的故事', 'Read my story'],
} as const;

export function RooftopTour({
  playing,
  begin,
}: {
  playing: boolean;
  begin: (place: Place) => void;
}) {
  const { language } = useSite();
  const lang = language === 'zh' ? 0 : 1;
  const [open, setOpen] = useState(false);
  const [hearts, setHearts] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!hearts) return;
    const timer = setTimeout(() => setHearts(0), 1750);
    return () => clearTimeout(timer);
  }, [hearts]);
  function show() {
    setOpen(true);
    dialog.current?.showModal();
    requestAnimationFrame(() =>
      dialog.current?.querySelector('button')?.focus({ preventScroll: true }),
    );
  }
  function close() {
    dialog.current?.close();
  }
  return (
    <>
      <div className="city-frame">
        <Skyline playing={playing && !open} />
        {tour.map((spot) => (
          <button
            key={spot.id}
            type="button"
            className={'landmark place-' + spot.id}
            aria-haspopup="dialog"
            aria-label={spot.name[lang]}
            onClick={() => (spot.id === 'me' ? show() : begin(spot.id))}
          >
            <span className="beacon">
              {spot.id === 'me' ? (
                <span className="talk">
                  {spot.name[lang]}
                  <Pixel name="heart" />
                </span>
              ) : (
                <>
                  <Pixel name="star" />
                  <span className="place-label">{spot.name[lang]}</span>
                </>
              )}
            </span>
          </button>
        ))}
        <button
          className="landmark place-cat"
          aria-label={lang ? 'Pet the cat' : '摸摸小猫'}
          type="button"
          onClick={() => setHearts((n) => n + 1)}
        >
          {hearts > 0 && (
            <output key={hearts} className="purr">
              <Pixel name="heart" />
              {lang ? 'Purr…' : '喵～'}
            </output>
          )}
        </button>
      </div>
      <dialog
        className="tour-dialog"
        aria-labelledby="place-heading"
        ref={dialog}
        onClose={() => setOpen(false)}
        closedby="any"
      >
        {open && (
          <article>
            <div className="tour-bar">
              <span>{current.tag}</span>
              <button aria-label={lang ? 'Close' : '关闭'} onClick={close}>
                <X size={23} />
              </button>
            </div>
            <picture>
              <img key={current.id} src={current.photo} alt="" />
            </picture>
            <div className="tour-copy" aria-live="polite">
              <h2 id="place-heading">{current.title[lang]}</h2>
              <p>{current.note[lang]}</p>
              <div className="tour-actions">
                <a href={current.href} onClick={close}>
                  {current.action[lang]}
                  <ArrowUpRight size={18} />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    close();
                    begin('host');
                  }}
                >
                  {lang ? 'Talk in game' : '进游戏聊天'}{' '}
                  <ArrowRight size={17} />
                </button>
              </div>
            </div>
          </article>
        )}
      </dialog>
    </>
  );
}
