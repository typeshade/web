// The pacer the public page uses. renderer/pacer.ts is a measurement safety rule: it stops the
// run at any GPU submission over `hardms` (10) and sleeps after each one for `duty` (0.7). On a
// visitor's machine a first-frame shader compile or a tab switch takes longer than that, so the
// page must not stop, and it gains nothing from sleeping. astro.config.mjs points the renderer's
// `./pacer.ts` imports here (scripts/ocean-pacer-plugin.mjs), so renderer/ stays an unchanged copy.
// The query parameters still win, so the measurement harness can set them explicitly.
import { pacerOptions as measuredOptions, type PacerOptions } from './renderer/pacer.ts';

export * from './renderer/pacer.ts';

/** Defaults of the public page; any query parameter in `num` overrides them. */
export const PUBLIC_DEFAULTS: Readonly<Record<string, number>> = { hardms: Infinity, duty: 1 };

export function pacerOptions(num: (k: string, d: number) => number): PacerOptions {
  return measuredOptions((k, d) => num(k, PUBLIC_DEFAULTS[k] ?? d));
}
