# Ocean tech demo source

Source of the live view on `/demo/ocean/`. It is bundled by the site's own Astro/Vite build.

- `renderer/` is a copy of `scratch/ocean/` in `typeshade/typeshade`, branch
  `claude/scratch-ocean-measurement`, commit `b56253ffdb80490af0f56a9dd7222a66da232ee7`. Only the files
  the demo imports are copied, unchanged.
- `main.ts` is the page's entry. It follows the demo of the branch `claude/ocean-demo`, commit
  `5da3738354b872cb718978a2a29ce44e92bcf54e`, adapted to the page's markup and to the renderer above.
- `assets/terrain.bin` is the baked sea floor; `assets/fallback.webp` is the still shown without WebGPU.

Status: the renderer's shaders need compiler commit `1c779102e` or later (first on `main` in `ae16584df`).
The site pins `c99b151`, where `water.shade.ts` fails with TS8003, so this build does not pass yet.

Update the renderer to another commit with one command, from a checkout of `typeshade/typeshade` that has the commit:

    node scripts/import-ocean-renderer.mjs <checkout> <commit id>

The script copies the files `sim.ts` and `scene.ts` reach, unchanged, and records the commit in this file and in `renderer/COMMIT`.
