export const tree = { x: -2, z: -4, r: 1.65 };
export const pot = { x: -3.2, z: 3.3, r: 0.96 };
export const drone = { x: 2, z: 2, r: 0.86, reach: 3.25 };
export const spawn = () => ({
  x: 0,
  z: 6,
  yaw: 0,
  pitch: 0.19,
  facing: 0,
  greeting: 0,
  y: 0,
  upstairs: false,
  climb: null,
  build: 0,
});
export const close = (s) =>
  !s.upstairs &&
  !s.climb &&
  Math.hypot(s.x - drone.x, s.z - drone.z) <= drone.reach;
export function greet(s) {
  if (close(s) && !s.greeting) s.greeting = 2;
}
export function step(s, x, z, dt) {
  s.greeting = Math.max(0, s.greeting - dt);
  s.build = Math.max(0, s.build - dt);
  if (s.climb) {
    climbing(s, dt);
    return;
  }
  const speed = (dt * 4) / Math.max(1, Math.hypot(x, z));
  const a = Math.cos(s.yaw),
    b = Math.sin(s.yaw);
  s.x += (a * x + b * z) * speed;
  s.z += (a * z - b * x) * speed;
  if (x || z) s.facing = s.yaw + Math.atan2(-x, -z);
  if (s.upstairs) {
    s.x = Math.max(
      s.power.built && !s.build ? -7.45 : -4.65,
      Math.min(0.64, s.x),
    );
    s.z = Math.max(-1.43, Math.min(-0.42, s.z));
    return;
  }
  for (const p of [tree, drone, ladder, pot]) {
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
export const ladder = { x: 0.48, z: 0.1, r: 0.62 };
export function action(s) {
  if (s.climb || s.build) return "";
  if (s.upstairs) {
    if (s.x > -0.65) return "Climb down";
    if (!s.power.powered) return "Check panel";
    if (!s.power.built) return "Build · ⚡3";
    if (s.x < -4.7) return "Call lights · ⚡1";
    return "";
  }
  if (Math.hypot(s.x - ladder.x, s.z - ladder.z) < 1.85) return "Climb up";
  if (s.power.trip === "seed" && Math.hypot(s.x - pot.x, s.z - pot.z) < 2.45)
    return "Plant seed";
  if (close(s) && s.power.built) {
    if (!s.power.trip) return "Send Pip · ⚡2";
    if (s.power.trip === "flying") return "";
    if (s.power.trip === "parcel") return "Take seed";
  }
  if (close(s))
    return s.power.powered
      ? s.greeting
        ? "Beep beep!"
        : "Say hello"
      : "Help Pip";
  return "";
}
export function climb(s) {
  s.climb = { x: s.x, z: s.z, elapsed: 0 };
  s.yaw = 0;
  s.pitch = 0.22;
  s.facing = 0;
}
function climbing(s, dt) {
  const c = s.climb;
  c.elapsed += dt;
  const t = Math.min(1, c.elapsed / 2);
  const mix = (a, b, u) => a + (b - a) * Math.min(1, Math.max(0, u));
  s.x = mix(c.x, ladder.x, t * 5);
  s.z = mix(mix(c.z, 0.59, t * 5), s.upstairs ? 1.25 : -0.9, (t - 0.8) * 5);
  s.y = 3.23 * mix(s.upstairs ? 1 : 0, s.upstairs ? 0 : 1, (t - 0.16) / 0.64);
  if (t >= 1) {
    s.upstairs = !s.upstairs;
    s.climb = null;
  }
}
