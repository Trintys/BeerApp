// Android/laptop's own install prompt (wireframe 1h): captured as soon as the
// browser offers it (main.tsx, before the app renders), so the Install
// screen's button can trigger it directly instead of only explaining the
// browser's menu. Not every browser fires this event (iPhone never does;
// some Android browsers don't either), so 1h always keeps the menu steps too.

import { useEffect, useState } from 'react'

export interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let captured: BeforeInstallPromptEvent | null = null
const listeners = new Set<() => void>()

/** Call once, early (main.tsx). */
export function captureInstallPrompt(): void {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    captured = event as BeforeInstallPromptEvent
    listeners.forEach((listen) => listen())
  })
}

/** The captured prompt, or null if this browser hasn't offered one (yet, or ever). */
export function useInstallPrompt(): BeforeInstallPromptEvent | null {
  const [prompt, setPrompt] = useState(captured)
  useEffect(() => {
    const listen = () => setPrompt(captured)
    listeners.add(listen)
    return () => {
      listeners.delete(listen)
    }
  }, [])
  return prompt
}

/** Shows the browser's own install prompt; resolves once answered. A prompt is good for one use. */
export async function promptInstall(prompt: BeforeInstallPromptEvent): Promise<'accepted' | 'dismissed'> {
  await prompt.prompt()
  const { outcome } = await prompt.userChoice
  if (captured === prompt) captured = null
  return outcome
}
