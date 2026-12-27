// One lantern, one camera, one clock. Scroll sets the time of day and the pose; the lamp sets the
// light, in the 3D scene and on the page's own type.
import * as THREE from 'three';
import { createStage, createStudio, toScreen } from '../../skills/ui-craft/assets/three/stage.js';
import { createTimeline, dampPose, isSettled, scenePosition, span } from '../../skills/ui-craft/assets/three/timeline.js';
import { createBeam } from './beam.js';
import { createLantern } from './lantern.js';
import { DEFAULT_SIGNAL, SIGNALS, isLit, renderSignals } from './signals.js';

const FOLLOW = 7;
const TURN_SPEED = 0.9;
const SOFTBOXES = [
  { at: [-5, 2, 3], size: [0.9, 7], power: 12 },
  { at: [5, 1, 1.5], size: [2.4, 6], power: 4.5, color: '#cfe6f5' },
  { at: [0, 6, 1], size: [6, 2.5], power: 5 },
  { at: [2, -1, -5], size: [8, 1], power: 3, color: '#ffc9a0' },
];
// at = scene index: hero, parts, lens, night, signals, dawn. shift moves the subject in the frame.
const WIDE = [
  { at: 0, dist: 8.6, height: 0.5, look: 0.13, shift: 0, tilt: -0.1, open: 0, lamp: 0, studio: 1 },
  { at: 0.55, dist: 9.4, height: 1, look: 0.3, shift: 0.05, tilt: 0, open: 0.1, lamp: 0, studio: 1 },
  { at: 1, dist: 15.4, height: 1.5, look: 0.5, shift: 0.14, tilt: 0, open: 1, lamp: 0, studio: 1 },
  { at: 1.3, dist: 15.4, height: 1.5, look: 0.5, shift: 0.14, tilt: 0, open: 1, lamp: 0, studio: 1 },
  { at: 2, dist: 3.5, height: 1.05, look: 0.68, shift: 0.24, tilt: 0.06, open: 0, lamp: 0.55, studio: 0.7 },
  { at: 2.6, dist: 10.5, height: 0.7, look: 0.45, shift: 0.31, tilt: 0, open: 0, lamp: 1, studio: 0.16 },
  { at: 3.4, dist: 10.5, height: 0.7, look: 0.45, shift: 0.31, tilt: 0, open: 0, lamp: 1, studio: 0.16 },
  { at: 4, dist: 7.6, height: 0.2, look: 0.25, shift: -0.26, tilt: -0.05, open: 0, lamp: 1, studio: 0.2 },
  { at: 5, dist: 9.6, height: 0.9, look: 0.42, shift: 0.29, tilt: 0.12, open: 0, lamp: 0.35, studio: 0.85 },
];
// Phones stack: the lantern takes the upper part of the frame, the words take the rest.
const NARROW_CHANGES = [
  { dist: 15.3, look: -0.8 }, { dist: 15.3, look: -0.6, shift: 0 },
  { dist: 19.5, shift: -0.2, look: 1.35 }, { dist: 19.5, shift: -0.2, look: 1.35 },
  { dist: 6, shift: 0, look: 0.08 }, { dist: 19.5, shift: 0, look: -1.4 }, { dist: 19.5, shift: 0, look: -1.4 },
  { dist: 22, shift: 0, look: -2.1 }, { dist: 24, shift: 0.2, look: 0.45 },
];
const NARROW = WIDE.map((stop, i) => ({ ...stop, ...NARROW_CHANGES[i] }));

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const scenes = [...document.querySelectorAll('[data-scene]')];
const labels = [...document.querySelectorAll('[data-part]')];
const lantern = createLantern();
const beam = createBeam();
const poses = { wide: createTimeline(WIDE), narrow: createTimeline(NARROW) };

let signal = SIGNALS[DEFAULT_SIGNAL];
let signalStart = 0;
let centers = [];
let size = { width: innerWidth, height: innerHeight };
let pose = null;
let level = 0;

const measure = () => {
  centers = scenes.map((scene) => scene.offsetTop + scene.offsetHeight / 2);
};
const position = () => scenePosition(centers, scrollY + innerHeight / 2);
const targetPose = (at) => (size.width < 768 ? poses.narrow : poses.wide)(at);

const setSky = (at) => {
  root.style.setProperty('--dusk', span(at, 1.35, 1.7));
  root.style.setProperty('--night', span(at, 2.25, 2.6));
  root.style.setProperty('--dawn', span(at, 4.4, 4.7));
  root.style.setProperty('--bar', at > 1.5 && at < 4.55 ? 'var(--foam)' : 'var(--ink)');
};

const placeCamera = (camera, { dist, height, look, shift, tilt }) => {
  camera.position.set(0, height, dist);
  camera.lookAt(0, look, 0);
  camera.setViewOffset(size.width, size.height, -shift * size.width, 0, size.width, size.height);
  lantern.root.rotation.z = tilt;
};

const placeLabels = (camera, open) => {
  const shown = span(open, 0.7, 1);
  labels.forEach((label) => {
    const spot = toScreen(THREE, [0, lantern.parts[label.dataset.part].position.y, 0], camera, size);
    const edge = toScreen(THREE, [0.95, 0, 0], camera, size).x - toScreen(THREE, [0, 0, 0], camera, size).x;
    const gap = size.width < 768 ? 26 : Math.min(size.width * 0.05, 80) + 24;
    label.style.setProperty('--shown', shown);
    label.style.setProperty('--x', `${spot.x + edge + gap}px`);
    label.style.setProperty('--y', `${spot.y}px`);
  });
};

const lampLevel = (at, time) => {
  const isSignalling = at > 3.6 && at < 4.5 && !reduced.matches;
  return isSignalling && !isLit(signal, time - signalStart) ? 0.04 : 1;
};

const lightPage = (at, angle) => {
  const isNight = span(at, 2.4, 2.7) * (1 - span(at, 3.5, 3.8));
  root.style.setProperty('--beam-x', `${50 + Math.sin(angle) * 62}%`);
  root.style.setProperty('--beam', isNight);
  return isNight;
};

const onFrame = ({ time, dt }) => {
  const at = position();
  const target = targetPose(at);
  pose = pose && !reduced.matches ? dampPose(pose, target, FOLLOW, dt) : target;
  level = dampPose({ level }, { level: lampLevel(at, time) }, 14, dt).level;
  const angle = reduced.matches ? 0.6 : time * TURN_SPEED;
  const isNight = lightPage(at, angle);

  lantern.setOpen(pose.open);
  lantern.setLight(pose.lamp * level);
  lantern.turn(angle);
  stage.scene.environmentIntensity = pose.studio;
  beam.set(angle, isNight * 0.85);
  beam.root.rotation.z = pose.tilt;
  lantern.root.rotation.y = at * 0.5;
  placeCamera(stage.camera, pose);
  stage.camera.updateMatrixWorld();
  placeLabels(stage.camera, pose.open);
  setSky(at);
  return !reduced.matches && (pose.lamp > 0.01 || !isSettled(pose, target));
};

renderSignals(document.querySelector('.signals__list'), (picked) => {
  signal = picked;
  signalStart = performance.now() / 1000;
  stage?.invalidate();
});

const stage = createStage(document.querySelector('.lantern'), {
  THREE, fov: 26, exposure: 0.95, onFrame,
  onResize: ({ width, height }) => { size = { width, height }; measure(); },
});

measure();
if (stage) {
  root.classList.add('live');
  stage.scene.environment = createStudio(THREE, stage.renderer, SOFTBOXES);
  stage.scene.add(lantern.root, beam.root);
  addEventListener('scroll', stage.invalidate, { passive: true });
  reduced.addEventListener('change', stage.invalidate);
  document.fonts.ready.then(() => { measure(); stage.invalidate(); });
}

document.querySelector('.reserve').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = event.target.elements.email;
  const note = event.target.querySelector('[role="status"]');
  const isValid = input.checkValidity();
  input.setAttribute('aria-invalid', String(!isValid));
  note.textContent = isValid ? 'This is a demo, so nothing was sent. The lantern thanks you anyway.' : 'That email address is missing something. Try name@example.com.';
  if (!isValid) input.focus();
});
