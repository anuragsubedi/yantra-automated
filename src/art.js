import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { tree, drone } from "./world.js";
const bark = 0x754437,
  dark = 0x392937,
  leaf = 0x548f46,
  cream = 0xffefca,
  red = 0xc74832,
  teal = 0x14ada4;
const group = (parent, x = 0, y = 0, z = 0) => {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
};
function part(g, geo, c, x, y, z) {
  const m = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ color: c, flatShading: true }),
  );
  m.position.set(x, y, z);
  g.add(m);
  m.castShadow = m.receiveShadow = true;
  return m;
}
const box = (g, c, x, y, z, w, h, d, r = 0) =>
  part(
    g,
    r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
    c,
    x,
    y,
    z,
  );
function ball(g, c, x, y, z, w, h = w, d = w) {
  const m = part(g, new T.DodecahedronGeometry(1), c, x, y, z);
  m.scale.set(w, h, d);
  return m;
}
const cone = (g, c, x, y, z, r, h, t = 0) =>
  part(g, new T.CylinderGeometry(t, r, h, 9), c, x, y, z);
function shade(g, x, z, w, d) {
  const m = part(g, new T.CircleGeometry(1, 24), 0, x, 0.052, z);
  m.material = new T.MeshBasicMaterial({
    color: 0x273525,
    transparent: true,
    opacity: 0.29,
  });
  m.rotation.x = -Math.PI / 2;
  m.scale.set(w, d, 1);
  m.castShadow = false;
}
function batch(g) {
  g.updateMatrixWorld();
  const shapes = g.children.map((m) => {
    const a = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
    a.applyMatrix4(m.matrixWorld);
    const rgb = new Float32Array(a.attributes.position.count * 3);
    for (let i = 0; i < rgb.length; i += 3) m.material.color.toArray(rgb, i);
    a.setAttribute("color", new T.BufferAttribute(rgb, 3));
    a.deleteAttribute("uv");
    m.geometry.dispose();
    m.material.dispose();
    return a;
  });
  const mesh = new T.Mesh(
    mergeGeometries(shapes),
    new T.MeshStandardMaterial({ vertexColors: true, flatShading: true }),
  );
  mesh.castShadow = mesh.receiveShadow = true;
  g.clear();
  g.add(mesh);
}
function cabin(g) {
  const wood = 0xbf7040;
  cone(g, bark, 0, 4, 0, 1.24, 8, 0.72);
  for (let i = -1; i <= 1; i++) {
    cone(g, bark, i * 1.4, 6, 0, 0.64, 5, 0.34).rotation.z = -i * 0.65;
    ball(g, leaf, i * 2.6, 8, 0, 3, 2.6, 3);
    ball(g, 0x89b84d, i * 2.9, 9, 1, 2.5, 2, 2);
  }
  box(g, bark, 0, 2.95, 0, 6, 0.34, 4.5);
  box(g, wood, 0, 3.16, 0, 6.2, 0.14, 4.7);
  for (const i of [-1, 1]) {
    box(g, bark, i * 1.5, 2, 1, 0.28, 2.85, 0.32).rotation.z = -i * 0.9;
    box(g, red, i * 1.04, 5.87, 0.36, 2.69, 0.32, 3.7).rotation.z = -i * 0.58;
    box(g, cream, i * 1.04, 5.83, 2.22, 2.7, 0.14, 0.12).rotation.z = -i * 0.58;
  }
  for (let j = 0; j < 11; j++)
    box(
      g,
      j % 2 ? wood : 0xd58748,
      0,
      3.32 + j * 0.28,
      0.4,
      Math.min(3.55, (11 - j) * 0.85),
      0.275,
      2.98,
    );
  box(g, dark, -0.67, 4.1, 1.91, 0.91, 1.8, 0.12);
  box(g, 0x277677, -0.67, 4.07, 2, 0.72, 1.68, 0.09);
  ball(g, 0xffca59, -0.45, 4, 2.1, 0.08);
  for (const [x, y, w] of [
    [0.79, 4.4, 0.86],
    [0, 5.68, 0.49],
  ]) {
    box(g, bark, x, y, 2, w + 0.2, w + 0.2, 0.08);
    box(g, 0xffcb61, x, y, 2.06, w, w, 0.05);
    box(g, bark, x, y, 2.1, 0.07, w, 0.04);
    box(g, bark, x, y, 2.1, w, 0.07, 0.04);
  }
  for (let i = -3; i <= 3; i++) box(g, bark, i, 3.67, 2.3, 0.13, 0.95, 0.14);
  box(g, wood, 0, 4.1, 2.3, 6.2, 0.14, 0.2);
  for (const x of [2.25, 2.94])
    box(g, wood, x, 1.64, 2.45, 0.1, 3.4, 0.14).rotation.x = -0.17;
  for (let i = 0; i < 9; i++)
    box(g, wood, 2.6, 0.22 + i * 0.35, 2.72 - i * 0.06, 0.8, 0.1, 0.13);
}
export function forest(scene) {
  let seed = 123;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const g = group(scene);
  box(g, 0x8fb94e, 0, -0.16, 0, 100, 0.32, 100);
  for (let i = 0; i < 105; i++) {
    const a = i * 2.4,
      r = 15 + rand() * 23,
      x = Math.sin(a) * r,
      z = Math.cos(a) * r,
      h = 4 + rand() * 10;
    cone(g, bark, x, h * 0.23, z, 0.32, h * 0.48, 0.2);
    for (let j = 0; j < 3; j++)
      cone(
        g,
        [0x226453, 0x327c56, 0x51934e][j],
        x,
        h * (0.48 + j * 0.16),
        z,
        h * (0.23 - j * 0.035),
        h * 0.46,
      );
    ball(g, 0x639747, x, 0, z, 4, rand() * 3, 4);
  }
  for (let i = 0; i < 530; i++) {
    const x = rand() * 30 - 15,
      z = rand() * 30 - 15,
      r = Math.hypot(x, z);
    if (r > 13.5) {
      ball(g, i % 2 ? leaf : 0x80a83d, x, 0.28, z, 1.5, rand() * 1.6, 1.25);
      continue;
    }
    if (r > 10) continue;
    if (Math.abs(x + 0.12 * z) < 1.45) continue;
    const h = 0.14 + rand() * 0.23;
    for (let j = -1; j <= 1; j++)
      cone(
        g,
        i % 2 ? leaf : 0xbcd64b,
        x + j * 0.07,
        0.07,
        z,
        0.055,
        h,
      ).rotation.z = -j * 0.46;
    if (i % 4 === 0)
      ball(
        g,
        [cream, 0xffb622, 0xff7947][i % 3],
        x,
        h * 0.76,
        z,
        0.095,
        0.09,
        0.1,
      );
    if (i % 23 === 0) ball(g, 0x899184, x, 0, z, 0.47, 0.39, 0.4);
  }
  for (let i = 0; i < 24; i++)
    ball(
      g,
      i % 2 ? 0xe0bd87 : 0xe6c894,
      Math.sin(i) * 0.38,
      0.001,
      9 - i * 0.41,
      0.85,
      0.044,
      0.54,
    );
  const house = group(g);
  cabin(house);
  house.position.set(tree.x, 0, tree.z);
  // Flatten the cabin into the static woodland before batching.
  house.updateMatrixWorld();
  for (const m of [...house.children]) g.attach(m);
  house.removeFromParent();
  batch(g);
}
export function actors(scene) {
  const hero = group(scene),
    body = group(hero);
  shade(hero, 0, 0, 0.45, 0.34);
  const boots = [];
  for (const i of [-1, 1]) {
    boots.push(box(body, dark, i * 0.14, 0.17, 0, 0.21, 0.35, 0.26, 0.07));
    box(body, 0xffab15, i * 0.325, 0.6, 0, 0.18, 0.43, 0.25, 0.08).rotation.z =
      i * 0.24;
  }
  cone(body, 0xffab15, 0, 0.6, 0, 0.37, 0.63, 0.245);
  box(body, 0xffb922, 0, 1.16, 0, 0.86, 0.8, 0.8, 0.29);
  box(body, dark, 0, 1.14, -0.31, 0.7, 0.55, 0.25, 0.12);
  for (const i of [-1, 1])
    box(body, cream, i * 0.14, 1.16, -0.45, 0.06, 0.125, 0.04, 0.02);
  box(body, 0xb55225, 0, 0.65, 0.316, 0.49, 0.53, 0.27, 0.09);
  box(body, 0x703e32, 0, 0.74, 0.38, 0.52, 0.18, 0.22, 0.05);
  box(body, cream, 0, 0.68, 0.5, 0.09, 0.11, 0.035);
  cone(body, 0x447241, 0, 1.62, 0, 0.029, 0.23, 0.023);
  ball(body, 0x85c737, 0.105, 1.73, 0, 0.19, 0.072, 0.098).rotation.z = 0.38;
  const base = group(scene, drone.x, 0, drone.z),
    bot = group(base);
  shade(base, 0, 0, 0.83, 0.54);
  box(bot, cream, 0, 0, 0, 1.21, 0.84, 0.86, 0.22);
  box(bot, 0x102f3b, 0, 0, 0.36, 1.06, 0.63, 0.27, 0.13);
  const rotors = [];
  for (const i of [-1, 1]) {
    const eye = box(bot, 0x50fff6, i * 0.2, 0, 0.51, 0.105, 0.24, 0.04, 0.02);
    eye.material.emissive.set(0x46fbdc);
    box(bot, teal, i * 0.59, 0.04, 0, 0.23, 0.43, 0.51, 0.1);
    box(bot, dark, i * 0.37, -0.44, 0, 0.13, 0.24, 0.45, 0.04);
    cone(bot, dark, i * 0.8, 0.15, 0, 0.091, 0.33, 0.09);
    cone(bot, teal, i * 0.8, 0.28, 0, 0.24, 0.14, 0.24);
    rotors.push(box(bot, dark, i * 0.8, 0.39, 0, 0.83, 0.048, 0.14, 0.02));
  }
  ball(bot, 0xff982b, 0, 0.47, 0, 0.13);
  for (const actor of [hero, base])
    actor.traverse((m) => (m.castShadow = false));
  return (s, t, moving) => {
    hero.position.set(s.x, 0, s.z);
    hero.rotation.y = s.facing;
    body.position.y = moving ? 0.06 * Math.abs(Math.sin(t * 11)) : 0;
    boots.forEach(
      (b, i) =>
        (b.position.z = moving ? 0.14 * Math.sin(t * 11 + i * Math.PI) : 0),
    );
    const wave = Math.sin((s.greeting * Math.PI) / 2);
    bot.position.y = 0.62 + wave * (0.95 + 0.12 * Math.sin(t * 12));
    bot.rotation.z = wave * 0.32 * Math.sin(s.greeting * 9);
    bot.rotation.y = Math.atan2(s.x - drone.x, s.z - drone.z);
    rotors.forEach((r) => (r.rotation.y = 24 * s.greeting));
  };
}
