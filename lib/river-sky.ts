// Independent transparent effects in the painting's 1672 × 941 coordinates.
const tau = Math.PI * 2;

function glint(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
) {
  ctx.beginPath();
  ctx.moveTo(x, y - radius);
  for (const [a, b] of [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ])
    ctx.quadraticCurveTo(x, y, x + a * radius, y + b * radius);
  ctx.fill();
}

function swifts(ctx: CanvasRenderingContext2D, t: number) {
  const tall = ctx.canvas.height > 1000;
  const x = ((t * 34 + 706) % 1050) - 85;
  ctx.save();
  ctx.globalAlpha = Math.max(
    0,
    Math.min(0.7, (x - 240) / 180, (840 - x) / 115),
  );
  ctx.fillStyle = '#275377';
  for (const [i, [dx, dy, scale]] of [
    [0, 0, 1.2],
    [-57, -20, 0.72],
    [-80, 18, 0.9],
  ].entries()) {
    const flap = 5 + Math.cos(4.1 * t + i * 2.7) * 4;
    ctx.save();
    ctx.translate(
      x + dx,
      (tall ? 775 : 160) + dy + Math.sin(0.67 * t + i) * 12,
    );
    ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.moveTo(-14, -flap);
    ctx.quadraticCurveTo(-6, -flap - 2, 0, 0);
    ctx.quadraticCurveTo(4, -flap - 4, 14, -flap - 2);
    ctx.quadraticCurveTo(4, -flap + 1, 0, 4);
    ctx.quadraticCurveTo(-6, -flap + 1, -14, -flap);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function boat(ctx: CanvasRenderingContext2D, t: number) {
  // A little launch weaving downstream between the larger sightseeing ferries.
  const u = (t % 40) / 40;
  const tall = ctx.canvas.height > 1000;
  const x = tall ? 324 + u * 292 : 416 + u * 420,
    y = (tall ? 1481 + u * 55 : 727 + u * 99) + 1.4 * Math.sin(t * 2);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(0.52 + u, 0.52 + u);
  ctx.globalAlpha = Math.min(1, u * 10, (1 - u) * 10);
  ctx.lineCap = 'round';
  for (let i = 0; i < 22; i++) {
    const d = (i * 8.87 + 7 * t) % 44;
    ctx.lineWidth = 1.2 * (1 - d / 44);
    ctx.strokeStyle = '#ffffffe6';
    ctx.beginPath();
    ctx.moveTo(-12 - d, 1 - d * (i % 2 ? 0.15 : 0.43));
    ctx.lineTo(-15 - d, 1 - d * (i % 2 ? 0.15 : 0.43));
    ctx.stroke();
  }
  ctx.rotate(0.12);
  ctx.fillStyle = '#14385566';
  ctx.beginPath();
  ctx.ellipse(0, 2, 14, 2, 0, 0, tau);
  ctx.fill();
  ctx.fillStyle = '#fffce7';
  ctx.beginPath();
  ctx.moveTo(-13, -4);
  ctx.lineTo(16, -5);
  ctx.quadraticCurveTo(12, 2, 7, 2);
  ctx.lineTo(-11, 1);
  ctx.fill();
  ctx.fillRect(-6, -9, 14, 5);
  ctx.fillStyle = '#e74d1f';
  ctx.fillRect(-8, -10, 15, 2);
  ctx.fillStyle = '#154463';
  for (let i = 0; i < 3; i++) ctx.fillRect(-5 + i * 4, -7, 3, 2);
  ctx.restore();
}

export function drawRiverSky(
  surface: HTMLCanvasElement,
  t: number,
  night: boolean,
) {
  const c = surface.getContext('2d');
  if (!c) return;
  c.clearRect(0, 0, surface.width, surface.height);
  const tall = surface.height > 1000;
  if (!night) swifts(c, t);
  else {
    c.fillStyle = '#fffbee';
    for (let i = 0; i < 53; i++) {
      const a = 0.5 + 0.5 * Math.sin(t * 1.7 + i * 39.24);
      c.globalAlpha = 0.18 + 0.76 * a;
      glint(
        c,
        (i * 247.39) % 855,
        14 + ((i * 194.53) % 402),
        1 + a * (i % 6 === 2 ? 5 : 2),
      );
    }
    const u = (t + 3.3) % 12;
    if (u < 1.6) {
      const x = 860 - 300 * u,
        y = 65 + 112 * u;
      c.globalAlpha = Math.sin((Math.PI * u) / 1.6);
      const tail = c.createLinearGradient(x, y, x + 135, y - 50);
      tail.addColorStop(0, '#ffffff');
      tail.addColorStop(1, '#fff0');
      c.strokeStyle = tail;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 135, y - 50);
      c.stroke();
      glint(c, x, y, 6);
    }
  }
  c.globalAlpha = 1;
  boat(c, t);
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 180; i++) {
    const v = (i * 41.161) % 1;
    const x = tall
      ? 324 + 203 * v + ((i * 13.25) % (85 + 166 * v))
      : 385 +
        345 * v +
        ((i * 13.25) % (104 + 430 * v)) +
        Math.sin(i + t * 1.6) * 4;
    const y = (tall ? 1470 + 149 * v : 739 + 166 * v) + Math.sin(t * 2 + i) * 2;
    const phase = 0.5 + 0.5 * Math.sin(t * 2.8 + i * 57.47);
    c.globalAlpha = 0.54 * phase ** 2;
    c.fillStyle = night ? '#ffb354' : '#fffced';
    c.beginPath();
    c.ellipse(x, y, 1 + phase * (1 + (i % 7)), 0.5 + phase * 0.8, 0.06, 0, tau);
    c.fill();
    if (i % 13 === 0) glint(c, x, y, phase ** 3 * 8);
  }
  for (const [x, y] of tall
    ? [
        [226, 1243],
        [626, 1227],
        [585, 953],
      ]
    : [
        [925, 623],
        [1348, 598],
        [1309, 295],
      ]) {
    const r = 49 + Math.sin(t * 1.9) * 8;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, '#ffb23f');
    g.addColorStop(1, '#ffac2600');
    c.globalAlpha = night ? 0.39 : 0.13;
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  c.restore();
  c.save();
  for (let i = 0; i < 13; i++) {
    const x = ((i * 352.32 + t * ((i % 3) + 2) * 17) % 1740) - 35;
    const y = (tall ? 830 : 492) + ((i * 61.77) % 473) + 48 * Math.sin(i + t);
    c.save();
    c.translate(x, y);
    c.rotate(0.52 * Math.sin(i + t * 2) - 0.4);
    if (night) {
      c.globalAlpha = 0.32 + 0.3 * Math.cos(i + t * 2.5);
      c.fillStyle = '#fff3a9';
      glint(c, 0, 0, 5);
    } else {
      c.globalAlpha = 0.66;
      c.fillStyle = i % 2 ? '#fdf3bd' : '#a5c838';
      c.beginPath();
      c.ellipse(
        0,
        0,
        4 + (i % 5),
        3.5 * Math.abs(Math.cos(i + t * 2)),
        0,
        0,
        tau,
      );
      c.fill();
    }
    c.restore();
  }
  c.restore();
}
