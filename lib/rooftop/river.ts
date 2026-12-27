type Pen = CanvasRenderingContext2D;

// All coordinates follow the 1672 × 941 sunset illustration. The foreground
// bank masks the ferry as it rounds the bend behind the houses on the right.
const bank =
  'L671 701H654V711H646V725H631V736H625V745H606V755H597V766H584V777L650 787V849H585V859H538V885H493V889H437V882H378V862H336V866H303V857L262 834L204 841V827L142 805L65 799V788H0';
function layer(width: number, height: number) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  return c.getContext('2d')!;
}

// Paint a small patch of open water under the original ferry. Colors are
// sampled by eye from the river at the same depths, away from its wake.
function openWater() {
  const x = 268,
    y = 705,
    w = 264,
    h = 145;
  const patch = layer(w, h);
  const mask = new Path2D(
    'M396 755L402 748V728L448 711L477 717L506 733L517 753L498 777L485 805L456 841L426 831L409 777L288 798L348 768L402 764Z',
  );
  patch.translate(-x, -y);
  patch.shadowColor = '#000';
  patch.shadowBlur = 10;
  patch.fill(mask);
  patch.fill(mask);
  patch.globalCompositeOperation = 'source-in';
  patch.shadowBlur = 0;
  patch.shadowColor = 'transparent';
  const bands = patch.createLinearGradient(0, 705, 0, 850);
  bands.addColorStop(0, '#b0549d');
  bands.addColorStop(0.23, '#944897');
  bands.addColorStop(0.46, '#7f4396');
  bands.addColorStop(0.74, '#824395');
  bands.addColorStop(1, '#95428f');
  patch.fillStyle = bands;
  patch.fillRect(x, y, w, h);
  patch.globalCompositeOperation = 'source-atop';
  const light = patch.createLinearGradient(384, 0, 526, 0);
  light.addColorStop(0, '#f0528000');
  light.addColorStop(0.56, '#f0528028');
  light.addColorStop(1, '#ff655f87');
  patch.fillStyle = light;
  patch.fillRect(x, y, w, h);
  for (let i = 0; i < 460; i++) {
    patch.fillStyle = i % 3 === 0 ? '#522670' : '#ff607c';
    patch.globalAlpha = i % 11 === 0 ? 0.45 : 0.12;
    patch.fillRect(
      x + round((i * 77.24) % w),
      y + round((i * 51.79) % h),
      4 + (i % 19),
      1 + (i % 2),
    );
  }
  return { canvas: patch.canvas, x, y };
}

const palette = ['#ff837e', '#ffe483', '#fff8ac', '#ee6695', '#6d3e82'];
const round = Math.round;

export function createLightsOnRiver(image: HTMLImageElement, night: boolean) {
  const channel = new Path2D(
    'M0 780L266 745L384 725V707H545V711H601V704H667 ' + bank + 'Z',
  );
  const sailing = new Path2D(
    'M0 640H602L614 659L653 669L660 683L674 684 ' + bank + 'Z',
  );
  const hull = new Path2D(
    'M407 758L414 755V745H412L414 742H420V738H418V734L430 732V725H434V730H450L455 716H457L461 729H477L479 725L481 727V736L489 734V747L499 744L501 750L496 758L457 766L437 768H413Z',
  );

  const water = openWater();
  const boat = layer(100, 58);
  const reflection = boat.createRadialGradient(0, 16, 1, 0, 15, 38);
  reflection.addColorStop(0, '#ffb425a8');
  reflection.addColorStop(1, '#ff603100');
  boat.translate(-404, -714);
  boat.clip(hull);
  boat.drawImage(image, 0, 0, 1672, 941);
  // Static seed positions keep each glint continuous from frame to frame.
  const glints = Array.from({ length: 680 }, (_, i) => {
    const golden = i < 310;
    const y = 698 + ((i * 43.845) % 200);
    const x = golden ? 508 + ((i * 73.37) % 113) : (i * 87.53) % 660;
    const tone = golden ? i % 5 : i % 4 === 1 ? 4 : i % 3 === 0 ? 0 : 3;
    return {
      x,
      y,
      ink: palette[tone],
      phase: i * 8.46,
      speed: 1.1 + (i % 7) * 0.43,
      alpha: golden ? 0.8 : 0.53,
    };
  });
  return (ctx: Pen, t: number) => {
    ctx.save();
    ctx.clip(channel);
    ctx.drawImage(water.canvas, water.x, water.y);
    for (const p of glints) {
      const crest = 0.5 + 0.5 * Math.sin(p.phase + p.speed * t);
      ctx.globalAlpha = p.alpha * crest;
      ctx.fillStyle = p.ink;
      ctx.fillRect(
        round(p.x + 5 * Math.sin(t + p.phase)),
        round(p.y),
        2 + round(crest * 9),
        2,
      );
    }
    ctx.restore();
    // The bow heads upstream. The lit silhouette vanishes behind the hillside
    // just before the next crossing enters at the opposite edge of the scene.
    const x = ((t * 9 + 525) % 777) - 71;
    const visibility = Math.min(1, (706 - x) / 55);
    const y = round(
      766 - (x - 454) * (x > 454 ? 0.112 : 0.05) + Math.sin(t * 2.5) * 0.72,
    );
    const scale = 1 - (x - 454) * 0.00054;
    ctx.save();
    ctx.clip(sailing);
    ctx.translate(round(x), y);
    ctx.scale(scale, scale);
    ctx.imageSmoothingEnabled = false;
    // Stagger the breaks in the reflections from the cabin windows.
    ctx.save();
    ctx.scale(1, -1);
    for (let i = 0; i < 40; i++) {
      const ripple = i * 0.59 + t * 2.65;
      ctx.globalAlpha =
        visibility *
        (1 - i / 40) *
        (0.43 + 0.18 * Math.sin(ripple)) *
        (night ? 1 : 0.94);
      ctx.drawImage(
        boat.canvas,
        0,
        52 - i,
        100,
        2,
        round(-50 + Math.sin(ripple) * 6),
        -i * 2 - 4,
        100,
        i % 4 === 0 ? 1 : 2,
      );
    }
    ctx.restore();
    ctx.globalAlpha = visibility;
    ctx.fillStyle = reflection;
    ctx.fillRect(-38, 0, 76, 55);
    ctx.fillStyle = night ? '#fff8ad' : '#ffbd65';
    for (let i = 0; i < 138; i++) {
      const z = (i * 27.32) % 68;
      const a = i * 4.7 + t * 2.38;
      ctx.globalAlpha = visibility * (1 - z / 68) * (0.66 + 0.34 * Math.sin(a));
      ctx.fillRect(
        round(((i * 11.23) % 76) - 38 + Math.sin(a) * 3),
        round(z + 3),
        round(6 + Math.cos(a) * 5),
        2,
      );
    }
    // Small broken foam streaks diverge behind the stern.
    for (let i = 0; i < 93; i++) {
      const d = (i * 21.13 + t * 21) % 147;
      ctx.globalAlpha =
        visibility * (1 - d / 147) * (0.66 + 0.32 * Math.cos(i * 7 + t * 2));
      ctx.fillStyle = i % 3 === 0 ? '#fff8ce' : '#ffac77';
      ctx.fillRect(
        -round(43 + d),
        round(d * (i % 2 ? 0.14 : 0.028) + Math.sin(i * 13.2) * 2),
        3 + (i % 8),
        2,
      );
    }
    ctx.globalAlpha = visibility;
    ctx.drawImage(boat.canvas, -50, -52);
    ctx.fillStyle = '#fff';
    ctx.globalAlpha = visibility * Math.pow(Math.max(0, Math.sin(t * 2.94)), 7);
    ctx.fillRect(1, -50, 2, 3);
    ctx.restore();
  };
}
