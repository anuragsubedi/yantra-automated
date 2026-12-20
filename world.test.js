import test from "node:test";
import assert from "node:assert/strict";
import { step, spawn, drone, tree, greet, close } from "./src/world.js";
test("approach, greet, settle, repeat", () => {
  const s = spawn();
  greet(s);
  assert.equal(s.greeting, 0);
  for (let i = 0; i < 15; i++) step(s, 0, -1, 0.05);
  assert(close(s));
  greet(s);
  assert.equal(s.greeting, 2);
  step(s, 0, 0, 0.05);
  greet(s);
  assert(s.greeting < 2);
  for (let i = 0; i < 40; i++) step(s, 0, 0, 0.05);
  assert.equal(s.greeting, 0);
  greet(s);
  assert.equal(s.greeting, 2);
});
test("solid landmarks and clearing perimeter", () => {
  for (const p of [tree, drone]) {
    const s = { ...spawn(), x: p.x };
    for (let i = 0; i < 100; i++) step(s, 0, -1, 0.05);
    assert(Math.abs(s.z - p.z - p.r) < 1e-6);
  }
  const s = spawn();
  for (let i = 0; i < 100; i++) step(s, 1, 1, 0.05);
  assert(Math.hypot(s.x, s.z) <= 10.0001);
});
