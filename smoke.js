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
      () => document.querySelector("canvas").width === innerWidth,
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
    if (mobile) {
      const stick = await p.locator("#stick").boundingBox();
      await touch("Start", stick.x + 58, stick.y + 16);
    } else await p.keyboard.down("w");
    await action.waitFor({ timeout: 60000 });
    if (mobile) await touch("End");
    else await p.keyboard.up("w");
    await shot("near");
    if (mobile) await action.tap();
    else await p.keyboard.press("e");
    await p.getByText("Beep beep!").waitFor();
    if (mobile) {
      await touch("Start", width * 0.72, 180);
      await touch("Move", width * 0.72 + 58, 200);
      await touch("End");
    } else {
      await p.mouse.move(690, 340);
      await p.mouse.down();
      await p.mouse.move(748, 360);
      await p.mouse.up();
    }
    await shot("orbit");
    assert(
      await p.evaluate(
        () => !scrollY && document.documentElement.scrollHeight === innerHeight,
      ),
    );
    assert.deepEqual(errors, []);
    console.log(width, "passed");
    await p.close();
  }
} finally {
  await browser.close();
  server.httpServer.close();
}
