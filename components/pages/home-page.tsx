'use client';

import { useEffect, useState, useCallback, useSyncExternalStore } from 'react';
import { Check, Copy, Play } from 'lucide-react';
import { portfolioWork, githubUrl } from '@/content/portfolio';
import { contact } from '@/content/contact';
import { useSite } from '@/components/site-context';
import { useScenery } from '@/components/skyline';
import { useRiverSound } from '@/components/river-sound';
import { GitHubIcon } from '@/components/sketches';
import { Postcard } from '@/components/postcard';
import { FullPageLink } from '@/components/full-page-link';
import { Mark } from '@/components/marks';
import { Adventure } from '@/components/game/adventure';
import { places, type Place } from '@/components/game/world';
import { Skyride } from '@/components/skyride';

const selected = [
  {
    slug: 'zero-shot-road-spillage',
    image: 'road',
    alt: {
      zh: '搭载摄像头和激光雷达的白色测试车',
      en: 'A test vehicle fitted with cameras and lidar',
    },
    title: { zh: '识别路上的抛洒物', en: 'Spotting debris on the road' },
    text: {
      zh: '把相机拍到的物体和车道位置对起来，判断哪些物体值得向驾驶员发出预警。',
      en: 'Matching objects to road boundaries so drivers are warned about debris in their path.',
    },
    label: { zh: '机器视觉', en: 'Machine vision' },
  },
  {
    slug: 'multimodal-cooperative-driving',
    image: 'carla',
    alt: {
      zh: '仿真路口的两路车载相机画面',
      en: 'Two camera views of a simulated junction',
    },
    title: { zh: '让两辆车共享视野', en: 'Two views of one junction' },
    text: {
      zh: '在 CARLA 的模拟路口，让两辆车交换各自看到的信息，观察它们何时减速、何时通过。',
      en: 'I test how sharing observations between cars in CARLA changes when they slow down or cross.',
    },
    label: { zh: '驾驶仿真', en: 'Driving simulation' },
  },
  {
    slug: 'ros-mobile-manipulator-logistics',
    image: 'robot',
    alt: {
      zh: '场地里正在搬运包裹的移动机械臂',
      en: 'The mobile manipulator in its test arena',
    },
    title: { zh: '教机械臂取快递', en: 'Teaching a robot to pick up parcels' },
    text: {
      zh: '从小车停车到吸盘落下，把导航、相机定位和抓取动作连起来，让包裹稳稳落进后备箱。',
      en: 'Linking navigation, vision and a suction gripper to deliver a parcel to the trunk of a car.',
    },
    label: { zh: '移动机器人', en: 'Mobile robotics' },
  },
];

function LocalTime() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const clock = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Shanghai',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    });
    const tick = () => setTime(clock.format(new Date()));
    tick();
    const timer = window.setInterval(tick, 10000);
    return () => window.clearInterval(timer);
  }, []);
  return <time>{time}</time>;
}

function trackRoute(listener: () => void) {
  window.addEventListener('hashchange', listener);
  window.addEventListener('walk-route', listener);
  return () => {
    window.removeEventListener('hashchange', listener);
    window.removeEventListener('walk-route', listener);
  };
}
function readRoute() {
  return location.hash;
}
function Welcome() {
  const music = useRiverSound();
  const { playing, control } = useScenery();
  const route = useSyncExternalStore(trackRoute, readRoute, () => '');
  const first = places.find((p) => route === '#play-' + p);
  const game = route === '#play' || first !== undefined;
  const leave = useCallback(() => {
    if (location.hash.startsWith('#play'))
      history.replaceState(
        history.state,
        '',
        location.pathname + location.search,
      );
    window.dispatchEvent(new Event('walk-route'));
    requestAnimationFrame(() =>
      document
        .querySelector<HTMLElement>('.start-play')
        ?.focus({ preventScroll: true }),
    );
  }, []);
  function begin(id: Place | null) {
    const hash = id ? '#play-' + id : '#play';
    history.pushState(history.state, '', hash);
    window.dispatchEvent(new Event('walk-route'));
  }
  const { language } = useSite();
  const zh = language === 'zh';
  return (
    <>
      <section
        id="home"
        className="arrival"
        data-motion={playing ? 'playing' : 'paused'}
        aria-labelledby="my-name"
      >
        <div className="welcome-copy">
          <span className="greeting">
            <span aria-hidden="true">👋</span>
            {zh ? '你好，我是' : 'Hi there, I’m'}
          </span>
          <h1 id="my-name">
            {zh ? '曹武康' : 'Wukang Cao'}
            {zh && (
              <span className="signature" lang="en">
                Wukang Cao
                <svg viewBox="0 0 182 18" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M2 13Q57 -4 165 6Q182 7 176 12Q102 4 14 16Q-3 19 2 13"
                  />
                </svg>
              </span>
            )}
          </h1>
          <p>
            {zh
              ? '我在重庆读研，做自动驾驶和机器人。'
              : 'I study self-driving cars and robotics in Chongqing. '}
            <br />
            {zh
              ? '跟小橘一起，来我的江边实验室闯三关。'
              : 'Join my cat for three games in my riverside lab.'}
          </p>
          <div className="start-links">
            <a
              href="#play"
              className="start-play"
              onClick={(e) => {
                if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                  e.preventDefault();
                  begin(null);
                }
              }}
            >
              <Mark name="play" />
              {zh ? '开始游戏' : 'Play game'}
            </a>
            <FullPageLink href="/resume/" className="start-resume">
              <Mark name="document" />
              {zh ? '查看简历' : 'Résumé'}
            </FullPageLink>
          </div>
        </div>
        <Skyride playing={playing && !game} begin={begin} />
        <div className="edge-width horizon">
          <span className="location">
            <Mark name="flag" />
            {zh ? '重庆 · 中国' : 'Chongqing, CN'}
            <LocalTime />
          </span>
          <a
            href="#work"
            className="down"
            aria-label={zh ? '向下浏览作品' : 'Scroll to work'}
          >
            <Mark name="down" />
          </a>
          <div className="scene-controls">
            {control}
            {music}
          </div>
        </div>
      </section>
      {game && (
        <Adventure initial={first ?? null} leave={leave} music={music} />
      )}
    </>
  );
}

function WebProjects() {
  const { language } = useSite();
  const zh = language === 'zh';
  const [active, setActive] = useState(0);
  useEffect(() => {
    const focusStream = () => {
      if (location.hash === '#stream-studio') {
        setActive(portfolioWork.findIndex((item) => item.id === 'stream'));
        document.getElementById('browser-work')?.scrollIntoView();
      }
    };
    const frame = requestAnimationFrame(focusStream);
    window.addEventListener('hashchange', focusStream);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', focusStream);
    };
  }, []);
  const item = portfolioWork[active];
  return (
    <div className="web-projects" id="browser-work">
      <div>
        <h3>{zh ? '网页作品' : 'Built for the browser'}</h3>
        <ul>
          {portfolioWork.map((work, i) => (
            <li key={work.id}>
              <button
                aria-pressed={i === active}
                aria-controls="web-preview"
                onClick={() => setActive(i)}
              >
                {work.title[language]}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div id="web-preview" aria-live="polite">
        <a
          className="browser-shot"
          href={item.demo}
          target="_blank"
          rel="noreferrer"
          aria-label={(zh ? '打开演示 ' : 'Open demo ') + item.title[language]}
        >
          <picture>
            <img
              className="web-screen"
              loading="lazy"
              src={item.image}
              alt={item.title[language]}
            />
          </picture>
        </a>
        <p>{item.description[language]}</p>
        <div className="ink-links">
          <a href={item.demo} target="_blank" rel="noreferrer">
            <Play size={15} />
            {zh ? '静态演示' : 'Static demo'}
          </a>
          <a
            href={githubUrl + '/' + item.repo}
            target="_blank"
            rel="noreferrer"
          >
            <GitHubIcon size={17} />
            {zh ? '查看源码' : 'Source'}
          </a>
        </div>
      </div>
    </div>
  );
}

function SelectedWork() {
  const { language } = useSite();
  const zh = language === 'zh';
  return (
    <section id="work" className="story-width field-work">
      <span className="chapter">01 / PROJECTS</span>
      <div className="section-top">
        <h2>{zh ? '精选作品' : 'Selected work'}</h2>
        <FullPageLink className="ink-link" href="/projects/">
          {zh ? '全部项目' : 'All projects'}
        </FullPageLink>
      </div>
      <div className="gallery">
        {selected.map((item) => (
          <a href={'/projects/' + item.slug + '/'} key={item.image}>
            <div className={'project-view view-' + item.image}>
              <picture>
                <img
                  loading="lazy"
                  src={'/media/' + item.image + '.webp'}
                  alt={item.alt[language]}
                />
              </picture>
            </div>
            <span>{item.label[language]}</span>
            <h3>{item.title[language]}</h3>
            <p>{item.text[language]}</p>
          </a>
        ))}
      </div>
      <WebProjects />
    </section>
  );
}

function About() {
  const { language } = useSite();
  const zh = language === 'zh';
  return (
    <section id="about" className="story-width bio-spread">
      <div>
        <span className="chapter">02 / ABOUT</span>
        <h2>{zh ? '关于我' : 'About me'}</h2>
        <Postcard />
      </div>
      <div>
        <p>
          {zh
            ? '我叫曹武康，2020 年来到重庆交通大学。本科学的是交通设备与控制工程，现在在这里读交通运输硕士。'
            : 'I’m Wukang Cao. I came to Chongqing Jiaotong University in 2020 to study transportation equipment and control engineering. I stayed on for a master’s degree in transportation.'}
        </p>
        <p>
          {zh
            ? '我感兴趣的问题常常从一个路口开始。前面的大车挡住了视线，旁边那辆车看到了什么？如果它能把这条信息传过来，我们的车会不会早一点减速？'
            : 'A lot of my questions start at a junction. If a truck blocks our view, what can the car next to us see? If it could tell us, would our car slow down sooner?'}
        </p>
        <p>
          {zh
            ? '为弄清这些问题，我在仿真里反复跑同一段路，回看两辆车各自的录像。离开模拟器，我也会给小车装相机、调机械臂，或者做一个能看懂实验结果的网页。'
            : 'To find out, I replay the same stretch of road in simulation and compare the two recordings. Away from the simulator, I work with cameras and robot arms, and build web apps to make sense of the results.'}
        </p>
        <div className="ink-links">
          <FullPageLink href="/resume/">
            {zh ? '个人简历' : 'Résumé'}
          </FullPageLink>
          <FullPageLink href="/outputs/">
            {zh ? '论文与奖项' : 'Papers and awards'}
          </FullPageLink>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const { language } = useSite();
  const zh = language === 'zh';
  const [copy, setCopy] = useState<'idle' | 'done' | 'failed'>('idle');
  useEffect(() => {
    if (copy === 'idle') return;
    const timer = window.setTimeout(() => setCopy('idle'), 2500);
    return () => clearTimeout(timer);
  }, [copy]);
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contact.email!);
      setCopy('done');
    } catch {
      setCopy('failed');
    }
  }
  return (
    <section id="contact" className="farewell">
      <div className="story-width">
        <span className="chapter">03 / CONTACT</span>
        <h2>
          {zh ? '来聊聊吧' : 'Get in touch'}
          <Mark name="heart" />
        </h2>
        <p>
          {zh
            ? '想交流项目、聊工作机会，或是打个招呼，欢迎给我写信。'
            : 'For project ideas, work opportunities or just a hello, drop me a line.'}
        </p>
        <div className="mail-line">
          <a href={'mailto:' + contact.email}>{contact.email}</a>
          <button
            onClick={copyEmail}
            title={zh ? '复制邮箱' : 'Copy email'}
            aria-label={zh ? '复制邮箱' : 'Copy email'}
          >
            {copy === 'done' ? <Check size={20} /> : <Copy size={20} />}
          </button>
          <a
            href={githubUrl}
            aria-label="GitHub"
            target="_blank"
            rel="noreferrer"
          >
            <GitHubIcon />
          </a>
        </div>
        <output className="copy-result">
          {copy === 'done'
            ? zh
              ? '邮箱地址已复制'
              : 'Email address copied'
            : copy === 'failed'
              ? zh
                ? '请选中邮箱地址手动复制'
                : 'Select the address to copy it manually'
              : ''}
        </output>
      </div>
    </section>
  );
}

export function HomePage() {
  return (
    <main className="journal">
      <Welcome />
      <SelectedWork />
      <About />
      <Contact />
    </main>
  );
}
