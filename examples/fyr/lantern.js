// The product, modelled in code. Every part is a turned profile or a bar, like the real thing.
// Units: 1 = 10 cm. Each part keeps its rest height and how far it travels when taken apart.
import * as THREE from 'three';
import { crispLathe } from '../../skills/ui-craft/assets/three/stage.js';

const BARS = 8;
const LENS_RINGS = 6;
const TRAVEL = { roof: 1.55, cage: 0.72, lens: 0.1, lamp: -0.62, base: -1.2 };

const paint = (color, extra) => new THREE.MeshPhysicalMaterial({
  color, roughness: 0.38, clearcoat: 0.9, clearcoatRoughness: 0.12, side: THREE.DoubleSide, ...extra,
});
const materials = () => ({
  red: paint('#c4170c'),
  white: paint('#eef0ea'),
  brass: new THREE.MeshStandardMaterial({ color: '#d2a35a', metalness: 1, roughness: 0.24, side: THREE.DoubleSide }),
  dark: new THREE.MeshStandardMaterial({ color: '#14181b', metalness: 0.6, roughness: 0.5 }),
  glass: new THREE.MeshPhysicalMaterial({
    color: '#dff5ee', transparent: true, opacity: 0.3, roughness: 0.03, metalness: 0,
    envMapIntensity: 2.4, specularIntensity: 1, side: THREE.DoubleSide, depthWrite: false,
    emissive: '#ffb347', emissiveIntensity: 0,
  }),
  filament: new THREE.MeshStandardMaterial({ color: '#fff4dc', emissive: '#ffb658', emissiveIntensity: 0 }),
});

const turned = (profile, material) => new THREE.Mesh(crispLathe(THREE, profile), material);
const ring = (radius, tube, y, material) => {
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 20, 120), material);
  mesh.rotation.x = Math.PI / 2;
  mesh.position.y = y;
  return mesh;
};
const group = (...children) => new THREE.Group().add(...children);

const DOME = Array.from({ length: 33 }, (_, i) => {
  const angle = (i / 32) * 1.35;
  return [0.76 * Math.cos(angle), 0.12 + 0.44 * Math.sin(angle)];
});

const buildRoof = ({ red, brass, dark }) => group(
  turned([[0, 0.02], [0.74, 0], [0.8, 0.03], [0.8, 0.09], ...DOME, [0.166, 0.62], [0.21, 0.64], [0.21, 0.68], [0, 0.69]], red),
  ring(0.765, 0.018, 0.125, brass),
  Object.assign(new THREE.Mesh(new THREE.SphereGeometry(0.13, 48, 32), brass), { name: 'ball' }),
  turned([[0.7, -0.03], [0.7, 0.02]], dark),
);

const buildCage = ({ white, brass }) => {
  const bars = Array.from({ length: BARS }, (_, i) => {
    const angle = ((i + 0.5) / BARS) * Math.PI * 2;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.24, 16), white);
    bar.position.set(Math.sin(angle) * 0.7, 0, Math.cos(angle) * 0.7);
    return bar;
  });
  return group(...bars, ring(0.7, 0.034, 0.6, white), ring(0.7, 0.034, -0.6, white), ring(0.7, 0.02, 0, brass));
};

// A Fresnel lens: a bulging bullseye belt with prisms stepping back above and below it.
const buildLens = ({ glass, brass }) => {
  const belt = turned([[0.44, -0.14], [0.52, -0.11], [0.565, -0.05], [0.58, 0], [0.565, 0.05], [0.52, 0.11], [0.44, 0.14], [0.44, -0.14]], glass);
  const prisms = Array.from({ length: LENS_RINGS }, (_, i) => {
    const y = 0.155 + i * 0.066;
    const r = 0.55 - i * i * 0.0085;
    return [[[r - 0.12, y], [r, y + 0.006], [r - 0.075, y + 0.058], [r - 0.12, y]],
      [[r - 0.12, -y], [r - 0.075, -y - 0.058], [r, -y - 0.006], [r - 0.12, -y]]];
  }).flat().map((profile) => turned(profile, glass));
  return group(belt, ...prisms, ring(0.43, 0.02, 0.56, brass), ring(0.43, 0.02, -0.56, brass));
};

const buildLamp = ({ filament, brass, dark }) => {
  const bulb = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.16, 12, 32), filament);
  bulb.position.y = 0.02;
  return group(bulb, turned([[0, -0.3], [0.13, -0.3], [0.13, -0.2], [0.07, -0.16], [0.07, -0.08], [0, -0.08]], brass),
    turned([[0, -0.36], [0.2, -0.36], [0.2, -0.3], [0, -0.3]], dark));
};

const buildBase = ({ red, white, brass, dark }) => group(
  turned([[0.72, 0.62], [0.84, 0.62], [0.84, 0.54], [0.66, 0.48], [0.62, 0.42]], white),
  turned([[0, 0.62], [0.72, 0.62]], dark),
  turned([[0.72, -0.18], [0.62, 0.42]], red),
  turned([[0.78, -0.5], [0.72, -0.18]], white),
  turned([[0, -0.86], [0.86, -0.86], [0.88, -0.83], [0.88, -0.76], [0.845, -0.73], [0.78, -0.5]], red),
  ring(0.722, 0.016, -0.18, brass),
  ring(0.624, 0.016, 0.42, brass),
);

// The bloom an eye sees around a bare lamp: a soft disc that always faces the camera.
const HALO_FRAGMENT = `
  uniform float uPower; varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float glow = pow(max(0.0, 1.0 - d), 3.0) + 0.9 * smoothstep(0.16, 0.0, d);
    gl_FragColor = vec4(1.0, 0.8, 0.48, glow * uPower);
  }`;
const HALO_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 center = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    gl_Position = projectionMatrix * (center + vec4(position.xy, 0.0, 0.0));
  }`;
const buildHalo = () => new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.ShaderMaterial({
  vertexShader: HALO_VERTEX, fragmentShader: HALO_FRAGMENT, uniforms: { uPower: { value: 0 } },
  transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
}));

/** Returns { root, parts, setOpen, setLight, turn }. */
export function createLantern() {
  const mats = materials();
  const rest = { roof: 1.34, cage: 0.68, lens: 0.68, lamp: 0.66, base: -0.6 };
  const parts = {
    roof: buildRoof(mats), cage: buildCage(mats), lens: buildLens(mats), lamp: buildLamp(mats), base: buildBase(mats),
  };
  parts.roof.getObjectByName('ball').position.y = 0.76;
  const bulbLight = new THREE.PointLight('#ffbf6b', 0, 9, 1.6);
  const halo = buildHalo();
  parts.lamp.add(bulbLight, halo);
  const root = group(...Object.values(parts));

  return {
    root,
    parts,
    setOpen: (open) => Object.entries(parts).forEach(([name, part]) => {
      part.position.y = rest[name] + TRAVEL[name] * open;
    }),
    setLight: (level) => {
      bulbLight.intensity = level * 9;
      mats.filament.emissiveIntensity = level * 9;
      mats.glass.emissiveIntensity = level * 0.35;
      halo.material.uniforms.uPower.value = level * 0.8;
    },
    turn: (angle) => { parts.lens.rotation.y = angle; },
  };
}
