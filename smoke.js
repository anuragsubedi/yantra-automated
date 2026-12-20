import { chromium } from "playwright";
import { preview } from "vite";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";
const server = await preview({
  base: "/woods/",
  preview: { port: 4289, strictPort: true },
});
const browser = await chromium.launch({
  executablePath:
    process.env.CHROMIUM ||
    (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const [width, height] of [
    [1100, 700],
    [390, 844],
    [844, 390],
  ]) {
    const mobile = width !== 1100;
    const p = await browser.newPage({
      viewport: { width, height },
      hasTouch: mobile,
      deviceScaleFactor: Number(process.env.SMOKE_DPR || 1),
      isMobile: mobile,
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (e) => {
      if (e.type() === "error") errors.push(e.text());
    });
    await p.goto("http://localhost:4289/woods/");
    const shot = (name) =>
      p.screenshot({ path: "shots/" + width + name + ".png", timeout: 60000 });
    await p.waitForFunction(
      () => document.querySelector("canvas").clientWidth === innerWidth,
    );
    await shot("start");
    const action = p.locator("#action");
    assert(!(await action.isVisible()));
    const cdp = await p.context().newCDPSession(p);
    const touch = (type, x, y) =>
      cdp.send("Input.dispatchTouchEvent", {
        type: "touch" + type,
        touchPoints: x ? [{ x, y }] : [],
      });
    const press = async (label) => {
      const target = p.getByRole("button", { name: label, exact: true });
      if (mobile) await target.tap();
      else await target.click();
    };
    const wait = async (pattern) =>
      p
        .locator("#action")
        .filter({ hasText: pattern })
        .waitFor({ timeout: 90000 });
    async function move(key, pattern) {
      const r = await p.locator("#stick").boundingBox();
      if (mobile)
        await touch(
          "Start",
          r.x + 58 + (key === "a" ? -44 : key === "d" ? 44 : 0),
          r.y + 58 - (key === "w" ? 44 : 0),
        );
      else await p.keyboard.down(key);
      await wait(pattern);
      if (mobile) await touch("End");
      else await p.keyboard.up(key);
    }
    const act = async () => (mobile ? action.tap() : p.keyboard.press("e"));
    console.log(width, "approach");
    await move("w", /Help/);
    await act();
    for (const cmd of ["Lift", "Run"]) await press(cmd);
    await p.getByText(/Stopped at/).waitFor();
    for (const cmd of ["Release", "Spin", "Lift", "Run"]) await press(cmd);
    await wait(/Beep|hello/);
    await move("w", /Climb up/);
    await act();
    await wait(/Climb down/);
    console.log(width, "up");
    await shot("deck");
    await move("a", /Build/);
    await p.waitForFunction(
      () =>
        +document
          .querySelector("aside")
          .textContent.split(" ")[1]
          .split("/")[0] >= 3,
    );
    await act();
    for (const cmd of ["Lay", "Pin", "Repeat", "Seal", "Run"]) await press(cmd);
    await p.waitForFunction(
      () => JSON.parse(localStorage["fern.wind.v1"]).built,
    );
    await move("a", /Call/);
    await act();
    await shot("lookout");
    console.log(width, "built");
    await move("d", /Climb down/);
    await act();
    await wait(/Climb up/);
    if (mobile) {
      await touch("Start", width * 0.6, 180);
      await touch("Move", width * 0.6 + 50, 194);
      await touch("End");
    } else {
      await p.mouse.move(500, 300);
      await p.mouse.down();
      await p.mouse.move(550, 314);
      await p.mouse.up();
    }
    await shot("down");
    await p.evaluate(() => {
      const k = "fern.wind.v1",
        v = JSON.parse(localStorage[k]);
      v.tick -= 90000;
      v.start = Date.now() - 104000;
      localStorage[k] = JSON.stringify(v);
    });
    await p.reload();
    await p.getByText(/6\/6/).waitFor();
    await shot("night");
    await p.reload();
    await p.getByText(/6\/6/).waitFor();
    assert(
      await p.evaluate(
        () =>
          JSON.parse(localStorage["fern.wind.v1"]).built &&
          !scrollY &&
          document.documentElement.scrollHeight === innerHeight,
      ),
    );
    await move("w", /Send/);
    await act();
    await p.waitForFunction(
      () => JSON.parse(localStorage["fern.wind.v1"]).trip === "flying",
    );
    if (mobile) {
      await p.evaluate(() => {
        const k = "fern.wind.v1",
          v = JSON.parse(localStorage[k]);
        v.due = Date.now() - 1;
        localStorage[k] = JSON.stringify(v);
      });
      await p.reload();
      await move("w", /Take/);
    }
    await wait(/Take/);
    await shot("gift");
    await act();
    await move("a", /Plant/);
    await act();
    await p.waitForFunction(
      () => JSON.parse(localStorage["fern.wind.v1"]).trip === "garden",
    );
    await p.waitForTimeout(6200);
    await shot("garden");
    await p.reload();
    await p.locator("aside").filter({ hasText: "/6" }).waitFor();
    assert.equal(
      await p.evaluate(() => JSON.parse(localStorage["fern.wind.v1"]).trip),
      "garden",
    );
    await press("Controls");
    await press("Reset progress");
    await press("Erase and restart");
    await p.getByText(/0\/6/).waitFor();
    assert.deepEqual(errors, []);
    console.log(width, "passed");
    await p.close();
  }
} finally {
  await browser.close();
  server.httpServer.close();
}
