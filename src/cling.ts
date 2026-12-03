// The "cling" on every tap (README "Tapping"): a short glass clink, made with
// Web Audio, so there's no sound file to load or license. Optional by design:
// if the phone mutes it (iPhone silent switch, see README "Phone limitations")
// or Web Audio fails, the tap works exactly the same. Test F checks it on
// every phone.

let context: AudioContext | null = null

function audio(): AudioContext | null {
  if (context) return context
  const AudioContextClass =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioContextClass) return null
  context = new AudioContextClass()
  return context
}

/** Glass partials: frequency (Hz), loudness, how long it rings (s). Inharmonic, like a real glass. */
const PARTIALS: [number, number, number][] = [
  [2350, 1, 0.9],
  [3720, 0.55, 0.6],
  [5310, 0.32, 0.4],
  [6890, 0.18, 0.28],
]

/** Plays one clink. Never throws: sound must never get in the way of a tap. */
export function playCling(): void {
  try {
    const ctx = audio()
    if (!ctx) return
    // Browsers start audio paused until a tap; this runs inside one.
    if (ctx.state !== 'running') void ctx.resume()
    const start = ctx.currentTime + 0.005
    const out = ctx.createGain()
    out.gain.value = 0.22
    out.connect(ctx.destination)

    // A slightly different pitch each time, so fast taps don't sound robotic.
    const detune = 1 + (Math.random() - 0.5) * 0.04
    for (const [frequency, loudness, ring] of PARTIALS) {
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = frequency * detune
      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0, start)
      gain.gain.linearRampToValueAtTime(loudness, start + 0.002)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + ring)
      osc.connect(gain).connect(out)
      osc.start(start)
      osc.stop(start + ring + 0.05)
    }

    // The tiny "tick" of glass touching glass.
    const length = Math.floor(ctx.sampleRate * 0.006)
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length)
    const tick = ctx.createBufferSource()
    tick.buffer = buffer
    const highpass = ctx.createBiquadFilter()
    highpass.type = 'highpass'
    highpass.frequency.value = 4000
    const tickGain = ctx.createGain()
    tickGain.gain.value = 0.5
    tick.connect(highpass).connect(tickGain).connect(out)
    tick.start(start)
  } catch {
    // No sound on this phone: fine, the visual feedback carries the tap.
  }
}
