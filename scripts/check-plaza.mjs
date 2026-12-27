// Run with Node 22.13+ and --experimental-strip-types.
import { strict as assert } from 'node:assert';
import {
  snap,
  route,
  landmarks,
  distance,
  closest,
  places,
  start,
} from '../components/game/world.ts';
let checks = 0;
for (const id of places) {
  const gate = landmarks[id].pos;
  assert.equal(closest(gate), id);
  assert.ok(route(start, gate).length > 0);
  for (let y = 388; y < 945; y += 25) {
    for (let x = 0; x <= 1672; x += 31) {
      const a = snap({ x, y });
      const path = route(a, gate);
      assert.ok(path.length > 0, JSON.stringify({ a, id }));
      assert.deepEqual(path.at(-1), gate);
      let prev = a;
      for (const next of path) {
        const total = Math.ceil(distance(prev, next) / 5);
        for (let i = 0; i < total; i++) {
          const p = {
            x: prev.x + ((next.x - prev.x) * i) / total,
            y: prev.y + ((next.y - prev.y) * i) / total,
          };
          assert.ok(
            distance(p, snap(p)) < 2,
            JSON.stringify({ a, id, prev, next, p }),
          );
        }
        prev = next;
      }
      checks++;
    }
  }
}
console.log('Verified ' + checks + ' routes to the five destinations.');
