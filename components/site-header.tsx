'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useSite } from './site-context';
import { Pixel } from './pixels';
import { GitHubIcon } from './sketches';
import { githubUrl } from '@/content/portfolio';

const sections = [
  { id: 'home', zh: '首页', en: 'Home' },
  { id: 'work', zh: '作品', en: 'Work' },
  { id: 'about', zh: '关于我', en: 'About' },
  { id: 'contact', zh: '联系', en: 'Contact' },
] as const;

export function SiteHeader() {
  const path = usePathname();
  const home = path === '/';
  const { language, toggleLanguage, theme, cycleTheme } = useSite();
  const zh = language === 'zh';
  const night = theme === 'dark';
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const [active, setActive] = useState('home');
  const menuButton = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!home) return;
    const elements = sections.map(({ id }) => document.getElementById(id));
    function update() {
      setSolid(window.scrollY > 48);
      const atBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 4;
      let current = 'home';
      for (const item of elements) {
        if (
          item &&
          item.getBoundingClientRect().top <= window.innerHeight * 0.36
        )
          current = item.id;
      }
      setActive(atBottom ? 'contact' : current);
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [home, language]);

  useEffect(() => {
    if (!open) return;
    header.current
      ?.querySelector<HTMLAnchorElement>('nav a')
      ?.focus({ preventScroll: true });
    const close = (event: Event) => {
      if (
        event.target instanceof Node &&
        !header.current?.contains(event.target)
      )
        setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('focusin', close);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('focusin', close);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);
  const themeLabel = night
    ? zh
      ? '切换到黄昏'
      : 'Switch to sunset'
    : zh
      ? '切换到夜晚'
      : 'Switch to night';
  const selected = home
    ? active
    : path.startsWith('/projects')
      ? 'work'
      : path.startsWith('/contact')
        ? 'contact'
        : 'about';
  return (
    <header
      ref={header}
      className={
        'journal-header' +
        (home ? ' on-home' : '') +
        (!home || solid || open ? ' is-solid' : '')
      }
    >
      <div className="edge-width journal-bar">
        <a
          className="sign"
          href={home ? '#home' : '/'}
          onClick={() => setOpen(false)}
          aria-label={zh ? '曹武康的主页' : 'Wukang Cao home'}
        >
          <Pixel name="face" />
          <span>
            WUKANG<span className="dot">.</span>CAO
          </span>
        </a>
        <nav
          id="main-nav"
          className={open ? 'nav-visible' : ''}
          aria-label={zh ? '主导航' : 'Main navigation'}
        >
          {sections.map((item) => (
            <a
              key={item.id}
              href={(home ? '#' : '/#') + item.id}
              onClick={() => setOpen(false)}
              aria-current={selected === item.id ? 'location' : undefined}
            >
              <Pixel name="play" />
              {item[language]}
            </a>
          ))}
        </nav>
        <div className="journal-tools">
          <a
            aria-label="GitHub"
            className="header-github"
            target="_blank"
            rel="noreferrer"
            href={githubUrl}
          >
            <GitHubIcon size={22} />
          </a>
          <span aria-hidden="true" />
          <button
            lang={zh ? 'en' : 'zh-CN'}
            aria-label={zh ? 'Switch to English' : '切换到中文'}
            onClick={toggleLanguage}
          >
            {zh ? 'EN' : '中文'}
          </button>
          <button
            onClick={cycleTheme}
            aria-label={themeLabel}
            title={themeLabel}
          >
            {night ? <Sun size={22} /> : <Moon size={22} />}
          </button>
          <button
            ref={menuButton}
            className="menu-switch"
            aria-controls="main-nav"
            aria-expanded={open}
            aria-label={zh ? '菜单' : 'Menu'}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
