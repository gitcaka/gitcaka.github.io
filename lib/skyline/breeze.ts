// The drawings use the same body pose in the landscape and portrait art.
// Coordinates below are relative to the crown and to the right elbow.
type Context = CanvasRenderingContext2D;

interface Lock {
  root: [number, number];
  bend: [number, number];
  bow: [number, number];
  tip: [number, number];
  width: number;
  lag: number;
  lit: number;
}

const locks: Lock[] = [
  {
    root: [-18, -19],
    bend: [-26, -43],
    bow: [-12, -58],
    tip: [9, -52],
    width: 5,
    lag: 0,
    lit: 0.9,
  },
  {
    root: [-13, -21],
    bend: [-20, -44],
    bow: [5, -55],
    tip: [13, -49],
    width: 3,
    lag: 0.3,
    lit: 1,
  },
  {
    root: [-3, -18],
    bend: [-1, -51],
    bow: [24, -45],
    tip: [30, -34],
    width: 5,
    lag: 0.5,
    lit: 1,
  },
  {
    root: [2, -20],
    bend: [21, -41],
    bow: [45, -13],
    tip: [43, -38],
    width: 5.3,
    lag: 0.96,
    lit: 0.95,
  },
  {
    root: [3, -18],
    bend: [28, -35],
    bow: [48, -4],
    tip: [57, -29],
    width: 6,
    lag: 1.15,
    lit: 0.8,
  },
  {
    root: [21, -17],
    bend: [40, -24],
    bow: [56, 5],
    tip: [66, -13],
    width: 5.2,
    lag: 1.45,
    lit: 0.72,
  },
  {
    root: [25, -15],
    bend: [43, -18],
    bow: [51, 9],
    tip: [69, -3],
    width: 3,
    lag: 1.76,
    lit: 0.5,
  },
  {
    root: [24, -10],
    bend: [41, -10],
    bow: [51, 24],
    tip: [65, 6],
    width: 5,
    lag: 2,
    lit: 0.36,
  },
  {
    root: [32, 3],
    bend: [45, 2],
    bow: [53, 32],
    tip: [64, 17],
    width: 4,
    lag: 2.6,
    lit: 0.37,
  },
  {
    root: [26, 6],
    bend: [46, 9],
    bow: [42, 32],
    tip: [52, 26],
    width: 3,
    lag: 2.9,
    lit: 0.15,
  },
  {
    root: [-27, -15],
    bend: [-33, -28],
    bow: [-49, -18],
    tip: [-39, -37],
    width: 3.2,
    lag: 0.25,
    lit: 0.92,
  },
  {
    root: [-33, -11],
    bend: [-43, -13],
    bow: [-49, 10],
    tip: [-57, -7],
    width: 3.6,
    lag: 1.32,
    lit: 0.67,
  },
];

const { sin } = Math;

// A pressure wave reaches the soft ends later than the attached fabric.
function gust(t: number, delay: number) {
  const s = t - delay;
  return (
    0.52 * sin(3.57 * s + 0.75 * sin(1.2 * s)) +
    0.32 * sin(5.32 * s + 1.25) +
    0.16 * sin(9.46 * s)
  );
}

function hair(
  ctx: Context,
  t: number,
  wind: number,
  night: boolean,
  tall: boolean,
) {
  const strength = ctx.globalAlpha;
  const glint = night ? '#81a9eb' : tall ? '#e2b491' : '#beaa93';
  for (const lock of locks) {
    const {
      root: [x0, y0],
      bend: [x1, y1],
      bow: [cx, cy],
      tip: [tx, ty],
      width: w,
      lag,
      lit,
    } = lock;
    const side = Math.sign(tx - x0);
    const fan = 0.86 * gust(t, lag * 0.13) + 0.14 * sin(12 * t - lag);
    const end =
      0.82 * gust(t, lag * 0.13 + 0.14) + 0.18 * sin(10.5 * t - lag * 1.65);
    const x2 = cx + wind * (1.3 + fan * 3.8);
    const y2 = cy - wind * (1.8 + fan * 6);
    const x3 = tx + wind * (1.8 + end * 5.2);
    const y3 = ty - wind * (1.1 + end * 9.7);
    const dx = side * w;
    const dy = Math.abs(y1 - y0) > 15 ? -w * 0.68 : 0;
    // A tapered, curved clump, with a thinner rim of light on the windward edge.
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(x1 + dy, y1 - w * 0.82, x2, y2 - w * 0.52, x3, y3);
    ctx.bezierCurveTo(
      x2 - dx * 0.14,
      y2 + w * 0.41,
      x1 - dy,
      y1 + w * 0.88,
      x0,
      y0,
    );
    ctx.fillStyle = night ? '#070d1c' : '#201f23';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(x1 + dy, y1 - w * 0.82, x2, y2 - w * 0.52, x3, y3);
    ctx.strokeStyle = night ? '#b7dfff' : '#51464a';
    ctx.globalAlpha = strength * (night ? lit * 0.67 : 0.83);
    ctx.lineWidth = night ? 1.02 : 0.65;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(x1 + dy * 0.9, y1 - w * 0.55, x2, y2 - w * 0.34, x3, y3);
    ctx.bezierCurveTo(x2, y2 - w * 0.14, x1 + dy * 0.65, y1 + w * 0.3, x0, y0);
    ctx.fillStyle = glint;
    ctx.globalAlpha = strength * lit * (0.36 + 0.13 * fan);
    ctx.fill();
    ctx.globalAlpha = strength;
  }
}

// The arm against the rail is bearing weight. Leave the shoulder and
// forearm fixed and lift just the free cloth at the cuff.
function leftSleeve(ctx: Context, t: number, wind: number, night: boolean) {
  const lift = wind * (3.5 + 3.3 * gust(t, 0.24));
  const puff = wind * (2 + 2 * gust(t, 0.09));
  const seam = gust(t, 0.38) * wind * 2.2;
  const highlight = night ? '#bddeff' : '#fff8e7';
  const shade = night ? '#284674' : '#645d65';
  const paint = ctx.createLinearGradient(0, -42, 39, 12);
  paint.addColorStop(0, night ? '#5f82b8' : '#ded6cc');
  paint.addColorStop(0.58, night ? '#6886b2' : '#c0bbba');
  paint.addColorStop(1, night ? '#526b9d' : '#a69fa2');
  ctx.beginPath();
  ctx.moveTo(22, -41);
  ctx.quadraticCurveTo(13 - puff, -16, -puff, -lift);
  ctx.quadraticCurveTo(6 - puff, 7, 16, 10 + seam);
  ctx.lineTo(52, 25 + seam * 0.6);
  ctx.quadraticCurveTo(47, -2, 22, -41);
  ctx.fillStyle = paint;
  ctx.globalAlpha = 0.89;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(22, -41);
  ctx.quadraticCurveTo(13 - puff, -16, -puff, -lift);
  ctx.quadraticCurveTo(5 - puff, 8, 17, 11 + seam);
  ctx.quadraticCurveTo(4, 4, 5, -lift - 3);
  ctx.quadraticCurveTo(7, -11, 22, -41);
  ctx.fillStyle = highlight;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-puff, 1 - lift);
  ctx.quadraticCurveTo(9, 1 - lift + seam, 24, 11);
  ctx.quadraticCurveTo(38, 18, 53, 24 + seam);
  ctx.quadraticCurveTo(34, 19 + seam, 13, 10);
  ctx.quadraticCurveTo(4, 5 + seam, -puff, 1 - lift);
  ctx.fillStyle = shade;
  ctx.globalAlpha = 0.53;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-puff, 1 - lift);
  ctx.quadraticCurveTo(8, -4 + seam - lift, 25, 7);
  ctx.quadraticCurveTo(45, 18 + seam, 53, 18 + seam);
  ctx.strokeStyle = shade;
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(15 - lift, -5);
  ctx.quadraticCurveTo(21 + seam, -21, 21, -31);
  ctx.quadraticCurveTo(23 + seam, -12, 15 - lift, -5);
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = highlight;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(29, -63);
  ctx.bezierCurveTo(22, -27, 33 + puff, -11, 44 + seam, 8);
  ctx.quadraticCurveTo(35, -2 + seam, 32, -14);
  ctx.quadraticCurveTo(25, -28, 29, -63);
  ctx.globalAlpha = 0.24;
  ctx.fillStyle = shade;
  ctx.fill();
}

function sleeve(ctx: Context, t: number, wind: number, night: boolean) {
  const billow = gust(t, 0.25);
  const tip = gust(t, 0.47);
  const x = 43 + (4 + 4 * tip) * wind;
  const y = -23 - (2 + 5 * tip) * wind;
  const middle = 17 + (1 + billow) * 3 * wind;
  const light = night ? '#c5e3ff' : '#fffef5';
  const shade = night ? '#425886' : '#afa59e';
  const edge = night ? '#799fd0' : '#84746d';
  ctx.beginPath();
  ctx.moveTo(6, -66);
  ctx.bezierCurveTo(middle, -45, x - 6, y - 12, x, y);
  ctx.quadraticCurveTo(40, -7, 25, 3);
  ctx.lineTo(7, -15);
  ctx.quadraticCurveTo(9, -35, 6, -66);
  const tones = ctx.createLinearGradient(9, -22, 39, -38);
  tones.addColorStop(0, night ? '#53699800' : '#afa59e00');
  tones.addColorStop(0.39, shade);
  tones.addColorStop(0.59, night ? '#5774a4' : '#d9cabe');
  tones.addColorStop(0.72, night ? '#7293c3' : '#fef6eb');
  tones.addColorStop(1, light);
  ctx.fillStyle = tones;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(6, -66);
  ctx.bezierCurveTo(middle, -45, x - 6, y - 12, x, y);
  ctx.quadraticCurveTo(40, -7, 25, 3);
  ctx.strokeStyle = night ? light : edge;
  ctx.lineWidth = night ? 1.6 : 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(6, -66);
  ctx.quadraticCurveTo(middle, -43, x - 4, y - 4);
  ctx.quadraticCurveTo(middle + 2, -40, 6, -66);
  ctx.fillStyle = light;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(7, -15);
  ctx.quadraticCurveTo(24, -5, 25, 3);
  ctx.quadraticCurveTo(38, -6, x, y);
  ctx.bezierCurveTo(38, -3, 27, 4, 25, 4);
  ctx.closePath();
  ctx.fillStyle = night ? '#23365b' : '#766f70';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(23, -5);
  ctx.quadraticCurveTo(33, -11, x - 6, y - 5);
  ctx.strokeStyle = night ? '#2d446e' : '#998d87';
  ctx.lineWidth = 0.72;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(middle - 5, -40);
  ctx.quadraticCurveTo(middle + 6, -13, 29, -11);
  ctx.quadraticCurveTo(middle + 4, -22, middle - 5, -40);
  ctx.fillStyle = light;
  ctx.globalAlpha *= 0.55;
  ctx.fill();
}

function shirttail(ctx: Context, t: number, wind: number, night: boolean) {
  const ripple = gust(t, 0.5) * wind;
  const swell = gust(t, 0.8) * wind;
  const flick = gust(t, 1.12) * wind;
  const curl = gust(t, 1.22) * wind;
  const tipX = 127 + wind * 3 + flick * 7;
  const tipY = 44 - 5 * wind - 14 * flick;
  const ridge = 31 - 5 * wind - 10 * swell;
  const lower = 106 - 4 * swell;
  const edge = night ? '#202f52' : '#726865';
  const light = night ? '#c3e3ff' : '#fffdf3';

  // Lower surface of the turned-up corner, in shadow.
  ctx.beginPath();
  ctx.moveTo(66, 65);
  ctx.quadraticCurveTo(130 + curl * 3, 29, tipX, tipY);
  ctx.bezierCurveTo(132 + curl * 3, 58, 127, 61, 113, 63 + curl * 2);
  ctx.lineTo(90, 70);
  ctx.closePath();
  ctx.fillStyle = night ? '#30466b' : '#ad9e8e';
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 0.85;
  ctx.stroke();

  // The cloth rises from the side seam, then turns over along its free edge.
  ctx.beginPath();
  ctx.moveTo(3, -8);
  ctx.bezierCurveTo(24, 1 + ripple * 4, 39, 6 + ripple * 4, 65, ridge);
  ctx.bezierCurveTo(89, ridge - 8, 110, tipY - 16, tipX, tipY);
  ctx.bezierCurveTo(103, tipY + 3, 102, lower - 32, 87, lower - 12);
  ctx.bezierCurveTo(79, lower + 3, 60, 123, 35, 131);
  ctx.quadraticCurveTo(17, 125, 3, 105);
  const fabric = ctx.createLinearGradient(27, 103, 78, 14);
  fabric.addColorStop(0, night ? '#596f9b' : '#a8a2a8');
  fabric.addColorStop(0.32, night ? '#405680' : '#99949b');
  fabric.addColorStop(0.6, night ? '#526894' : '#b6a9a7');
  fabric.addColorStop(0.72, night ? '#435883' : '#a99c98');
  fabric.addColorStop(0.96, night ? '#779ad5' : '#fff9e8');
  fabric.addColorStop(1, light);
  ctx.save();
  ctx.clip();
  ctx.fillStyle = fabric;
  ctx.fillRect(0, -10, 150, 150);
  // A cool penumbra casts down from the moving crest.
  ctx.beginPath();
  ctx.moveTo(0, 25);
  ctx.bezierCurveTo(36, 48 + ripple * 6, 55, ridge + 4, 87, ridge + 18);
  ctx.quadraticCurveTo(67, ridge + 13, 59, ridge + 22);
  ctx.quadraticCurveTo(42, 63, 0, 25);
  ctx.fillStyle = night ? '#1e3458' : '#746b6f';
  ctx.globalAlpha = 0.36;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(24, 42);
  ctx.bezierCurveTo(59, 39 + 6 * ripple, 55, ridge - 4, 82, ridge - 2);
  ctx.quadraticCurveTo(109, ridge - 9, tipX + 4, tipY);
  ctx.lineTo(118, tipY + 9);
  ctx.quadraticCurveTo(108, tipY, 96, tipY + 13);
  ctx.bezierCurveTo(97, ridge + 6, 85, ridge + 10, 77, ridge + 7);
  ctx.quadraticCurveTo(52, ridge + 3, 24, 42);
  ctx.fillStyle = night ? '#87abe5' : '#fffdf0';
  ctx.globalAlpha = night ? 0.56 : 0.93;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(32, 41);
  ctx.quadraticCurveTo(74, ridge + 3, tipX, tipY);
  ctx.quadraticCurveTo(104, tipY - 16, 72, ridge - 2);
  ctx.fillStyle = light;
  ctx.globalAlpha = night ? 0.53 : 0.89;
  ctx.fill();

  // Shadows and glints travel out from the backpack seam.
  ctx.fillStyle = light;
  ctx.globalAlpha = 0.45;
  ctx.beginPath();
  ctx.moveTo(13, 0);
  ctx.quadraticCurveTo(40, 12, 53, 32 + ripple * 5);
  ctx.quadraticCurveTo(38, 11 + ripple * 4, 44, 27 + ripple * 4);
  ctx.lineTo(13, 0);
  ctx.fill();
  ctx.globalAlpha = 0.1;
  ctx.fillStyle = edge;
  for (let i = 0; i < 3; i++) {
    const y = 38 + i * 17 + 3 * ripple;
    const x = 83 - i * 6 + 3 * swell;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.quadraticCurveTo(35, y + 35 + 5 * ripple, x, y + 19 + 5 * swell);
    ctx.quadraticCurveTo(45, y + 41 + 5 * ripple, 0, y + 6);
    ctx.fill();
  }
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.moveTo(6, 78);
  ctx.quadraticCurveTo(57, 114 + 8 * swell, 86, 77 + 9 * flick);
  ctx.quadraticCurveTo(60, 121 + 4 * swell, 48, 112);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.58;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(tipX - 4, tipY - 2);
  ctx.bezierCurveTo(99, tipY + 1, 98, lower - 36, 83, lower - 16);
  ctx.quadraticCurveTo(62, 119, 31, 127);
  ctx.stroke();
  ctx.restore();

  ctx.beginPath();
  ctx.moveTo(3, -8);
  ctx.bezierCurveTo(24, 1 + ripple * 4, 39, 6 + ripple * 4, 65, ridge);
  ctx.bezierCurveTo(89, ridge - 8, 110, tipY - 16, tipX, tipY);
  ctx.strokeStyle = night ? light : edge;
  ctx.lineWidth = night ? 1.7 : 0.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.bezierCurveTo(103, tipY + 3, 102, lower - 32, 87, lower - 12);
  ctx.bezierCurveTo(79, lower + 3, 60, 123, 35, 131);
  ctx.strokeStyle = edge;
  ctx.lineWidth = 0.95;
  ctx.stroke();
}

export function createBreeze(
  _image: HTMLImageElement,
  tall: boolean,
  night: boolean,
) {
  const scale = tall ? 0.72 : 1;
  // Feather the animated panel against the unchanged material by the bag.
  // Keep this layer small, independently of the surface pixel ratio.
  const layer = document.createElement('canvas');
  layer.width = 320;
  layer.height = 292;
  const panel = layer.getContext('2d')!;
  panel.scale(2, 2);
  panel.translate(4, 10);
  const join = panel.createLinearGradient(3, 0, 39, 0);
  join.addColorStop(0, '#0000');
  join.addColorStop(0.4, '#0006');
  join.addColorStop(1, '#000');

  return function drawBreeze(ctx: Context, t: number, wind: number) {
    ctx.save();
    ctx.translate(tall ? 725 : 1440, tall ? 1329 : 385);
    ctx.scale(scale * 0.96, scale * 0.92);
    hair(ctx, t, wind, night, tall);
    ctx.restore();
    ctx.save();
    ctx.translate(tall ? 650 : 1331, tall ? 1455 : 565);
    ctx.scale(scale, scale);
    leftSleeve(ctx, t, wind, night);
    ctx.restore();
    ctx.save();
    ctx.translate(tall ? 796 : 1540, tall ? 1462 : 580);
    ctx.scale(scale, scale);
    ctx.save();
    sleeve(ctx, t, wind, night);
    ctx.restore();
    panel.clearRect(-4, -10, 160, 146);
    shirttail(panel, t, wind, night);
    panel.globalCompositeOperation = 'destination-in';
    panel.fillStyle = join;
    panel.fillRect(-4, -10, 160, 146);
    panel.globalCompositeOperation = 'source-over';
    ctx.drawImage(layer, -4, -10, 160, 146);
    ctx.restore();
  };
}
