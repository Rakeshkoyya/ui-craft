// A product-photography stage for three.js: transparent canvas, filmic output, softbox lighting,
// and a render loop that sleeps when nothing changes. THREE is passed in, never imported, so the
// same file works from npm, a CDN import map, or a React Three Fiber project.
//
// const stage = createStage(canvas, { THREE, fov: 28, onFrame: ({ time, dt }) => stillMoving });
// if (stage) document.documentElement.classList.add('live'); // CSS shows the fallback until then
// stage.scene.environment = createStudio(THREE, stage.renderer, SOFTBOXES);
// stage.invalidate(); // call after scroll, pointer, or state changes

const MAX_DT = 0.05;

/** Returns null when WebGL is unavailable. onFrame returns true to keep the loop awake. */
export function createStage(canvas, { THREE, fov = 28, maxDpr = 2, exposure = 1, onFrame, onResize }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (error) {
    console.warn('3D stage unavailable, using the fallback.', error);
    return null;
  }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 100);

  let frame = 0;
  let last = 0;
  let inView = true;
  const canRun = () => inView && !document.hidden;

  const tick = (now) => {
    frame = 0;
    const dt = last ? Math.min((now - last) / 1000, MAX_DT) : 1 / 60;
    last = now;
    const moving = onFrame?.({ time: now / 1000, dt });
    renderer.render(scene, camera);
    if (moving) invalidate();
    else last = 0;
  };
  function invalidate() {
    if (!frame && canRun()) frame = requestAnimationFrame(tick);
  }
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxDpr));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    onResize?.({ width, height, camera });
    invalidate();
  };

  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const views = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; invalidate(); });
  views.observe(canvas);
  document.addEventListener('visibilitychange', invalidate);

  const dispose = () => {
    cancelAnimationFrame(frame);
    sizes.disconnect();
    views.disconnect();
    document.removeEventListener('visibilitychange', invalidate);
    scene.traverse((object) => {
      object.geometry?.dispose();
      [object.material].flat().forEach((material) => material?.dispose());
    });
    scene.environment?.dispose();
    renderer.dispose();
  };
  return { scene, camera, renderer, invalidate, dispose };
}

/**
 * Lights the scene like a product shoot: bright rectangles in a dark room, seen as reflections.
 * boxes: [{ at: [x, y, z], size: [w, h], power, color }]. Long thin boxes draw the crisp edge
 * highlights that make metal and glass read as expensive.
 */
export function createStudio(THREE, renderer, boxes, { ambient = '#20242a', blur = 0.02 } = {}) {
  const room = new THREE.Scene();
  room.background = new THREE.Color(ambient);
  boxes.forEach(({ at, size, power = 5, color = '#ffffff' }) => {
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide });
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(...size), material);
    panel.position.set(...at);
    panel.lookAt(0, 0, 0);
    room.add(panel);
  });
  const generator = new THREE.PMREMGenerator(renderer);
  const { texture } = generator.fromScene(room, blur);
  generator.dispose();
  room.traverse((object) => { object.geometry?.dispose(); object.material?.dispose(); });
  return texture;
}

/**
 * Revolves a profile of [radius, y] points, listed bottom to top, with hard edges between
 * segments. THREE.LatheGeometry smooths corners away, which is what makes turned parts look
 * like melted plastic.
 */
export function crispLathe(THREE, profile, segments = 96) {
  const position = [];
  const normal = [];
  const index = [];
  profile.slice(1).forEach(([r1, y1], i) => {
    const [r0, y0] = profile[i];
    const length = Math.hypot(r1 - r0, y1 - y0) || 1;
    const [outward, upward] = [(y1 - y0) / length, (r0 - r1) / length];
    const start = position.length / 3;
    for (let s = 0; s <= segments; s += 1) {
      const angle = (s / segments) * Math.PI * 2;
      const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
      position.push(r0 * sin, y0, r0 * cos, r1 * sin, y1, r1 * cos);
      normal.push(outward * sin, upward, outward * cos, outward * sin, upward, outward * cos);
      if (s === segments) continue;
      const a = start + s * 2;
      index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  geometry.setIndex(index);
  return geometry;
}

/** Projects a world point to canvas pixels, for HTML labels pinned to a 3D part. */
export function toScreen(THREE, point, camera, { width, height }) {
  const projected = new THREE.Vector3(...point).project(camera);
  return { x: (projected.x + 1) / 2 * width, y: (1 - projected.y) / 2 * height, visible: projected.z < 1 };
}
