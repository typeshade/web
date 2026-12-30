/**
 * Lets a picture record its next frame while the GPU still runs the last one. Each call takes the
 * promise of the frame just submitted, and waits for the one before it. A loop that waits for its
 * own frame misses every other refresh of the screen.
 */
export function oneAhead() {
  let before: Promise<void> | undefined;
  return async (submitted: Promise<void>) => {
    const last = before;
    before = submitted;
    await last;
  };
}
