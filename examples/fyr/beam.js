// The two arms of light. A soft-edged cone that fades with distance, added over the scene.
import * as THREE from 'three';

const LENGTH = 9;
const VERTEX = `
  varying float vAlong; varying vec3 vNormalView; varying vec3 vView;
  void main() {
    vAlong = uv.y;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }`;
const FRAGMENT = `
  uniform float uPower; varying float vAlong; varying vec3 vNormalView; varying vec3 vView;
  void main() {
    float core = pow(abs(dot(vNormalView, vView)), 2.2);
    float fall = pow(vAlong, 1.5);
    gl_FragColor = vec4(1.0, 0.86, 0.6, core * fall * uPower);
  }`;

export function createBeam() {
  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: { uPower: { value: 0 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const root = new THREE.Group();
  [0, Math.PI].forEach((angle) => {
    const geometry = new THREE.CylinderGeometry(0.2, 1.5, LENGTH, 64, 1, true)
      .translate(0, -LENGTH / 2, 0).rotateX(-Math.PI / 2);
    const arm = new THREE.Mesh(geometry, material);
    arm.rotation.y = angle;
    root.add(arm);
  });
  root.position.y = 0.68;
  return {
    root,
    set: (angle, power) => { root.rotation.y = angle; root.visible = power > 0.01; material.uniforms.uPower.value = power; },
  };
}
