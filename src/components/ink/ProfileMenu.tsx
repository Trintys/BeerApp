// The profile icon (👤) and its menu, shared by every screen that has it: the
// counter (live and ended seasons) and Starts in… (README "Screens", 2e).

import { useState } from 'react'
import { prefersReducedMotion } from '../../motion'
import { InkBox } from './InkBox'
import { ProfileIcon } from './pieces'

interface ProfileMenuProps {
  /** Admin is only in the menu on phones joined as Billis. */
  showAdmin: boolean
  /** A revealed recap this phone hasn't opened yet. */
  dot: boolean
  /** Notifications are off on this phone: the menu gets a row for it. */
  notificationsOff: boolean
  /** Turn them on (or get the app), straight from the tap. */
  onNotifications: () => void
  onOpenSeasons: () => void
  onOpenAdmin: () => void
}

/**
 * The profile icon (👤) and its menu (README "Screens", 2e). M2: the menu
 * drops from the icon like a paper card; a white wash covers the screen behind
 * it (no blur); tapping outside closes it.
 */
export function ProfileMenu(props: ProfileMenuProps) {
  const { showAdmin, dot, notificationsOff, onOpenSeasons, onOpenAdmin } = props
  const [open, setOpen] = useState(false)
  const [closing, setClosing] = useState(false)

  function close() {
    if (prefersReducedMotion()) return setOpen(false)
    setClosing(true)
    setTimeout(() => {
      setOpen(false)
      setClosing(false)
    }, 120)
  }

  return (
    <div className={['profile-menu', open ? 'profile-menu--open' : '', closing ? 'profile-menu--closing' : ''].join(' ')}>
      {open && <button className="profile-menu__wash" type="button" aria-label="Close the menu" onClick={close} />}
      <button
        className="icon-button"
        type="button"
        aria-label={dot ? 'Profile menu (a new recap is ready)' : 'Profile menu'}
        aria-expanded={open}
        onClick={() => (open ? close() : setOpen(true))}
      >
        <ProfileIcon dot={dot} />
      </button>
      {open && (
        <div className="profile-menu__card">
          <InkBox seed="profile-menu" fill="none" hatch radius={18} />
          <ul className="profile-menu__list" role="menu">
            {notificationsOff && (
              <>
                <li>
                  <button
                    type="button"
                    role="menuitem"
                    className="profile-menu__off"
                    onClick={() => {
                      close()
                      props.onNotifications()
                    }}
                  >
                    Notifications: off
                  </button>
                </li>
                <li aria-hidden="true">
                  <GroundLine />
                </li>
              </>
            )}
            <li>
              <button type="button" role="menuitem" onClick={onOpenSeasons}>
                My seasons
              </button>
            </li>
            {showAdmin && (
              <>
                <li aria-hidden="true">
                  <GroundLine />
                </li>
                <li>
                  <button type="button" role="menuitem" onClick={onOpenAdmin}>
                    Admin
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      )}
    </div>
  )
}

/** The bottle's broken ground line, as a divider (Figma "Ground line"). */
function GroundLine() {
  return (
    <svg className="ground-line" viewBox="0 0 165.6 3" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M0.8 1.6L70.8 0.8M78.8 1.8L150.8 2.2M158.8 1.6H164.8"
        strokeWidth="1.6"
        strokeLinecap="round"
        stroke="var(--ink)"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

