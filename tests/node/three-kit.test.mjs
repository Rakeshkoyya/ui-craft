// The 3D kit's pure parts: scroll timelines and the hard-edged lathe.
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createTimeline, dampPose, isSettled, scenePosition, span,
} from '../../skills/ui-craft/assets/three/timeline.js';
import { crispLathe } from '../../skills/ui-craft/assets/three/stage.js';

const STOPS = [{ at: 0, cam: [0, 0, 6], open: 0 }, { at: 1, cam: [2, 0, 4], open: 1 }];

test('timeline interpolates numbers and vectors, and holds at both ends', () => {
  const pose = createTimeline(STOPS);
  assert.deepEqual(pose(0.5), { cam: [1, 0, 5], open: 0.5 });
  assert.deepEqual(pose(-1), { cam: [0, 0, 6], open: 0 });
  assert.deepEqual(pose(9), { cam: [2, 0, 4], open: 1 });
  assert.equal(STOPS[0].open, 0);
});

test('timeline rejects unordered stops and missing keys', () => {
  assert.throws(() => createTimeline([STOPS[1], STOPS[0]]), /larger "at"/);
  assert.throws(() => createTimeline([STOPS[0], { at: 1, open: 1 }]), /missing "cam"/);
  assert.throws(() => createTimeline([]), /at least one/);
});

test('damping converges at the same rate at 30 and 120 fps, then settles', () => {
  const run = (fps) => Array.from({ length: fps })
    .reduce((pose) => dampPose(pose, { open: 1 }, 6, 1 / fps), { open: 0 });
  assert.ok(Math.abs(run(30).open - run(120).open) < 1e-9);
  assert.equal(isSettled(run(30), { open: 1 }), false);
  assert.equal(isSettled({ cam: [1, 2] }, { cam: [1, 2.0001] }), true);
});

test('scene position counts sections, not pixels', () => {
  const centers = [400, 1400, 3400];
  assert.equal(scenePosition(centers, 0), 0);
  assert.equal(scenePosition(centers, 900), 0.5);
  assert.equal(scenePosition(centers, 2400), 1.5);
  assert.equal(scenePosition(centers, 9999), 2);
});

test('span eases inside its window only', () => {
  assert.deepEqual([span(0.1, 0.2, 0.4), span(0.9, 0.2, 0.4)], [0, 1]);
});

test('crispLathe gives each profile segment its own outward normals', () => {
  class BufferGeometry {
    constructor() { this.attributes = {}; }
    setAttribute(name, value) { this.attributes[name] = value; }
    setIndex(value) { this.index = value; }
  }
  class Float32BufferAttribute { constructor(array, size) { Object.assign(this, { array, size }); } }
  const geometry = crispLathe({ BufferGeometry, Float32BufferAttribute }, [[1, 0], [1, 1], [0, 1]], 4);
  const normals = geometry.attributes.normal.array;
  assert.deepEqual(normals.slice(0, 3), [0, 0, 1]);      // wall faces out
  assert.deepEqual(normals.slice(30, 33), [0, 1, 0]);    // cap faces up
  assert.equal(geometry.index.length, 2 * 4 * 6);
});
