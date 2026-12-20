import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const task = JSON.parse(readFileSync("HANDOFF.json"));
for (const key of ["status", "goal", "checks", "exclude", "evidence", "next"])
  if (!task[key]) throw Error("Missing handoff field " + key);
console.log(execFileSync("git", ["status", "-sb"], { encoding: "utf8" }));
console.log(
  execFileSync("git", ["log", "-1", "--oneline"], { encoding: "utf8" }),
);
console.log(task);
