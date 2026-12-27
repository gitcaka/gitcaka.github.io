// Water, ships and shoreline occlusion in the original illustration coordinates.
// The quay, suspension cables, foliage and bridge deck remain in the static layer.
type Ctx = CanvasRenderingContext2D;
type Rect = [x: number, y: number, width: number, height: number];
interface Channel {
  bounds: Rect;
  channel: string;
  // A neighbouring clear patch of river, and the hand-traced area of the original wake.
  sample: Rect;
  erase: string;
  ship: Rect;
  hull: string;
  slope: number;
  speed: number;
  start: number;
  end: number;
}

const foreground: Channel[] = [
  {
    bounds: [100, 690, 860, 176],
    channel:
      'M154 748L210 738 266 734 369 715 379 706 510 701 695 730 942 776 940 804 914 800 871 763 853 756 845 779 809 776 799 752 779 786 739 791 720 821 686 828 644 794 625 810 595 840 562 850 535 830 491 859 425 855 381 861 369 822 315 820 271 803 237 793 195 785Z',
    sample: [599, 731, 70, 64],
    erase:
      'M265 781L393 762 406 734 478 725 501 717 531 738 551 740 597 732 612 744 535 764 526 813 488 844 431 820 400 790 270 805Z',
    ship: [411, 725, 119, 47],
    hull: 'M415 758L423 757 424 751 428 750 428 744 435 743 439 741 445 741 445 736 449 737 452 740 481 738 474 734 489 735 493 728 498 733 512 735 520 742 529 744 524 752 519 756 503 760 445 769 434 770 418 768Z',
    slope: 0.15,
    speed: 9,
    start: 55,
    end: 825,
  },
  {
    bounds: [0, 1473, 412, 172],
    channel:
      'M0 1516L98 1505 165 1493 180 1488 210 1481 282 1494 404 1523 402 1586 382 1580 353 1572 324 1577 305 1598 284 1592 255 1614 227 1609 192 1617 185 1631 150 1627 138 1605 113 1604 82 1582 54 1573 28 1532 0 1531Z',
    sample: [315, 1519, 62, 51],
    erase:
      'M69 1542L157 1528 168 1509 223 1496 263 1512 301 1509 306 1527 262 1537 250 1584 178 1579 151 1554 69 1568Z',
    ship: [168, 1499, 94, 43],
    hull: 'M170 1531L176 1530 177 1524 182 1523 181 1518 193 1515 194 1510 198 1511 201 1515 225 1511 218 1509 229 1510 230 1502 235 1506 247 1508 251 1516 261 1518 256 1526 246 1530 184 1540 171 1537Z',
    slope: 0.158,
    speed: 5.3,
    start: -49,
    end: 406,
  },
];
const background: Channel[] = [
  {
    bounds: [1085, 569, 250, 136],
    channel:
      'M1086 572L1170 580 1224 585 1217 603 1328 632 1271 654 1250 659 1220 673 1180 691Z',
    sample: [1158, 599, 32, 37],
    erase:
      'M1140 651L1180 638 1193 617 1215 616 1228 625 1250 625 1251 641 1225 650 1218 680 1189 682 1184 658 1140 675Z',
    ship: [1186, 620, 40, 28],
    hull: 'M1189 639L1192 632 1196 630 1201 628 1209 621 1219 627 1225 635 1220 640 1198 647 1188 645Z',
    slope: 0.36,
    speed: 2.7,
    start: 1090,
    end: 1286,
  },
  {
    bounds: [469, 1350, 210, 144],
    channel:
      'M471 1384L509 1357 581 1364 607 1371 608 1383 671 1402 649 1436 622 1440 605 1462 584 1460 567 1483 546 1479Z',
    sample: [545, 1389, 34, 29],
    erase:
      'M503 1452L578 1413 590 1396 606 1394 613 1398 629 1398 626 1417 611 1423 605 1449 590 1458 575 1447 515 1480Z',
    ship: [585, 1397, 29, 23],
    hull: 'M587 1415L589 1408 595 1404 602 1398 611 1404 613 1409 609 1413 593 1420 586 1419Z',
    slope: 0.33,
    speed: 1.9,
    start: 510,
    end: 644,
  },
];

function layer(w: number, h: number) {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  return el.getContext('2d')!;
}

function ferryLane(
  image: HTMLImageElement,
  tall: boolean,
  night: boolean,
  far: boolean,
) {
  const lane = (far ? background : foreground)[Number(tall)];
  const {
    bounds: [left, top, width, height],
    ship: [sx, sy, sw, sh],
    sample,
    slope,
    start,
    end,
  } = lane;
  const mask = new Path2D(lane.channel);
  const cx = sx + sw / 2,
    cy = sy + sh / 2;
  const iw = tall ? 910 : 1817,
    ih = tall ? 1728 : 866;
  const ferry = layer(sw, sh);
  ferry.translate(-sx, -sy);
  ferry.clip(new Path2D(lane.hull));
  ferry.drawImage(image, 0, 0, iw, ih);
  // Replace the painted-in vessel just once. Feather the join to retain the
  // original colour variation through the sunlit and shadowed water.
  const water = layer(width, height);
  water.translate(-left, -top);
  water.drawImage(image, 0, 0, iw, ih);
  const patch = layer(width, height);
  patch.translate(-left, -top);
  patch.shadowColor = 'black';
  patch.shadowOffsetX = width * 2;
  patch.shadowBlur = 8;
  patch.translate(-width * 2, 0);
  patch.fill(new Path2D(lane.erase));
  patch.translate(width * 2, 0);
  patch.shadowColor = 'transparent';
  patch.shadowOffsetX = 0;
  patch.shadowBlur = 0;
  patch.globalCompositeOperation = 'source-in';
  const [mx, my, mw, mh] =
    night && !far ? (tall ? [267, 1510, 78, 63] : [551, 731, 100, 76]) : sample;
  // Mirror neighbouring strips rather than stretching the texture. Vary the
  // width slightly so reflections never repeat at a visibly regular interval.
  const ripples = layer(width, height);
  for (let i = -5; i < 4; i++) {
    const size = mw * (1 + 0.14 * Math.sin(i * 1.93));
    const edge = cx + mw * i;
    ripples.save();
    ripples.translate(
      edge - left + (i % 2 === 0 ? 0 : mw),
      cy - top - (far ? 28 : 34),
    );
    ripples.scale(i % 2 === 0 ? 1 : -1, 1);
    ripples.drawImage(
      image,
      mx,
      my,
      mw,
      mh,
      0,
      0,
      Math.max(mw, size) + 1,
      mh * (far ? 3 : 1.7),
    );
    ripples.restore();
  }
  patch.drawImage(ripples.canvas, left, top);
  // Mid-tone ripples break up the seam at the leading edge of a mirrored strip.
  patch.globalCompositeOperation = 'source-atop';
  patch.globalAlpha = 0.32;
  patch.drawImage(ripples.canvas, left + mw * 0.47, top + 3);
  water.drawImage(patch.canvas, left, top);
  const lights = night ? '#ffca69' : '#f9ffff';
  const wake = night ? '#9fdbff' : '#f6ffff';
  const scale = sw / 115;
  const reflection = layer(sw, Math.round(sw * 0.6));
  reflection.drawImage(
    image,
    sx,
    sy + sh - 4,
    sw,
    Math.round(sw * 0.6),
    0,
    0,
    sw,
    Math.round(sw * 0.6),
  );
  reflection.globalCompositeOperation = 'destination-in';
  const fade = reflection.createLinearGradient(
    0,
    0,
    0,
    reflection.canvas.height,
  );
  fade.addColorStop(0, '#fff');
  fade.addColorStop(0.35, '#fffb');
  fade.addColorStop(1, '#fff0');
  reflection.fillStyle = fade;
  reflection.fillRect(0, 0, sw, reflection.canvas.height);
  return (ctx: Ctx, time: number) => {
    ctx.save();
    ctx.clip(mask);
    const alpha = ctx.globalAlpha;
    // Refract reflected light with waves travelling in two directions.
    ctx.drawImage(water.canvas, left, top);
    const step = 2;
    for (let j = 3; j < height - 3; j += step) {
      const a = Math.sin(j * 0.31 - time * 2.7),
        b = Math.sin(j * 0.83 + time * 1.8);
      const dx = (far ? 0.8 : 1.25) * (a + b * 0.65);
      ctx.drawImage(
        water.canvas,
        3,
        j + 0.62 * a - 0.27 * b,
        width - 6,
        step,
        left + 3 + dx,
        top + j,
        width - 6,
        step + 0.22,
      );
    }
    for (let i = 0; i < (far ? 42 : 120); i++) {
      const phase = i * 72.197;
      const flash = Math.sin(
        phase * 0.7 + time * (1.4 + 0.7 * Math.sin(phase)),
      );
      if (flash < 0.18) continue;
      const x = left + ((i * 137.57 + (far ? 4 : 10) * time) % width);
      const y = top + ((i * 53.21) % height) + Math.sin(phase + time) * 1.15;
      ctx.fillStyle = i % 3 === 0 ? wake : lights;
      ctx.globalAlpha = alpha * 0.63 * flash * flash;
      ctx.fillRect(
        x,
        y,
        (far ? 2 : 4) * (1 + 0.66 * Math.cos(phase)) * flash,
        far ? 0.8 : 1.15,
      );
    }
    const distance = end - start;
    const spacing = distance / (far ? 1 : 2);
    const offset = (cx - start + time * lane.speed) % spacing;
    for (let x = start + offset; x < end; x += spacing) {
      ctx.save();

      const progress = (x - start) / distance;
      const y =
        cy -
        (x - cx) * slope +
        scale * (0.8 * Math.sin(time * 1.65) + 0.35 * Math.sin(time * 3));
      const size = 1 - ((x - cx) * 0.27) / distance;
      // The next ferry arrives from the left after this one passes the bridge.
      const departure = far
        ? progress * 5
        : (x - (tall ? 22 : 175)) / (tall ? 76 : 102);
      if (departure <= 0) {
        ctx.restore();
        continue;
      }
      const opacity =
        alpha * Math.min(1, departure, (1 - progress) * (far ? 4 : 8));
      const wakeSize = scale * size;
      ctx.translate(x, y);
      ctx.scale(wakeSize, wakeSize);
      // Vertical, broken bands of reflected light under the hull.
      ctx.fillStyle = lights;
      ctx.globalAlpha = opacity * (far ? 0.6 : 0.86);
      for (let i = 0; i < reflection.canvas.height; i += 2) {
        const shift =
          Math.sin(i * 0.58 - time * 2.7) * 1.4 +
          Math.sin(i * 0.18 + time * 1.5);
        ctx.drawImage(
          reflection.canvas,
          0,
          i,
          sw,
          2,
          -57 + shift,
          (sh / 2 - 4 + i) / scale,
          115,
          2 / scale + 0.4,
        );
      }
      for (let i = 0; i < 64; i++) {
        const a = i * 17.89;
        const dx = 41 * Math.sin(a);
        const depth = (i * 23.73) % 48;
        const wave = Math.sin(a * 1.6 + time * 2.9 + depth * 0.5);
        ctx.globalAlpha =
          opacity *
          (1 - depth / 48) *
          (night ? 0.78 : 0.35) *
          (0.63 + 0.37 * wave);
        ctx.fillRect(
          dx + wave * 2,
          15 - dx * slope + depth + wave,
          6 + 2 * wave,
          1.4,
        );
      }
      ctx.fillStyle = wake;
      for (let i = 0; i < 145; i++) {
        const span = (i * 9.47 + time * 19) % 160;
        const x = -40 - span;
        const spread = span * (i % 2 ? 0.088 : -0.055);
        const jitter = Math.sin(i * 8.731 + time * 1.85);
        ctx.globalAlpha =
          opacity * (0.95 - 0.0058 * span) * (0.84 + 0.16 * jitter);
        ctx.fillRect(
          x,
          14 - x * slope + spread + jitter * (1.7 + span * 0.012),
          4.7 + jitter * 3.5,
          1.4 + 0.4 * jitter,
        );
      }
      ctx.globalAlpha = opacity;
      ctx.rotate(0.006 * Math.sin(time * 1.76));
      ctx.drawImage(
        ferry.canvas,
        -sw / (2 * scale),
        -sh / (2 * scale),
        sw / scale,
        sh / scale,
      );
      ctx.restore();
    }
    ctx.restore();
  };
}

export function createRiver(
  image: HTMLImageElement,
  tall: boolean,
  night: boolean,
) {
  const near = ferryLane(image, tall, night, false);
  const far = ferryLane(image, tall, night, true);
  return (ctx: Ctx, time: number) => {
    near(ctx, time);
    far(ctx, time);
  };
}
