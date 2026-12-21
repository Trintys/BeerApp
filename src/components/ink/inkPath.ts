// Hand-drawn outlines in the bottle's ink style (Figma "UI v1 · style from the
// bottle", section Lines): round caps, soft corners of about 16, sides that
// wobble a little instead of being ruler-straight, and a short overlap where
// the pen starts and ends. Figma draws each outline at one fixed size; the app
// needs them at any size, so the same construction is generated here. A seed
// keeps each outline's wobble the same on every render.

/** A small, repeatable random generator (mulberry32). */
function random(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Turns any string (e.g. a component name) into a seed. */
export function seedOf(text: string): number {
  let hash = 2166136261
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619)
  return hash >>> 0
}

const round = (n: number) => Math.round(n * 100) / 100

interface BoxOptions {
  /** Corner radius, about 16 in Figma. */
  radius?: number
  /** How far the sides wander, in px (Figma: about 1). */
  wobble?: number
  seed?: number
  /** Inset from the box edge, so a stroke isn't clipped. */
  inset?: number
  /** Add the pen's start and end overlap (outlines only, not fills). */
  overlap?: boolean
}

/**
 * A wobbly rounded rectangle of w × h. Each side is split into a few segments
 * whose points drift by up to `wobble` px, like the Figma outlines (e.g. the
 * button's "Ink outline"). Corners are quadratic curves.
 */
export function inkBoxPath(w: number, h: number, options: BoxOptions = {}): string {
  const { wobble = 1, seed = 1, inset = 1.5, overlap = true } = options
  const rnd = random(seed)
  const j = () => (rnd() * 2 - 1) * wobble
  const x0 = inset
  const y0 = inset
  const x1 = Math.max(x0 + 1, w - inset)
  const y1 = Math.max(y0 + 1, h - inset)
  const r = Math.min(options.radius ?? 16, (x1 - x0) / 2, (y1 - y0) / 2)

  // Points along a side, every ~100 px (at least one in the middle).
  const side = (ax: number, ay: number, bx: number, by: number, horizontal: boolean) => {
    const length = Math.hypot(bx - ax, by - ay)
    const n = Math.max(1, Math.round(length / 100))
    const parts: string[] = []
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1)
      const x = ax + (bx - ax) * t + (horizontal ? 0 : j())
      const y = ay + (by - ay) * t + (horizontal ? j() : 0)
      parts.push(`L${round(x)} ${round(y)}`)
    }
    parts.push(`L${round(bx + (horizontal ? 0 : j() * 0.4))} ${round(by + (horizontal ? j() * 0.4 : 0))}`)
    return parts.join('')
  }

  const start = `M${round(x0 + r)} ${round(y0 + j() * 0.5)}`
  const d = [
    start,
    side(x0 + r, y0, x1 - r, y0, true),
    `Q${round(x1)} ${round(y0)} ${round(x1)} ${round(y0 + r)}`,
    side(x1, y0 + r, x1, y1 - r, false),
    `Q${round(x1)} ${round(y1)} ${round(x1 - r)} ${round(y1)}`,
    side(x1 - r, y1, x0 + r, y1, true),
    `Q${round(x0)} ${round(y1)} ${round(x0)} ${round(y1 - r)}`,
    side(x0, y1 - r, x0, y0 + r, false),
    `Q${round(x0)} ${round(y0)} ${round(x0 + r)} ${round(y0)}`,
  ]
  // The pen runs on a little past where it started (Figma: about 14 px).
  if (overlap) d.push(`L${round(x0 + r + 14)} ${round(y0 + 0.8 + j() * 0.3)}`)
  else d.push('Z')
  return d.join('')
}

/**
 * A wobbly circle of the given diameter, like the profile icon's "Ink circle":
 * a polyline of short steps whose radius drifts, with the same pen overlap.
 */
export function inkCirclePath(size: number, options: { seed?: number; wobble?: number; inset?: number } = {}): string {
  const { seed = 1, wobble = 0.9, inset = 1.5 } = options
  const rnd = random(seed)
  const c = size / 2
  const r = c - inset - wobble
  const steps = Math.max(24, Math.round(size * 1.1))
  const points: string[] = []
  const startAngle = -Math.PI * 0.65
  for (let i = 0; i <= steps + 3; i++) {
    const a = startAngle + (i / steps) * Math.PI * 2
    const rr = r + (rnd() * 2 - 1) * wobble
    points.push(`${i === 0 ? 'M' : 'L'}${round(c + Math.cos(a) * rr)} ${round(c + Math.sin(a) * rr)}`)
  }
  return points.join('')
}

/** A loose scribbled line of length w (Figma "Scribble underline", "Ground line"). */
export function scribblePath(w: number, options: { seed?: number; wobble?: number; step?: number; y?: number } = {}): string {
  const { seed = 1, wobble = 0.8, step = 12, y = 2 } = options
  const rnd = random(seed)
  const points: string[] = [`M0.6 ${round(y)}`]
  for (let x = step; x < w - 0.6; x += step) points.push(`L${round(x)} ${round(y + (rnd() * 2 - 1) * wobble)}`)
  points.push(`L${round(w - 0.6)} ${round(y + (rnd() * 2 - 1) * wobble)}`)
  return points.join('')
}
