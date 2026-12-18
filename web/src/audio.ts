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

function noiseClick(freq: number, q: number, dur: number, vol: number, when = 0): void {
  const ctx = audio()
  if (!ctx) return
  const length = Math.max(1, Math.floor(ctx.sampleRate * dur))
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length)
  const src = ctx.createBufferSource()
  src.buffer = buffer
  const filter = ctx.createBiquadFilter()
  filter.type = "bandpass"
  filter.frequency.setValueAtTime(freq, ctx.currentTime)
  filter.Q.setValueAtTime(q, ctx.currentTime)
  const gain = ctx.createGain()
  const start = ctx.currentTime + when
  gain.gain.setValueAtTime(vol, start)
  gain.gain.exponentialRampToValueAtTime(0.001, start + dur)
  src.connect(filter).connect(gain).connect(ctx.destination)
  src.start(start)
  src.stop(start + dur + 0.02)
}

export function playTick(): void {
  noiseClick(2200, 1.2, 0.035, 0.22)
}

export function playMove(): void {
  noiseClick(980, 0.9, 0.07, 0.28)
}

export function playDone(): void {
  noiseClick(540, 0.7, 0.09, 0.32)
  noiseClick(280, 0.6, 0.12, 0.2, 0.035)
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
