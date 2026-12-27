type Pen = CanvasRenderingContext2D;
type Point = [number, number];

// Walk the outline in whole pixels. The tip travels furthest from its anchor.
function stroke(pen: Pen, color: string, size: number, points: Point[]) {
  pen.fillStyle = color;
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1];
    const dx = points[i][0] - x;
    const dy = points[i][1] - y;
    const n = Math.max(1, Math.abs(dx), Math.abs(dy));
    for (let j = 0; j <= n; j++) {
      pen.fillRect(
        Math.round(x + (dx * j) / n),
        Math.round(y + (dy * j) / n),
        size,
        size,
      );
    }
  }
}

function locks(pen: Pen, t: number, wind: number) {
  const black = '#120c25';
  const amber = '#fa9a37';
  const curl = Math.round(5 * wind + 1.6 * Math.sin(3.8 * t));
  const lift = Math.round(2.4 * wind + Math.sin(4.2 * t));
  // Crown and the thin orange rim where sunlight catches the loose ends.
  const crest: Point[] = [
    [1244, 541],
    [1240, 537],
    [1242 + Math.round(curl / 3), 533 - lift],
    [1247 + curl, 531 - lift],
    [1251 + curl, 531 - lift],
  ];
  stroke(pen, black, 3, crest);
  stroke(pen, amber, 2, crest.slice(1));
  stroke(pen, '#ffda77', 1, crest.slice(1, 4));
  for (const side of [-1, 1]) {
    for (let j = 0; j < 2; j++) {
      const x = 1250 + side * (18 + j * 7);
      const y = 546 + j * 9;
      const wave = Math.round(3 * wind + 2 * Math.sin(t * 4 + side + j));
      const end = y - wave - (j ? 0 : 3);
      const tip = x + side * (8 + j * 4 + Math.round(wind * side * 2));
      const lock: Point[] = [
        [x, y],
        [x + side * 3, y + 1],
        [tip - side * 3, end + 2],
        [tip, end],
      ];
      stroke(pen, black, 4, [
        [x - side * 2, y + 1],
        [tip - side * 3, end + 2],
      ]);
      stroke(pen, '#191129', 3, [
        [x + side * 2, y + 2],
        [tip - side * 3, end + 2],
      ]);
      stroke(pen, '#311e36', 2, lock);
      stroke(pen, side === -1 ? '#ffd663' : amber, 1, lock);
    }
  }
}

function hoodie(pen: Pen, t: number, wind: number) {
  const gust = Math.round(2 + wind * 2 + 0.7 * Math.sin(2.8 * t));
  // The collar stays pinned at the neck. Its raised corner pulls the seam.
  const hood: Point[] = [
    [1250, 594],
    [1269, 592 - gust],
    [1282 + gust, 595 - gust],
    [1285 + gust, 602],
    [1283, 607],
  ];
  stroke(pen, '#ca6800', 7, hood.slice(0, 3));
  stroke(pen, '#d77a05', 4, hood);
  stroke(pen, '#ffc321', 2, hood);
  stroke(pen, '#fff28a', 1, hood.slice(1, 3));
  stroke(pen, '#a85104', 2, [
    [1270, 597 - gust],
    [1274, 601],
    [1275, 608],
  ]);
  // Folds in the loose sleeves lag slightly behind the hood.
  const puff = Math.round(1.5 + 1.3 * Math.sin(2.7 * t - 1.1) + 0.7 * wind);
  const shoulder: Point[] = [
    [1309, 642],
    [1312 + puff, 649],
    [1313 + puff, 660],
    [1322 + puff, 671],
    [1323 + puff, 678],
    [1320, 683],
  ];
  stroke(
    pen,
    '#cd6605',
    6,
    shoulder.map(([x, y]) => [x - 4, y]),
  );
  stroke(pen, '#ffaf11', 3, shoulder);
  stroke(pen, '#ffe75c', 1, shoulder);
  stroke(pen, '#844008', 2, [
    [1308, 682 - puff],
    [1314 + puff, 677 - puff],
    [1318 + puff, 678],
  ]);
  const cuff: Point[] = [
    [1208, 642],
    [1204, 652],
    [1195 - puff, 666 - puff],
    [1194 - puff, 674],
    [1201, 681],
  ];
  stroke(pen, '#cc6702', 7, cuff);
  stroke(pen, '#ffa910', 3, cuff);
  stroke(pen, '#fff27a', 1, cuff);
  stroke(pen, '#ffcf27', 2, [
    [1195 - puff, 668 - puff],
    [1205, 669 - puff],
  ]);
}

function twitch(pen: Pen, t: number, image: HTMLImageElement) {
  const phase = t % 8;
  // A pair of quick ear flicks, followed by a long still pose.
  const angle = Math.max(
    0,
    1 - Math.abs(phase - 2.7) * 4,
    1 - Math.abs(phase - 3.35) * 5,
  );
  if (angle === 0) return;
  const x = 1141 - Math.round(6 * angle);
  const y = 650 + Math.round(4 * angle);
  pen.drawImage(image, 1127, 648, 10, 9, 1139, 648, 10, 9);
  pen.drawImage(image, 1127, 656, 7, 4, 1139, 656, 7, 4);
  const ear: Point[] = [
    [1141, 661],
    [x, y],
    [1149, 657],
  ];
  stroke(pen, '#b64a19', 5, ear);
  stroke(pen, '#ffb54c', 2, ear);
  stroke(pen, '#fff5ac', 1, ear);
}

export function createRoofBreeze(image: HTMLImageElement) {
  return (ctx: Pen, seconds: number) => {
    // Hold drawings for two or three display frames, like a pixel sprite.
    const t = Math.floor(seconds * 12) / 12;
    const wind =
      0.6 * Math.sin(1.6 * t) +
      0.31 * Math.sin(2.9 * t) +
      0.14 * Math.cos(3.7 * t);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    // A small, empty patch of the same wall behind the original cowlick.
    ctx.drawImage(image, 1228, 527, 14, 8, 1240, 527, 14, 8);
    locks(ctx, t, wind);
    hoodie(ctx, t, wind);
    twitch(ctx, t, image);
    ctx.restore();
  };
}
