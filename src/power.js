export const key = "fern.wind.v1";
export const capacity = 6,
  period = 8000,
  price = 3;
export function fresh(now) {
  return {
    start: now,
    tick: now,
    powered: false,
    energy: 0,
    built: false,
    festival: 0,
  };
}
export function restore(raw, now) {
  try {
    const p = JSON.parse(raw);
    if (
      [p.start, p.tick, p.festival, p.energy].every(Number.isSafeInteger) &&
      p.energy >= 0 &&
      p.energy <= capacity &&
      typeof p.powered === "boolean" &&
      typeof p.built === "boolean" &&
      (!p.built || p.powered) &&
      (p.trip === undefined ||
        (p.built &&
          ["flying", "parcel", "seed", "garden"].includes(p.trip) &&
          Number.isSafeInteger(p.due) &&
          (p.trip !== "garden" || Number.isSafeInteger(p.planted))))
    )
      return p;
  } catch {}
  return fresh(now);
}
export function settle(p, now) {
  if (!p.powered) return 0;
  const ticks = Math.max(0, Math.floor((now - p.tick) / period));
  const gain = Math.min(capacity - p.energy, ticks);
  p.energy += gain;
  p.tick += ticks * period;
  return gain;
}
export function spend(p, now) {
  settle(p, now);
  const cost = p.built ? 1 : price;
  if (!p.powered || p.energy < cost) return false;
  if (p.energy === capacity) p.tick = now;
  p.energy -= cost;
  if (p.built) p.festival = now;
  p.built = true;
  return true;
}
export const programs = [
  {
    title: "Pip · Rotor fault",
    hint: "The brake is stuck. Free it before spinning up. Lift off last.",
    commands: ["Lift", "Release", "Spin"],
    target: "Release Spin Lift",
  },
  {
    title: "Lookout · Plank press",
    hint: "Lay and pin two boards, then seal. Repeat copies the last two steps once.",
    commands: ["Pin", "Seal", "Lay", "Repeat"],
    target: "Lay Pin Lay Pin Seal",
  },
];
export function run(seq) {
  const result = [];
  for (const cmd of seq) {
    if (cmd === "Repeat") result.push(...result.slice(-2));
    else result.push(cmd);
  }
  return result.join(" ");
}

// An absolute deadline is the only flight clock. The parcel stays with Pip
// until collected, so repeated resumes cannot create extra seeds.
export const duration = 18000;
export function dispatch(p, now) {
  settle(p, now);
  if (!p.built || p.trip || p.energy < 2) return false;
  if (p.energy === capacity) p.tick = now;
  p.energy -= 2;
  p.trip = "flying";
  p.due = now + duration;
  return true;
}
export function land(p, now) {
  if (p.trip !== "flying" || now < p.due) return false;
  p.trip = "parcel";
  return true;
}
export function collect(p) {
  if (p.trip !== "parcel") return false;
  p.trip = "seed";
  return true;
}
export function plant(p, now) {
  if (p.trip !== "seed") return false;
  p.trip = "garden";
  p.planted = now;
  return true;
}
