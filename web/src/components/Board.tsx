import { useState, useRef, type MouseEvent, type PointerEvent } from "react"
import { icons } from "../icons.ts"
import { localISO, visible } from "../model/rules.ts"
import type { Card, ColumnId } from "../model/types.ts"
import { useBoard } from "../state/context.ts"
import { CardView } from "./Card.tsx"
import { Wheel } from "./Wheel.tsx"

const COLS: { id: ColumnId; name: string; tint: string }[] = [
  { id: "todo", name: "To do", tint: "" },
  { id: "doing", name: "Doing", tint: "lilac" },
  { id: "done", name: "Done", tint: "mint" },
]

interface Slot {
  left: number
  width: number
  y: number
  beforeId: string | null
}

interface Drag {
  id: string
  pointerId: number
  startX: number
  startY: number
  active: boolean
}

export function Board() {
  const { state, act, finishFrom, noteBurst } = useBoard()
  const [wheel, setWheel] = useState<{ cards: Card[]; today: string } | null>(null)
  const boardRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<Drag | null>(null)
  const overRef = useRef<ColumnId | null>(null)
  const slotRef = useRef<Slot | null>(null)
  const suppress = useRef(false)
  const archiveRef = useRef(false)
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [over, setOver] = useState<ColumnId | null>(null)
  const [slot, setSlot] = useState<Slot | null>(null)

  function setArchiveHot(on: boolean) {
    archiveRef.current = on
    document.getElementById("archiveBtn")?.classList.toggle("hot", on)
  }

  function clearDrag() {
    document.body.classList.remove("dragging")
    setArchiveHot(false)
    setDraggingId(null)
    setOver(null)
    setSlot(null)
    overRef.current = null
    slotRef.current = null
  }

  function swallowNextClick() {
    const stop = (event: Event) => {
      event.preventDefault()
      event.stopPropagation()
      document.removeEventListener("click", stop, true)
    }
    document.addEventListener("click", stop, true)
    window.setTimeout(() => document.removeEventListener("click", stop, true), 100)
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return
    const target = event.target
    if (!(target instanceof Element)) return
    if (target.closest("button, a, input, textarea")) return
    const card = target.closest<HTMLElement>(".card")
    if (!card?.dataset.id) return
    dragRef.current = {
      id: card.dataset.id,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      active: false,
    }
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    if (!drag.active) {
      if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 6) return
      drag.active = true
      try {
        boardRef.current?.setPointerCapture(event.pointerId)
      } catch {
        /* Capture is optional. The move still follows the pointer events that reach the board. */
      }
      setDraggingId(drag.id)
      document.body.classList.add("dragging")
    }
    if (overArchive(event.clientX, event.clientY)) {
      setArchiveHot(true)
      overRef.current = null
      slotRef.current = null
      setOver(null)
      setSlot(null)
      return
    }
    setArchiveHot(false)
    const col = columnAt(event.clientX, event.clientY)
    const column = col?.dataset.col
    if (!col || (column !== "todo" && column !== "doing" && column !== "done")) {
      overRef.current = null
      slotRef.current = null
      setOver(null)
      setSlot(null)
      return
    }
    const next = slotAt(col, event.clientY)
    overRef.current = column
    slotRef.current = next
    setOver(column)
    setSlot(next)
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    dragRef.current = null
    if (drag.active && archiveRef.current) {
      act({ type: "archiveCard", id: drag.id })
      swallowNextClick()
    } else if (drag.active && overRef.current && slotRef.current) {
      const moving = state.cards.find((card) => card.id === drag.id)
      if (moving && moving.column !== "done" && overRef.current === "done") {
        noteBurst(event.clientX, event.clientY)
      }
      act({
        type: "moveCard",
        id: drag.id,
        column: overRef.current,
        beforeId: slotRef.current.beforeId,
      })
    }
    if (drag.active) {
      suppress.current = true
      window.setTimeout(() => {
        suppress.current = false
      }, 80)
    }
    clearDrag()
  }

  function onPointerCancel(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    dragRef.current = null
    if (drag.active) {
      suppress.current = true
      window.setTimeout(() => {
        suppress.current = false
      }, 80)
    }
    clearDrag()
  }

  function onClick(event: MouseEvent<HTMLDivElement>) {
    const target = event.target
    if (!(target instanceof Element)) return
    if (target.closest("#spin")) {
      const cards = visible(state, "todo")
      if (!cards.length) act({ type: "pick" })
      else setWheel({ cards, today: localISO(new Date()) })
      return
    }
    if (suppress.current) {
      suppress.current = false
      return
    }
    const more = target.closest<HTMLElement>("[data-act='more']")
    if (more) {
      const id = more.closest<HTMLElement>(".card")?.dataset.id
      if (id) act({ type: "showMore", id })
      return
    }
    const finishBtn = target.closest<HTMLElement>("[data-act='finish']")
    if (finishBtn) {
      const id = finishBtn.closest<HTMLElement>(".card")?.dataset.id
      if (id) finishFrom(id, finishBtn.getBoundingClientRect())
      return
    }
    if (target.closest("button, a, input, textarea")) return
    const card = target.closest<HTMLElement>(".card")
    if (!card?.dataset.id) return
    act({ type: "open", id: card.dataset.id })
  }

  return (
    <>
      <div
        ref={boardRef}
        id="board"
        className="board"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onClick={onClick}
      >
        {COLS.map((col) => {
          const cards = visible(state, col.id)
          return (
            <section
              key={col.id}
              className={`col ${col.tint} ${over === col.id ? "over" : ""}`.trim()}
              data-col={col.id}
              aria-label={col.name}
            >
              <div className="col-head">
                <h2>{col.name}</h2>
                {col.id === "todo" && (
                  <button type="button" className="icon" id="spin" data-tip="Spin for me" aria-label="Spin for me">
                    <img src={icons.wheel} alt="" />
                  </button>
                )}
              </div>
              <div className="cards">
                {cards.length ? (
                  cards.map((card) => <CardView key={card.id} card={card} dragging={draggingId === card.id} />)
                ) : (
                  <p className="empty">{state.filter ? "Nothing in this filter." : "Drop a card here."}</p>
                )}
                {col.id === "todo" && (
                  <button type="button" className="add-btn" data-tip="Add a task" aria-label="Add a task" onClick={() => act({ type: "add" })}>
                    <span className="plus" aria-hidden="true" />
                  </button>
                )}
              </div>
            </section>
          )
        })}
      </div>
      {slot && (
        <div id="dropLine" style={{ display: "block", left: slot.left, width: slot.width, top: slot.y }} />
      )}
      {wheel && (
        <Wheel
          cards={wheel.cards}
          today={wheel.today}
          bias={state.wheelBias}
          motion={state.motion}
          sound={state.sound}
          onClose={() => setWheel(null)}
          onConfirm={(id) => {
            act({ type: "landSpin", id })
            setWheel(null)
          }}
        />
      )}
    </>
  )
}

function overArchive(x: number, y: number): boolean {
  return !!document.elementFromPoint(x, y)?.closest("#archiveBtn")
}

function columnAt(x: number, y: number): HTMLElement | null {
  const el = document.elementFromPoint(x, y)
  return el?.closest<HTMLElement>(".col") ?? null
}

function slotAt(col: HTMLElement, clientY: number): Slot {
  const cards = [...col.querySelectorAll<HTMLElement>(".cards > .card")]
  const box = col.querySelector(".cards")!.getBoundingClientRect()
  const place = { left: box.left + 4, width: Math.max(0, box.width - 8) }
  if (!cards.length) return { ...place, beforeId: null, y: box.top + 4 }
  for (let i = 0; i < cards.length; i++) {
    const rect = cards[i].getBoundingClientRect()
    if (clientY < rect.top + rect.height / 2) {
      const y = i === 0 ? rect.top - 22 : cards[i - 1].getBoundingClientRect().bottom + 6
      return { ...place, beforeId: cards[i].dataset.id ?? null, y }
    }
  }
  const last = cards[cards.length - 1].getBoundingClientRect()
  return { ...place, beforeId: null, y: last.bottom + 8 }
}
