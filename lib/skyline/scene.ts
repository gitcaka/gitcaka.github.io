import { createBreeze } from './breeze';
import { createRiver } from './river';
import { createSky } from './sky';

// Work in the illustration's coordinate system. CSS applies the same crop to
// the transparent canvas and the <picture> behind it, including on rotation.
export function createScene(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  night: boolean,
) {
  const tall = image.naturalHeight > image.naturalWidth;
  canvas.width = tall ? 910 : 1817;
  canvas.height = tall ? 1728 : 866;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  const sky = createSky(image, tall, night);
  const river = createRiver(image, tall, night);
  const breeze = createBreeze(image, tall, night);
  return (seconds: number) => {
    const wind =
      0.83 +
      0.26 * Math.sin(0.73 * seconds) +
      0.15 * Math.cos(1.6 * seconds) +
      0.06 * Math.sin(3.7 * seconds);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    sky(ctx, seconds);
    river(ctx, seconds);
    breeze(ctx, seconds, wind);
  };
}
