# 3D from code

You don't need a supplied model to put a believable object on a page. Most products are turned,
extruded or bevelled shapes under good light. This file is how to model, light, stage and ship one.
Kit: `assets/three/stage.js` and `assets/three/timeline.js`. Worked example: `examples/fyr/`.

Use 3D when the idea has an object, a mechanism, a material or a space in it. Don't use it for
abstract blobs and floating shapes: those are decoration that costs a megabyte.

## 1. Modelling

Look at the real thing in your mind and list its **parts**, as if ordering them from a workshop. Build
each as its own group with its own origin, so that it can be exploded, highlighted or labelled.

| Shape in the world | Build with |
|---|---|
| Anything turned: bottles, lamps, knobs, wheels, cups | `crispLathe` with a `[radius, y]` profile |
| Smooth turned curves (domes, bowls) | The same, with 24–40 points sampled along the curve |
| Cases, phones, boxes, keys | `RoundedBoxGeometry`, or `ExtrudeGeometry` with a bevel |
| Plates, logos, letters, cut sheet | `Shape` + `ExtrudeGeometry` (`bevelSegments` ≥ 3) |
| Cables, handles, bent wire | `TubeGeometry` along a `CatmullRomCurve3` |
| Hundreds of the same thing | `InstancedMesh` |
| Cloth, terrain, liquid | A dense plane or sphere moved in a vertex shader |

What makes a model convincing:

- **Every edge has a bevel or a lip.** Real edges catch a line of light. A raw cylinder is the
  quickest way to look computer-generated.
- **Seams and joints.** A thin ring in another material where two parts meet, a dark gap under a
  lid, a foot at the base.
- **True proportions.** Choose a unit (1 = 10 cm) and model to it.
- **Enough segments** on silhouettes: 96+ around large turned parts.
- **Two or three materials**, contrasting in roughness: painted, metal, glass.

If the brand supplies a GLB, load it with `GLTFLoader` (Draco or Meshopt compressed, under
~3 MB), and use the same lighting and staging.

## 2. Light

Light is most of the quality. Objects look like plastic toys under a directional light and an
ambient light; they look photographed when they **reflect softboxes**.

- Build the environment with `createStudio(THREE, renderer, boxes)`: a dark room and three to five
  bright rectangles. One long thin strip to the side draws the crisp highlight; one broad soft
  panel opposite fills; one overhead; one coloured low behind for the rim.
- Tone-map (`ACESFilmicToneMapping`, set by `createStage`), then adjust exposure and box power until
  whites keep their detail.
- `scene.environmentIntensity` is a dimmer. Lower it for night and let a light inside the scene
  take over.
- **Match the page.** The sky colour behind the canvas should appear in the softboxes, and the warm
  side of the object should face the warm side of the page.
- Ground it: a soft contact shadow, a horizon, or a surface. Floating needs a reason.

## 3. Material

| Material | Settings to start from |
|---|---|
| Enamel, car paint, glazed ceramic | `MeshPhysicalMaterial`, roughness 0.35–0.45, clearcoat 0.8–1, clearcoatRoughness 0.1 |
| Polished metal | metalness 1, roughness 0.15–0.3, a true metal colour (brass `#d2a35a`, steel `#c9ccd0`) |
| Anodised aluminium | metalness 1, roughness 0.45–0.6, tinted |
| Cheap, fast glass | transparent, opacity 0.2–0.35, roughness 0.03, `envMapIntensity` 2+, `depthWrite: false` |
| Real refraction | `transmission: 1`, thickness, ior 1.5. Costs an extra scene pass; it can't refract HTML behind the canvas |
| Paper, felt, stone, rubber | roughness 0.85–1, `sheen` for cloth, a small procedural bump |
| Something that glows | `emissive`, plus an additive halo sprite and a `PointLight` so that its neighbours receive it |

Avoid full-screen bloom over a transparent canvas: it needs an opaque background, and usually
looks like a filter. A halo on the lamp itself is cheaper and more honest.

## 4. Camera

- **Long lens.** Field of view 20–30° reads as product photography; 50°+ distorts and looks
  like a game.
- **Compose with distance and shift.** `camera.setViewOffset` moves the subject across the frame
  without changing its perspective, so it can sit in the right third without appearing to turn.
- **Tilt the object a few degrees.** Perfectly upright is a technical drawing.
- **Go close.** A macro shot of one part, cropped by three edges, is usually the best frame on the
  page.

## 5. Staging with the page

Put one fixed, transparent canvas between two layers of HTML, and move the subject from frame to
frame. One canvas for the page; don't create one per section.

```css
.world  { position: fixed; inset: 0; z-index: -1; }                      /* sky, ground */
/* huge display type: in normal flow, no z-index, so the subject passes in front */
.stage  { position: fixed; inset: 0; z-index: 1; pointer-events: none; }  /* the canvas */
.copy   { position: relative; z-index: 2; }                              /* sentences, controls */
```

A positioned section with its own `z-index` traps its children in one layer. Set `z-index` on the
copy, not on the section.

Describe the scroll as poses, one per section, and interpolate:

```js
import * as THREE from 'three';
import { createStage, createStudio } from './three/stage.js';
import { createTimeline, dampPose, isSettled, scenePosition } from './three/timeline.js';

const pose = createTimeline([
  { at: 0, dist: 8.6, shift: 0,    open: 0 },   // at = section index
  { at: 1, dist: 15,  shift: 0.14, open: 1 },
  { at: 2, dist: 3.5, shift: 0.24, open: 0 },
]);
let now = pose(0);

const stage = createStage(canvas, { THREE, fov: 26, onFrame: ({ dt }) => {
  const target = pose(scenePosition(centers, scrollY + innerHeight / 2));
  now = dampPose(now, target, 7, dt);      // follows the scroll with a little mass
  apply(now);
  return !isSettled(now, target);          // false lets the loop sleep
} });
if (stage) {
  document.documentElement.classList.add('live'); // CSS shows the fallback until this is set
  stage.scene.environment = createStudio(THREE, stage.renderer, SOFTBOXES);
  addEventListener('scroll', stage.invalidate, { passive: true });
}
```

- **Hold poses** by repeating a stop (`at: 1` and `at: 1.3`), so that a frame rests long enough to be read.
- **Give phones their own stops.** A tall screen needs a longer distance and a different `look`.
- **Tie page and scene together.** Write scene values to CSS custom properties: the beam's angle
  positions a gradient inside the headline, the hour sets the sky.
- **Pin labels** with `toScreen()`. Keep the label text in HTML, so it's real, selectable and read
  aloud.
- **Check in-between positions** (0.5, 1.5, …), where the subject is most likely to cross text.

In React, the same kit works inside a `useEffect` (create the stage, return `stage.dispose`), or
use React Three Fiber with drei's `Environment` and `Lightformer` for the softboxes and
`frameloop="demand"`. In Next.js load the scene with `dynamic(() => import(…), { ssr: false })`
from a client component, and render the copy on the server.

## 6. Shipping it

- **Loading**: the HTML and type should make a complete first frame while three.js loads. Import the
  scene as a module after the content; fade the canvas in if it arrives late.
- **Fallback**: make the version without the object the default CSS, and add a class when the stage
  is live. That covers no script, a blocked CDN and no WebGL (`createStage` returns `null`) at once.
- **Reduced motion**: jump between poses instead of gliding; stop loops; keep the object.
- **Speed**: pixel ratio capped at 2 (1.5 on phones if heavy), under ~200k triangles, few
  draw calls, one environment, no shadow maps unless something needs them. The loop sleeps when
  settled, off screen or in a hidden tab.
- **Flashing**: never more than three flashes a second.
- **Accessibility**: the canvas is `aria-hidden`; everything it says is also in the HTML.
- **Verify**: `capture.mjs` renders WebGL in software, slowly. Frame rates in captures mean nothing;
  check smoothness in a real browser, or say that you didn't.
