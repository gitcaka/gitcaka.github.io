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
  const d = 'M' + x + ' ' + y + 'L16 16L' + a + ' ' + b;
  return (
    <svg viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M3 2h2v2H3zM27 28h2v2h-2z" fill="#8278a0" />
      <path d={d} stroke="#151232" strokeWidth="9" fill="none" />
      <path d={d} stroke="currentColor" strokeWidth="5" fill="none" />
      <path
        className="signal-glint"
        d={d}
        stroke="#effff8"
        strokeWidth="2"
        strokeDasharray="3 7"
        fill="none"
      />
      <path d="M11 11h10v10H11z" fill="#171335" />
      <path d="M13 13h6v6h-6z" fill="currentColor" />
      <path d="M14 14h3v2h-3z" fill="#ffffff99" />
    </svg>
  );
}

function Camera() {
  return (
    <svg viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#76699a" d="M9 20h4v6h6v3H4v-3h5z" />
      <path fill="#1b132d" d="M1 8h18v3h4V8h5v16h-5v-3h-4v3H1z" />
      <path fill="#ba714c" d="M2 10h16v12H2z" />
      <path fill="#ffcc65" d="M2 9h16v10H2zM18 13h6v6h-6z" />
      <path fill="#fff5dd" d="M2 9h16v2H2zM5 13h7v2H5z" />
      <path fill="#91ffde" d="M24 10h3v12h-3z" />
      <path fill="#dd4f53" d="M13 16h3v2h-3z" />
    </svg>
  );
}

function Monitor({ online }: { online: boolean }) {
  return (
    <svg viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#837298" d="M14 22h5v4h6v2H8v-2h6zM4 7h26v17H4z" />
      <path fill="#ffedb7" d="M4 6h26v16H4z" />
      <path fill="#221945" d="M6 8h22v12H6z" />
      {online ? (
        <>
          <path fill="#75f1d6" d="M6 8h22v12H6z" />
          <path fill="#235276" d="M6 15h4v-3h5v4h3v-2h5v-3h3v5h2v4H6z" />
          <path fill="#ffd777" d="M19 9h3v3h-3z" />
        </>
      ) : (
        <path fill="#ff8b90" d="M13 13h8v2h-8z" />
      )}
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
