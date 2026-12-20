export const tree = { x: -2, z: -4, r: 1.65 };
export const drone = { x: 1.52, z: 1, r: 0.86, reach: 3.25 };
export const spawn = () => ({
  x: 0,
  z: 6,
  yaw: 0,
  pitch: 0.19,
  facing: 0,
  greeting: 0,
});
export const close = (s) =>
  Math.hypot(s.x - drone.x, s.z - drone.z) <= drone.reach;
export function greet(s) {
  if (close(s) && !s.greeting) s.greeting = 2;
}
export function step(s, x, z, dt) {
  s.greeting = Math.max(0, s.greeting - dt);
  const speed = (dt * 4) / Math.max(1, Math.hypot(x, z));
  const a = Math.cos(s.yaw),
    b = Math.sin(s.yaw);
  s.x += (a * x + b * z) * speed;
  s.z += (a * z - b * x) * speed;
  if (x || z) s.facing = s.yaw + Math.atan2(-x, -z);
  for (const p of [tree, drone]) {
    const dx = s.x - p.x,
      dz = s.z - p.z,
      d = Math.hypot(dx, dz);
    if (d < p.r) {
      s.x = p.x + (dx * p.r) / d;
      s.z = p.z + (dz * p.r) / d;
    }
  }
  const scale = Math.max(1, Math.hypot(s.x, s.z) / 10);
  s.x /= scale;
  s.z /= scale;
}
