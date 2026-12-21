// The hand-drawn outline behind any button, field, card or menu (handoff
// section 4: "one small InkBox component", because CSS borders can't wobble).
// It fills its parent (which must be position: relative) and draws, back to
// front: an optional marker or wash fill, hatch ticks, and the ink outline.
//
// Marker "offset" is printed 5 px right and down of the ink line, like the beer
// inside the bottle (Figma "Off-register marker"); pressing slides it back
// under the line (CSS, see .ink in styles.css).

import { useRef } from 'react'
import { inkBoxPath, seedOf } from './inkPath'
import { useSize } from './useSize'

export type InkFill = 'none' | 'marker' | 'wash' | 'marker-wash-offset'

interface Props {
  /** Seeds the wobble so the same element always looks the same. */
  seed: string
  /** 'marker': yellow, printed off the line. 'wash': light yellow under the line. */
  fill?: InkFill
  /** Line weight: 2.5 for buttons and cards, 2 for fields (Figma "Lines"). */
  stroke?: number
  radius?: number
  /** A few hatch ticks at the bottom right (Figma secondary button, menu card). */
  hatch?: boolean
  dashed?: boolean
}

export function InkBox({ seed, fill = 'none', stroke = 2.5, radius = 16, hatch = false, dashed = false }: Props) {
  const ref = useRef<HTMLSpanElement>(null)
  const size = useSize(ref)
  const n = seedOf(seed)
  const { w, h } = size

  return (
    <span ref={ref} className="ink" aria-hidden="true">
      {w > 0 && (
        <svg className="ink__svg" width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none">
          {fill === 'marker' && (
            <path className="ink__marker" d={inkBoxPath(w, h, { seed: n + 7, radius, wobble: 0.8, inset: 1, overlap: false })} />
          )}
          {fill === 'marker-wash-offset' && (
            <path
              className="ink__marker ink__marker--wash"
              d={inkBoxPath(w, h, { seed: n + 7, radius, wobble: 0.8, inset: 1, overlap: false })}
            />
          )}
          {fill === 'wash' && (
            <path className="ink__wash" d={inkBoxPath(w, h, { seed: n + 3, radius, wobble: 0.6, inset: 3, overlap: false })} />
          )}
          {hatch && (
            <g className="ink__hatch">
              {[0, 1, 2, 3, 4].map((i) => (
                <path key={i} d={`M${w - 46 + i * 8} ${h - 0.5}L${w - 40 + i * 8} ${h - 7.5}`} />
              ))}
            </g>
          )}
          <path
            className={dashed ? 'ink__line ink__line--dashed' : 'ink__line'}
            strokeWidth={stroke}
            d={inkBoxPath(w, h, { seed: n, radius, wobble: 0.9, inset: stroke / 2 + 0.3 })}
          />
        </svg>
      )}
    </span>
  )
}
