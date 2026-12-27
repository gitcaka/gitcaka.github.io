import { useEffect, useRef } from 'react';
import { width, height } from './world';
import { useSite } from '../site-context';

type Pen = CanvasRenderingContext2D;
const fullTurn = 2 * Math.PI;
const limit = (value: number) => Math.max(0, Math.min(1, value));

// The two paintings share these coordinates. Lights sit on the fixtures,
// not at the touch targets (which are intentionally much larger).
const lamps = [
  [662, 282, 49],
  [1064, 282, 49],
  [271, 246, 39],
  [381, 241, 37],
  [216, 285, 25],
  [329, 277, 22],
  [452, 264, 24],
  [1479, 282, 29],
  [1551, 286, 24],
  [133, 647, 72],
  [448, 645, 68],
  [1334, 619, 46],
  [1487, 620, 46],
];
const sparks = ['#ffc65b', '#56ebed', '#ff7d94', '#a7acff'];
const colours = ['#ffcf62', '#62e3fa', '#ff9162', '#a68bfd'];
const leafColours = ['#ffb29c', '#f66881', '#eaaa2d', '#88ac49'];
const gleams = [
  [633, 230, 263],
  [698, 231, 321],
  [731, 237, 278],
  [811, 279, 324],
  [843, 279, 322],
  [951, 213, 321],
  [976, 214, 287],
  [1036, 240, 286],
  [1109, 231, 305],
  [1136, 231, 277],
];
function sprite(size: number, paint: (brush: Pen) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.translate(size / 2, size / 2);
  paint(ctx);
  return canvas;
}
function bloom(colour: string) {
  return sprite(128, (ctx) => {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 64);
    g.addColorStop(0, '#fffef0');
    g.addColorStop(0.1, colour + 'f0');
    g.addColorStop(0.34, colour + '83');
    g.addColorStop(0.62, colour + '28');
    g.addColorStop(1, colour + '00');
    ctx.fillStyle = g;
    ctx.fillRect(-64, -64, 128, 128);
  });
}
function petal(colour: string, i: number) {
  return sprite(48, (ctx) => {
    const tint = ctx.createLinearGradient(1, -11, 3, 13);
    tint.addColorStop(0, '#fff6bc');
    tint.addColorStop(0.44, colour);
    tint.addColorStop(1, i < 2 ? '#c54462' : '#7f761c');
    ctx.fillStyle = tint;
    const shape =
      i < 2
        ? 'M-18 1C-8 -4 -4 -14 11 -12Q20 -11 15 -3Q23 1 16 7Q1 16 -18 1'
        : 'M-20 2Q-9 -17 20 -3Q5 16 -20 2';
    ctx.fill(new Path2D(shape));
    ctx.fillStyle = '#ffffff99';
    ctx.fill(new Path2D('M-16 1Q-3 -1 11 -6Q3 -1 -16 1'));
  });
}
function halo(
  ctx: Pen,
  glow: HTMLCanvasElement,
  x: number,
  y: number,
  r: number,
  power: number,
) {
  ctx.globalAlpha = limit(power);
  ctx.drawImage(glow, x - r, y - r, r * 2, r * 2);
}
function plazaPainter(ctx: Pen) {
  const petals = leafColours.map(petal);
  const lights = sparks.map(bloom);
  const nightfall = ctx.createLinearGradient(0, 0, 0, height);
  nightfall.addColorStop(0, '#10274d');
  nightfall.addColorStop(0.45, '#153556ad');
  nightfall.addColorStop(1, '#16375536');
  const wind = (t: number) => t * 19 + 9 * Math.sin(t * 0.73);
  function riverside(t: number, night: boolean) {
    for (const [x, y, r] of lamps) {
      const pulse =
        1 + 0.18 * Math.sin(t * 1.9 + x) + 0.07 * Math.sin(t * 4 + y);
      halo(ctx, lights[0], x, y, r, pulse * (night ? 0.42 : 0.21));
    }
    halo(
      ctx,
      lights[1],
      443 + 7 * Math.sin(t * 5),
      333,
      17,
      0.45 + 0.25 * Math.cos(7 * t),
    );
    halo(ctx, lights[1], 1336, 683, 57, 0.19 + 0.12 * Math.sin(t * 2));
    halo(ctx, lights[1], 1477, 685, 54, 0.18 + 0.12 * Math.sin(t * 2 - 1.4));
    if (night) {
      for (const x of [662, 1064]) {
        ctx.save();
        ctx.translate(x, 398);
        ctx.scale(0.56, 1.8);
        halo(ctx, lights[0], 0, 0, 52, 0.17 + 0.05 * Math.sin(2 * t + x));
        ctx.restore();
      }
      halo(ctx, lights[0], 1254, 65, 33, 0.19 + 0.07 * Math.sin(t * 1.3));
    }
    // Reflections are constrained to open water below the bridge. Ellipses
    // disappear between crests without ever crossing a ferry or the railing.
    for (let i = 0; i < 86; i++) {
      const [cx, top, bottom] = gleams[i % gleams.length];
      const y = top + (bottom - top) * ((i * 0.377) % 1);
      const wave = t * (1.65 + 0.13 * (i % 6)) + i * 1.48;
      const x = cx + Math.sin(i * 7.94) * 12 + Math.sin(wave) * 5;
      const crest = Math.max(0, Math.sin(wave * 0.87));
      if (crest < 0.04) continue;
      const warm = night && (cx < 900 || cx > 1000);
      ctx.fillStyle = warm ? '#ffe38c' : '#e2ffff';
      ctx.globalAlpha = 0.67 * crest * crest;
      ctx.beginPath();
      ctx.ellipse(
        x,
        y + Math.sin(wave) * 0.78,
        1 + crest * (2 + (i % 6)),
        0.5 + 0.8 * crest,
        0,
        0,
        fullTurn,
      );
      ctx.fill();
      if (i % 4 === 0 && crest > 0.8)
        halo(ctx, lights[warm ? 0 : 1], x, y, 10, (crest - 0.8) * 2);
    }
  }
  function breeze(t: number, night: boolean) {
    for (let i = 0; i < 24; i++) {
      const size = 13 + ((i * 17.65) % 14);
      const phase = i + t * (0.86 + (i % 5) * 0.14);
      const y =
        ((i * 161.18 + t * (16 + size * 0.74)) % (height + 80)) -
        40 +
        12 * Math.sin(phase);
      const x =
        ((i * 103.31 +
          wind(t) * (1 + size * 0.017) +
          Math.sin(phase * 0.82) * 36) %
          (width + 160)) -
        70;
      const fade = limit((y - 145) / 120) * limit((height - y) / 75);
      if (fade <= 0) continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(0.6 * Math.sin(phase) + phase * 0.57);
      ctx.scale(1, 0.18 + 0.82 * Math.abs(Math.cos(phase * 1.5)));
      ctx.globalAlpha = fade * (night ? 0.62 : 0.86);
      ctx.drawImage(petals[i % 4], -size / 2, -size / 2, size, size);
      ctx.restore();
    }
  }
  return (t: number, night: boolean, show: number | null) => {
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    riverside(t, night);
    ctx.globalAlpha = 1;
    breeze(t, night);
    if (show !== null) {
      ctx.fillStyle = nightfall;
      ctx.globalAlpha =
        limit(show * 2) * limit(14.5 - show) * (night ? 0.41 : 0.76);
      ctx.fillRect(0, 0, width, height);
      illuminate(ctx, lights, show);
    }
    ctx.restore();
  };
}

// Launch time, centre, radius and colour. Leave the central host and shop
// entrances readable, including when the portrait camera follows the player.
const shells = [
  [0, 782, 113, 103, 0],
  [0.25, 971, 164, 79, 1],
  [0.66, 536, 111, 88, 2],
  [1.52, 1130, 154, 124, 3],
  [2.35, 693, 142, 106, 1],
  [2.68, 921, 91, 92, 2],
  [3.8, 426, 127, 101, 0],
  [4.05, 1225, 112, 97, 1],
  [4.31, 841, 128, 119, 0],
  [5.38, 983, 174, 98, 3],
  [6, 672, 126, 92, 2],
  [6.65, 810, 132, 128, 1],
  [7.59, 1117, 112, 105, 0],
  [8.08, 890, 92, 82, 2],
  [8.56, 609, 152, 118, 3],
  [9.4, 760, 142, 122, 0],
  [9.9, 1005, 112, 103, 1],
  [10.74, 445, 145, 125, 1],
  [10.89, 1242, 152, 122, 2],
  [11.48, 674, 147, 111, 2],
  [11.6, 1003, 132, 119, 1],
  [12.1, 836, 123, 149, 0],
];
const rise = 0.64;
function illuminate(ctx: Pen, lights: HTMLCanvasElement[], clock: number) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.globalCompositeOperation = 'lighter';
  for (const [start, cx, cy, radius, hue] of shells) {
    const age = clock - start;
    if (age < 0 || age > 2.4) continue;
    const colour = colours[hue],
      glow = lights[hue];
    ctx.strokeStyle = colour;
    if (age < rise) {
      const from = 1 - age / rise;
      const x = cx + Math.sin(cx) * from * 42,
        y = cy + from * from * (322 - cy);
      ctx.lineWidth = 2.3;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.sin(cx) * 6, y + 8 + from * 24);
      ctx.stroke();
      halo(ctx, glow, x, y, 15, 1);
      continue;
    }
    const t = age - rise;
    const reach = 1 - Math.exp(-2.7 * t);
    const tailTime = Math.max(0, t - 0.34);
    const trail = 1 - Math.exp(-2.7 * tailTime);
    const gravity = 36 * t * t;
    const fade = limit((1.74 - t) * 1.1) * limit(14.5 - clock);
    halo(
      ctx,
      glow,
      cx,
      cy,
      radius * 1.55,
      fade * (0.11 + 0.54 * Math.exp(-4 * t)),
    );
    halo(ctx, glow, cx, cy, 47, Math.max(0, 1 - t * 2));
    for (let j = 0; j < 46; j++) {
      const angle = (j * fullTurn) / 46 + start;
      const distance =
        radius * (0.9 + 0.12 * Math.sin(j * 13.42)) * (j % 3 === 0 ? 0.62 : 1);
      const dx = Math.cos(angle) * distance,
        dy = Math.sin(angle) * distance;
      const x = cx + dx * reach,
        y = cy + dy * reach + gravity;
      const power =
        fade *
        limit(3 * t) *
        limit((308 - y) / 65) *
        (0.8 + 0.2 * Math.sin(15 * t + j));
      if (power < 0.03) continue;
      ctx.globalAlpha = power * 0.54;
      ctx.lineWidth = 1.2 + 0.7 * fade;
      ctx.beginPath();
      ctx.moveTo(cx + dx * trail, cy + dy * trail + 36 * tailTime ** 2);
      ctx.quadraticCurveTo(
        x - dx * (reach - trail) * 0.5,
        y - dy * (reach - trail) * 0.5 - 16 * t,
        x,
        y,
      );
      ctx.stroke();
      halo(ctx, glow, x, y, 7 + 5 * power, power);
      ctx.fillStyle = '#fff6d7';
      ctx.beginPath();
      ctx.arc(x, y, 1.6 * power, 0, fullTurn);
      ctx.fill();
    }
    // A soft reflection of each firework across the nearest open water.
    if (cx > 585 && cx < 1160) {
      ctx.save();
      ctx.translate(cx, 302);
      ctx.scale(1, 0.23);
      halo(ctx, glow, 0, 0, 76, 0.36 * fade * reach);
      ctx.restore();
    }
  }
  ctx.restore();
}
export function Effects({ finale, live }: { finale: boolean; live: boolean }) {
  const layer = useRef<HTMLCanvasElement>(null);
  const painter = useRef<ReturnType<typeof plazaPainter> | null>(null);
  const elapsed = useRef(0);
  const showTime = useRef<number | null>(null);
  const { theme } = useSite();
  const night = theme === 'dark';
  useEffect(() => {
    const ctx = layer.current!.getContext('2d');
    if (!ctx) return;
    const draw = (painter.current ??= plazaPainter(ctx));
    if (!finale) showTime.current = null;
    else showTime.current ??= live ? 0 : 1.45;
    let frame = 0,
      last = 0,
      next = 0;
    function tick(now: number) {
      if (document.hidden) return;
      if (now >= next) {
        const delta = last ? Math.min((now - last) / 1000, 0.1) : 0;
        elapsed.current += delta;
        if (showTime.current !== null) showTime.current += delta;
        draw(elapsed.current, night, showTime.current);
        last = now;
        next = Math.max(now + 1000 / 60, next + 1000 / 30);
      }
      if (live) frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = next = 0;
      if (!document.hidden) frame = requestAnimationFrame(tick);
    }
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      document.removeEventListener('visibilitychange', sync);
      cancelAnimationFrame(frame);
    };
  }, [live, finale, night]);
  return (
    <canvas
      width={width}
      height={height}
      className="plaza-effects"
      ref={layer}
      aria-hidden="true"
    />
  );
}
