'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ArrowRight, X } from 'lucide-react';
import { useSite } from './site-context';
import { Pixel } from './pixels';
import { Skyline } from './skyline';

const tour = [
  {
    id: 'car',
    tag: '01 / CARLA',
    title: ['让两辆车共享视野', 'Two cars, one junction'],
    name: ['协同驾驶', 'Driving'],
    photo: '/media/carla.webp',
    note: [
      '前面的大车挡住了路口，旁边的车能帮我看见行人吗？我在 CARLA 里让两辆车交换观察结果，再对照它们刹车的时机。',
      'Can the next car help me see a pedestrian hidden by a truck? In CARLA, I let two cars share observations and compare when they brake.',
    ],
    href: '/projects/multimodal-cooperative-driving/',
    action: ['进入项目', 'View project'],
  },
  {
    id: 'arm',
    tag: '02 / ROS',
    title: ['教机械臂取快递', 'A parcel pickup robot'],
    name: ['机械臂', 'Robotics'],
    photo: '/media/robot.webp',
    note: [
      '小车停偏了，吸盘还够得到箱子吗？我用相机定位包裹，算出抓取点，让移动机械臂把它送进后备箱。',
      'What if the robot stops a little off target? I locate the parcel with a camera and guide the suction gripper to carry it to the trunk.',
    ],
    href: '/projects/ros-mobile-manipulator-logistics/',
    action: ['进入项目', 'View project'],
  },
  {
    id: 'screen',
    tag: '03 / WEB',
    title: ['我的网页工作台', 'My web workbench'],
    name: ['网页作品', 'Web apps'],
    photo: '/media/highway.png',
    note: [
      '我把车流、监控视频和检测结果做成了四个能直接打开的网页。从高速云眼开始，可以看到我怎样把一段道路上的车流变化放进一张图。',
      'I made four web apps for traffic, video and detection data. Start with Highway Vision to see the flow of traffic over a stretch of road.',
    ],
    href: '#browser-work',
    action: ['浏览网页作品', 'Explore web apps'],
  },
  {
    id: 'me',
    tag: '04 / WUKANG',
    title: ['你好，我是曹武康', 'Hi, I’m Wukang Cao'],
    name: ['打个招呼', 'Say hi!'],
    photo: '/media/rooftop.webp',
    note: [
      '2020 年，我来重庆学交通。从在路口观察车流，到坐在电脑前让两辆车交换视野，我一直好奇，车能看见多少驾驶员看不见的东西？',
      'I came to Chongqing in 2020 to study transport. From watching traffic at a junction to connecting simulated cars, I keep asking what a car can see that its driver can’t.',
    ],
    href: '#about',
    action: ['读我的故事', 'Read my story'],
  },
] as const;

export function RooftopTour({ playing }: { playing: boolean }) {
  const { language } = useSite();
  const lang = language === 'zh' ? 0 : 1;
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [hearts, setHearts] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const current = tour[index];
  useEffect(() => {
    if (!hearts) return;
    const timer = setTimeout(() => setHearts(0), 1750);
    return () => clearTimeout(timer);
  }, [hearts]);
  function show(i: number) {
    setIndex(i);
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
        {tour.map((spot, i) => (
          <button
            key={spot.id}
            type="button"
            className={'landmark place-' + spot.id}
            aria-haspopup="dialog"
            aria-label={spot.name[lang]}
            onClick={() => show(i)}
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
                  onClick={() => setIndex((index + 1) % tour.length)}
                >
                  {lang ? 'Next stop' : '下一站'} <ArrowRight size={17} />
                </button>
              </div>
            </div>
          </article>
        )}
      </dialog>
    </>
  );
}
