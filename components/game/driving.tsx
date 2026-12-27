'use client';

import { useEffect, useEffectEvent, useRef, useState } from 'react';

// The crossing is a slow, illustrative simulation, independent of the CARLA data.
const stopLimit = 5.4;
const clearTime = 6.4;
const exitTime = 1.85;
type Stage =
  | 'ready'
  | 'approach'
  | 'waiting'
  | 'clear'
  | 'late'
  | 'early'
  | 'exit';

function Tree({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="4" cy="5" rx="11" ry="6" fill="#27515e" opacity=".22" />
      <circle r="10" fill="url(#drive-foliage)" />
      <circle cx="5" cy="1" r="5.8" fill="url(#drive-foliage)" />
      <circle cx="-2" cy="-3" r="6.6" fill="url(#drive-foliage)" />
      <path
        d="M-6-5q1-2 3-2M3 0l1-1"
        stroke="#f9ff9b"
        strokeLinecap="round"
        opacity=".85"
      />
    </g>
  );
}

function Coupe({
  peer = false,
  stopped = false,
}: {
  peer?: boolean;
  stopped?: boolean;
}) {
  const paint = peer ? 'url(#drive-blue)' : 'url(#drive-ivory)';
  return (
    <g>
      <rect
        x="-15"
        y="-6"
        width="34"
        height="17"
        rx="6"
        fill="#173447"
        opacity=".5"
      />
      <g transform={peer ? 'rotate(180)' : undefined}>
        <path
          stroke="#192f44"
          strokeWidth="3"
          strokeLinecap="round"
          d="M-12-8h4M-12 8h4M8-8h4M8 8h4"
        />
        <rect x="-17" y="-8.8" width="34" height="17.6" rx="6" fill={paint} />
        <path
          d="M-15-6Q-14-8-9-8H10Q14-8 15-6"
          fill="none"
          stroke="#ffffff"
          strokeOpacity=".75"
        />
        <path
          d="M-13 0Q-13-6.5-9-6.5H4Q10-6.5 10 0T4 6.5H-9Q-13 6.5-13 0"
          fill="url(#drive-glass)"
        />
        <path
          d="M5-5Q8-4 8-1M-11 0Q-11-4-9-4"
          stroke="#b9f5ff"
          strokeWidth=".8"
          fill="none"
          strokeLinecap="round"
        />
        <rect x="-7" y="-5.5" width="12" height="11" rx="3" fill={paint} />
        <circle cx="-1" r="2.8" fill="#194661" />
        <circle cx="-1" cy="-.5" r="1.7" fill="#6bebfc" />
        <circle cx="-1.6" cy="-1.2" r=".8" fill="white" />
        <path
          d="M4 6.5l2 3M4-6.5l2-3"
          stroke={peer ? '#026a96' : '#d8e1e7'}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M16-2.5q0-2-1.5-3.5M16 2.5q0 2-1.5 3.5"
          stroke="#ffeb86"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M-16-3l1-2M-16 3l1 2"
          stroke="#f14b32"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {stopped &&
          [-4, 4].map((cy) => (
            <circle key={cy} cx="-16" cy={cy} r="7" fill="url(#drive-brake)" />
          ))}
      </g>
    </g>
  );
}

function Truck() {
  return (
    <g transform="translate(108 42)">
      <rect
        x="2"
        y="4"
        width="54"
        height="23"
        rx="5"
        fill="#19334b"
        opacity=".5"
      />
      <rect x="10" y="1" width="42" height="21" rx="4" fill="#19334b" />
      <rect
        x="38"
        y="1.5"
        width="16"
        height="19"
        rx="4.5"
        fill="url(#drive-tangerine)"
      />
      <path
        fill="url(#drive-glass)"
        d="M45 3Q52 2 52 7V15Q52 20 45 19Q48 11 45 3"
      />
      <path
        d="M47 4Q50 4 51 7M53 6v2m0 6v2"
        stroke="#fffac9"
        strokeLinecap="round"
        strokeWidth="1.5"
        fill="none"
      />
      <path
        d="M42 4h-2v12"
        stroke="#ffe799"
        strokeLinecap="round"
        fill="none"
      />
      <rect width="39" height="23" rx="3" fill="#c96429" />
      <rect
        y="-1"
        width="38"
        height="22"
        rx="2.8"
        fill="url(#drive-tangerine)"
        stroke="#fff4c0"
        strokeWidth=".7"
      />
      {Array.from({ length: 8 }, (_, i) => (
        <g
          key={i}
          transform={`translate(${4 + i * 4.3} 0)`}
          strokeLinecap="round"
        >
          <path stroke="#c7571d" opacity=".5" strokeWidth="1.6" d="M0 3V17" />
          <path stroke="#ffdda0" d="M1 3V17" />
        </g>
      ))}
    </g>
  );
}

const street = (
  <>
    <defs>
      <radialGradient id="drive-foliage" cx=".27" cy=".17" r=".88">
        <stop stopColor="#dbf886" />
        <stop offset=".4" stopColor="#93cf64" />
        <stop offset=".78" stopColor="#46a36d" />
        <stop offset="1" stopColor="#237f68" />
      </radialGradient>
      <radialGradient id="drive-brake">
        <stop stopColor="#fffdb5" />
        <stop offset=".3" stopColor="#ff4214" />
        <stop offset="1" stopColor="#ff1d05" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="drive-glass" x2=".5" y2="1">
        <stop stopColor="#80bfdc" />
        <stop offset=".45" stopColor="#26506e" />
        <stop offset="1" stopColor="#163243" />
      </linearGradient>
      <linearGradient id="drive-road" x2="0" y2="1">
        <stop stopColor="#3e5972" />
        <stop offset=".32" stopColor="#61798c" />
        <stop offset=".78" stopColor="#556d82" />
        <stop offset="1" stopColor="#445e73" />
      </linearGradient>
      <linearGradient id="drive-blue" x2="0" y2="1">
        <stop stopColor="#bcefff" />
        <stop offset=".22" stopColor="#32cafa" />
        <stop offset=".65" stopColor="#159de2" />
        <stop offset="1" stopColor="#0462a4" />
      </linearGradient>
      <linearGradient id="drive-ivory" x2="0" y2="1">
        <stop stopColor="white" />
        <stop offset=".46" stopColor="#fffaf0" />
        <stop offset=".78" stopColor="#e9ece7" />
        <stop offset="1" stopColor="#94aabd" />
      </linearGradient>
      <linearGradient id="drive-tangerine" x2=".1" y2="1">
        <stop stopColor="#ffe39b" />
        <stop offset=".32" stopColor="#ffab45" />
        <stop offset=".75" stopColor="#ff8734" />
        <stop offset="1" stopColor="#ee6120" />
      </linearGradient>
      <pattern
        id="drive-paving"
        width="16"
        height="10"
        patternUnits="userSpaceOnUse"
      >
        <rect width="16" height="10" fill="#ded8c6" />
        <rect width="15.4" height="9.4" fill="#f6eddb" rx=".8" />
      </pattern>
      <linearGradient id="drive-cone" x2="1" y2="0">
        <stop stopColor="#1d3f58" stopOpacity=".55" />
        <stop offset="1" stopColor="#1d3f58" stopOpacity=".1" />
      </linearGradient>
    </defs>
    <rect width="288" height="132" fill="url(#drive-paving)" />
    <path d="M0 0H288M0 132H288" stroke="#98ce8e" strokeWidth="26" />
    <path d="M0 14H288M0 118H288" stroke="#fffcdf" strokeWidth="2" />
    <path d="M0 35H288M0 102H288" stroke="#baaa94" strokeWidth="5" />
    <path
      stroke="#ffb144"
      strokeDasharray="10 10"
      strokeWidth="3"
      d="M0 34H288M0 103H288"
    />
    <rect y="36" width="288" height="65" fill="url(#drive-road)" />
    <path
      stroke="#ffdf90"
      strokeDasharray="13 10"
      strokeWidth="1.5"
      strokeLinecap="round"
      d="M0 68H164M212 68H288"
    />
    <path stroke="#f4f5ed" d="M0 40H167M210 40H288M0 97H167M210 97H288" />
    <path stroke="#fffefa" strokeWidth="3" d="M167 71V97M213 40V66" />
    {Array.from({ length: 9 }, (_, i) => (
      <rect
        key={i}
        x="175"
        y={39 + i * 6.9}
        width="30"
        height="4.4"
        rx=".7"
        fill="#fffcf0"
      />
    ))}
    <path
      stroke="#f5b63f"
      strokeDasharray="1.4 2"
      strokeWidth="3.5"
      d="M176 30H204M176 107H204"
    />
    {[0, 70, 224].map((x) => (
      <g key={x} transform={`translate(${x} 0)`}>
        <rect
          x="3"
          y="-5"
          width="62"
          height="24"
          rx="4"
          fill="#284a59"
          opacity=".2"
        />
        <rect y="-7" width="61" height="22" rx="3" fill="#e2b489" />
        {[4, 18, 32, 46].map((dx) => (
          <rect
            key={dx}
            x={dx}
            y="6"
            width="10"
            height="7"
            rx="1.5"
            fill="url(#drive-glass)"
            stroke="#fff8e7"
          />
        ))}
        <rect
          x="-1"
          y="-6"
          width="63"
          height="15"
          rx="3"
          fill={x === 70 ? '#3298a8' : '#ed7b4a'}
        />
        <path d="M2 2H58M2 5H58" stroke="#fff4c6" strokeOpacity=".35" />
      </g>
    ))}
    {[10, 28, 79, 136, 151, 239, 276].map((x) => (
      <Tree key={x} x={x} y={18} />
    ))}
    {[5, 63, 118, 133, 218, 264, 280].map((x) => (
      <Tree key={x} x={x} y={122} />
    ))}
    <Truck />
    <g transform="translate(248 54)">
      <Coupe peer />
    </g>
  </>
);

function Walker({ step }: { step: boolean }) {
  return (
    <g>
      <ellipse cx="2" cy="6" rx="7" ry="3.3" fill="#14374e" opacity=".45" />
      <path
        d={step ? 'M-2 2v6M2 2v3' : 'M-2 2v3M2 2v6'}
        stroke="#143450"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M-5 3Q-4-3 0-3T5 3"
        fill="none"
        stroke="#e34335"
        strokeWidth="3.3"
        strokeLinecap="round"
      />
      <rect
        x="-4"
        y="-2"
        width="8"
        height="7"
        rx="2.3"
        fill="url(#drive-tangerine)"
      />
      <circle cy="-3" r="5" fill="#ffcc94" />
      <path
        d="M-5-2C-8-10 6-11 5-3Q2-3 0-5Q-2-2-5-2"
        fill="url(#drive-glass)"
      />
      <path
        stroke="#202f40"
        strokeWidth="1.1"
        strokeLinecap="round"
        d="M-2-2v.6M2-2v.6"
      />
    </g>
  );
}

export function DrivingTrial({
  zh,
  onWin,
}: {
  zh: boolean;
  onWin: () => void;
}) {
  const [stage, setStage] = useState<Stage>('ready');
  const [clock, setClock] = useState(0);
  const [braked, setBraked] = useState(0);
  const finished = useRef(false);
  const win = useEffectEvent(onWin);
  const running =
    stage === 'approach' || stage === 'waiting' || stage === 'exit';
  const lost = stage === 'late' || stage === 'early';
  const connected = stage !== 'ready';
  const stopped = stage === 'waiting' || stage === 'clear' || lost;

  // A fixed virtual clock makes the stopping window independent of refresh
  // rate. No time elapses when the visitor puts the page in the background.
  useEffect(() => {
    if (!running) return;
    const limit =
      stage === 'approach'
        ? stopLimit
        : stage === 'waiting'
          ? clearTime
          : exitTime;
    let elapsed = stage === 'waiting' ? braked : 0;
    let last = performance.now();
    let frame = 0;
    function tick(now: number) {
      if (document.hidden) return;
      if (now - last >= 32) {
        elapsed += Math.min(0.08, (now - last) / 1000);
        last = now;
        setClock(Math.min(elapsed, limit));
      }
      if (elapsed < limit) {
        frame = requestAnimationFrame(tick);
        return;
      }
      if (stage === 'approach') setStage('late');
      else if (stage === 'waiting') setStage('clear');
      else if (!finished.current) {
        finished.current = true;
        win();
      }
    }
    function resume() {
      cancelAnimationFrame(frame);
      last = performance.now();
      if (!document.hidden) frame = requestAnimationFrame(tick);
    }
    resume();
    document.addEventListener('visibilitychange', resume);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', resume);
    };
  }, [stage, braked, running]);

  const texts: Record<Stage, [string, string, string, string]> = {
    ready: [
      '货车挡住了视线，接入蓝车的视野。',
      'The truck blocks your view. Link to the blue car.',
      '共享视野',
      'Link cars',
    ],
    approach: [
      '发现行人！在白色停车线前刹车。',
      'Pedestrian ahead! Brake before the white line.',
      '刹车',
      'Brake',
    ],
    waiting: [
      '保持停车，等行人走上对面的人行道。',
      'Hold still until the pedestrian reaches the sidewalk.',
      '通行',
      'Go',
    ],
    clear: [
      '行人已到达对面，可以通行。',
      'The pedestrian is across. You can go now.',
      '通行',
      'Go',
    ],
    late: [
      '错过了刹车时机。下次发现行人就停车。',
      'Too late. Brake as soon as you spot the pedestrian.',
      '再试一次',
      'Retry',
    ],
    early: [
      '行人还在过街，等路口清空后再通行。',
      'Too soon! Wait for the pedestrian to cross.',
      '再试一次',
      'Retry',
    ],
    exit: [
      '路口已清空，正在通过。',
      'Crossing clear. Moving ahead.',
      '通过中…',
      'Driving…',
    ],
  };
  function act() {
    if (lost) {
      setClock(0);
      setBraked(0);
      setStage('ready');
    } else if (stage === 'ready') setStage('approach');
    else if (stage === 'approach') {
      setBraked(clock);
      setStage('waiting');
    } else if (stage === 'waiting') setStage('early');
    else if (stage === 'clear') {
      setClock(0);
      setStage('exit');
    }
  }
  const action = texts[stage];
  const crossing = stage === 'exit' ? 1 : Math.min(1, clock / clearTime);
  const y = 29 + Math.round(84 * crossing);
  const carTime =
    (stopped && stage !== 'late') || stage === 'exit' ? braked : clock;
  const brakeEase = Math.min(1, Math.max(0, (clock - braked) / 0.55));
  const coast =
    stage === 'exit'
      ? 6
      : stopped && stage !== 'late'
        ? 6 * brakeEase * (2 - brakeEase)
        : 0;
  const start = 25 + carTime * 21 + coast;
  const x = Math.round(
    stage === 'exit'
      ? start + (312 - start) * (clock / exitTime) ** 1.55
      : stage === 'late'
        ? 155
        : start,
  );
  const safe = stage === 'clear' || stage === 'exit';
  const signal = lost ? '#ff7690' : safe ? '#6ff2c7' : '#ffd359';
  return (
    <div className="drive-trial" data-stage={stage}>
      <svg viewBox="0 0 288 132" strokeLinejoin="round" aria-hidden="true">
        {street}
        {!connected ? (
          <path
            d="M113 40 217 13 228 53 162 64Z"
            fill="url(#drive-cone)"
            opacity=".74"
          />
        ) : (
          <>
            <path d="M233 54 175 17V112Z" fill="#4bfbd1" opacity=".17" />
            <path
              d={`M233 54L190 ${y}`}
              stroke="#77ffdb"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              strokeDashoffset={-clock * 12}
            />
            <g transform={`translate(190 ${y})`}>
              <Walker step={!safe && Math.floor(clock * 5) % 2 === 0} />
              <path
                fill="none"
                stroke="#153654"
                strokeWidth="3.8"
                d="M-5-10h-5v5M5-10h5v5M-5 10h-5v-5M5 10h5v-5"
              />
              <path
                fill="none"
                stroke={signal}
                strokeWidth="2"
                d="M-5-10h-5v5M5-10h5v5M-5 10h-5v-5M5 10h5v-5"
              />
            </g>
          </>
        )}
        <g transform={`translate(${x} 84)`}>
          <path d="M16-5L48-13V13L16 5Z" fill="#fff193" opacity=".18" />
          <Coupe stopped={stopped} />
          <circle cy="18" r="6.6" fill="#153654" />
          <path
            stroke={signal}
            strokeWidth="2"
            fill="none"
            d="M-3 19l3-3 3 3"
            strokeLinecap="round"
          />
        </g>
        {connected && (
          <g transform="translate(248 39)">
            <circle cy="1" r="1.4" fill="#147f91" />
            <path
              stroke="#147f91"
              strokeWidth="2"
              d="M-3-2Q0-5 3-2M-6-5Q0-10 6-5"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        )}
        {stage === 'approach' && (
          <path stroke="#ffdf74" strokeWidth="3" d={`M${x + 17} 97H165`} />
        )}
        {stage === 'waiting' && (
          <rect x="174" y="6" rx="2" width="32" height="4" fill="#153654" />
        )}
        {stage === 'waiting' && (
          <rect
            x="174"
            y="6"
            rx="2"
            width={32 * crossing}
            height="4"
            fill="#73f9d6"
          />
        )}
      </svg>
      <div className="drive-deck">
        <output aria-live="polite">{action[zh ? 0 : 1]}</output>
        <button type="button" disabled={stage === 'exit'} onClick={act}>
          {action[zh ? 2 : 3]}
        </button>
      </div>
    </div>
  );
}
