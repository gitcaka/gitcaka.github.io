'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ArrowRight, X } from 'lucide-react';
import { useSite } from './site-context';
import { Mark } from './marks';
import type { Place } from './game/world';
import { Skyline } from './skyline';

const current = {
  id: 'me',
  tag: 'WUKANG CAO',
  title: ['你好，我是曹武康', 'Hi, I’m Wukang Cao'],
  note: [
    '2020 年，我来重庆学交通。从在路口观察车流，到坐在电脑前让两辆车交换视野，我一直好奇，车能看见多少驾驶员看不见的东西？',
    'I came to Chongqing in 2020 to study transport. From watching traffic at a junction to connecting simulated cars, I keep asking what a car can see that its driver can’t.',
  ],
  href: '#about',
  action: ['读我的故事', 'Read my story'],
} as const;

export function Skyride({
  playing,
  begin,
}: {
  playing: boolean;
  begin: (place: Place) => void;
}) {
  const { language, theme } = useSite();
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
        <button
          type="button"
          className="landmark place-me"
          aria-haspopup="dialog"
          aria-label={lang ? 'Say hi to Wukang' : '跟我打个招呼'}
          onClick={show}
        >
          <span className="talk">
            {lang ? 'Hi there!' : '打个招呼'} <Mark name="heart" />
          </span>
        </button>
        <button
          className="landmark place-cat"
          aria-label={lang ? 'Pet the cat' : '摸摸小猫'}
          type="button"
          onClick={() => setHearts((n) => n + 1)}
        >
          <span className="talk">{lang ? 'Pet me' : '摸摸小橘'}</span>
          {hearts > 0 && (
            <output key={hearts} className="purr">
              <Mark name="heart" />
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
              <img
                key={current.id}
                src={
                  theme === 'dark'
                    ? '/media/skyride-night.webp'
                    : '/media/skyride.webp'
                }
                alt=""
              />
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
