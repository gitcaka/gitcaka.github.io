import { createGondola } from './gondola';
import { createLightsOnRiver } from './river';
import { createRoofBreeze } from './wind';

type Pen = CanvasRenderingContext2D;
const round = Math.round;

function clouds() {
  // Tile a handful of new rim-lit clouds along the distant, empty left sky.
  const cloud = document.createElement('canvas');
  cloud.width = 340;
  cloud.height = 55;
  const c = cloud.getContext('2d')!;
  const peaks = [
    [77, 12, 24],
    [110, 21, 38],
    [142, 34, 46],
    [164, 29, 40],
    [203, 19, 82],
    [231, 22, 42],
    [265, 13, 43],
  ];
  for (let x = 0; x < 340; x += 4) {
    const height = Math.max(
      0,
      ...peaks.map(([peak, h, w]) => h * (1 - ((x - peak) / w) ** 2)),
    );
    const step =
      round((height + 1.7 * Math.sin(0.18 * x) + 1.5 * Math.sin(x * 0.7)) / 3) *
      3;
    if (step < 1) continue;
    c.fillStyle = '#b356a6';
    c.fillRect(x, 42 - step, 4, step);
    c.fillStyle = '#f9729c';
    c.fillRect(x, 42 - step, 4, 3);
    if (step > 11) {
      c.fillStyle = '#824397';
      c.fillRect(x, 42 - step / 2, 4, round(step / 2));
    }
    if (x % 20 > 8) {
      c.fillStyle = '#ff91a0';
      c.fillRect(x, 45 + round(Math.sin(x) * 3), 9, 2);
    }
  }
  return cloud;
}

export function createRooftop(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  night: boolean,
) {
  const pen = canvas.getContext('2d');
  if (!pen) throw new Error('No canvas');
  const river = createLightsOnRiver(image, night),
    cabin = createGondola(image),
    breeze = createRoofBreeze(image);
  const cloud = clouds();
  const stars = Array.from({ length: 100 }, (_, i) => [
    round((i * 713.127) % 1098),
    round((i * 233.071) % 437),
    i * 1.31,
  ]);
  const lamps = [
    [1421, 533],
    [1456, 530],
    [1523, 520],
    [1567, 522],
    [1623, 490],
    [929, 650],
    [777, 720],
    [1599, 617],
  ];
  const halo = document.createElement('canvas');
  halo.width = halo.height = 100;
  const glow = halo.getContext('2d')!;
  const light = glow.createRadialGradient(50, 50, 0, 50, 50, 50);
  light.addColorStop(0, '#ffffff');
  light.addColorStop(0.16, '#ffbf56cc');
  light.addColorStop(1, '#dc676800');
  glow.fillStyle = light;
  glow.fillRect(0, 0, 100, 100);
  return (t: number) => {
    pen.clearRect(0, 0, 1672, 941);
    pen.save();
    pen.imageSmoothingEnabled = false;
    for (const [i, x, y, size] of [
      [1, 485, 349, 245],
      [2, 28, 487, 365],
      [3, 246, 162, 170],
      [4, 272, 525, 198],
    ]) {
      const dx = ((x + 3 * t + i * t * 0.7) % 1090) - 250;
      pen.globalAlpha =
        Math.min(1, Math.max(0, (770 - dx - size) / 120)) *
        (i === 3 ? 0.18 : 0.34);
      pen.drawImage(cloud, round(dx), y, size, round(size / 8));
    }
    pen.globalAlpha = 1;
    for (const [x, y, phase] of stars) {
      if (x > 760 - y * 0.5 && !night) continue;
      const pulse = 0.5 + Math.sin(t * (1 + (phase % 1.4)) + phase) * 0.49;
      pen.globalAlpha = pulse * (night ? 0.88 : 0.66);
      pen.fillStyle = phase % 2 < 1 ? '#ffdcac' : '#d7dbff';
      pen.fillRect(x, y, 2, 2);
      if (pulse > 0.84 && phase % 4 < 0.8) {
        pen.fillRect(x - 3, y, 8, 2);
        pen.fillRect(x, y - 3, 2, 8);
      }
    }
    const flight = (t + 0.15) % 10;
    if (flight < 1.6) meteor(pen, flight);
    pen.restore();
    river(pen, t);
    cabin(pen, t);
    breeze(pen, t);
    pen.save();
    pen.globalCompositeOperation = 'lighter';
    lamps.forEach(([x, y], i) => {
      pen.globalAlpha =
        (i < 5 ? 0.21 : 0.34) * (0.8 + 0.2 * Math.sin(2 * t + i));
      const size = i === 7 ? 92 : 64;
      pen.drawImage(halo, x - size / 2, y - size / 2, size, size);
    });
    const beam = round((t * 15) % 42);
    pen.globalAlpha = 0.32;
    pen.fillStyle = '#98fbff';
    pen.fillRect(1574, 596 + beam, 50, 2);
    const lidar = round(928 + 9 * Math.sin(5 * t));
    pen.fillRect(lidar, 645, 5, 5);
    pen.restore();
  };
}
function meteor(ctx: Pen, t: number) {
  for (let i = 0; i < 37; i++) {
    const offset = t * 310 - i * 5;
    if (offset < 0) continue;
    ctx.globalAlpha =
      (1 - i / 37) * Math.max(0, Math.min(1, t * 3, 2.4 - t * 1.5));
    ctx.fillStyle = i === 0 ? '#ffffff' : '#ffd4ae';
    ctx.fillRect(
      710 - round(offset),
      28 + round(offset * 0.34),
      i === 0 ? 6 : 5,
      i === 0 ? 5 : 2,
    );
  }
}
