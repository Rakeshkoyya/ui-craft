// Scroll-to-pose helpers. Pure functions, no three.js, no DOM writes. Every pose is a new object.
// const pose = createTimeline([{ at: 0, cam: [0, 1, 6], open: 0 }, { at: 1, cam: [2, 0, 3], open: 1 }]);
// pose(0.5) -> { cam: [1, 0.5, 4.5], open: 0.5 }

export const clamp01 = (n) => Math.min(1, Math.max(0, n));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);
/** Progress of `value` through [from, to], eased. For staging parts inside one pose value. */
export const span = (value, from, to) => smooth(clamp01((value - from) / (to - from)));

const mix = (a, b, t) => (Array.isArray(a) ? a.map((n, i) => lerp(n, b[i], t)) : lerp(a, b, t));

/** Stops need ascending `at` and the same keys. Values are numbers or number arrays. */
export function createTimeline(stops, ease = smooth) {
  if (!stops.length) throw new Error('createTimeline: at least one stop is required');
  const keys = Object.keys(stops[0]).filter((key) => key !== 'at');
  stops.forEach((stop, i) => {
    if (i && stop.at <= stops[i - 1].at) throw new Error(`createTimeline: stop ${i} must have a larger "at"`);
    const missing = keys.find((key) => stop[key] === undefined);
    if (missing) throw new Error(`createTimeline: stop ${i} is missing "${missing}"`);
  });
  return (position) => {
    const next = stops.findIndex((stop) => stop.at > position);
    if (next === 0 || stops.length === 1) return pick(stops[0], keys);
    if (next === -1) return pick(stops[stops.length - 1], keys);
    const [a, b] = [stops[next - 1], stops[next]];
    const t = ease((position - a.at) / (b.at - a.at));
    return Object.fromEntries(keys.map((key) => [key, mix(a[key], b[key], t)]));
  };
}

const pick = (stop, keys) => Object.fromEntries(keys.map((key) => [key, stop[key]]));

/** Frame-rate independent follow. Higher lambda = tighter. Works on whole poses. */
export function dampPose(current, target, lambda, dt) {
  const t = 1 - Math.exp(-lambda * dt);
  return Object.fromEntries(Object.keys(target).map((key) => [key, mix(current[key], target[key], t)]));
}

/** True when two poses are visually the same, so an on-demand render loop can sleep. */
export function isSettled(a, b, epsilon = 0.0005) {
  return Object.keys(b).every((key) => [a[key]].flat()
    .every((n, i) => Math.abs(n - [b[key]].flat()[i]) < epsilon));
}

/**
 * Page position in "scenes": 0 when the middle of the viewport is at the first element's middle,
 * 1 at the second's, and so on. Stops keyed this way survive any change of section height.
 */
export function scenePosition(centers, viewportCenter) {
  const next = centers.findIndex((center) => center > viewportCenter);
  if (next === 0) return 0;
  if (next === -1) return centers.length - 1;
  return next - 1 + (viewportCenter - centers[next - 1]) / (centers[next] - centers[next - 1]);
}
