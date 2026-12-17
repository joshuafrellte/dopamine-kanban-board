let soundOn = false
let audioCtx: AudioContext | null = null

export function setSoundEnabled(on: boolean): void {
  soundOn = on
  if (on) audio()
}

function audio(): AudioContext | null {
  if (!soundOn) return null
  const host = window as Window & { webkitAudioContext?: typeof AudioContext }
  const Ctx = window.AudioContext || host.webkitAudioContext
  if (!Ctx) return null
  audioCtx = audioCtx || new Ctx()
  if (audioCtx.state === "suspended") void audioCtx.resume()
  return audioCtx
}

function tone(freq: number, dur: number, when: number, type: OscillatorType, vol: number): void {
  const ctx = audio()
  if (!ctx) return
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  const start = ctx.currentTime + when
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  gain.gain.setValueAtTime(vol, start)
  gain.gain.exponentialRampToValueAtTime(0.001, start + dur)
  osc.connect(gain).connect(ctx.destination)
  osc.start(start)
  osc.stop(start + dur)
}

export function playTick(): void {
  tone(620, 0.05, 0, "square", 0.03)
}

export function playDone(): void {
  tone(523, 0.12, 0, "triangle", 0.05)
  tone(659, 0.14, 0.08, "triangle", 0.05)
  tone(784, 0.18, 0.16, "triangle", 0.04)
}

export function burst(x: number, y: number, color: string): void {
  for (let i = 0; i < 10; i++) {
    const bit = document.createElement("i")
    bit.className = "bit"
    bit.style.background = i % 2 ? color : "#ffe56a"
    bit.style.left = x + "px"
    bit.style.top = y + "px"
    const ang = (Math.PI * 2 * i) / 10 + 0.2
    const dist = 28 + (i % 4) * 14
    bit.animate(
      [
        { transform: "translate(-50%, -50%) scale(1)", opacity: 1 },
        {
          transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist}px)) scale(0.4)`,
          opacity: 0,
        },
      ],
      { duration: 420, easing: "cubic-bezier(.2,.6,.2,1)", fill: "forwards" },
    )
    document.body.appendChild(bit)
    setTimeout(() => bit.remove(), 460)
  }
}
