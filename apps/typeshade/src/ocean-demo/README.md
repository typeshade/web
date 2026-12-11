# Ocean tech demo source

Source of the live view on `/demo/ocean/`. It is bundled by the site's own Astro/Vite build.

- `renderer/` is a copy of `scratch/ocean/` in `typeshade/typeshade`, branch
  `claude/scratch-ocean-measurement`, commit `8198e9aaa161e27bb49b76b7d7deba96ccbc80e2`. Only the files
  the demo imports are copied, unchanged.
- `public-pacer.ts` wraps `renderer/pacer.ts` with the public page's defaults (no hard stop, `duty` 1;
  the `hardms`, `duty` and `budgetms` query parameters still win). `scripts/ocean-pacer-plugin.mjs`, used by
  `astro.config.mjs`, points the renderer's `./pacer.ts` imports at it, so a re-import does not undo it.
- `main.ts` is the page's entry. It follows the demo of the branch `claude/ocean-demo`, commit
  `5da3738354b872cb718978a2a29ce44e92bcf54e`, adapted to the page's markup and to the renderer above.
- `assets/terrain.bin` is the baked sea floor; `assets/fallback.webp` is the still shown without WebGPU.

Status: the renderer's shaders build with the site's compiler pin (`809cff68`).

Update the renderer to another commit with one command, from a checkout of `typeshade/typeshade` that has the commit:

    node scripts/import-ocean-renderer.mjs <checkout> <commit id>

The script copies the files `sim.ts` and `scene.ts` reach, unchanged, and records the commit in this file and in `renderer/COMMIT`.
