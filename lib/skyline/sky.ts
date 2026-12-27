// The ridges, rail, backpack and overhanging branches stay on the static plate.
// Each cloud bank has its own altitude, travel distance and speed. The edges
// dissolve into adjacent banks as a fresh mass builds up on the windward side.
type Pen = CanvasRenderingContext2D;

function surface(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const pen = c.getContext('2d');
  if (!pen) throw new Error('Canvas unavailable');
  return pen;
}

type Bank = [
  x: number,
  y: number,
  width: number,
  height: number,
  mask: string,
  distance: number,
  duration: number,
  offset: number,
  feather: number,
];

const wideBanks: Bank[] = [
  [
    730,
    0,
    652,
    172,
    'M38 -30 L581 -30 L564 22 L376 67 L53 151Z',
    100,
    17,
    0.27,
    15,
  ],
  [
    555,
    177,
    488,
    202,
    'M40 169 L188 87 L443 16 L478 99 L244 148Z',
    88,
    19,
    0.22,
    15,
  ],
  [
    982,
    0,
    385,
    375,
    'M24 334 L56 170 L157 148 L171 -52 L328 -52 L365 172 L306 308 L83 360Z',
    81,
    23,
    0.42,
    21,
  ],
  [
    681,
    275,
    702,
    183,
    'M49 162 L126 112 L308 33 L670 20 L653 119 L381 145 L120 181Z',
    72,
    15,
    0.47,
    13,
  ],
  [
    310,
    368,
    585,
    119,
    'M32 89 L315 46 L507 16 L508 61 L294 95 L37 104Z',
    65,
    17.5,
    0.62,
    10,
  ],
];
const tallBanks: Bank[] = [
  [
    716,
    343,
    194,
    376,
    'M17 258 L130 45 L211 8 L214 235 L54 354Z',
    54,
    14,
    0.38,
    16,
  ],
  [
    462,
    530,
    448,
    395,
    'M32 348 L340 68 L466 39 L468 176 L224 287 L39 382Z',
    82,
    16,
    0.67,
    22,
  ],
  [
    566,
    601,
    344,
    411,
    'M37 350 L93 88 L358 20 L358 126 L173 241 L119 369Z',
    68,
    18,
    0.42,
    15,
  ],
  [93, 965, 426, 201, 'M36 155 L383 24 L391 86 L119 167Z', 99, 19, 0.16, 14],
  [
    274,
    949,
    446,
    299,
    'M22 270 L174 164 L304 18 L391 30 L405 192 L270 253 L64 285Z',
    62,
    13.5,
    0.59,
    13,
  ],
  [
    37,
    1164,
    494,
    112,
    'M42 74 L352 22 L448 23 L429 64 L32 94Z',
    71,
    17.5,
    0.52,
    12,
  ],
];

function cloudBank(
  image: HTMLCanvasElement,
  [x, y, w, h, path, travel, period, offset, blur]: Bank,
) {
  const layer = surface(w, h);
  // Use a blurred silhouette once, so the animation only needs texture draws.
  layer.shadowColor = '#000';
  layer.shadowBlur = blur;
  layer.shadowOffsetX = w * 2;
  layer.translate(-w * 2, 0);
  layer.fill(new Path2D(path));
  layer.resetTransform();
  layer.shadowColor = 'transparent';
  layer.shadowOffsetX = 0;
  layer.shadowBlur = 0;
  layer.globalCompositeOperation = 'source-in';
  layer.drawImage(image, x, y, w, h, 0, 0, w, h);
  // No moving pixels over the deck or spires at the lower edge.
  const bottom = layer.createLinearGradient(0, h - 18, 0, h);
  bottom.addColorStop(0, 'black');
  bottom.addColorStop(1, 'transparent');
  layer.globalCompositeOperation = 'destination-in';
  layer.fillStyle = bottom;
  layer.fillRect(0, 0, w, h);
  // The right side of the phone painting ends inside the cloud.
  if (x + w === 910) {
    const ramp = layer.createLinearGradient(w - 40, 0, w, 0);
    ramp.addColorStop(0, 'black');
    ramp.addColorStop(1, 'transparent');
    layer.globalCompositeOperation = 'destination-in';
    layer.fillStyle = ramp;
    layer.fillRect(0, 0, w, h);
  }
  return (pen: Pen, time: number) => {
    const phase = (time / period + offset) % 1;
    // The previous bank dissolves just as it reaches its original position.
    const dx = travel * (phase - 1);
    const dy = y === 0 ? 0 : -dx * 0.048;
    const blend = Math.min(1, phase / 0.23, (1 - phase) / 0.11);
    pen.globalAlpha = blend * blend * (3 - 2 * blend);
    pen.drawImage(layer.canvas, x + dx, y + dy);
  };
}

// Airborne strands of ice crystals above the much slower cumulus layer.
// Generate them once with a repeatable particle distribution.
function streaks(night: boolean) {
  const sheet = surface(430, 106);
  let seed = 173;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  sheet.lineCap = 'round';
  sheet.strokeStyle = night ? '#8ecbff' : '#f3fcff';
  for (let i = 0; i < 620; i++) {
    const x = 22 + 352 * (random() + random()) * 0.5;
    const y =
      76 - x * 0.135 + Math.sin(x * 0.025) * 5 + (random() + random() - 1) * 23;
    const len = 6 + random() * 45;
    sheet.lineWidth = 0.5 + random() * 1.9;
    sheet.globalAlpha = (0.013 + random() * 0.052) * (night ? 0.55 : 1);
    sheet.beginPath();
    sheet.moveTo(x, y);
    sheet.quadraticCurveTo(
      x + len * 0.6,
      y - len * 0.05,
      x + len,
      y - len * 0.26,
    );
    sheet.stroke();
  }
  return sheet.canvas;
}

// The portrait painter spaced the flock differently and included a fifth gull.
const wideBirds = [
  [986, 170, 1],
  [1034, 141, 1.04],
  [1039, 184, 0.52],
  [1078, 162, 0.92],
];
const tallBirds = [
  [480, 955, 0.98],
  [518, 925, 1],
  [523, 964, 0.49],
  [551, 940, 0.78],
  [565, 921, 0.75],
];

// Fill the sky behind each bird *before* building any cloud textures. Using
// nearby rows keeps the sky gradient and avoids reading pixels on each frame.
function skyPlate(image: HTMLImageElement, tall: boolean) {
  const w = tall ? 910 : 1817,
    h = tall ? 1280 : 494;
  const sky = surface(w, h);
  sky.drawImage(image, 0, 0, w, tall ? 1728 : 866);
  const patches = (tall ? tallBirds : wideBirds).map(([x, y]) => {
    const left = x - 21,
      top = y - 10;
    const patch = surface(42, 20);
    patch.drawImage(sky.canvas, left, top - 1, 42, 1, 0, 0, 42, 20);
    const lower = surface(42, 20);
    lower.drawImage(sky.canvas, left, top + 21, 42, 1, 0, 0, 42, 20);
    const gradient = lower.createLinearGradient(0, 0, 0, 20);
    gradient.addColorStop(0, 'transparent');
    gradient.addColorStop(1, 'black');
    lower.globalCompositeOperation = 'destination-in';
    lower.fillStyle = gradient;
    lower.fillRect(0, 0, 42, 20);
    patch.drawImage(lower.canvas, 0, 0);
    const edges = patch.createLinearGradient(0, 0, 42, 0);
    edges.addColorStop(0, 'transparent');
    edges.addColorStop(0.12, 'black');
    edges.addColorStop(0.88, 'black');
    edges.addColorStop(1, 'transparent');
    patch.globalCompositeOperation = 'destination-in';
    patch.fillStyle = edges;
    patch.fillRect(0, 0, 42, 20);
    sky.drawImage(patch.canvas, left, top);
    return { left, top, canvas: patch.canvas };
  });
  return { sky: sky.canvas, patches };
}

function flock(tall: boolean, night: boolean) {
  const birds = tall ? tallBirds : wideBirds;
  return (pen: Pen, t: number) => {
    const sweep = t * 0.111;
    // Gulls bank together, alternating short bursts of wingbeats with gliding.
    for (const [i, [x, y, size]] of birds.entries()) {
      const phase = t * 1.5 + i * 1.35;
      const beat =
        Math.sin(phase * 5.7) *
        Math.pow(Math.max(0, Math.cos(phase * 0.53)), 2);
      const wing = 3.8 + beat * 7;
      pen.save();
      pen.translate(
        x + Math.sin(sweep) * (tall ? 49 : 96) + 7 * Math.sin(phase * 0.21),
        y -
          9 * Math.sin(sweep * 2) +
          3.1 * Math.sin(phase * 0.68) +
          0.55 * beat,
      );
      pen.rotate(0.14 * Math.sin(phase * 0.3) + 0.17 * Math.sin(sweep));
      const z = size * (tall ? 0.91 : 1) * (0.92 + 0.09 * Math.cos(sweep));
      pen.scale(z, z);
      pen.fillStyle = night ? '#f1d8b4' : '#fff8eb';
      pen.beginPath();
      pen.moveTo(-14, -wing - 1);
      pen.quadraticCurveTo(-7, -wing * 1.15 - 1, 0, -0.7);
      pen.quadraticCurveTo(7, -wing * 1.15 - 1, 14, -wing - 1);
      pen.quadraticCurveTo(5, -wing * 0.62, 1, 1.2);
      pen.lineTo(-0.8, 1.2);
      pen.quadraticCurveTo(-5, -wing * 0.62, -14, -wing - 1);
      pen.fill();
      pen.fillStyle = night ? '#acc4e6' : '#224977';
      pen.beginPath();
      pen.ellipse(-0.1, 0.45, 1.45, 1.12, 0.4, 0, Math.PI * 2);
      pen.fill();
      pen.restore();
    }
  };
}

export function createSky(
  image: HTMLImageElement,
  tall: boolean,
  night: boolean,
) {
  const { sky, patches } = skyPlate(image, tall);
  const banks = (tall ? tallBanks : wideBanks).map((b) => cloudBank(sky, b));
  const gulls = flock(tall, night);
  const cirrus = streaks(night);
  return (pen: Pen, t: number) => {
    pen.save();
    for (const { left, top, canvas } of patches)
      pen.drawImage(canvas, left, top);
    const advection = t + 0.47 * Math.sin(0.73 * t) + 0.13 * Math.sin(1.6 * t);
    for (const paint of banks) paint(pen, advection);
    const width = tall ? 910 : 1817;
    for (let i = 0; i < 3; i++) {
      const x =
        ((advection * (7 + i * 2) + [0.32, 0.58, 0.91][i] * (width + 450)) %
          (width + 450)) -
        430;
      const y = (tall ? [678, 845, 456] : [20, 185, 73])[i] - x * 0.032;
      pen.globalAlpha =
        (tall ? 0.44 : 0.48) *
        Math.min(1, Math.max(0, (width * 0.64 - x) / 230));
      pen.drawImage(cirrus, x, y, 350 + i * 55, 77 + 11 * i);
    }
    pen.globalAlpha = 1;
    gulls(pen, t);
    pen.restore();
  };
}
