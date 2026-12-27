import type { Heading } from './sprites';

export type Place = 'car' | 'arm' | 'screen' | 'host' | 'park';
export type Trial = 'car' | 'arm' | 'screen';
export type Point = { x: number; y: number };
export const width = 1672,
  height = 941;
export const start = { x: 836, y: 638 };
export const challenges: Trial[] = ['car', 'arm', 'screen'];
export const places: Place[] = [...challenges, 'host', 'park'];

export const landmarks = {
  car: {
    pos: { x: 454, y: 470 },
    zone: [82, 145, 492, 294],
    label: ['路口盲区', 'Blind spot'],
    icon: '01',
    facing: 'up',
  },
  arm: {
    pos: { x: 1344, y: 470 },
    zone: [1190, 145, 422, 294],
    label: ['快递搬运', 'Parcel pickup'],
    icon: '02',
    facing: 'up',
  },
  screen: {
    pos: { x: 1398, y: 513 },
    zone: [1175, 523, 428, 285],
    label: ['接通信号', 'Signal link'],
    icon: '03',
    facing: 'down',
  },
  park: {
    pos: { x: 568, y: 624 },
    zone: [64, 505, 428, 302],
    label: ['江边小亭', 'Pavilion'],
    icon: '♥',
    facing: 'left',
  },
  host: {
    pos: { x: 836, y: 505 },
    zone: [775, 294, 121, 138],
    label: ['曹武康', 'Wukang'],
    icon: '…',
    facing: 'up',
  },
} as const;

export const projects = {
  car: {
    image: 'carla.webp',
    code: 'CARLA',
    badge: ['共享视野', 'Shared vision'],
    title: ['让两辆车共享视野', 'Two cars, one junction'],
    note: [
      '前车挡住了行人，你借了另一辆车的视野。在 CARLA 里，我也让两辆车交换观察结果，再回放同一个路口，看它们什么时候开始减速。',
      'You spotted the pedestrian through another car’s eyes. In CARLA, I replay a junction and compare when the cars slow down with and without shared observations.',
    ],
    href: '/projects/multimodal-cooperative-driving/',
  },
  arm: {
    image: 'robot.webp',
    code: 'ROS',
    badge: ['精准抓取', 'Steady grip'],
    title: ['教机械臂取快递', 'A parcel pickup robot'],
    note: [
      '你刚才移动了吸盘。真机上，我先用相机找到包裹，再把图像中的位置换成机械臂能到达的抓取点，最后把快递送进后备箱。',
      'You lined up the gripper. On the real robot, I locate the parcel with a camera, convert image coordinates to a reachable grasp point and deliver it to the trunk.',
    ],
    href: '/projects/ros-mobile-manipulator-logistics/',
  },
  screen: {
    image: 'stream.png',
    code: 'WEB',
    badge: ['信号在线', 'Signal live'],
    title: ['把相机画面搬进网页', 'From camera to browser'],
    note: [
      '屏幕亮了！我的「视界流」把摄像头、视频流和检测结果接到同一个工作台。这样调试时，我就能一边看原画面，一边检查模型看到了什么。',
      'Signal restored! I built Vision Stream to put video feeds and detections on one screen, so I can compare what the camera sees with what the model finds.',
    ],
    href: '#stream-studio',
  },
} as const;
export function isTrial(id: string): id is Trial {
  return id === 'car' || id === 'arm' || id === 'screen';
}
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.y - b.y);
export const heading = (x: number, y: number): Heading =>
  Math.abs(x) > Math.abs(y)
    ? x > 0
      ? 'right'
      : 'left'
    : y > 0
      ? 'down'
      : 'up';
export function closest(p: Point): Place | null {
  // The upper and lower shops have neighboring doors; keep the midline neutral.
  if (p.x < 538 && p.x > 94 && p.y < 486) return 'car';
  if (p.x < 628 && p.y > 544) return 'park';
  if (p.x > 1190 && p.y < 487) return 'arm';
  if (p.x > 1190 && p.y > 498) return 'screen';
  if (distance(p, landmarks.host.pos) < 131) return 'host';
  return null;
}

// Rectangles describe where the cat's feet can land. Corridors overlap at
// the crossroads, leaving clearance for the railings and the two stalls.
const lanes = [
  [376, 452, 1594, 484],
  [552, 452, 1115, 800],
  [615, 786, 1057, 852],
  [620, 416, 754, 489],
  [922, 416, 1110, 489],
  [1104, 458, 1574, 513],
] as const;
function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(v, hi));
}
export function snap(p: Point) {
  let best = p,
    d = Infinity;
  for (const [left, top, right, bottom] of lanes) {
    const q = { x: clamp(p.x, left, right), y: clamp(p.y, top, bottom) };
    const delta = distance(q, p);
    if (delta < d) {
      best = q;
      d = delta;
    }
  }
  return best;
}

function clear(a: Point, b: Point) {
  const steps = Math.max(1, Math.ceil(distance(a, b) / 8));
  for (let i = 1; i < steps; i++) {
    const p = {
      x: a.x + ((b.x - a.x) * i) / steps,
      y: a.y + ((b.y - a.y) * i) / steps,
    };
    if (distance(snap(p), p) > 0.01) return false;
  }
  return true;
}
// Shortest visible path through the corners of the walkable sections.
const corners = [
  { x: 554, y: 482 },
  { x: 1113, y: 482 },
  { x: 554, y: 454 },
  { x: 1113, y: 454 },
  { x: 618, y: 798 },
  { x: 1054, y: 798 },
  { x: 752, y: 455 },
  { x: 924, y: 455 },
  { x: 1107, y: 511 },
];
const edges = corners.map((a) => corners.map((b) => clear(a, b)));
export function route(a: Point, to: Point): Point[] {
  const b = snap(to);
  if (clear(a, b)) return [b];
  const nodes = [...corners, a, b];
  const open = new Set(nodes.map((_, i) => i)),
    costs = nodes.map((n) => (n === a ? 0 : Infinity)),
    prev = nodes.map(() => -1);
  const end = nodes.length - 1;
  while (open.size) {
    let at = -1;
    for (const i of open) if (at < 0 || costs[i] < costs[at]) at = i;
    if (at === end || !Number.isFinite(costs[at])) break;
    open.delete(at);
    for (const j of open) {
      const d = costs[at] + distance(nodes[at], nodes[j]);
      if (d >= costs[j]) continue;
      if (!(edges[at]?.[j] ?? clear(nodes[at], nodes[j]))) continue;
      costs[j] = d;
      prev[j] = at;
    }
  }
  const result = [];
  for (let i = end; prev[i] !== -1; i = prev[i]) result.unshift(nodes[i]);
  return result;
}
