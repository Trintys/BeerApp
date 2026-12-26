// "Message your group" (Figma wireframes 4h to 4j, approved 26 Dec 2026): the
// group's admin writes one short message, confirms it, and it goes as a push
// notification to the phones of their own group only. Sending is done by the
// sender (worker/sender.ts); a push can't be taken back, hence the confirm step.

import { useState } from 'react'
import { InkBox } from '../components/ink/InkBox'
import { InkButton } from '../components/ink/InkButton'
import { BackLink } from '../components/ink/pieces'
import { backend, type Device, type Member, type Person, type SendResult } from '../data'
import { audience, clampMessage, MAX_MESSAGE_LENGTH, MESSAGE_TITLE, messageLength } from '../lib/groupMessage'

interface Props {
  member: Member
  people: Person[]
  devices: Device[]
  onBack: () => void
}

type Step = { name: 'write' } | { name: 'confirm' } | { name: 'sent'; report: Extract<SendResult, { ok: true }> }

const PROBLEMS = {
  offline: 'No signal. Sending needs to be online.',
  refused: "Couldn't send. Nothing went out. Try again.",
  unknown: 'Lost the connection while sending. Check your phone before trying again.',
}

export function GroupMessageScreen({ member, people, devices, onBack }: Props) {
  const [step, setStep] = useState<Step>({ name: 'write' })
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const to = audience(people, devices, member.uid)
  const message = text.trim()

  async function send() {
    setBusy(true)
    setError(null)
    const result = await backend.sendGroupMessage(member.groupId, message)
    setBusy(false)
    if (result.ok) {
      setText('')
      setStep({ name: 'sent', report: result })
    } else {
      setError(PROBLEMS[result.reason])
      setStep({ name: 'write' })
    }
  }

  if (step.name === 'confirm') {
    return (
      <main className="screen admin group-message screen-fade" key="confirm">
        <BackLink onClick={() => !busy && setStep({ name: 'write' })} />
        <h1 className="t-title">Send this?</h1>
        <div className="group-message__preview">
          <InkBox seed="message-preview" fill="wash" radius={3} />
          <p className="t-body">{MESSAGE_TITLE}</p>
          <p className="t-body">{message}</p>
        </div>
        <p className="t-small soft">
          Goes to {phones(to.phones)} in {member.groupName}
          {to.includesMe ? ', yours included' : ''}.
        </p>
        <InkButton seed="message-send-now" onClick={send} disabled={busy}>
          {busy ? 'Sending…' : 'Send now'}
        </InkButton>
        <InkButton kind="secondary" seed="message-cancel" onClick={() => setStep({ name: 'write' })} disabled={busy}>
          Cancel
        </InkButton>
      </main>
    )
  }

  if (step.name === 'sent') {
    const nameOf = (personId: string) => people.find((person) => person.id === personId)?.displayName ?? personId
    const missed = step.report.missed.map(
      ({ personId, reason }) => `${nameOf(personId)} (${reason === 'off' ? 'notifications off' : "didn't go through"})`,
    )
    return (
      <main className="screen admin group-message screen-fade" key="sent">
        <BackLink onClick={onBack} />
        <h1 className="t-title">Sent</h1>
        <p className="t-heading">Reached {phones(step.report.reached)}.</p>
        {missed.length > 0 && <p className="t-small soft">Not reached: {missed.join(', ')}.</p>}
        <InkButton kind="secondary" seed="message-another" onClick={() => setStep({ name: 'write' })}>
          Write another
        </InkButton>
      </main>
    )
  }

  return (
    <main className="screen admin group-message screen-fade" key="write">
      <BackLink onClick={onBack} />
      <h1 className="t-title">Message your group</h1>
      <p className="t-body soft">A notification to everyone in {member.groupName}.</p>
      <label className="group-message__box">
        <InkBox seed="message-box" stroke={2} />
        <textarea
          className="group-message__input"
          aria-label="Message"
          value={text}
          rows={4}
          onChange={(event) => setText(clampMessage(event.target.value))}
        />
        <span className="group-message__count t-small soft">
          {messageLength(text)} / {MAX_MESSAGE_LENGTH}
        </span>
      </label>
      <p className="t-small soft">
        {to.phones === 0
          ? 'Nobody in this group has notifications on yet.'
          : to.offNames.length === 0
            ? `All ${to.people} have notifications on.`
            : `${to.peopleOn} of ${to.people} have notifications on. Not ${to.offNames.join(', ')}.`}
      </p>
      {error && <p className="error">{error}</p>}
      <InkButton
        seed="message-send"
        onClick={() => {
          setError(null)
          setStep({ name: 'confirm' })
        }}
        disabled={!message || to.phones === 0}
      >
        Send
      </InkButton>
    </main>
  )
}

function phones(count: number): string {
  return `${count} ${count === 1 ? 'phone' : 'phones'}`
}
