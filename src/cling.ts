// The "cling" on every tap (README "Tapping"): two beer glasses clinking in a
// cheers. A real recording (src/assets/cheers.wav), cut from "Glasses Clank" by
// HogantheLogan on Freesound (freesound.org/s/466776, CC0, no credit needed),
// picked by Billis on 6 Dec 2026. Played through Web Audio, so it follows the
// iPhone silent switch. Optional by design: if the phone mutes it (see README
// "Phone limitations") or Web Audio fails, the tap works exactly the same.
// Test F checks it on every phone.

import cheersUrl from './assets/cheers.wav?url'

let context: AudioContext | null = null
let sound: Promise<AudioBuffer | null> | null = null

function audio(): AudioContext | null {
  if (context) return context
  const AudioContextClass =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioContextClass) return null
  context = new AudioContextClass()
  return context
}

/** Loads and decodes the recording once. Resolves to null if anything fails. */
function load(ctx: AudioContext): Promise<AudioBuffer | null> {
  sound ??= fetch(cheersUrl)
    .then((response) => response.arrayBuffer())
    .then((data) => ctx.decodeAudioData(data))
    .catch(() => {
      sound = null // try again on the next tap
      return null
    })
  return sound
}

/** Starts loading the sound before the first tap, so that tap isn't silent. */
export function preloadCling(): void {
  try {
    const ctx = audio()
    if (ctx) void load(ctx)
  } catch {
    // No sound on this phone: fine.
  }
}

/**
 * Plays one clink, after `delay` seconds (so it can land on the bottle's clink).
 * Never throws: sound must never get in the way of a tap.
 */
export function playCling(delay = 0): void {
  try {
    const ctx = audio()
    if (!ctx) return
    // Browsers start audio paused until a tap; this runs inside one.
    if (ctx.state !== 'running') void ctx.resume()
    void load(ctx).then((buffer) => {
      if (!buffer) return
      const source = ctx.createBufferSource()
      source.buffer = buffer
      // A slightly different pitch each time, so fast taps don't sound robotic.
      source.playbackRate.value = 1 + (Math.random() - 0.5) * 0.04
      const gain = ctx.createGain()
      gain.gain.value = 0.8
      source.connect(gain).connect(ctx.destination)
      source.start(ctx.currentTime + delay)
    })
  } catch {
    // No sound on this phone: fine, the visual feedback carries the tap.
  }
}
