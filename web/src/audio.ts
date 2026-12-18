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

export function playWheelTick(): void {
  noiseClick(1600, 6, 0.018, 0.1)
}

function squareNote(freq: number, dur: number, vol: number, when: number): void {
  const ctx = audio()
  if (!ctx) return
  const osc = ctx.createOscillator()
  osc.type = "square"
  const start = ctx.currentTime + when
  osc.frequency.setValueAtTime(freq, start)
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(vol, start)
  gain.gain.exponentialRampToValueAtTime(0.001, start + dur)
  osc.connect(gain).connect(ctx.destination)
  osc.start(start)
  osc.stop(start + dur + 0.02)
}

export function playWheelWin(): void {
  squareNote(523, 0.08, 0.08, 0)
  squareNote(659, 0.08, 0.08, 0.07)
  squareNote(784, 0.08, 0.09, 0.14)
  squareNote(1047, 0.18, 0.1, 0.21)
}

const CONFETTI = ["#e23b3b", "#f08a2a", "#ffe14a", "#7dce3a", "#1fa2c4", "#3b6fe0", "#7a3fd1", "#e84393", "#e2b043", "#fff6ea"]

export function confetti(x: number, y: number): void {
  const viewW = window.innerWidth
  const viewH = window.innerHeight
  for (let i = 0; i < 140; i++) {
    const bit = document.createElement("i")
    bit.className = "bit"
    bit.style.zIndex = "80"
    bit.style.background = CONFETTI[i % CONFETTI.length]
    bit.style.border = "none"
    bit.style.opacity = "1"
    const long = 18 + (i % 4) * 6
    const short = 6 + (i % 3) * 2
    const sideways = i % 5 === 0
    bit.style.width = `${sideways ? long : short}px`
    bit.style.height = `${sideways ? short : long}px`
    const band = i % 3
    const startX = band === 0 ? Math.random() * viewW * 0.42 : band === 1 ? viewW * 0.58 + Math.random() * viewW * 0.42 : x + (Math.random() - 0.5) * viewW * 0.7
    const startY = band === 2 ? y + Math.random() * 60 : 8 + Math.random() * viewH * 0.22
    bit.style.left = `${startX}px`
    bit.style.top = `${startY}px`
    const drift = (Math.random() - 0.5) * viewW * 0.28
    const fall = viewH * (0.42 + Math.random() * 0.5)
    const turn = (Math.random() - 0.5) * 320
    bit.animate(
      [
        { transform: "translate(-50%, -50%) rotate(0deg)", opacity: 1 },
        { transform: `translate(calc(-50% + ${drift * 0.45}px), calc(-50% + ${fall * 0.4}px)) rotate(${turn * 0.45}deg)`, opacity: 1, offset: 0.7 },
        { transform: `translate(calc(-50% + ${drift}px), calc(-50% + ${fall}px)) rotate(${turn}deg)`, opacity: 0 },
      ],
      { duration: 1400 + Math.random() * 700, easing: "cubic-bezier(.12,.55,.2,1)", fill: "forwards" },
    )
    document.body.appendChild(bit)
    setTimeout(() => bit.remove(), 2200)
  }
}

export function burst(x: number, y: number, color: string, layer = 40): void {
  for (let i = 0; i < 10; i++) {
    const bit = document.createElement("i")
    bit.className = "bit"
    bit.style.zIndex = String(layer)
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
