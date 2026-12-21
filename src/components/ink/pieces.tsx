// Small UI v1 pieces from the Figma style sheet and components (handoff
// sections 3 and 4): the 👤 profile icon, the countdown, the marker swash, the
// back link, ink initial circles and the hairline rules.

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import chevronBack from '../../assets/ui/chevron-back.svg'
import countdownDot from '../../assets/ui/countdown-dot.svg'
import { EASE_BOUNCY, prefersReducedMotion } from '../../motion'
import { inkCirclePath, scribblePath, seedOf } from './inkPath'

/**
 * Figma `Beer / Profile icon` (176:403): the 👤 drawn in ink. The amber dot
 * means a revealed recap this phone hasn't opened yet; it pops in once (M3).
 */
export function ProfileIcon({ dot }: { dot: boolean }) {
  const dotRef = useRef<SVGCircleElement>(null)
  useEffect(() => {
    if (!dot || !dotRef.current) return
    const reduced = prefersReducedMotion()
    dotRef.current.animate(
      reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: 'scale(0)' }, { transform: 'scale(1)' }],
      { duration: reduced ? 150 : 300, easing: reduced ? 'linear' : EASE_BOUNCY },
    )
  }, [dot])

  return (
    <svg className="profile-icon" width="42" height="43" viewBox="0 0 42 43.02" fill="none" aria-hidden="true">
      <path
        d="M14.085 5.735L16.835 4.845L19.725 4.235L22.695 4.335L25.475 5.415L28.005 6.845L30.165 8.735L32.315 10.505L34.475 12.375L36.195 14.705L37.755 17.235L38.445 20.135L38.695 23.095L37.985 25.985L36.815 28.645L35.845 31.315L34.025 33.485L32.545 35.915L30.455 37.865L28.215 39.755L25.635 41.285L22.685 41.765L19.725 41.485L16.915 40.835L14.115 40.365L11.535 39.165L8.975 37.895L6.605 36.215L4.645 34.045L2.835 31.705L1.855 28.905L1.305 26.015L1.605 23.095L2.115 20.305L2.465 17.485L3.815 14.985L4.995 12.395L6.535 9.905L8.565 7.735L11.115 6.205L14.065 5.685L16.885 5.185L19.725 5.335"
        strokeWidth="2.5"
        stroke="var(--ink)"
      />
      <circle cx="20" cy="17.5" r="4.5" strokeWidth="2" stroke="var(--ink)" />
      <path d="M10 34C12 26 28 26 30 34" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke="var(--ink)" />
      {dot && (
        <circle
          ref={dotRef}
          className="profile-icon__dot"
          cx="35.5"
          cy="6.5"
          r="5.7"
          fill="var(--amber)"
          strokeWidth="1.6"
          stroke="var(--ink)"
        />
      )}
    </svg>
  )
}

/** Figma `Beer / Countdown` (176:404): amber dot with an ink ring, then the label. */
export function Countdown({ children, dot = true }: { children: ReactNode; dot?: boolean }) {
  return (
    <p className="countdown">
      {dot && <img className="countdown__dot" src={countdownDot} alt="" width="10" height="10" />}
      {children}
    </p>
  )
}

/**
 * Figma "Marker swash": a loose yellow stroke behind a word or the big number,
 * one per screen at most. Place it inside a position: relative parent; the
 * shape stretches to the box it's given (style).
 */
export function Swash({ style, className }: { style?: CSSProperties; className?: string }) {
  return (
    <svg
      className={['swash', className].filter(Boolean).join(' ')}
      style={style}
      viewBox="0 0 196 31.91"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d="M0 3.85L98 0L196 5.74L194 31.91L88.2 30.37L3 31.03L0 3.85Z" fill="var(--marker)" />
    </svg>
  )
}

/** "‹ Back" at the top of My seasons and Admin (Figma 3g, 4a to 4f). */
export function BackLink({ onClick, label = 'Back' }: { onClick: () => void; label?: string }) {
  return (
    <button className="back-link" type="button" onClick={onClick}>
      <img src={chevronBack} alt="" width="10.5" height="18.5" />
      {label}
    </button>
  )
}

/**
 * An initial in an ink circle (Figma "Starts in…" avatars, Admin who has
 * joined, recap beer twin). `marker`: the yellow printed off the line.
 */
export function InkCircle({
  size,
  seed,
  marker = false,
  muted = false,
  children,
  className,
}: {
  size: number
  seed: string
  marker?: boolean
  muted?: boolean
  children?: ReactNode
  className?: string
}) {
  const n = seedOf(seed)
  return (
    <span
      className={['ink-circle', muted ? 'ink-circle--muted' : '', className].filter(Boolean).join(' ')}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" aria-hidden="true">
        {marker && <circle className="ink-circle__marker" cx={size / 2 + 3} cy={size / 2 + 3} r={size / 2 - 1.5} />}
        <path
          className="ink-circle__line"
          d={inkCirclePath(size, { seed: n, wobble: size > 60 ? 0.6 : 0.45 })}
          strokeWidth={size > 60 ? 2 : 2.5}
          strokeDasharray={muted ? '3 3.5' : undefined}
        />
      </svg>
      <span className="ink-circle__text">{children}</span>
    </span>
  )
}

/** A hand-drawn line across its parent's width (Figma "Rule", "Ground line"). */
export function InkRule({ seed, width = 334, className }: { seed: string; width?: number; className?: string }) {
  return (
    <svg
      className={['ink-rule', className].filter(Boolean).join(' ')}
      viewBox={`0 0 ${width} 4`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d={scribblePath(width, { seed: seedOf(seed), wobble: 0.5, step: 40 })} />
    </svg>
  )
}
