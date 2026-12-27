import { useEffect, useRef } from 'react';
import { width, height } from './world';
export function Effects({ finale, live }: { finale: boolean; live: boolean }) {
  const layer = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = layer.current!;
    const pen = canvas.getContext('2d');
    if (!pen) return;
    pen.clearRect(0, 0, width, height);
    if (!live && !finale) return;
    let frame = 0,
      last = 0;
    const birth = performance.now();
    const lamps = [
      [675, 301],
      [996, 301],
      [195, 300],
      [507, 295],
      [1284, 306],
      [1548, 303],
      [135, 687],
      [292, 687],
      [1515, 653],
      [1128, 752],
      [555, 752],
    ];
    function draw(ctx: CanvasRenderingContext2D, t: number) {
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const [x, y] of lamps) {
        const light = ctx.createRadialGradient(x, y, 0, x, y, 42);
        light.addColorStop(0, '#ffb33b');
        light.addColorStop(1, '#f8772300');
        ctx.globalAlpha = 0.23 + 0.13 * Math.sin(2 * t + x * 1.7);
        ctx.fillStyle = light;
        ctx.fillRect(x - 42, y - 42, 84, 84);
      }
      ctx.fillStyle = '#fff4a1';
      for (let i = 0; i < 55; i++) {
        const y = 227 + ((13.47 * i) % 96);
        const x = Math.round(
          874 +
            Math.sin(i * 513.11) * ((y - 192) * 0.32) +
            Math.sin(t * 2 + i) * 5,
        );
        ctx.globalAlpha = 0.48 + 0.4 * Math.sin(0.72 * i + t * 2);
        ctx.fillRect(x, y, 4 + (i % 16), 2);
      }
      ctx.restore();
      for (let i = 0; i < 29; i++) {
        const x =
            ((i * 79.1 + t * 25 + Math.sin(i + t * 1.6) * 17) % (width + 40)) -
            20,
          y = ((i * 151.5 + t * (18 + (i % 11))) % (height + 100)) - 60;
        const w = Math.cos(t * 4 + i) * 6;
        ctx.fillStyle = i % 3 === 1 ? '#ffc66b' : '#ffbcba';
        ctx.fillRect(x, y, w, 4);
        ctx.fillRect(x + 2, y - 3, w * 0.7, 3);
      }
      if (!finale) return;
      ctx.save();
      ctx.fillStyle = '#23144838';
      ctx.fillRect(0, 0, width, height);
      const colors = ['#fff588', '#84ffff', '#ff96cc', '#ffc16e'];
      for (let i = 0; i < 8; i++) {
        const age = (t + i * 0.68) % 4.7;
        if (age > 2.4) continue;
        const x = [570, 980, 372, 722, 1322, 1100, 794, 248][i],
          y = 85 + ((73 * i) % 148);
        ctx.fillStyle = colors[i % 4];
        ctx.globalAlpha = Math.min(1, (2.4 - age) * 1.2);
        if (age < 0.58) {
          ctx.fillRect(x, y + (0.58 - age) * 320, 4, 15);
          continue;
        }
        for (let j = 0; j < 26; j++) {
          const a = (2 * Math.PI * j) / 26;
          for (let k = 0; k < 4; k++) {
            const u = age - 0.58 - 0.038 * k;
            if (u < 0) continue;
            const r =
              (i % 3 === 1 ? 114 : 80) *
              (1 - Math.exp(-2 * u)) *
              (j % 2 ? 0.82 : 1);
            const px = Math.round(x + Math.cos(a) * r),
              py = Math.round(y + Math.sin(a) * r + 27 * u * u);
            ctx.fillStyle = k === 0 ? '#fff8db' : colors[i % 4];
            ctx.fillRect(px, py, 6 - k, 6 - k);
          }
        }
      }
      ctx.restore();
    }
    function tick(now: number) {
      if (now - last > 40 && !document.hidden) {
        last = now;
        draw(pen!, (now - birth) / 1000);
      }
      frame = requestAnimationFrame(tick);
    }
    if (live) frame = requestAnimationFrame(tick);
    else draw(pen, 1.45);
    return () => cancelAnimationFrame(frame);
  }, [live, finale]);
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
