// The + button: "Bottle 1 · Tall & slim" (README "Counter screen", decided
// 10 Dec 2026). Drawn from Figma (file NAijoLEYKs1I2LcChjM8Pg, page
// "Counter – v12 ink shapes", section "v13 · Bottle variations"): the
// component set "Bottle 1 · Tall & slim / + Button" (144:721) and
// "Beer pop / Ink" (73:9). The paths are Figma's exports, unchanged, so the
// wobbly ink lines keep their weights.
//
// Motion follows the Figma prototype, state by state (Web Animations, no
// library): touch-down → Pressed; release → Clink → Rebound → Spill → hold →
// Settle → Rest. Positions in POSES are each layer's place in that state,
// worked out from the Figma frames (300 × 300 units, same as the viewBox).
//
// The tap counts on release; sliding the finger off cancels. A new tap during
// the animation counts too and restarts it. With reduced motion: a short press
// and a fading "+1", nothing tips or flies. One tap in three the pop says
// "γεια μας!" instead of "+1" (Billis, 22 Dec 2026): hand-lettered ink, same motion. Sound and vibration are extras
// that may be missing on a phone (README "Phone limitations").

import { useEffect, useRef, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'
import { playCling, preloadCling } from '../cling'

type Part = 'vessel' | 'cap' | 'newCap' | 'bubbles' | 'foamL1' | 'foamL2' | 'foamR1' | 'foamR2' | 'pop' | 'popGreek'
type State = 'rest' | 'pressed' | 'clink' | 'rebound' | 'spill' | 'settle'

interface Pose {
  x?: number
  y?: number
  rotate?: number
  scaleX?: number
  scaleY?: number
  opacity?: number
}

/** Point each part turns and squashes around: the bottle's base, and the middle of the crown cap. */
const PIVOT: Partial<Record<Part, [number, number]>> = {
  vessel: [165, 260],
  cap: [165, 65.15],
}

/** Each part's place in each state, relative to Rest (Figma's layer positions). */
const POSES: Record<State, Partial<Record<Part, Pose>>> = {
  rest: {
    vessel: {},
    cap: {},
    newCap: { opacity: 0 },
    bubbles: {},
    foamL1: { opacity: 0 },
    foamL2: { opacity: 0 },
    foamR1: { opacity: 0 },
    foamR2: { opacity: 0 },
    pop: { opacity: 0 },
  },
  pressed: {
    vessel: { scaleX: 1.06, scaleY: 0.9 },
  },
  clink: {
    vessel: { x: -1, y: -17.5, rotate: -9 },
    foamL1: { x: -40, y: -14, opacity: 1 },
    foamL2: { x: -28, y: -26, opacity: 1 },
  },
  rebound: {
    vessel: { x: 0.3, y: -7.2, rotate: 6 },
    cap: { x: 37.6, y: -32.9, rotate: 50 },
    bubbles: { y: -16 },
    foamL1: { x: -128, y: 121.5, opacity: 1 },
    foamL2: { x: -121, y: 90.5, opacity: 1 },
    foamR1: { x: 34, y: -16, opacity: 1 },
    foamR2: { x: 26, y: -28, opacity: 1 },
    pop: { y: -52.5, opacity: 1 },
  },
  spill: {
    vessel: { x: -0.1, y: -2.1, rotate: -1.5 },
    cap: { x: 84.1, y: 188.4, rotate: -170 },
    bubbles: { y: -30, opacity: 0.5 },
    foamL1: { x: -128, y: 184.5, opacity: 1 },
    foamL2: { x: -113, y: 192.5, opacity: 1 },
    foamR1: { x: 93, y: 186.5, opacity: 1 },
    foamR2: { x: 114, y: 192.5, opacity: 1 },
    pop: { y: -74, opacity: 1 },
  },
  settle: {
    cap: { x: 84.1, y: 188.4, rotate: -170, opacity: 0 },
    newCap: { opacity: 1 },
    bubbles: { y: -36, opacity: 0 },
    foamL1: { x: -128, y: 184.5, opacity: 0 },
    foamL2: { x: -113, y: 192.5, opacity: 0 },
    foamR1: { x: 93, y: 186.5, opacity: 0 },
    foamR2: { x: 114, y: 192.5, opacity: 0 },
    pop: { y: -114.5, opacity: 0 },
  },
}

// The Greek pop ("γεια μας!") moves exactly like the "+1" pop.
for (const state of Object.keys(POSES) as State[]) {
  const pop = POSES[state].pop
  if (pop) POSES[state].popGreek = pop
}

const PARTS = Object.keys(POSES.rest) as Part[]

/** One tap in three, the pop says "γεια μας!" instead of "+1" (Billis, 22 Dec 2026). Display only. */
export const GREEK_POP_CHANCE = 1 / 3

const PRESS_MS = 80
const CLINK_MS = 110
/** Figma's "ease out back": a little overshoot as the bottle lands. */
const EASE_OUT_BACK = 'cubic-bezier(0.34, 1.56, 0.64, 1)'

/** After release: each step's state, how long it takes to get there and its easing (Figma prototype). */
const AFTER_RELEASE: { to: State; ms: number; easing: string }[] = [
  { to: 'clink', ms: CLINK_MS, easing: 'ease-out' },
  { to: 'rebound', ms: 160, easing: 'ease-in-out' },
  { to: 'spill', ms: 380, easing: EASE_OUT_BACK },
  { to: 'spill', ms: 450, easing: 'linear' }, // hold
  { to: 'settle', ms: 350, easing: 'ease-out' },
  // Then straight back to Rest: the animation ends and every part is at rest.
]

function poseOf(state: State, part: Part): Pose {
  // A state lists only what moves; everything else is as at rest.
  return POSES[state][part] ?? POSES.rest[part] ?? {}
}

function keyframe(part: Part, pose: Pose): Keyframe {
  const { x = 0, y = 0, rotate = 0, scaleX = 1, scaleY = 1, opacity = 1 } = pose
  const [px, py] = PIVOT[part] ?? [0, 0]
  return {
    // Same list of functions in every keyframe, so each one interpolates on its own.
    transform: `translate(${x}px, ${y}px) translate(${px}px, ${py}px) rotate(${rotate}deg) scale(${scaleX}, ${scaleY}) translate(${-px}px, ${-py}px)`,
    opacity,
  }
}

function reducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

/** A short buzz on phones that support it (Android). Never required. */
function buzz(): void {
  try {
    navigator.vibrate?.(12)
  } catch {
    // No vibration: fine.
  }
}

interface Props {
  /** Adds the beer. Called once per tap, on release. */
  onTap: () => void
}

export function BeerButton({ onTap }: Props) {
  const parts = useRef<Partial<Record<Part, SVGGElement | null>>>({})
  const running = useRef<Animation[]>([])
  /** The finger that is pressing right now, if any. */
  const pointer = useRef<number | null>(null)

  // Load the cheers sound now, so the first tap already clinks.
  useEffect(preloadCling, [])

  function stopAll() {
    for (const animation of running.current) animation.cancel()
    running.current = []
  }

  function animate(part: Part, frames: Keyframe[], duration: number, fill: FillMode = 'none') {
    const element = parts.current[part]
    if (!element?.animate) return
    running.current.push(element.animate(frames, { duration, fill }))
  }

  /** From one state to another, for every part that changes. */
  function go(from: State, to: State, duration: number, easing: string, fill: FillMode) {
    for (const part of PARTS) {
      const a = poseOf(from, part)
      const b = poseOf(to, part)
      if (JSON.stringify(a) === JSON.stringify(b)) continue
      animate(part, [{ ...keyframe(part, a), easing }, keyframe(part, b)], duration, fill)
    }
  }

  function press() {
    stopAll() // a tap during the last animation starts it over
    if (reducedMotion()) {
      animate('vessel', [keyframe('vessel', {}), keyframe('vessel', { scaleX: 1.02, scaleY: 0.97 })], PRESS_MS, 'forwards')
    } else {
      go('rest', 'pressed', PRESS_MS, 'ease-out', 'forwards')
    }
  }

  function cancel() {
    stopAll()
    if (!reducedMotion()) go('pressed', 'rest', 120, 'ease-out', 'none')
  }

  function release() {
    onTap()
    playCling(CLINK_MS / 1000) // the clink lands when the bottle tips
    buzz()
    stopAll()

    // Which words pop out of this tap; the beer counts the same either way.
    const popPart: Part = Math.random() < GREEK_POP_CHANCE ? 'popGreek' : 'pop'

    if (reducedMotion()) {
      const pop = poseOf('rebound', popPart)
      animate(popPart, [keyframe(popPart, { ...pop, opacity: 0 }), keyframe(popPart, pop), keyframe(popPart, pop), keyframe(popPart, { ...pop, opacity: 0 })], 700)
      return
    }

    // One animation per part from Pressed to Settle, with each step's easing.
    const total = AFTER_RELEASE.reduce((sum, step) => sum + step.ms, 0)
    for (const part of PARTS) {
      if ((part === 'pop' || part === 'popGreek') && part !== popPart) continue // stays hidden
      const frames: Keyframe[] = [{ ...keyframe(part, poseOf('pressed', part)), offset: 0 }]
      let elapsed = 0
      for (const step of AFTER_RELEASE) {
        frames[frames.length - 1].easing = step.easing
        elapsed += step.ms
        frames.push({ ...keyframe(part, poseOf(step.to, part)), offset: elapsed / total })
      }
      animate(part, frames, total)
    }
  }

  function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 || pointer.current !== null) return
    pointer.current = event.pointerId
    // Touch captures the finger to the button; let go of it so sliding off is noticed.
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    press()
  }

  function onPointerUp(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerId !== pointer.current) return
    pointer.current = null
    release()
  }

  function onPointerOff(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerId !== pointer.current) return
    pointer.current = null
    cancel()
  }

  // Keyboard (Enter, Space): a click with no pointer behind it. Pointer taps
  // already counted on release, so their click is ignored.
  function onClick(event: MouseEvent<HTMLButtonElement>) {
    if (event.detail === 0) release()
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== ' ' && event.key !== 'Enter') return
    // Holding the key down is one beer, not a stream of them.
    if (event.repeat) event.preventDefault()
    else press()
  }

  const set = (part: Part) => (element: SVGGElement | null) => {
    parts.current[part] = element
  }

  return (
    <button
      className="beer-button"
      type="button"
      aria-label="Add a beer"
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerOff}
      onPointerCancel={onPointerOff}
      onClick={onClick}
      onKeyDown={onKeyDown}
      onContextMenu={(event) => event.preventDefault()}
    >
      <svg viewBox="0 0 300 300" width="300" height="300" fill="none" aria-hidden="true">
        <path
          d="M58 262L118 260.5M126 262L238 263M246 261.5L254 262"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#141414"
        />
        <g ref={set('vessel')}>
          <path
            d="M143.08 163.94C142.69 152.94 154.6 146.34 157.9 130.94L159.6 78.4401L177.6 76.1401L177.43 130.94C180.61 146.34 195.89 152.94 195.35 163.94L196.08 258.18L144.84 260.54L143.08 163.94Z"
            fill="#FFD43B"
          />
          <path
            d="M155.1 71.54V122.14C154.49 139.74 135.52 146.34 136.44 166.14V248.74C136.44 259.36 193.56 259.36 193.56 248.74V166.14C194.48 146.34 175.51 139.74 174.9 122.14V71.54"
            strokeWidth="3"
            stroke="#141414"
          />
          <path d="M153.3 76.1401C160.5 79.5901 169.5 79.5901 176.7 76.1401" strokeWidth="2" strokeLinejoin="round" stroke="#141414" />
          <path d="M160.5 87.6401V117.54" strokeWidth="1.2" strokeLinejoin="round" stroke="#141414" />
          <path d="M141.48 239.3V248.74" strokeWidth="1.2" strokeLinejoin="round" stroke="#141414" />
          <path d="M167.7 92.2401L172.2 87.6401" strokeWidth="1.6" strokeLinejoin="round" stroke="#141414" />
          <path d="M167.7 103.74L172.2 99.1401" strokeWidth="1.6" strokeLinejoin="round" stroke="#141414" />
          <path d="M167.7 115.24L172.2 110.64" strokeWidth="1.6" strokeLinejoin="round" stroke="#141414" />
          <path
            d="M133.18 178.77C156.4 175.62 175.32 175.62 196.82 178.77L195.96 229.17C175.32 232.31 156.4 232.31 134.04 229.17L133.18 178.77Z"
            fill="white"
            strokeWidth="2.5"
            strokeLinecap="round"
            stroke="#141414"
          />
          <g ref={set('bubbles')}>
            <path
              className="beer__bubble"
              d="M160.81 163.936C160.81 160.616 165.81 160.616 165.81 163.936C165.81 167.266 160.81 167.266 160.81 163.936Z"
              strokeWidth="1.6"
              stroke="#141414"
            />
            <path
              className="beer__bubble"
              d="M166.44 151.835C166.44 149.175 170.44 149.175 170.44 151.835C170.44 154.495 166.44 154.495 166.44 151.835Z"
              strokeWidth="1.6"
              stroke="#141414"
            />
            <path
              className="beer__bubble"
              d="M163.2 137.545C163.2 135.145 166.8 135.145 166.8 137.545C166.8 139.935 163.2 139.935 163.2 137.545Z"
              strokeWidth="1.6"
              stroke="#141414"
            />
          </g>
          <path d="M165.88 189.29L164.12 218.74" strokeWidth="7" strokeLinejoin="round" stroke="#141414" />
          <path d="M150.86 204.9L179.72 203.13" strokeWidth="7" strokeLinejoin="round" stroke="#141414" />
          {/* The new cap that appears in Settle, and the cap that flies off. */}
          <g ref={set('newCap')} className="beer__new-cap">
            <Crown />
          </g>
          <g ref={set('cap')}>
            <Crown />
          </g>
        </g>
        <g transform="translate(152 58.5)">
          <g ref={set('foamL1')} className="beer__foam">
            <path
              d="M1 9.20932C1 0.209318 13 -1.79068 14 5.20932C21 3.20932 23 14.2093 16 17.2093C9 21.2093 1 17.2093 1 9.20932Z"
              {...FOAM}
            />
          </g>
        </g>
        <g transform="translate(162 56.5)">
          <g ref={set('foamL2')} className="beer__foam">
            <path
              d="M1 6.74652C1 0.446522 9.4 -0.953478 10.1 3.94652C15 2.54652 16.4 10.2465 11.5 12.3465C6.6 15.1465 1 12.3465 1 6.74652Z"
              {...FOAM}
            />
          </g>
        </g>
        <g transform="translate(160 58.5)">
          <g ref={set('foamR1')} className="beer__foam">
            <path
              d="M1 8.38839C1 0.288386 11.8 -1.51161 12.7 4.78839C19 2.98839 20.8 12.8884 14.5 15.5884C8.2 19.1884 1 15.5884 1 8.38839Z"
              {...FOAM}
            />
          </g>
        </g>
        <g transform="translate(162 56.5)">
          <g ref={set('foamR2')} className="beer__foam">
            <path
              d="M1 6.33606C1 0.486057 8.8 -0.813944 9.45 3.73606C14 2.43606 15.3 9.58606 10.75 11.5361C6.2 14.1361 1 11.5361 1 6.33606Z"
              {...FOAM}
            />
          </g>
        </g>
        <g transform="translate(110 76)">
          <g ref={set('pop')} className="beer__pop">
            <BeerPop />
          </g>
        </g>
        {/* Same centre as the "+1" (150, 99.5), wider and taller. */}
        <g transform="translate(43.5 67.5)">
          <g ref={set('popGreek')} className="beer__pop">
            <BeerPopGreek />
          </g>
        </g>
      </svg>
    </button>
  )
}

const FOAM = {
  fill: 'white',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  stroke: '#141414',
} as const

/** The crown cap on the bottle. */
function Crown() {
  return (
    <>
      <path
        d="M150.6 70.9399L151.5 60.1399L154.65 61.9399L157.35 58.3399L160.05 61.0399L163.2 57.4399L165.9 60.1399L169.05 57.4399L171.75 61.0399L174.45 58.3399L177.15 61.9399L179.4 60.1399V70.9399C170.4 73.6399 159.6 73.6399 150.6 70.9399Z"
        fill="white"
        strokeWidth="2.5"
        strokeLinecap="round"
        stroke="#141414"
      />
      <path d="M153.3 65.54C160.5 67.34 169.5 67.34 176.7 65.54" strokeWidth="1.4" strokeLinejoin="round" stroke="#141414" />
    </>
  )
}

/** "Beer pop / Ink" (Figma 73:9): an ink "+1" on a yellow marker blob, 80 × 47. */
function BeerPop() {
  const ink = { strokeLinecap: 'round', strokeLinejoin: 'round', stroke: '#141414' } as const
  return (
    <>
      <path
        d="M12 9.60005C26 3.60005 58 4.60005 70 11.6001C79 18.6001 76 37.6001 63 41.6001C45 46.6001 20 45.6001 9.99999 38.6001C1.99999 31.6001 2.99999 15.6001 12 9.60005Z"
        fill="#FFD43B"
      />
      <path d="M23 12.6L22 33.6" strokeWidth="4.5" {...ink} />
      <path d="M12.5 23.6L33 22.1" strokeWidth="4.5" {...ink} />
      <path d="M41 17.1L50 10.1L49.5 35.1" strokeWidth="4.5" {...ink} />
      <path d="M42.5 35.6L56.5 34.9" strokeWidth="3.5" {...ink} />
      <path d="M66 6.60004L71 1.10004" strokeWidth="2.2" {...ink} />
      <path d="M70 14.6L77.5 12.6" strokeWidth="2.2" {...ink} />
      <path d="M3 4.60004L7 9.10004" strokeWidth="2.2" {...ink} />
    </>
  )
}

/** "Beer pop / Ink · γεια μας!" (Figma 214:22): hand-lettered ink on a wider marker blob, 213x64. Matches Figma's paths, including the final ς's tail that Billis redrew there on 22 Dec. */
function BeerPopGreek() {
  const ink = { strokeLinecap: 'round', strokeLinejoin: 'round', stroke: '#141414' } as const
  return (
    <>
      <path
        d="M12 9.60005C26 3.60005 58 4.60005 70 11.6001C79 18.6001 76 37.6001 63 41.6001C45 46.6001 20 45.6001 9.99999 38.6001C1.99999 31.6001 2.99999 15.6001 12 9.60005Z"
        transform="scale(2.6625 1.3617)"
        fill="#FFD43B"
      />
      <path d="M196 9L201 3" strokeWidth="2.2" {...ink} />
      <path d="M204 19L212 17" strokeWidth="2.2" {...ink} />
      <path d="M3 6L7.5 10.5" strokeWidth="2.2" {...ink} />
      <g transform="translate(22.00 9)">
        <path d="M1 20C3 27 6 31 8 33" transform="translate(0 0)" strokeWidth="4" {...ink} />
        <path d="M15 20C12 29 9 37 5 44" transform="translate(0 0)" strokeWidth="4" {...ink} />
        <path d="M12 21C8 18 3 20 4 24C5 28 9 27 10 27C6 28 3 30 4 33C6 37 11 36 13 33" transform="translate(23 0)" strokeWidth="4" {...ink} />
        <path d="M2 20L2 31C2 34 4 36 7 35" transform="translate(43 0)" strokeWidth="4" {...ink} />
        <path d="M13 21C6 17 1 24 3 30C5 36 11 36 14 30" transform="translate(57 0)" strokeWidth="4" {...ink} />
        <path d="M14 20L14 35" transform="translate(57 0)" strokeWidth="4" {...ink} />
        <path d="M2 20L2 44" transform="translate(92 0)" strokeWidth="4" {...ink} />
        <path d="M2 29C3 37 11 38 13 31L13 21" transform="translate(92 0)" strokeWidth="4" {...ink} />
        <path d="M13 31C13 35 15 36 17 34" transform="translate(92 0)" strokeWidth="4" {...ink} />
        <path d="M13 21C6 17 1 24 3 30C5 36 11 36 14 30" transform="translate(116 0)" strokeWidth="4" {...ink} />
        <path d="M14 20L14 35" transform="translate(116 0)" strokeWidth="4" {...ink} />
        <path d="M13 21C5 17 1 25 4 30C6 34 10 34 10 38C10 41 2 43.5 4 41.5" transform="translate(139 0)" strokeWidth="4" {...ink} />
        <path d="M2.5 9L2.5 27" transform="translate(164 0)" strokeWidth="4.5" {...ink} />
        <path d="M2.5 33.5L2.6 33.6" transform="translate(164 0)" strokeWidth="5" {...ink} />
      </g>
    </>
  )
}
