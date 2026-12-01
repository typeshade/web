// What the compiler records about each example's host.ts, read from its `example.json`
// (`host`, `waitsFor`, `reason`; compiler change 0145, amendment A2) and carried to the
// Playground as it is. The site retypes none of it: a state it cannot read stops the build.
// Browser-safe: it imports nothing, so the page script and the build share one decision.

export type HostState =
  | { readonly kind: 'run' }
  | { readonly kind: 'pending'; readonly waitsFor: string }
  | { readonly kind: 'none'; readonly reason: string };

/** What the host.ts tab holds for an example: its own file, a note that says why there is no
 *  file, or (for a file that is no example) a starter written from the module. */
export type HostShown = 'own' | 'note' | 'starter';

/** The state the manifest of example `id` records. */
export function hostStateOf(id: string, manifest: Readonly<Record<string, unknown>>): HostState {
  const { host, waitsFor, reason } = manifest;
  if (host === 'run') return { kind: 'run' };
  if (host === 'pending') {
    if (typeof waitsFor !== 'string' || waitsFor === '')
      throw new Error(`[playground] ${id} is "host": "pending" with no "waitsFor"`);
    return { kind: 'pending', waitsFor };
  }
  if (host === 'none') {
    if (typeof reason !== 'string' || reason === '')
      throw new Error(`[playground] ${id} is "host": "none" with no "reason"`);
    return { kind: 'none', reason };
  }
  throw new Error(`[playground] ${id} has no "host" of "run", "pending" or "none"`);
}

/** What the host.ts tab shows. An example with a host file shows it. A pending or none example
 *  shows the note and never a generated stand-in: the picture comes from the site's own runner
 *  (compiler change 0145, decision D-a: a pending module is shown with its module and emit). */
export function hostShown(
  example: { readonly host?: string; readonly hostState?: HostState } | undefined,
): HostShown {
  if (!example) return 'starter';
  if (example.host !== undefined) return 'own';
  return example.hostState === undefined || example.hostState.kind === 'run' ? 'starter' : 'note';
}
