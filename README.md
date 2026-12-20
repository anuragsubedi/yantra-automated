# Fern Hollow
A small Robot Treehouse prototype. Follow the floating gold marker. Move with WASD, arrows or the thumbstick. Drag to look. Press E or tap the action. Use ? to get a hint or reset the local save. Climbing aligns automatically. Move sideways on the deck. Progress stays on this browser and origin. No account or server save.
## Local development
Use Node 22.12+ and npm. Run `npm ci`, then `npm run dev`. For LAN testing on a trusted network append `-- --host 0.0.0.0`. Requires WebGL 2. No service or account is needed.
- `npm run resume` prints the branch, commit, dirty files and bounded task. Read [AGENTS.md](AGENTS.md) for the session protocol and [DESIGN.md](DESIGN.md) for the game direction.
- `npm test` runs simulation checks. For browser tests use system Chromium at /usr/bin/chromium, set CHROMIUM to another executable or run `npx playwright install chromium`.
- `npm run check` runs unit tests, builds, then launches the production output at /woods/ on localhost port 4289. The smoke test drives keyboard, mouse and emulated touch. Review shots/ for deck traversal, lookout construction, lighting and control legibility. Browser emulation cannot establish iOS performance or Safari behavior.
- `npm run build` generates static `dist/` with relative URLs. `live` is the full source branch and default branch. Pushes and merges to `live` trigger `.github/workflows/deploy.yml` in GitHub Actions to run `npm test`, build `dist/`, and deploy it to GitHub Pages automatically.

## Boundaries
src/world.js owns positions, footprint radii, reach and the transient greeting. src/power.js reconciles charge and saved state. src/game.js runs interactions and HUD. src/sky.js updates daylight and weather. src/input.js translates pointer and keyboard input. src/main.js owns time, renderer and follow camera. src/art.js builds original procedural meshes, batches static geometry and animates actor groups. Three.js (MIT) is the only runtime dependency. No downloaded game art or audio.

For a future replacement keep editable sources outside the shipped assets. Use metres, Y up, feet at local origin, drone facing +Z. Place a roughly 2.4 m rotor span model under the existing yaw pivot with its belly 0.62 m below the pivot. Load a bundled GLB asynchronously and replace only the visual children after success. Keep the proxy on failure. Drive hover and tilt from the existing greeting clock. Keep the base, shadow, collision and simulation alive through the swap. Verify a swap during a greeting before adopting it.
