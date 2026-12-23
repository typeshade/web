# Ocean tech demo source

Source of the live view on `/demo/ocean/`. It is bundled by the site's own Astro/Vite build.

- `renderer/` is a copy of `scratch/ocean/` in `typeshade/typeshade`, branch
  `claude/scratch-ocean-measurement`, commit `dc995368b13f2ed86cdb758475e7f69c009721c1`. Only the files
  the demo imports are copied, unchanged.
- `public-pacer.ts` wraps `renderer/pacer.ts` with the public page's defaults (no hard stop, `duty` 1;
  the `hardms`, `duty` and `budgetms` query parameters still win). `scripts/ocean-pacer-plugin.mjs`, used by
  `astro.config.mjs`, points the renderer's `./pacer.ts` imports at it, so a re-import does not undo it.
- `main.ts` is the page's entry. It follows the demo of the branch `claude/ocean-demo`, commit
  `5da3738354b872cb718978a2a29ce44e92bcf54e`, adapted to the page's markup and to the renderer above.
- `camera.ts` is the camera math of the page's map-style movement (pan on the water, zoom toward the pointer, limits). `main.ts` feeds it pointer and key input; `scripts/ocean-camera.test.ts` tests it.
- `assets/terrain.bin` is the baked sea floor; `assets/fallback.webp` is the still shown without WebGPU.

Status: the renderer's shaders build with the site's compiler pin (`809cff68`).

Update the renderer to another commit with one command, from a checkout of `typeshade/typeshade` that has the commit:

    node scripts/import-ocean-renderer.mjs <checkout> <commit id>

The script copies the files `sim.ts` and `scene.ts` reach, unchanged, and records the commit in this file and in `renderer/COMMIT`.
