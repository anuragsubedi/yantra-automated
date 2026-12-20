import test from "node:test";
import assert from "node:assert/strict";
import {
  fresh,
  restore,
  settle,
  spend,
  period,
  run,
  programs,
} from "./src/power.js";
import { spawn, step, action, climb } from "./src/world.js";
test("away time pays once, preserves partial ticks and discards overflow", () => {
  const p = fresh(0);
  assert.equal(settle(p, 25000), 0);
  p.powered = true;
  assert.equal(settle(p, period - 1), 0);
  assert.equal(settle(p, period), 1);
  assert.equal(settle(p, period), 0);
  assert(!spend(p, period));
  const q = restore(JSON.stringify(p), 30000);
  assert.equal(settle(q, 30000), 2);
  assert(spend(q, 30000));
  assert(q.built);
  assert.equal(q.energy, 0);
  assert.equal(settle(q, 32000), 1);
  assert.equal(settle(q, 123456789), 5);
  assert(spend(q, 123456789));
  assert.equal(settle(q, 123456789 + period - 1), 0);
  assert.equal(q.energy, 5);
  assert.deepEqual(restore("{", 0), fresh(0));
});
test("only correct instruction order actuates press", () => {
  assert.notEqual(run(["Pin", "Lay", "Repeat", "Seal"]), programs[1].target);
  assert.equal(run(["Lay", "Pin", "Repeat", "Seal"]), programs[1].target);
});
test("ladder both ways and expansion movement boundary", () => {
  const s = { ...spawn(), power: fresh(0) };
  const walk = (x, z) => {
    for (let i = 0; i < 60; i++) step(s, x, z, 0.05);
  };
  while (!action(s)) step(s, 0, -1, 0.05);
  assert.equal(action(s), "Help Pip");
  for (let i = 0; i < 22; i++) step(s, 0, -1, 0.05);
  assert.equal(action(s), "Climb up");
  climb(s);
  walk(0, 0);
  assert.equal(s.y, 3.23);
  walk(-1, 0);
  assert.equal(s.x, -4.65);
  s.power.built = true;
  walk(-1, 0);
  assert.equal(s.x, -7.45);
  walk(1, 0);
  assert.equal(action(s), "Climb down");
  climb(s);
  walk(0, 0);
  assert.equal(s.y, 0);
  assert.equal(action(s), "Climb up");
});
import { dispatch, land, collect, plant, duration } from "./src/power.js";
test("Windfall save upgrades to a single persistent, timed delivery and garden", () => {
  const p = restore(
    JSON.stringify({ ...fresh(0), powered: true, built: true, energy: 1 }),
    0,
  );
  assert(!dispatch(p, 0));
  assert(dispatch(p, 8000));
  assert.equal(p.energy, 0);
  const due = 8000 + duration;
  assert(!land(p, due - 1));
  assert(!collect(p));
  const q = restore(JSON.stringify(p), due);
  assert(land(q, due));
  assert(!land(q, due));
  assert(collect(q));
  assert(!collect(q));
  assert(plant(q, due));
  assert(!plant(q, due));
  assert(!dispatch(q, due + 60000));
  assert.equal(restore(JSON.stringify(q), due + 60000).trip, "garden");
});
