// Figma `Beer / Button` (176:377): Primary (yellow marker off the ink line),
// Secondary (white with hatch ticks), Quiet (text with a scribbled underline).
// Press (M0): the button sinks 2 px and the marker slides under the line in
// 80 ms, springs back on release; sliding off cancels, as a native button does.
// All of it is CSS (.ink-button in styles.css).

import type { ButtonHTMLAttributes } from 'react'
import quietUnderline from '../../assets/ui/quiet-underline.svg'
import { InkBox } from './InkBox'

type Kind = 'primary' | 'secondary' | 'quiet'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  kind?: Kind
  /** Seeds the outline's wobble; defaults to the label. */
  seed?: string
}

export function InkButton({ kind = 'primary', seed, className, children, ...rest }: Props) {
  const classes = ['ink-button', `ink-button--${kind}`, className].filter(Boolean).join(' ')
  if (kind === 'quiet') {
    return (
      <button type="button" className={classes} {...rest}>
        <span className="ink-button__label">{children}</span>
        <img className="ink-button__underline" src={quietUnderline} alt="" />
      </button>
    )
  }
  return (
    <button type="button" className={classes} {...rest}>
      <InkBox
        seed={seed ?? (typeof children === 'string' ? children : kind)}
        fill={kind === 'primary' ? (rest.disabled ? 'wash' : 'marker') : 'wash'}
        hatch={kind === 'secondary'}
      />
      <span className="ink-button__label">{children}</span>
    </button>
  )
}
