type Pen = CanvasRenderingContext2D;

function layer(w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas.getContext('2d')!;
}

// The two cables in the illustration have different slopes and separations.
function track(x: number) {
  const d = x - 1390;
  const sag = 0.00018 * d * d + Math.min(1, Math.max(0, -d / 60));
  return 191 - 0.401 * d - sag;
}

function returnCable(x: number) {
  return track(x) + 11 + Math.max(-2.2, 0.026 * (x - 1390));
}

// Rebuild only the sky behind the parked car. Sample the original peach and
// mauve on either side so the horizon remains continuous through this patch.
function backdrop() {
  const pen = layer(102, 134);
  pen.translate(-1302, -182);
  pen.save();
  const shape = new Path2D(
    'M1327 199 L1376 185 L1384 190 L1384 212 L1373 223 V234 L1394 249 V295 L1358 310 L1309 301 V248 L1334 238 V223 L1327 216 Z',
  );
  pen.clip(shape);
  const color = pen.createLinearGradient(0, 187, 0, 305);
  color.addColorStop(0, '#d95593');
  color.addColorStop(0.23, '#de5593');
  color.addColorStop(0.4, '#ee5990');
  color.addColorStop(0.58, '#e95790');
  color.addColorStop(0.79, '#ed588e');
  color.addColorStop(0.9, '#fc7484');
  color.addColorStop(1, '#fc6c83');
  pen.fillStyle = color;
  pen.fillRect(1302, 182, 102, 134);
  pen.fillStyle = '#ff7883';
  pen.fill(
    new Path2D(
      'M1308 283 h10 v-1 h6 v-4 h9 v-2 h9 v-3 h8 v3 h7 v4 h11 v3 h5 v-1 h9 v4 h16 v6 h-90Z',
    ),
  );
  pen.fillStyle = '#ff867e';
  pen.fill(
    new Path2D(
      'M1309 289 h12 v-5 h10 v-2 h5 v-2 h8 v2 h4 v3 h-9 v2 h-6 v3 h-24Z',
    ),
  );
  pen.fillStyle = '#ff9980';
  pen.fillRect(1311, 286, 12, 3);
  pen.fillRect(1323, 284, 7, 2);
  pen.fillRect(1330, 282, 4, 2);
  pen.fillStyle = '#fa6a86';
  pen.fillRect(1354, 290, 23, 4);
  pen.fillRect(1348, 292, 9, 3);
  pen.fillRect(1374, 288, 5, 4);
  pen.fillStyle = '#fb6586';
  pen.fillRect(1362, 278, 16, 5);
  pen.fillRect(1357, 276, 13, 3);
  pen.strokeStyle = '#25113f';
  for (const anchor of [track, returnCable]) {
    pen.lineWidth = anchor === track ? 2.2 : 1.55;
    pen.beginPath();
    for (let x = 1319; x <= 1392; x++) pen.lineTo(x, anchor(x));
    pen.stroke();
  }
  pen.restore();
  return pen.canvas;
}

function cabinSprite(image: HTMLImageElement) {
  const pen = layer(76, 66);
  pen.translate(-1314, -238);
  // A rigid cutout of the painted cabin keeps the passengers and reflections.
  pen.clip(
    new Path2D(
      'M1316 256 L1319 253 L1329 251 V245 L1351 240 L1374 241 L1377 243 V247 L1387 249 L1389 253 V292 L1384 295 L1352 302 L1321 299 L1316 295 Z',
    ),
  );
  pen.drawImage(image, 0, 0, 1672, 941);
  return pen.canvas;
}

function hanger(pen: Pen, x: number, y: number, dx: number) {
  const ink = '#120d29';
  const bar = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    width: number,
    color = ink,
  ) => {
    pen.strokeStyle = color;
    pen.lineWidth = width;
    pen.beginPath();
    pen.moveTo(x1, y1);
    pen.lineTo(x2, y2);
    pen.stroke();
  };
  // The bogie runs on the upper cable while the cabin hangs vertically.
  bar(x - 6, y + 5, x + dx - 12, y + 40, 5);
  bar(x, y + 5, x + dx, y + 40, 3);
  bar(x + 6, y, x + dx + 12, y + 40, 5);
  bar(x - 7, y + 7, x + dx - 13, y + 37, 1.5, '#65416a');
  bar(x + 5, y + 5, x + dx + 10, y + 37, 1.5, '#53355d');
  const a = track(x - 19),
    b = track(x + 19);
  bar(x - 20, a + 1, x + 20, b + 1, 10);
  bar(x - 18, a - 1, x + 18, b - 1, 2, '#443354');
  for (const d of [-16, -9, 9, 16]) {
    const top = Math.round(track(x + d)) - 5;
    pen.fillStyle = ink;
    pen.fillRect(x + d - 3, top, 6, 7);
    pen.fillStyle = '#725376';
    pen.fillRect(x + d - 2, top + 1, 4, 3);
    pen.fillStyle = '#eda17c';
    pen.fillRect(x + d - 2, top + 1, 2, 1);
  }
  pen.fillStyle = ink;
  pen.fillRect(x - 4, y - 5, 8, 17);
  pen.fillStyle = '#4a345c';
  pen.fillRect(x - 2, y - 4, 3, 15);
}

export function createGondola(image: HTMLImageElement) {
  const sky = backdrop();
  const body = cabinSprite(image);
  return (ctx: Pen, t: number) => {
    ctx.save();
    ctx.drawImage(sky, 1302, 182);
    const phase = 0.138 * t;
    const x = Math.round(1353 + 188 * Math.sin(phase));
    const y = Math.round(track(x));
    // A little inertia at each end of the run.
    const dx = Math.round(1.1 * Math.sin(phase) + 0.65 * Math.sin(2.7 * t));
    hanger(ctx, x, y, dx);
    ctx.drawImage(body, x + dx - 38, y + 33);
    ctx.restore();
  };
}
