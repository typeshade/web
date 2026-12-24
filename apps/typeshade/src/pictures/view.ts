// Looking closer: two fingers, a double click, ctrl and the wheel, or the button. While it is enlarged
// the wheel alone enlarges too, and a drag moves the picture. A page around it still scrolls up and down
// while the whole picture is shown. The whole picture stands in the stage. The canvas may reach higher
// than the stage, and an enlarged picture fills that room too.

export interface View {
  /** How much it is enlarged now; 1 shows all of it. */
  size: number;
  /** The place of the picture in the middle of the screen, in its own units. */
  x: number;
  y: number;
}

interface Rules {
  /** The picture is dragged while all of it is shown: how far from where the finger came down. */
  drag(x: number, y: number): void;
  drop(): void;
  wake(): void;
  /** Units of the picture in one CSS pixel while all of it is shown. */
  unit(): number;
  most: number;
}

/** How the stage lies in its canvas, which ends where the stage ends. */
export function standing(stage: HTMLElement, canvas: HTMLCanvasElement) {
  const share = Math.min(1, stage.clientHeight / Math.max(canvas.clientHeight, 1));
  return {
    /** The height of the stage, where the canvas is 1. */
    share,
    /** How far the middle of the stage is below the middle of the canvas, whose half is 1. */
    low: 1 - share,
    /** How far the middle of the picture may go up when it is enlarged, for half its height. */
    up: (half: number, size: number) => Math.max(0, half - (half * (2 - share)) / (share * size)),
  };
}

export function lookCloser(stage: HTMLElement, button: HTMLButtonElement, rules: Rules) {
  // The words of the button are in the page's language; Astryx's Button keeps them in a span.
  const words = button.querySelector('span[dir]') ?? button;
  const view: View = { size: 1, x: 0, y: 0 };
  const goal = { size: 1, x: 0, y: 0 };
  const speed = { size: 0, x: 0, y: 0 };
  const fingers = new Map<number, { x: number; y: number }>();
  let from = { x: 0, y: 0 };
  let moved = 0;
  let wheeled = -Infinity;
  const clamp = (v: number, low: number, high: number) => Math.min(Math.max(v, low), high);
  const middle = () => {
    const box = stage.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  };
  /** Enlarges about a place on the screen, which stays where it is. */
  const enlarge = (size: number, at: { x: number; y: number }) => {
    const next = clamp(size, 1, rules.most);
    const m = middle();
    const k = rules.unit() * (1 / goal.size - 1 / next);
    goal.x += (at.x - m.x) * k;
    goal.y -= (at.y - m.y) * k;
    goal.size = next;
    rules.wake();
  };
  const spread = () => {
    const [a, b] = [...fingers.values()] as [{ x: number; y: number }, { x: number; y: number }];
    return {
      far: Math.max(Math.hypot(a.x - b.x, a.y - b.y), 1),
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
    };
  };
  stage.addEventListener('pointerdown', (e) => {
    if ((e.target as Element).closest('button, a')) return;
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    stage.setPointerCapture(e.pointerId);
    from = { x: e.clientX, y: e.clientY };
    if (fingers.size > 1) rules.drop();
  });
  stage.addEventListener('pointermove', (e) => {
    const finger = fingers.get(e.pointerId);
    if (!finger) return;
    if (fingers.size === 2) {
      const before = spread();
      Object.assign(finger, { x: e.clientX, y: e.clientY });
      const after = spread();
      enlarge((goal.size * after.far) / before.far, after);
      goal.x -= ((after.x - before.x) * rules.unit()) / goal.size;
      goal.y += ((after.y - before.y) * rules.unit()) / goal.size;
    } else if (goal.size > 1.02) {
      goal.x -= ((e.clientX - finger.x) * rules.unit()) / goal.size;
      goal.y += ((e.clientY - finger.y) * rules.unit()) / goal.size;
      Object.assign(finger, { x: e.clientX, y: e.clientY });
    } else {
      Object.assign(finger, { x: e.clientX, y: e.clientY });
      rules.drag(e.clientX - from.x, e.clientY - from.y);
    }
    moved = e.timeStamp;
    rules.wake();
  });
  const lift = (e: PointerEvent) => {
    if (!fingers.delete(e.pointerId)) return;
    rules.drop();
    rules.wake();
  };
  stage.addEventListener('pointerup', lift);
  stage.addEventListener('pointercancel', lift);
  stage.addEventListener(
    'wheel',
    (e) => {
      // The turn of the wheel that ends at the whole picture does not run on into the page.
      const same = e.timeStamp - wheeled < 250;
      if (!e.ctrlKey && goal.size <= 1.02 && !same) return;
      e.preventDefault();
      wheeled = moved = e.timeStamp;
      if (!e.ctrlKey && goal.size <= 1.02) return;
      const far = e.deltaY * (e.deltaMode === WheelEvent.DOM_DELTA_LINE ? 33 : 1);
      // A pinch on a trackpad comes as ctrl and small steps, a notch of a mouse as about 100.
      const rate = e.ctrlKey && Math.abs(far) < 50 ? 0.01 : 0.002;
      enlarge(goal.size * Math.exp(-far * rate), { x: e.clientX, y: e.clientY });
    },
    { passive: false },
  );
  stage.addEventListener('dblclick', (e) => {
    if ((e.target as Element).closest('button, a')) return;
    moved = e.timeStamp;
    if (goal.size > 1.02) Object.assign(goal, { size: 1, x: 0, y: 0 });
    else enlarge(Math.min(2, rules.most), { x: e.clientX, y: e.clientY });
    rules.wake();
  });
  button.onclick = () => {
    if (goal.size > 1.02) Object.assign(goal, { size: 1, x: 0, y: 0 });
    else enlarge(rules.most, middle());
    rules.wake();
  };
  return {
    view,
    whole() {
      Object.assign(goal, { size: 1, x: 0, y: 0 });
    },
    /** Goes on by `elapsed` seconds. The place stays as near the middle as `room` says for the size it goes to. */
    step(
      elapsed: number,
      room: (size: number) => { x: number; up: number; down: number },
      at_once: boolean,
    ) {
      const most = room(goal.size);
      goal.x = clamp(goal.x, -most.x, most.x);
      goal.y = clamp(goal.y, -most.down, most.up);
      if (at_once) Object.assign(view, goal);
      else
        for (const key of ['size', 'x', 'y'] as const) {
          // A soft spring that runs a little past its end.
          for (let i = 0; i < 4; i++) {
            speed[key] += ((goal[key] - view[key]) * 130 - speed[key] * 18) * (elapsed / 4);
            view[key] += speed[key] * (elapsed / 4);
          }
        }
      view.size = Math.max(view.size, 0.94);
      const label = (goal.size > 1.02 ? button.dataset.whole : button.dataset.closer) ?? '';
      if (button.querySelector('svg')) button.ariaLabel = button.title = label;
      else if (words.textContent !== label) words.textContent = label;
      stage.toggleAttribute('data-close', goal.size > 1.02);
      stage.style.touchAction = goal.size > 1.02 ? 'none' : 'pan-y';
      return moved > 0 && Math.abs(speed.x) + Math.abs(speed.y) + Math.abs(speed.size) > 0.001;
    },
  };
}
