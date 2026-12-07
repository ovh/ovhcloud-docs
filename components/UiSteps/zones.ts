/** One highlight box of a frame, in % of the frame: [x, y, width, height]. */
export type Zone = readonly [number, number, number, number];

const inFrame = (n: number) => Math.max(0, Math.min(100, n));
const round = (n: number) => Math.round(n * 100) / 100;

/**
 * A box as a guide gives it, kept inside the frame. Null for anything that is
 * not four numbers, or that leaves nothing to show once cut to the frame.
 */
export function toZone(raw: unknown): Zone | null {
  if (!Array.isArray(raw) || raw.length !== 4) return null;
  if (raw.some((n) => typeof n !== 'number' || !Number.isFinite(n))) {
    return null;
  }
  const [x, y, width, height] = raw as number[];
  const left = inFrame(x);
  const top = inFrame(y);
  const right = inFrame(x + width);
  const bottom = inFrame(y + height);
  if (right <= left || bottom <= top) return null;
  return [round(left), round(top), round(right - left), round(bottom - top)];
}

/** The boxes of a step that can be drawn, in the order given. */
export function toZones(raw: unknown): Zone[] {
  if (!Array.isArray(raw)) return [];
  return raw.map(toZone).filter((zone): zone is Zone => zone !== null);
}

/** Where a box sits over its frame. */
export function zoneStyle([x, y, width, height]: Zone) {
  return {
    left: `${x}%`,
    top: `${y}%`,
    width: `${width}%`,
    height: `${height}%`,
  };
}

/**
 * The shade over a frame: everything but its boxes, as a clip-path. One
 * outline goes round the frame and round each box; the even-odd rule leaves
 * the boxes open. Null with no box: a frame with nothing to point at is not
 * shaded.
 */
export function shadePath(zones: readonly Zone[]): string | null {
  if (!zones.length) return null;
  const frame = '0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%';
  const boxes = zones.map(([x, y, width, height]) => {
    const right = round(x + width);
    const bottom = round(y + height);
    return `${x}% ${y}%, ${x}% ${bottom}%, ${right}% ${bottom}%, ${right}% ${y}%, ${x}% ${y}%, 0% 0%`;
  });
  return `polygon(evenodd, ${[frame, ...boxes].join(', ')})`;
}
