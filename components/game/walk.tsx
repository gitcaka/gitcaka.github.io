'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  closest,
  distance,
  heading,
  landmarks,
  route,
  snap,
  start,
  width,
  height,
  type Place,
  type Point,
} from './world';
import type { Heading } from './sprites';

const keys: Record<string, Heading> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyW: 'up',
  KeyS: 'down',
  KeyA: 'left',
  KeyD: 'right',
};
const speed = 382;

export function useWalk(
  active: boolean,
  initial: Place | null,
  onArrive: (place: Place) => void,
) {
  const player = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const point = useRef<Point>(start);
  const held = useRef(new Map<string, Heading>());
  const taps = useRef(new Map<string, { dir: Heading; until: number }>());
  const itinerary = useRef<Point[]>([]);
  const destination = useRef<Place | null>(null);
  const [near, setNear] = useState<Place | null>(null);
  const [facing, setFacing] = useState<Heading>('down');
  const [walking, setWalking] = useState(false);
  const [aim, setAim] = useState<Point | null>(null);
  const [target, setTarget] = useState<Place | null>(null);
  const [moved, setMoved] = useState(false);

  const place = useCallback((p: Point) => {
    point.current = p;
    const el = player.current,
      world = scene.current,
      frame = viewport.current;
    if (!el || !world || !frame) return;
    el.style.left = (p.x / width) * 100 + '%';
    el.style.top = (p.y / height) * 100 + '%';
    const excess = world.offsetWidth - frame.clientWidth;
    const scroll =
      excess > 0
        ? Math.max(
            0,
            Math.min(
              excess,
              (p.x / width) * world.offsetWidth - frame.clientWidth / 2,
            ),
          )
        : excess / 2;
    world.style.transform = 'translateX(' + -Math.round(scroll) + 'px)';
    world.dataset.view =
      (scroll > world.offsetWidth * 0.16 ? 'west-' : '') +
      (excess - scroll > world.offsetWidth * 0.13 ? 'east' : '');
    setNear(closest(p));
  }, []);

  const stop = useCallback(() => {
    taps.current.clear();
    held.current.clear();
    itinerary.current = [];
    destination.current = null;
    setWalking(false);
    setAim(null);
    setTarget(null);
  }, []);
  const go = useCallback((to: Point, goal: Place | null = null) => {
    taps.current.clear();
    held.current.clear();
    const path = route(point.current, to);
    if (!path.length) return;
    itinerary.current = path;
    destination.current = goal;
    setAim(path[path.length - 1]);
    setTarget(goal);
    setMoved(true);
  }, []);
  const visit = useCallback(
    (id: Place) => {
      go(landmarks[id].pos, id);
    },
    [go],
  );
  const push = useCallback((key: string, dir: Heading) => {
    itinerary.current = [];
    destination.current = null;
    setAim(null);
    setTarget(null);
    setMoved(true);
    held.current.set(key, dir);
    taps.current.set(key, { dir, until: performance.now() + 105 });
  }, []);
  function press(id: number, dir: Heading) {
    push('tap' + id, dir);
  }
  function release(id: number) {
    held.current.delete('tap' + id);
  }
  const interact = useCallback(() => {
    const id = closest(point.current);
    if (id) {
      stop();
      setFacing(landmarks[id].facing);
      onArrive(id);
    }
  }, [stop, onArrive]);

  useEffect(() => {
    const frame = viewport.current;
    if (!frame) return;
    const update = () => place(point.current);
    const resize = new ResizeObserver(update);
    resize.observe(frame);
    resize.observe(scene.current!);
    update();
    return () => resize.disconnect();
  }, [place]);

  useEffect(() => {
    if (initial) visit(initial);
  }, [initial, visit]);

  useEffect(() => {
    if (!active) return;
    const keyboard = held.current,
      pending = taps.current;
    const down = (e: KeyboardEvent) => {
      if (e.altKey || e.metaKey || e.ctrlKey || e.defaultPrevented) return;
      const key = e.code;
      if (keys[key]) {
        e.preventDefault();
        if (!e.repeat) {
          push(key, keys[key]);
          viewport.current?.focus({ preventScroll: true });
        }
      } else if (
        key === 'KeyE' ||
        ((key === 'Space' || key === 'Enter') && e.target === viewport.current)
      ) {
        e.preventDefault();
        if (!e.repeat) interact();
      }
    };
    const up = (e: KeyboardEvent) => held.current.delete(e.code);
    let last = 0,
      frame = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.055, (now - (last || now)) / 1000);
      last = now;
      const directions = new Set(keyboard.values());
      for (const [id, press] of pending) {
        if (now >= press.until) pending.delete(id);
        else if (!keyboard.size) directions.add(press.dir);
      }
      const dx =
        Number(directions.has('right')) - Number(directions.has('left'));
      const dy = Number(directions.has('down')) - Number(directions.has('up'));
      const origin = point.current,
        path = itinerary.current;
      let p = origin;
      if (dx || dy) {
        const step = (speed * dt) / Math.hypot(dx, dy);
        // Resolve axes independently so holding a diagonal slides along walls.
        p = snap({ x: origin.x + dx * step, y: origin.y });
        p = snap({ x: p.x, y: origin.y + dy * step });
        setFacing(heading(dx, dy));
      } else if (path.length) {
        const next = path[0],
          d = distance(origin, next),
          stride = dt * 620;
        if (d > 1) setFacing(heading(next.x - origin.x, next.y - origin.y));
        if (d <= stride + 0.2) {
          p = next;
          path.shift();
          if (!path.length) {
            place(p);
            const id = destination.current;
            stop();
            if (id) {
              setFacing(landmarks[id].facing);
              onArrive(id);
              return;
            }
          }
        } else
          p = {
            x: origin.x + ((next.x - origin.x) * stride) / d,
            y: origin.y + ((next.y - origin.y) * stride) / d,
          };
      }
      if (p !== origin) place(p);
      setWalking(distance(p, origin) > 0.05);
      frame = requestAnimationFrame(tick);
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', stop);
    document.addEventListener('visibilitychange', stop);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', stop);
      document.removeEventListener('visibilitychange', stop);
      keyboard.clear();
      pending.clear();
    };
  }, [active, interact, onArrive, place, push, stop]);

  return {
    player,
    viewport,
    scene,
    near,
    facing,
    walking,
    target,
    aim,
    go,
    visit,
    press,
    release,
    stop,
    interact,
    moved,
  };
}
