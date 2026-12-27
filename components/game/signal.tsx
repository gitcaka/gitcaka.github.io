'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Lightbulb, RotateCcw } from 'lucide-react';

// Each tile has two ports. A signal enters the middle row from the left.
const N = 1,
  E = 2,
  S = 4,
  W = 8;
const target = [
  S | E,
  W | S,
  S | E,
  W | S,
  W | N,
  N | S,
  N | S,
  N | E,
  W | S,
  N | E,
  W | N,
  E | S,
];
const route = [4, 0, 1, 5, 9, 10, 6, 2, 3, 7];
const rotate = (tile: number) => ((tile << 1) & 15) | (tile >> 3);
const initial = target.map((tile, i) => {
  const turns = [1, 2, 0, 1, 0, 1, 1, 2, 0, 1, 0, 0][i];
  for (let n = turns; n < 4; n++) tile = rotate(tile);
  return tile;
});

// Follow live ports, stopping at the first break, including at row edges.
function trace(tiles: number[]) {
  const live = new Set<number>();
  let index = 4;
  let entry = W;
  while (!live.has(index) && tiles[index] & entry) {
    live.add(index);
    const exit = tiles[index] ^ entry;
    if (index === 7 && exit === E) return { live, connected: true };
    if ((exit === W && index % 4 === 0) || (exit === E && index % 4 === 3))
      break;
    index += exit === N ? -4 : exit === S ? 4 : exit === E ? 1 : -1;
    entry = exit === N ? S : exit === S ? N : exit === E ? W : E;
  }
  return { live, connected: false };
}

const ports = [
  [N, 16, 0],
  [E, 32, 16],
  [S, 16, 32],
  [W, 0, 16],
];
function Wire({ tile }: { tile: number }) {
  const [[, x, y], [, a, b]] = ports.filter(([port]) => port & tile);
  const d = `M${x} ${y} Q16 16 ${a} ${b}`;
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <g fill="none">
        <path
          d={d}
          stroke="#102e46"
          strokeWidth="10"
          transform="translate(0 1)"
        />
        <path d={d} stroke="#153654" strokeWidth="9.5" />
        <path d={d} stroke="currentColor" strokeWidth="7" />
        <path
          d={d}
          stroke="#ffffff"
          opacity=".35"
          strokeWidth="2.5"
          transform="translate(-.7 -.8)"
        />
        <path
          className="signal-glint"
          d={d}
          stroke="#effff8"
          strokeWidth="2.5"
          strokeDasharray="2 10"
          strokeLinecap="round"
        />
      </g>
      {[
        [x, y],
        [a, b],
      ].map(([px, py]) => (
        <g
          key={px + '-' + py}
          transform={`translate(${px} ${py}) rotate(${(Math.atan2(16 - py, 16 - px) * 180) / Math.PI})`}
        >
          <rect y="-5" width="4" height="10" rx=".9" fill="#17374d" />
          <rect
            x=".25"
            y="-4.5"
            width="3.1"
            height="9"
            rx=".6"
            fill="currentColor"
          />
          <rect
            x=".25"
            y="-4"
            width="3.1"
            height="2.2"
            rx=".5"
            fill="white"
            opacity=".53"
          />
          <path
            d="M.25 3H3.4"
            stroke="#17374d"
            opacity=".48"
            strokeWidth="1.5"
          />
        </g>
      ))}
      <circle cx="5" cy="5" r="1.35" fill="#16374e" />
      <circle cx="4.9" cy="4.7" r=".92" fill="#d5f6ff" opacity=".65" />
      <circle cx="27" cy="27" r="1.35" fill="#16374e" />
      <circle cx="26.9" cy="26.7" r=".92" fill="#d5f6ff" opacity=".65" />
    </svg>
  );
}

function Camera() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id="signal-body" x2=".15" y2="1">
          <stop stopColor="#ffe597" />
          <stop offset=".35" stopColor="#ffb959" />
          <stop offset=".8" stopColor="#ff802f" />
          <stop offset="1" stopColor="#ce5521" />
        </linearGradient>
        <linearGradient id="signal-lens" x2="0" y2="1">
          <stop stopColor="#87b1ca" />
          <stop offset=".5" stopColor="#385f7f" />
          <stop offset="1" stopColor="#14354d" />
        </linearGradient>
      </defs>
      <ellipse
        cx="12"
        cy="28.2"
        rx="10"
        ry="1.4"
        fill="#163a53"
        opacity=".25"
      />
      <rect
        x="10"
        y="19"
        width="4"
        height="8"
        rx="1"
        fill="url(#signal-lens)"
      />
      <rect
        x="5"
        y="25.5"
        width="14"
        height="3"
        rx="1.5"
        fill="url(#signal-lens)"
      />
      <rect
        x="15"
        y="10.5"
        width="11"
        height="11"
        rx="2"
        fill="url(#signal-lens)"
      />
      <path d="M19 12H25" stroke="#deedeb" strokeLinecap="round" />
      <rect
        x="1.5"
        y="7.8"
        width="19"
        height="15.2"
        rx="4.5"
        fill="url(#signal-body)"
        stroke="#da6b23"
        strokeWidth=".5"
      />
      <path
        d="M4 10Q5 9 7 9H16"
        stroke="#fff3c9"
        strokeLinecap="round"
        fill="none"
      />
      <rect x="4" y="12" width="10" height="3.5" rx="1.75" fill="#914722" />
      <path
        d="M6 13.75H10"
        stroke="#92ffe2"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="16.5" cy="18.6" r="1.8" fill="#e6461d" />
      <circle cx="16" cy="18.1" r=".75" fill="#fff5d5" />
      <rect
        x="22"
        y="8"
        width="6"
        height="16"
        rx="2"
        fill="url(#signal-lens)"
      />
      <ellipse cx="27.5" cy="16" rx="2" ry="7" fill="#123047" />
      <ellipse cx="27.8" cy="16" rx="1.4" ry="5" fill="currentColor" />
      <ellipse cx="28" cy="14" rx=".7" ry="2.7" fill="white" />
    </svg>
  );
}

function Monitor({ online }: { online: boolean }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id="signal-shell" x2=".1" y2="1">
          <stop stopColor="#fcffff" />
          <stop offset=".6" stopColor="#e6f5fa" />
          <stop offset="1" stopColor="#a6c0d1" />
        </linearGradient>
        <linearGradient id="signal-display" x2=".4" y2="1">
          <stop stopColor="#386a89" />
          <stop offset="1" stopColor="#102d42" />
        </linearGradient>
      </defs>
      <ellipse
        cx="16.5"
        cy="28.2"
        rx="10"
        ry="1.4"
        fill="#163a53"
        opacity=".25"
      />
      <rect x="14" y="21" width="5" height="6" rx="1" fill="#376581" />
      <rect
        x="8"
        y="26"
        width="17"
        height="2.7"
        rx="1.35"
        fill="url(#signal-shell)"
      />
      <rect
        x="2.5"
        y="5"
        width="28"
        height="19.5"
        rx="3.5"
        fill="url(#signal-shell)"
        stroke="#7f9fb4"
        strokeWidth=".55"
      />
      <rect
        x="4.6"
        y="7"
        width="23.8"
        height="14.5"
        rx="2.4"
        fill={online ? '#72efd8' : 'url(#signal-display)'}
      />
      {online ? (
        <>
          <circle cx="21" cy="11" r="2.5" fill="#fff295" />
          <path
            fill="#237c92"
            d="M5 17Q11 10 17 16T28 15V19Q28 21 26 21H7Q5 21 5 19Z"
          />
          <path
            fill="#205172"
            d="M5 19Q12 21 19 17T28 17V19Q28 21 26 21H7Q5 21 5 19Z"
          />
        </>
      ) : (
        <path
          stroke="#ffac78"
          strokeWidth="2.5"
          strokeLinecap="round"
          d="M13 14h7"
        />
      )}
      <path fill="#ffffff" opacity=".17" d="M7 8H21L6 15V9Q6 8 7 8" />
      <circle cx="26" cy="22.9" r=".85" fill={online ? '#11ae90' : '#fa7836'} />
    </svg>
  );
}

export function SignalTrial({ zh, onWin }: { zh: boolean; onWin: () => void }) {
  const [tiles, setTiles] = useState(initial);
  const [hint, setHint] = useState(false);
  const board = useRef<HTMLDivElement>(null);
  const won = useRef(false);
  const { live, connected } = trace(tiles);
  const next = route.find((i) => tiles[i] !== target[i]);
  const marked = hint && !connected ? next : undefined;
  const turns =
    marked === undefined
      ? 0
      : [1, 2, 3].find((n) => {
          let tile = tiles[marked];
          for (let i = 0; i < n; i++) tile = rotate(tile);
          return tile === target[marked];
        });

  useEffect(() => {
    if (!connected) return;
    const timer = window.setTimeout(() => {
      if (won.current) return;
      won.current = true;
      onWin();
    }, 720);
    return () => window.clearTimeout(timer);
  }, [connected, onWin]);

  function focusTile(i: number) {
    board.current
      ?.querySelectorAll('button')
      [i]?.focus({ preventScroll: true });
  }
  function move(event: KeyboardEvent<HTMLButtonElement>, i: number) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    let offset = 0;
    switch (event.key) {
      case 'ArrowLeft':
        offset = col === 0 ? 3 : -1;
        break;
      case 'ArrowRight':
        offset = col === 3 ? -3 : 1;
        break;
      case 'ArrowUp':
        offset = row === 0 ? 8 : -4;
        break;
      case 'ArrowDown':
        offset = row === 2 ? -8 : 4;
        break;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
    focusTile(i + offset);
  }

  return (
    <div className="signal-trial">
      <div className="signal-guide">
        {zh
          ? '点按旋转线路，把摄像头接到屏幕上。'
          : 'Rotate the wires to link the camera to the screen.'}
      </div>
      <div className="signal-module" data-online={connected}>
        <figure
          className="signal-io signal-source"
          aria-label={zh ? '摄像头' : 'Camera'}
        >
          <Camera />
        </figure>
        <div className="signal-board" ref={board}>
          {tiles.map((tile, i) => {
            const dirs = (
              zh ? ['上', '右', '下', '左'] : ['up', 'right', 'down', 'left']
            )
              .filter((_, k) => (1 << k) & tile)
              .join(zh ? '、' : ', ');
            const powered = live.has(i);
            const label = zh
              ? '线路 ' + (i + 1) + '，' + dirs + (powered ? '，已通电' : '')
              : 'Wire ' + (i + 1) + ', ' + dirs + (powered ? ', powered' : '');
            return (
              <button
                key={i}
                type="button"
                className="signal-tile"
                data-live={powered}
                data-hint={i === marked}
                disabled={connected}
                aria-label={label}
                onKeyDown={(e) => move(e, i)}
                onClick={() => {
                  setTiles((previous) =>
                    previous.map((t, j) => (i === j ? rotate(t) : t)),
                  );
                  setHint(false);
                }}
              >
                <Wire tile={tile} />
              </button>
            );
          })}
        </div>
        <figure
          className="signal-io signal-sink"
          aria-label={zh ? '监控屏幕' : 'Screen'}
        >
          <Monitor online={connected} />
        </figure>
      </div>
      <div className="signal-tools">
        <output>
          {connected
            ? zh
              ? '画面已接通！'
              : 'Signal live!'
            : marked !== undefined
              ? zh
                ? '第 ' + (marked + 1) + ' 格转 ' + turns + ' 次'
                : 'Tile ' + (marked + 1) + ' × ' + turns
              : zh
                ? '等待信号'
                : 'No signal'}
        </output>
        <button
          type="button"
          disabled={connected}
          onClick={() => {
            setHint(true);
            if (next !== undefined) focusTile(next);
          }}
        >
          <Lightbulb size={16} />
          {zh ? '提示' : 'Hint'}
        </button>
        <button
          type="button"
          disabled={connected}
          onClick={() => {
            setTiles(initial);
            setHint(false);
          }}
        >
          <RotateCcw size={15} />
          {zh ? '重置' : 'Reset'}
        </button>
      </div>
    </div>
  );
}
