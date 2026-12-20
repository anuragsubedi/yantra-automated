# Fern Hollow
A small Robot Treehouse prototype. Walk the stepping stones toward the teal drone. Drag to orbit, move with WASD, arrows or the left thumbstick, and tap **Say hello** or press E. The drone rises and waggles. Walk away or greet it again. Reload to recenter. The house and ladder are scenery.

## Local development
Use Node 22.12+ and npm. Run `npm ci`, then `npm run dev`. For LAN testing on a trusted network append `-- --host 0.0.0.0`. Requires WebGL 2. No service or account is needed.
- `npm run resume` prints the branch, commit, dirty files and bounded task. Read [AGENTS.md](AGENTS.md) for the session protocol and [DESIGN.md](DESIGN.md) for the game direction.
- `npm test` runs simulation checks. For browser tests use system Chromium at /usr/bin/chromium, set CHROMIUM to another executable or run `npx playwright install chromium`.
- `npm run check` runs unit tests, builds, then launches the production output at /woods/ on localhost port 4289. The smoke test drives keyboard, mouse and emulated touch. Review shots/ for the visible greeting, camera change, cropping and legibility. Browser emulation cannot establish iOS performance or Safari behavior.
- `npm run build` generates static dist/ with relative URLs. If public release is approved later, check asset notices and repository visibility, then use GitHub Pages Actions to upload dist/ as the Pages artifact and deploy that artifact. No deployment workflow is enabled here.

## Boundaries
src/world.js owns positions, footprint radii, reach and the transient greeting. src/input.js translates pointer and keyboard input. src/main.js owns time, renderer and follow camera. src/art.js builds original procedural meshes, batches static geometry and animates actor groups. Three.js (MIT) is the only runtime dependency. No downloaded game art or audio.

For a future replacement keep editable sources outside the shipped assets. Use metres, Y up, feet at local origin, drone facing +Z. Place a roughly 2.4 m rotor span model under the existing yaw pivot with its belly 0.62 m below the pivot. Load a bundled GLB asynchronously and replace only the visual children after success. Keep the proxy on failure. Drive hover and tilt from the existing greeting clock. Keep the base, shadow, collision and simulation alive through the swap. Verify a swap during a greeting before adopting it.
