import { FullPageLink } from '../full-page-link';
import { useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronRight,
  RotateCcw,
  Star,
  Trophy,
} from 'lucide-react';
import { Pixel } from '../pixels';
import { Cat } from './sprites';
import {
  landmarks,
  projects,
  challenges,
  type Place,
  type Trial,
} from './world';
import { contact } from '@/content/contact';

export type Menu = 'journal' | 'finish' | 'reset' | 'host' | 'park' | 'help';
export type Panel = Menu | Trial | 'win' | null;
export type PageProps = {
  zh: boolean;
  progress: Trial[];
  show: (panel: Panel) => void;
  visit: (place: Place) => void;
  leave: () => void;
  clear: () => void;
};
export function Album({
  mode,
  zh,
  progress,
  show,
  visit,
  leave,
  clear,
}: PageProps & { mode: Menu }) {
  const l = zh ? 0 : 1;
  if (mode === 'journal') {
    return (
      <div className="travel-log">
        <p>
          {zh
            ? '在三个地方收集星章，点亮山城烟花。'
            : 'Earn three stars to light up the Chongqing sky.'}
        </p>
        <ul>
          {challenges.map((id) => (
            <li key={id}>
              <button className="job" onClick={() => visit(id)}>
                <span className="job-image">
                  <picture>
                    <img src={'/media/' + projects[id].image} alt="" />
                  </picture>
                </span>
                <span className="job-info">
                  <small>
                    {landmarks[id].icon} / {projects[id].code}
                  </small>
                  {landmarks[id].label[l]}
                </span>
                {progress.includes(id) ? (
                  <Check size={22} />
                ) : (
                  <ChevronRight size={22} />
                )}
              </button>
            </li>
          ))}
        </ul>
        <div className="bookmarks">
          <button onClick={() => visit('host')}>
            {zh ? '找武康聊天' : 'Talk to Wukang'}
          </button>
          <button onClick={() => visit('park')}>
            {zh ? '去江边小亭' : 'Visit pavilion'}
          </button>
        </div>
        <div className="bookmarks">
          {progress.length === 3 && (
            <button onClick={() => show('finish')}>
              <Trophy size={16} />
              {zh ? '通关纪念' : 'Finale'}
            </button>
          )}
          <button onClick={() => show('help')}>
            {zh ? '怎么玩' : 'Controls'}
          </button>
          {progress.length > 0 && (
            <button onClick={() => show('reset')}>
              <RotateCcw size={15} />
              {zh ? '重置进度' : 'Reset'}
            </button>
          )}
        </div>
      </div>
    );
  }
  if (mode === 'reset')
    return (
      <div className="story-scene">
        <p>
          {zh
            ? '清除这台设备上的三关星章记录，从头开始吗？'
            : 'Clear your stars on this device and start over?'}
        </p>
        <div className="choice-row">
          <button className="action-btn" onClick={() => show('journal')}>
            {zh ? '保留进度' : 'Keep stars'}
          </button>
          <button onClick={clear}>{zh ? '确认重置' : 'Clear progress'}</button>
        </div>
      </div>
    );
  if (mode === 'help')
    return (
      <div className="story-scene">
        <p>
          {zh
            ? '你是天台上的橘猫。汽车、机械臂、电脑各藏着一枚星章，拿齐三枚就能看一场烟花。'
            : 'You’re the rooftop cat. Find one star at the car, one at the robot arm and one at the computer. Collect all three to see the fireworks.'}
        </p>
        <p>
          {zh
            ? '点地图上的店铺或顶部的任务图标，橘猫会自己走过去。也可以按住方向键或 WASD 移动，靠近后按 E 互动。'
            : 'Tap a shop or a mission icon to walk there. You can also move with the arrow keys or WASD, then press E to interact.'}
        </p>
        <p>
          {zh
            ? '按 Esc 返回广场。已获得的星章会保存在本机浏览器里。'
            : 'Press Esc to go back. Stars are saved in this browser.'}
        </p>
        <div className="choice-row">
          <button className="action-btn" onClick={() => show(null)}>
            {zh ? '继续探索' : 'Keep exploring'}
          </button>
          <button onClick={() => show('journal')}>
            <BookOpen size={17} />
            {zh ? '任务手册' : 'Journal'}
          </button>
        </div>
      </div>
    );
  if (mode === 'host')
    return (
      <Conversation
        zh={zh}
        show={show}
        visit={visit}
        progress={progress}
        leave={leave}
      />
    );
  if (mode === 'park')
    return (
      <div className="story-scene park-view">
        <picture>
          <img src="/media/chongqing-day.webp" alt="" />
        </picture>
        <h3>{zh ? '在江边歇会儿' : 'A pause by the river'}</h3>
        <p>
          {zh
            ? '2020 年，我来重庆交通大学读本科，后来留在这里读交通运输硕士。你刚才走过的广场，是我把生活里的重庆和实验室画到了一起。'
            : 'I came to Chongqing Jiaotong University in 2020 and stayed for a master’s in transportation. This plaza brings my lab into the city I call home.'}
        </p>
        <div className="choice-row">
          <FullPageLink className="action-btn" href="/resume/">
            {zh ? '翻开简历' : 'Read résumé'}
            <ArrowUpRight size={16} />
          </FullPageLink>
          <a href="#contact" onClick={leave}>
            {zh ? '联系我' : 'Contact me'}
          </a>
          <button onClick={() => show(null)}>{zh ? '回广场' : 'Back'}</button>
        </div>
      </div>
    );
  return (
    <div className="story-scene ending">
      <div className="end-banner">
        <Pixel name="star" />
        <Cat hat />
        <Pixel name="star" />
      </div>
      <h3>{zh ? '山城探险家' : 'Chongqing explorer'}</h3>
      <p>
        {zh
          ? '三枚星章都拿到了！谢谢你陪我跑了一趟实验室。橘猫的皇冠归你了，回广场看烟花吧。'
          : 'Three stars! Thanks for visiting my lab. The crown is yours. Come back to the plaza for the fireworks.'}
      </p>
      <div className="choice-row">
        <button className="action-btn" onClick={() => show(null)}>
          {zh ? '看烟花' : 'See fireworks'}
        </button>
        <a href={'mailto:' + contact.email}>{zh ? '给我写信' : 'Email me'}</a>
        <FullPageLink href="/resume/">{zh ? '简历' : 'Résumé'}</FullPageLink>
      </div>
    </div>
  );
}

function Conversation({
  zh,
  show,
  visit,
  progress,
  leave,
}: Omit<PageProps, 'clear'>) {
  const [branch, setBranch] = useState(0);
  const messages = zh
    ? [
        '嗨，小橘！我是曹武康。你找到我的江边实验室了。今天想听点什么？',
        '我学的是交通。大车挡住路口时，隔壁车道的车可能看得更清楚。我想知道，两辆车互相提醒，能不能早一点发现危险？',
        '在模拟器里，我反复回放同一个路口。走出模拟器，我给小车装相机、调机械臂，还写网页来检查实验结果。',
        '我喜欢把一个小问题做成能动手试的东西。你现在走的这条像素街，就是我给自己的主页写的小游戏。',
      ]
    : [
        'Hey, little cat! I’m Wukang Cao. Welcome to my riverside lab. What would you like to know?',
        'I study transport. When a truck blocks my view, the car in the next lane may see more. Could two cars warn each other sooner?',
        'I replay the same junction in simulation, fit cameras to robots, tune grippers and build web tools for reviewing experiments.',
        'I like to turn questions into things you can try. That’s how this pixel street became my homepage.',
      ];
  const next = challenges.find((id) => !progress.includes(id));
  return (
    <div className="story-scene chat">
      <div className="host-line">
        <Pixel name="face" />
        <p aria-live="polite">{messages[branch]}</p>
      </div>
      <div className="topic-options">
        {(zh
          ? [
              '为什么研究自动驾驶？',
              '平时在实验室做什么？',
              '这条街是怎么来的？',
            ]
          : [
              'Why self-driving cars?',
              'What do you do in the lab?',
              'Why this street?',
            ]
        ).map((q, i) => (
          <button
            key={q}
            aria-pressed={branch === i + 1}
            onClick={() => setBranch(i + 1)}
          >
            <Pixel name="play" />
            {q}
          </button>
        ))}
      </div>
      <div className="choice-row">
        <button
          className="action-btn"
          onClick={() => (next ? visit(next) : show('finish'))}
        >
          {next ? (zh ? '去做任务' : 'Next mission') : zh ? '看结局' : 'Finale'}
        </button>
        <a href="#about" onClick={leave}>
          {zh ? '更多故事' : 'More about me'}
        </a>
      </div>
    </div>
  );
}

export function Reward({
  zh,
  id,
  progress,
  show,
  leave,
}: {
  zh: boolean;
  id: Trial;
  progress: Trial[];
  show: (p: Panel) => void;
  leave: () => void;
}) {
  const item = projects[id],
    l = zh ? 0 : 1;
  const complete = progress.length === challenges.length;
  return (
    <div className="story-scene earned">
      <picture>
        <img src={'/media/' + item.image} alt="" />
      </picture>
      <div className="badge-line">
        <Star fill="#ffcf68" size={20} />
        {item.badge[l]} <span>{progress.length} / 3</span>
      </div>
      <h3>{item.title[l]}</h3>
      <p>{item.note[l]}</p>
      <div className="choice-row">
        <button
          className="action-btn"
          onClick={() => show(complete ? 'finish' : null)}
        >
          {complete
            ? zh
              ? '领取皇冠'
              : 'Claim crown'
            : zh
              ? '回到广场'
              : 'Back to plaza'}
        </button>
        <a href={item.href} onClick={id === 'screen' ? leave : undefined}>
          {zh ? '看作品' : 'See work'}
          <ArrowUpRight size={16} />
        </a>
        <button onClick={() => show(id)}>{zh ? '再玩' : 'Replay'}</button>
      </div>
    </div>
  );
}
