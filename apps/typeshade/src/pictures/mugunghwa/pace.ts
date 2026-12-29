/** The time at which the wood reaches the side of the screen, and the one at which the first leaf comes. */
const START = 0.16;
const LEAVES = 0.2;

/**
 * The two clocks of the picture, in seconds of the garden. The wood never waits. The leaves and the
 * flowers wait at the first leaf until they can be drawn, and then run up to twice as fast until
 * they have caught up with it.
 */
export function clocks(pace: number) {
  let wood = START;
  let lag = 0;
  return {
    step(elapsed: number, ready: boolean) {
      const by = elapsed * pace;
      wood += by;
      if (ready) lag -= by * Math.min(1, lag * 2);
      else lag = Math.max(0, wood - START - LEAVES);
      return { wood, rest: wood - lag };
    },
    again() {
      wood = START;
      lag = 0;
    },
  };
}
