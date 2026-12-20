import * as T from "three";
import { forest, actors } from "./art.js";
import { spawn, step, tree } from "./world.js";
import { controls } from "./input.js";
const canvas = document.querySelector("canvas");
const renderer = new T.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.shadowMap.enabled = true;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
const scene = new T.Scene();
scene.background = new T.Color(0xc9eee8);
scene.fog = new T.FogExp2(0xc9eee8, 0.037);
scene.add(new T.HemisphereLight(0xfff9ed, 0xffdec6, 1.47));
const sun = new T.DirectionalLight(0xffefd2, 2.1);
sun.position.set(7, 12, 6);
sun.castShadow = true;
Object.assign(sun.shadow.camera, {
  left: -15,
  right: 15,
  top: 15,
  bottom: -15,
  far: 48,
});
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.bias = -0.00065;
scene.add(sun);
forest(scene);
const update = actors(scene);
const camera = new T.PerspectiveCamera(54, 1, 0.04, 90);
let dirty = true;
function resize() {
  dirty = true;
  camera.aspect = innerWidth / innerHeight;
  camera.fov = camera.aspect < 0.8 ? 65 : 54;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
}
resize();
window.onresize = resize;
const s = spawn(),
  input = controls(s, canvas);
let last = 0;
function frame(now) {
  const dt = Math.min(0.06, (now - last) / 1000);
  last = now;
  const [x, z] = input();
  const moving = !!(x || z || s.greeting);
  if (
    !moving &&
    !dirty &&
    camera.rotation.y === s.yaw &&
    camera.rotation.x === -s.pitch
  ) {
    requestAnimationFrame(frame);
    return;
  }
  dirty = moving;
  step(s, x, z, dt);
  update(s, now / 1000, x || z);
  const a = Math.sin(s.yaw),
    b = Math.cos(s.yaw);
  let d = camera.aspect < 0.8 ? 6.7 : 5.6;
  for (let i = 0.5; i < d; i += 0.15) {
    const px = s.x + i * a * Math.cos(s.pitch),
      pz = s.z + i * b * Math.cos(s.pitch);
    const underDeck =
      Math.abs(px - tree.x) < 3.2 && Math.abs(pz - tree.z) < 2.6;
    if (underDeck && 1.8 + i * Math.sin(s.pitch) > 2.68) {
      d = i;
      break;
    }
    if (
      Math.hypot(px, pz) > 11 ||
      Math.hypot(px - tree.x, pz - tree.z) < 1.45
    ) {
      d = i;
      break;
    }
  }
  const h = Math.min(1.8, 1.32 + 0.09 * d);
  camera.position.set(
    s.x + a * d * Math.cos(s.pitch),
    h + d * Math.sin(s.pitch),
    s.z + b * d * Math.cos(s.pitch),
  );
  camera.rotation.set(-s.pitch, s.yaw, 0, "YXZ");
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
