// The group code, shown and copied (README "Joining", Figma section 267:849):
// on the Install screens (1e2, 1h) and Admin (4c). Friends don't know that the
// code is the end of the invite link, so it's shown on its own.

import { useState } from 'react'
import { InkBox } from './ink/InkBox'
import { InkButton } from './ink/InkButton'

/** The code on its own, in an ink box. */
export function CodeBox({ code }: { code: string }) {
  return (
    <p className="t-body code-box">
      <InkBox seed="code-box" stroke={2} radius={4} />
      {code}
    </p>
  )
}

export function CopyButton({ text, label, seed }: { text: () => string; label: string; seed: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(text())
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <InkButton kind="secondary" seed={seed} onClick={copy}>
      {copied ? 'Copied ✓' : label}
    </InkButton>
  )
}

/** 4c: the group's code and invite link to share (Triantafyllos, 11 Dec; Billis, 26 Dec 2026). */
export function GroupCodeCard({ code }: { code: string }) {
  return (
    <section className="admin__section group-code">
      <h2 className="admin__heading">Group code</h2>
      <CodeBox code={code} />
      <p className="t-small soft">The link carries it. Friends can also paste the code.</p>
      <CopyButton text={() => code} label="Copy code" seed="copy-code" />
      <CopyButton text={() => `${location.origin}/j/${code}`} label="Copy link" seed="copy-invite-link" />
    </section>
  )
}
