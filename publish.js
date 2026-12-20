// Publish only the static tree. The second parent keeps source history on live.
import { execFileSync } from "node:child_process";
import {
  cpSync,
  mkdtempSync,
  rmSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

function git(cwd, ...args) {
  return execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
}
const here = (...args) => git(".", ...args);
const site = "https://anuragsubedi.github.io/yantra-automated/";
const source = here("rev-parse", "HEAD");
const branch = here("branch", "--show-current");
if (!branch || branch === "live" || here("status", "--porcelain"))
  throw Error("Commit source changes on a clean source branch first");
if (
  !/github\.com[:/]anuragsubedi\/yantra-automated(\.git)?$/.test(
    here("remote", "get-url", "--push", "origin"),
  )
)
  throw Error("Wrong release remote");
here("fetch", "origin");
const main = here("ls-remote", "--symref", "origin", "HEAD").match(
  /ref: refs\/heads\/(\S+)/,
)?.[1];
if (!main || main === "live") throw Error("Check default source branch");
here("merge-base", "--is-ancestor", "origin/" + main, source);
const base = here("rev-parse", "origin/live");
const temp = mkdtempSync(resolve(".git-release-"));
const at = (...args) => git(temp, ...args);
let release;
try {
  here("worktree", "add", "--detach", temp, base);
  at(
    "rm",
    "-r",
    "--ignore-unmatch",
    "assets",
    "index.html",
    "three-LICENSE.txt",
  );
  cpSync("dist", temp, { recursive: true });
  writeFileSync(resolve(temp, ".nojekyll"), "");
  at("add", "-A");
  const tree = at("write-tree");
  const old = here("rev-parse", base + "^{tree}");
  release =
    tree === old && here("rev-list", "--count", base + ".." + source) === "0"
      ? base
      : here(
          "commit-tree",
          tree,
          "-p",
          base,
          "-p",
          source,
          "-m",
          "Publish Fern Hollow from " + source.slice(0, 10),
        );
  // All three refs advance together or none do. No force pushes.
  const targets = [...new Set([main, branch])].map(
    (b) => source + ":refs/heads/" + b,
  );
  here("push", "--atomic", "origin", ...targets, release + ":refs/heads/live");
  console.log("Pushed", release);
} finally {
  if (
    here("worktree", "list", "--porcelain").includes("worktree " + temp + "\n")
  )
    here("worktree", "remove", "--force", temp);
  else rmSync(temp, { recursive: true, force: true });
}

function matches(file) {
  const path = file === "index.html" ? "" : file;
  const bytes = execFileSync(
    "curl",
    [
      "--fail",
      "--silent",
      "--max-time",
      "15",
      site + path + "?build=" + release + "&t=" + Date.now(),
    ],
    { maxBuffer: 8 * 1024 * 1024 },
  );
  return bytes.equals(readFileSync(resolve("dist", file)));
}
const files = [
  "index.html",
  ...readdirSync("dist/assets").map((f) => "assets/" + f),
];
for (let n = 0; n < 36; n++) {
  try {
    if (files.every(matches)) {
      console.log("Verified public HTML and assets", site);
      process.exit(0);
    }
  } catch {
    /* GitHub Pages may still be propagating the deployment. */
  }
  await wait(10000);
}
throw Error(
  "Pushed live, but public files do not match dist yet. Check the Pages build.",
);
