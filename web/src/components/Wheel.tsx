import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { confetti, playWheelTick, playWheelWin, setSoundEnabled } from "../audio.ts"
import { COLORS } from "../model/palette.ts"
import { wheelWeight } from "../model/rules.ts"
import type { Card, ColorKey } from "../model/types.ts"
import { ChunkyWheel } from "./ChunkyWheel.tsx"
import { CX, CY, shuffledPaint } from "./wheel-geometry.ts"

interface Slice {
  id: string
  title: string
  color: ColorKey
  weight: number
  start: number
  end: number
}

interface Spin {
  start: number
  from: number
  to: number
  lastIndex: number
  lastTurn: number
}

function slicesOf(cards: Card[], today: string, bias: boolean): Slice[] {
  const weights = cards.map((card) => wheelWeight(card, today, bias))
  const total = weights.reduce((sum, weight) => sum + weight, 0)
  let cursor = 0
  return cards.map((card, index) => {
    const span = (weights[index] / total) * 360
    const start = cursor
    const end = index === cards.length - 1 ? 360 : cursor + span
    cursor = end
    return { id: card.id, title: card.title, color: card.color, weight: weights[index], start, end }
  })
}

function indexAt(rotation: number, slices: Slice[]): number {
  const local = (((-rotation % 360) + 360) % 360)
  const angle = local >= 359.999 ? 0 : local
  const index = slices.findIndex((slice) => angle >= slice.start && angle < slice.end)
  return index < 0 ? slices.length - 1 : index
}

function easeOut(t: number): number {
  return 1 - (1 - t) ** 3
}

export function Wheel({
  cards,
  today,
  bias,
  motion,
  sound,
  onClose,
  onConfirm,
}: {
  cards: Card[]
  today: string
  bias: boolean
  motion: boolean
  sound: boolean
  onClose: () => void
  onConfirm: (id: string) => void
}) {
  const slices = useMemo(() => slicesOf(cards, today, bias), [cards, today, bias])
  const [paints] = useState(() => shuffledPaint(cards.length))
  const [phase, setPhase] = useState<"ready" | "spinning" | "result">("ready")
  const [winner, setWinner] = useState<number | null>(null)
  const rotorRef = useRef<SVGGElement>(null)
  const pointerRef = useRef<SVGGElement>(null)
  const angleRef = useRef(0)
  const spinRef = useRef<Spin | null>(null)
  const hubRef = useRef<HTMLButtonElement>(null)
  const goRef = useRef<HTMLButtonElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const phaseRef = useRef(phase)

  useEffect(() => {
    setSoundEnabled(sound)
    document.body.classList.add("wheel-open")
    return () => document.body.classList.remove("wheel-open")
  }, [sound])

  useEffect(() => {
    hubRef.current?.focus()
  }, [])

  useEffect(() => {
    if (phase === "result") goRef.current?.focus()
  }, [phase])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === " " || event.code === "Space") {
        const spin = spinRef.current
        if (phaseRef.current !== "spinning" || !spin) return
        event.preventDefault()
        event.stopPropagation()
        spinRef.current = null
        phaseRef.current = "result"
        angleRef.current = spin.to
        rotorRef.current?.setAttribute("transform", `rotate(${spin.to} ${CX} ${CY})`)
        pointerRef.current?.setAttribute("transform", `rotate(0 ${CX} 33)`)
        playWheelWin()
        setPhase("result")
        return
      }
      if (event.key === "Escape" || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z" && !event.shiftKey)) {
        event.preventDefault()
        event.stopPropagation()
        if (event.key === "Escape") onClose()
      }
    }
    document.addEventListener("keydown", onKey, true)
    return () => document.removeEventListener("keydown", onKey, true)
  }, [onClose])

  useEffect(() => {
    phaseRef.current = phase
    let frame = 0
    let kick = 0
    const origin = performance.now()
    const paint = (rotation: number, flick: number) => {
      angleRef.current = rotation
      rotorRef.current?.setAttribute("transform", `rotate(${rotation} ${CX} ${CY})`)
      pointerRef.current?.setAttribute("transform", `rotate(${flick} ${CX} 33)`)
    }
    const loop = (now: number) => {
      const spin = spinRef.current
      if (phaseRef.current === "spinning" && spin) {
        const t = Math.min(1, (now - spin.start) / 4800)
        const rotation = spin.from + (spin.to - spin.from) * easeOut(t)
        const index = indexAt(rotation, slices)
        const turn = Math.floor(rotation / 360)
        const crossed = slices.length === 1 ? turn !== spin.lastTurn : index !== spin.lastIndex
        if (crossed) {
          spin.lastIndex = index
          spin.lastTurn = turn
          if (motion) kick = -16
          playWheelTick()
        }
        kick *= 0.82
        paint(rotation, motion ? kick : 0)
        if (t < 1) {
          frame = requestAnimationFrame(loop)
          return
        }
        spinRef.current = null
        phaseRef.current = "result"
        playWheelWin()
        setPhase("result")
        return
      }
      if (phaseRef.current === "ready" && motion) {
        const wave = Math.sin((now - origin) / 680)
        paint(wave * 2.6, Math.sin((now - origin) / 680 + 0.8) * 3.4)
        frame = requestAnimationFrame(loop)
      }
    }
    if (phase === "spinning" || (phase === "ready" && motion)) frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [phase, motion, slices])

  useLayoutEffect(() => {
    if (phase !== "result" || !motion || winner === null) return
    const node = cardRef.current
    if (!node) return
    const stage = node.closest(".wheel-stage")
    const box = (stage ?? node).getBoundingClientRect()
    confetti(box.left + box.width / 2, box.top + 28)
  }, [phase, motion, winner])

  function start() {
    if (phase !== "ready") return
    setSoundEnabled(sound)
    const total = slices.reduce((sum, slice) => sum + slice.weight, 0)
    let roll = Math.random() * total
    let index = slices.length - 1
    for (let i = 0; i < slices.length; i++) {
      roll -= slices[i].weight
      if (roll < 0) {
        index = i
        break
      }
    }
    setWinner(index)
    if (!motion) {
      playWheelWin()
      setPhase("result")
      return
    }
    const slice = slices[index]
    const span = Math.max(slice.end - slice.start, 0.01)
    const inset = Math.min(6, span * 0.12)
    const room = Math.max(span - inset * 2, span * 0.2)
    const landing = slice.start + (span - room) / 2 + Math.random() * room
    const turns = 5 + Math.floor(Math.random() * 3)
    let dest = turns * 360 - landing
    const from = angleRef.current
    while (dest < from + 360) dest += 360
    spinRef.current = {
      start: performance.now(),
      from,
      to: dest,
      lastIndex: indexAt(from, slices),
      lastTurn: Math.floor(from / 360),
    }
    setPhase("spinning")
  }

  const won = winner === null ? null : slices[winner]
  const wonName = won ? won.title || "New task" : ""

  return (
    <div className="wheel-overlay" onClick={onClose}>
      <div
        className="wheel-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="wheelTitle"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="wheelTitle" className="sr">
          {phase === "result" ? `Landed on ${wonName}` : "Spin for me"}
        </h2>
        <div className="wheel-stage">
          <ChunkyWheel slices={slices} colors={paints} rotorRef={rotorRef} pointerRef={pointerRef} />
          <button
            ref={hubRef}
            type="button"
            className="wheel-hub"
            disabled={phase !== "ready"}
            onPointerDown={(event) => {
              event.preventDefault()
              event.stopPropagation()
              start()
            }}
          >
            SPIN
          </button>
          {phase === "result" && won && (
            <div className="wheel-card-slot">
              <div
                ref={cardRef}
                className="wheel-card"
                style={{ background: COLORS[won.color].card, ["--card" as string]: COLORS[won.color].card }}
              >
                <p className="wheel-kicker">Landed on</p>
                <p className="wheel-name">{wonName}</p>
                <button ref={goRef} type="button" className="btn butter wheel-go" onClick={() => onConfirm(won.id)}>
                  Let's go
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
