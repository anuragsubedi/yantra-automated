import * as T from "three";
import { forest, actors, workshop } from "./art.js";
import { spawn, step, tree } from "./world.js";
import { controls } from "./input.js";
import { sky } from "./sky.js";
const canvas = document.querySelector("canvas");
const renderer = new T.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.shadowMap.enabled = true;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
const scene = new T.Scene();
scene.background = new T.Color(0xc9eee8);
scene.fog = new T.FogExp2(0xc9eee8, 0.037);
const ambient = new T.HemisphereLight(0xfff9ed, 0xdbb39f, 1.47);
scene.add(ambient);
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
const house = workshop(scene),
  weather = sky(scene, sun, ambient);
const camera = new T.PerspectiveCamera(54, 1, 0.04, 90);

function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.fov = camera.aspect < 0.8 ? 65 : 54;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
}
resize();
window.onresize = resize;
const s = spawn(),
  input = controls(s, canvas);
let last = 0,
  slow = 0;
function frame(stamp) {
  const dt = Math.min(0.06, (stamp - last) / 1000);
  last = stamp;
  if (document.querySelector("dialog").open) {
    requestAnimationFrame(frame);
    return;
  }
  const [x, z] = input();
  // Reduce fill cost after sustained slow frames on low-end devices.
  if (dt > 0.05) slow++;
  else slow = Math.max(0, slow - 1);
  if (slow >= 9 && renderer.getPixelRatio() > 0.65) {
    renderer.setPixelRatio(Math.max(0.65, renderer.getPixelRatio() * 0.75));
    slow = 0;
  }
  const now = Date.now();
  step(s, x, z, dt);
  update(s, now / 1000, x || z || s.climb);
  house(s, now / 1000, now);
  weather(s.power, now);
  if (s.upstairs || s.climb) {
    s.yaw = Math.max(-0.82, Math.min(0.82, s.yaw));
    s.pitch = Math.min(0.54, s.pitch);
  }
  const a = Math.sin(s.yaw),
    b = Math.cos(s.yaw);
  let d = camera.aspect < 0.8 ? 6.7 : 5.6;
  for (let i = 0.5; i < d && !s.upstairs && !s.climb; i += 0.15) {
    const px = s.x + i * a * Math.cos(s.pitch),
      pz = s.z + i * b * Math.cos(s.pitch);
    const underDeck =
      px > (s.power.built ? -8 : -5.2) && px < 1.3 && pz > -6.4 && pz < 0.18;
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
    s.y + h + d * Math.sin(s.pitch),
    s.z + b * d * Math.cos(s.pitch),
  );
  camera.rotation.set(-s.pitch, s.yaw, 0, "YXZ");
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
