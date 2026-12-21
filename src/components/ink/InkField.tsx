// Figma `Beer / Field` (176:393): a 2 px ink outline. Typing (M5): focus draws a
// marker stroke under the text, left to right. Error: the outline turns red
// and gives a small shake each time a name is refused (`shake` changes).

import { useEffect, useRef, type InputHTMLAttributes } from 'react'
import { prefersReducedMotion } from '../../motion'
import { InkBox } from './InkBox'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  value: string
  error?: boolean
  /** Bump it to shake the field once (a refused name). */
  shake?: number
}

export function InkField({ value, error = false, shake = 0, className, ...rest }: Props) {
  const fieldRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!shake || !fieldRef.current || prefersReducedMotion()) return
    fieldRef.current.animate(
      [
        { transform: 'translateX(0)' },
        { transform: 'translateX(-6px)' },
        { transform: 'translateX(5px)' },
        { transform: 'translateX(-3px)' },
        { transform: 'translateX(0)' },
      ],
      { duration: 280, easing: 'ease-out' },
    )
  }, [shake])

  return (
    <span ref={fieldRef} className={['ink-field', error ? 'ink-field--error' : '', className].filter(Boolean).join(' ')}>
      <InkBox seed={`field-${rest.id ?? ''}`} stroke={2} />
      {/* A hidden copy of the text sets the marker stroke's width. */}
      <span className="ink-field__mirror" aria-hidden="true">
        <span className="ink-field__marker">{value}</span>
      </span>
      <input className="ink-field__input" value={value} aria-invalid={error || undefined} {...rest} />
    </span>
  )
}
