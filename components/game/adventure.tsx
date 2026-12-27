'use client';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  ArrowLeft,
  BookOpen,
  CarFront,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleHelp,
  FileText,
  Monitor,
  Moon,
  Sun,
  X,
  Trophy,
  Bot,
} from 'lucide-react';
import { useSite } from '../site-context';
import { useScenery } from '../skyline';
import { FullPageLink } from '../full-page-link';
import { Mark } from '../marks';
import { Cat, Host, type Heading } from './sprites';
import { useWalk } from './walk';
import { Album, Reward, type Panel } from './album';
import {
  challenges,
  landmarks,
  places,
  projects,
  width,
  height,
  isTrial,
  type Place,
  type Trial,
} from './world';
import { DrivingTrial } from './driving';
import { SignalTrial } from './signal';
import { ParcelTrial } from './parcel';
import { Effects } from './effects';

const icons = { car: CarFront, arm: Bot, screen: Monitor };
const record = 'wc-plaza-stars-v1';
let tabStars: Trial[] = [];
function readStars(): Trial[] {
  try {
    const saved = JSON.parse(localStorage.getItem(record) || '[]');
    if (Array.isArray(saved))
      return challenges.filter((id) => saved.includes(id));
  } catch {
    /* Private browsing may block storage. */
  }
  return tabStars;
}
function saveStars(stars: Trial[]) {
  tabStars = stars;
  try {
    localStorage.setItem(record, JSON.stringify(stars));
  } catch {
    /* Keep session progress. */
  }
}

function WindowFrame({
  title,
  children,
  close,
  zh,
  trial,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  zh: boolean;
  trial: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const panel = ref.current!;
    panel.showModal();
    const focus = panel.querySelector<HTMLButtonElement>(
      '.drive-trial button,.signal-tile,.parcel-pad button,.action-btn,.job,.topic-options button',
    );
    focus?.focus({ preventScroll: true });
    return () => panel.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={'mission-window' + (trial ? ' challenge-window' : '')}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className="mission-bar">
        <span>{title}</span>
        <button
          type="button"
          aria-label={zh ? '返回广场' : 'Return to plaza'}
          onClick={close}
        >
          <X size={22} />
        </button>
      </div>
      {children}
    </dialog>
  );
}

function Dpad({
  press,
  release,
}: {
  press: (id: number, dir: Heading) => void;
  release: (id: number) => void;
}) {
  const zh = useSite().language === 'zh';
  return (
    <div className="walk-pad" aria-label={zh ? '移动方向' : 'Movement'}>
      {(
        [
          ['up', '上', ChevronUp],
          ['down', '下', ChevronDown],
          ['left', '左', ChevronLeft],
          ['right', '右', ChevronRight],
        ] as const
      ).map(([dir, label, Icon]) => (
        <button
          key={dir}
          type="button"
          className={'pad-' + dir}
          aria-label={zh ? '向' + label + '走' : 'Move ' + dir}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            press(e.pointerId, dir);
          }}
          onLostPointerCapture={(e) => release(e.pointerId)}
          onPointerUp={(e) => release(e.pointerId)}
          onPointerCancel={(e) => release(e.pointerId)}
          onContextMenu={(e) => e.preventDefault()}
          onClick={(e) => {
            if (!e.detail) {
              press(-1, dir);
              setTimeout(() => release(-1), 170);
            }
          }}
        >
          <Icon size={23} strokeWidth={3} />
        </button>
      ))}
    </div>
  );
}

export function Adventure({
  music,
  initial,
  leave,
}: {
  music: ReactNode;
  initial: Place | null;
  leave: () => void;
}) {
  const { language, theme, cycleTheme, toggleLanguage } = useSite();
  const zh = language === 'zh',
    l = zh ? 0 : 1;
  const { playing, control } = useScenery();
  const dialog = useRef<HTMLDialogElement>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const [stars, setStars] = useState<Trial[]>(readStars);
  const [last, setLast] = useState<Trial>('car');
  const [fireworks, setFireworks] = useState(false);
  const [ending, setEnding] = useState(false);
  const arrive = useCallback((id: Place) => setPanel(id), []);
  const walk = useWalk(!panel, initial, arrive);
  const {
    player,
    viewport,
    scene,
    near,
    facing,
    walking,
    aim,
    target,
    go,
    press,
    release,
    stop,
    moved,
  } = walk;
  const complete = stars.length === 3;
  const title =
    panel && isTrial(panel)
      ? landmarks[panel].label[l] + ' / ' + projects[panel].code
      : panel
        ? {
            journal: ['任务手册', 'Mission journal'],
            host: ['曹武康', 'Wukang Cao'],
            park: ['江边小亭', 'Pavilion'],
            help: ['游玩方式', 'How to play'],
            reset: ['重置进度', 'Reset progress'],
            finish: ['山城探险完成', 'Adventure complete'],
            win: ['获得星章', 'Star earned'],
          }[panel][l]
        : '';
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    viewport.current?.focus({ preventScroll: true });
    return () => el.close();
  }, [viewport]);
  useEffect(() => {
    if (!fireworks) return;
    const timer = setTimeout(() => setFireworks(false), 14500);
    return () => clearTimeout(timer);
  }, [fireworks]);

  const show = useCallback(
    (page: Panel) => {
      stop();
      if (!page) {
        if (panel === 'finish' || (panel === 'win' && complete)) {
          go({ x: 836, y: 637 });
          setFireworks(true);
          setEnding(true);
        }
        requestAnimationFrame(() =>
          viewport.current?.focus({ preventScroll: true }),
        );
      } else {
        setFireworks(false);
        setEnding(false);
      }
      setPanel(page);
    },
    [complete, panel, stop, viewport, go],
  );
  const visit = (id: Place) => {
    setEnding(false);
    setFireworks(false);
    if (panel) setPanel(null);
    walk.visit(id);
    requestAnimationFrame(() =>
      viewport.current?.focus({ preventScroll: true }),
    );
  };
  function win(id: Trial) {
    if (!stars.includes(id)) {
      const next = [...stars, id];
      setStars(next);
      saveStars(next);
    }
    setLast(id);
    show('win');
  }
  function clear() {
    setStars([]);
    saveStars([]);
    setFireworks(false);
    setEnding(false);
    show(null);
  }
  const common = { zh, progress: stars, visit, show, leave, clear };
  const help = zh
    ? '移动用方向键或 WASD，靠近后按 E。也可以直接点店铺。'
    : 'Move with the arrows or WASD. Press E nearby, or tap a shop.';
  const aimFor = target ? landmarks[target].label[l] : null;
  return (
    <dialog
      className="arcade"
      ref={dialog}
      aria-label={zh ? '山城奇遇' : 'Chongqing adventure'}
      data-running={playing && !panel ? 'yes' : 'no'}
      onCancel={(e) => {
        e.preventDefault();
        if (!panel) leave();
      }}
    >
      <div className="game-world">
        <div
          className="playfield"
          ref={viewport}
          role="application"
          tabIndex={-1}
          aria-label={help}
        >
          <div ref={scene} className="plaza" data-night={theme === 'dark'}>
            <picture>
              <img
                className="street"
                src={
                  theme === 'dark'
                    ? '/media/riverside-night.webp'
                    : '/media/riverside.webp'
                }
                width={width}
                height={height}
                alt=""
                draggable="false"
                fetchPriority="high"
              />
            </picture>
            <Effects finale={fireworks} live={playing && !panel} />
            <button
              type="button"
              className="walk-surface"
              tabIndex={-1}
              aria-label={zh ? '走到这里' : 'Walk here'}
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                viewport.current?.focus({ preventScroll: true });
                go({
                  x: (width * (e.clientX - r.left)) / r.width,
                  y: (height * (e.clientY - r.top)) / r.height,
                });
                setEnding(false);
              }}
            />
            {places.map((id) => {
              const place = landmarks[id];
              const [x, y, w, h] = place.zone;
              const done = isTrial(id) && stars.includes(id);
              return (
                <button
                  key={id}
                  className={
                    'shop shop-' +
                    id +
                    (done ? ' cleared' : '') +
                    (target === id || near === id ? ' nearby' : '')
                  }
                  type="button"
                  aria-label={place.label[l]}
                  onClick={() => visit(id)}
                  style={{
                    left: (x / width) * 100 + '%',
                    top: (y / height) * 100 + '%',
                    width: (w / width) * 100 + '%',
                    height: (h / height) * 100 + '%',
                  }}
                >
                  {id === 'host' && <Host />}
                  <span className="shop-tag">
                    {done ? (
                      <Check size={16} strokeWidth={3} />
                    ) : id === 'park' ? (
                      <Mark name="heart" />
                    ) : id === 'host' ? (
                      <Mark name="bubble" />
                    ) : (
                      <Mark name="star" />
                    )}
                    {place.label[l]}
                  </span>
                </button>
              );
            })}
            {aim && (
              <span
                className="goal-ping"
                aria-hidden="true"
                style={{
                  left: (aim.x / width) * 100 + '%',
                  top: (aim.y / height) * 100 + '%',
                }}
              />
            )}
            <div className="player" ref={player}>
              {!moved && !complete && (
                <span className="player-tag">{zh ? '你' : 'YOU'}</span>
              )}
              <Cat facing={facing} walking={walking} hat={complete} />
            </div>
          </div>
        </div>
        <div className="game-hud">
          <button
            className="exit-game"
            type="button"
            onClick={leave}
            aria-label={zh ? '回到主页' : 'Home'}
          >
            <ArrowLeft size={20} />
            <span>{zh ? '主页' : 'Home'}</span>
          </button>
          <button
            className="star-book"
            type="button"
            onClick={() => show('journal')}
            aria-label={zh ? '任务手册' : 'Mission journal'}
          >
            <BookOpen size={20} />
            <span>{zh ? '山城奇遇' : 'Chongqing'}</span>
            <span className="game-stars">
              {challenges.map((id) => (
                <span className={stars.includes(id) ? 'got' : ''} key={id}>
                  <Mark name="star" />
                </span>
              ))}
            </span>
            <span>{stars.length}/3</span>
          </button>
          <div className="game-tools">
            <FullPageLink
              href="/resume/"
              title={zh ? '查看简历' : 'Résumé'}
              aria-label={zh ? '查看简历' : 'Résumé'}
            >
              <FileText size={19} />
              <span>{zh ? '简历' : 'CV'}</span>
            </FullPageLink>
            <button
              onClick={toggleLanguage}
              title={zh ? 'Switch to English' : '切换到中文'}
            >
              {zh ? 'EN' : '中文'}
            </button>
            <button
              onClick={cycleTheme}
              aria-label={zh ? '切换光景' : 'Change lighting'}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            {control}
            {music}
            <button
              aria-label={zh ? '游玩方式' : 'How to play'}
              onClick={() => show('help')}
            >
              <CircleHelp size={20} />
            </button>
          </div>
        </div>
        <div className="mobile-travel">
          {challenges.map((id) => {
            const Icon = icons[id];
            return (
              <button
                key={id}
                onClick={() => visit(id)}
                className={stars.includes(id) ? 'finished' : ''}
              >
                <Icon size={17} />
                {zh
                  ? landmarks[id].label[0]
                  : { car: 'Drive', arm: 'Parcel', screen: 'Signal' }[id]}
                {stars.includes(id) && <Check size={13} />}
              </button>
            );
          })}
        </div>
        <div className="plaza-bottom">
          <Dpad press={press} release={release} />
          {near && !walking && !fireworks ? (
            <button className="engage" onClick={walk.interact}>
              <kbd>E</kbd>
              {landmarks[near].label[l]}
              <Mark name="play" />
            </button>
          ) : (
            <div className="move-tip" aria-live="polite">
              {aimFor ? (
                <span>
                  {zh ? '前往' : 'To'} · {aimFor}
                </span>
              ) : ending ? (
                <span>
                  {zh ? '山城探险家 · 三星达成！' : 'Chongqing explorer · 3/3!'}
                </span>
              ) : (
                <>
                  <span className="keyboard-tip">
                    <kbd>WASD</kbd> {zh ? '移动' : 'Move'} <kbd>E</kbd>{' '}
                    {zh ? '互动' : 'Use'} <i />{' '}
                    {zh ? '或点击店铺前往' : 'Or click a shop'}
                  </span>
                  <span className="tap-tip">
                    {zh ? '点店铺前往' : 'Tap a shop'}
                  </span>
                </>
              )}
            </div>
          )}
          <button
            className="quick-log"
            onClick={() => show(complete ? 'finish' : 'journal')}
          >
            {complete ? <Trophy size={20} /> : <BookOpen size={20} />}
            {complete ? (zh ? '烟花' : 'Finale') : zh ? '任务' : 'Tasks'}
          </button>
        </div>
        {complete && !fireworks && (
          <button className="again-show" onClick={() => show('finish')}>
            <Trophy size={18} />
            {zh ? '烟花秀' : 'Fireworks'}
          </button>
        )}
      </div>
      {panel && (
        <WindowFrame
          key={panel}
          title={title}
          zh={zh}
          trial={isTrial(panel)}
          close={() => show(null)}
        >
          {panel === 'car' ? (
            <DrivingTrial zh={zh} onWin={() => win('car')} />
          ) : panel === 'arm' ? (
            <ParcelTrial zh={zh} onWin={() => win('arm')} />
          ) : panel === 'screen' ? (
            <SignalTrial zh={zh} onWin={() => win('screen')} />
          ) : panel === 'win' ? (
            <Reward {...common} id={last} />
          ) : (
            <Album {...common} mode={panel} />
          )}
        </WindowFrame>
      )}
    </dialog>
  );
}
