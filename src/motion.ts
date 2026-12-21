// UI v1 motion (Figma flows M0 to M6, approved by Billis 12 Dec 2026; handoff
// section 7): springs with a small overshoot, everything under about 300 ms,
// Web Animations API like the bottle, no animation library. With reduced
// motion on, only quick fades.

import { useLayoutEffect, useRef } from 'react'

/** ease-out-back: a spring with a small overshoot. */
export const EASE_OUT_BACK = 'cubic-bezier(0.34, 1.56, 0.64, 1)'
/** A bouncier one for the recap dot popping in (M3). */
export const EASE_BOUNCY = 'cubic-bezier(0.34, 2.2, 0.64, 1)'

export function prefersReducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * FLIP for a list (M1, Today re-ranking): rows that moved glide from their old
 * place with a short spring; new rows slide in from the right. Give each row a
 * `data-flip-key`; call with a value that changes whenever the order may change.
 */
export function useFlipList<T extends HTMLElement>(dependency: unknown) {
  const listRef = useRef<T>(null)
  const positions = useRef(new Map<string, number>())
  const firstRender = useRef(true)

  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const rows = Array.from(list.querySelectorAll<HTMLElement>('[data-flip-key]'))
    const next = new Map<string, number>()
    const reduced = prefersReducedMotion()
    for (const row of rows) {
      const key = row.dataset.flipKey!
      const top = row.offsetTop
      next.set(key, top)
      if (firstRender.current) continue
      const before = positions.current.get(key)
      if (before === undefined) {
        row.animate(
          reduced
            ? [{ opacity: 0 }, { opacity: 1 }]
            : [
                { transform: 'translateX(24px)', opacity: 0 },
                { transform: 'translateX(0)', opacity: 1 },
              ],
          { duration: reduced ? 150 : 260, easing: reduced ? 'linear' : EASE_OUT_BACK },
        )
      } else if (before !== top && !reduced) {
        row.animate([{ transform: `translateY(${before - top}px)` }, { transform: 'translateY(0)' }], {
          duration: 260,
          easing: EASE_OUT_BACK,
        })
      }
    }
    positions.current = next
    firstRender.current = false
  }, [dependency])

  return listRef
}
