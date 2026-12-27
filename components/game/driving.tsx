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
      <path fill="#291d43" d="M-8 2h18v4h-3v3H-5V6h-3z" />
      <path fill="#195368" d="M-8-4h3v-4h10v3h3v9H4v3h-9V4h-3z" />
      <path fill="#2a8b83" d="M-8-4h3v-4h10v3h1v4H2v4h-7V1h-3z" />
      <path fill="#81bc84" d="M-8-4h3v-4h8v2h-5v3h-3v3h-3z" />
      <path fill="#cde58e" d="M0-3h2v2H0zM-4 1h2v2h-2z" />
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
  const paint = peer ? '#45e1d7' : '#fff4dd';
  const low = peer ? '#25899b' : '#aaa1c6';
  return (
    <g transform={peer ? 'rotate(180)' : undefined}>
      <path
        fill="#191431"
        d="M-17-7h2v-3h5v1H9v-1h5v3h3V9h-4v2H8v-1H-9v1h-6V9h-2z"
      />
      <path fill={low} d="M-16-6h2v-2h27v2h3V6h-3v2h-27V6h-2z" />
      <path fill={paint} d="M-16-5h2v-2h26v2h4v9h-4v2h-26V4h-2z" />
      <path fill="#2d2850" d="M-11-5h18v2h2v6H7v2h-18z" />
      <path fill="#5c659f" d="M5-4h2v2h1v4H6V0H5zM-10-4h2v7h-2z" />
      <path fill={paint} d="M-6-4h10v8H-6zM4-9h2v3H4zM4 6h2v3H4z" />
      <path fill="#38365f" d="M-3-2h4v4h-4z" />
      <path fill="#73eeff" d="M-2-2h2v3h-2z" />
      <path fill="#fff985" d="M13-5h3v3h-3zM13 2h3v3h-3z" />
      <path fill="#ff606d" d="M-16-5h2v3h-2zM-16 2h2v3h-2z" />
      {stopped && <path fill="#ff544d" d="M-20-6h6v4h-6zM-20 2h6v4h-6z" />}
    </g>
  );
}

function Truck() {
  return (
    <g transform="translate(108 42)">
      <path fill="#20152e" d="M0 0h40v3h11v3h3v16h-3v4H0z" />
      <path fill="#a4435f" d="M39 4h12v3h2v13h-3v3H39z" />
      <path fill="#fb884d" d="M39 4h12v3h2v11H39z" />
      <path fill="#372852" d="M46 5h4v3h2v8h-2v3h-4z" />
      <path fill="#ffd396" d="M40 4h6v2h-6zM51 6h2v3h-2zM51 16h2v3h-2z" />
      <path fill="#ae5673" d="M1 1h36v22H1z" />
      <path fill="#ffbe69" d="M1 1h36v19H1z" />
      <path fill="#ffe395" d="M1 1h36v2H1z" />
      {Array.from({ length: 8 }, (_, i) => (
        <path
          key={i}
          transform={`translate(${4 + i * 4} 0)`}
          fill="#ed904f"
          d="M0 4h2v14H0z"
        />
      ))}
    </g>
  );
}

const street = (
  <>
    <rect width="288" height="132" fill="#44355a" />
    <rect y="14" width="288" height="106" fill="#896590" />
    <path
      stroke="#634e75"
      strokeDasharray="1 11"
      strokeWidth="104"
      d="M0 67H288"
    />
    <path stroke="#6f577e" d="M0 24H288M0 114H288" />
    <path stroke="#bb8e96" d="M0 25H288M0 115H288" />
    <path fill="#d59991" d="M0 32h288v5H0zM0 100h288v5H0z" />
    <path
      stroke="#ffcb81"
      strokeDasharray="8 16"
      strokeWidth="4"
      d="M0 34H288M0 103H288"
    />
    <rect y="36" width="288" height="65" fill="#302949" />
    <rect y="39" width="288" height="59" fill="#4a4669" />
    <path
      stroke="#dcd1a9"
      strokeDasharray="14 10"
      strokeWidth="2"
      d="M0 68H164M212 68H288"
    />
    <path stroke="#eae3cf" d="M0 40H167M210 40H288M0 97H167M210 97H288" />
    <path fill="#f3e6cf" d="M166 71h3v26h-3zM211 40h3v26h-3z" />
    <path
      stroke="#eee3c8"
      strokeWidth="5"
      strokeDasharray="5 3"
      d="M174 41V97M181 41V97M188 41V97M195 41V97M202 41V97"
      opacity=".18"
    />
    <path
      stroke="#e3d8be"
      strokeWidth="30"
      strokeDasharray="4 3"
      d="M190 40V99"
    />
    <path fill="#ffde9e" d="M176 29h28v3h-28zM176 105h28v3h-28z" />
    {[-6, 63, 132, 215].map((x) => (
      <g key={x} transform={`translate(${x} 0)`}>
        <path fill="#34204e" d="M0 0h59v17H0z" />
        <path fill="#b95a72" d="M0 0h59v4H0z" />
        <path fill="#ffb270" d="M0 0h59v2H0z" />
        {[5, 16, 27, 38, 49].map((dx, i) => (
          <path
            key={dx}
            transform={`translate(${dx} 6)`}
            fill={i % 3 === 0 ? '#64b7c2' : '#ffcc76'}
            d="M0 0h3v6H0zM4 0h3v6H4z"
          />
        ))}
        <path fill="#211735" d="M0 14h59v4H0z" />
      </g>
    ))}
    <path fill="#302649" d="M0 124H288V132H0z" />
    <path stroke="#b87570" strokeWidth="2" d="M0 123H288" />
    <path
      stroke="#e2a575"
      strokeDasharray="3 9"
      strokeWidth="5"
      d="M0 124H288"
    />
    {[10, 28, 79, 154, 238, 276].map((x) => (
      <Tree key={x} x={x} y={22} />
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
      <rect x="-6" y="3" width="12" height="4" fill="#342040" opacity=".7" />
      <path
        fill="#292042"
        d={step ? 'M-4 2h3v6h-3zM1 2h3v3H1z' : 'M-4 2h3v3h-3zM1 2h3v6H1z'}
      />
      <path
        fill="#532345"
        d="M-6-2h12v5H-6zM-4 3h8v2h-8zM-4-8h8v2h1v6H-5v-6h1z"
      />
      <path fill="#fa446d" d="M-5-1H5v3H3v2h-6V2h-2z" />
      <path fill="#ffd098" d="M-4-4h8v4h-8zM-5 1h2v2h-2zM3 1h2v2H3z" />
      <path fill="#392749" d="M-4-6h8v3H-4zM-2-8h4v2h-4z" />
      <path fill="#f9a764" d="M-3-6h4v1h-4z" />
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
      <svg viewBox="0 0 288 132" shapeRendering="crispEdges" aria-hidden="true">
        {street}
        {!connected ? (
          <path
            d="M128 41 219 13 227 53 161 65Z"
            fill="#1f133f"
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
                stroke="#392342"
                strokeWidth="3"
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
          <path fill="#301632" d="M-5 17h10v1H7v5H-7v-5h2z" />
          <path fill={signal} d="M-1 15h2v2h2v2h2v2H-5v-2h2v-2h2z" />
        </g>
        {connected && (
          <path
            d="M235 36h25"
            stroke="#62ffe3"
            strokeWidth="2"
            strokeDasharray="5 2"
          />
        )}
        {stage === 'approach' && (
          <path stroke="#ffdf74" strokeWidth="3" d={`M${x + 17} 97H165`} />
        )}
        {stage === 'waiting' && (
          <rect x="174" y="6" width="32" height="4" fill="#382145" />
        )}
        {stage === 'waiting' && (
          <rect x="174" y="6" width={32 * crossing} height="4" fill="#73f9d6" />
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
