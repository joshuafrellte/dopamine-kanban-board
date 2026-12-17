import { useEffect, useRef } from "react"
import { COLORS } from "../model/palette.ts"
import { dueInfo, isReady, priorityLabel } from "../model/rules.ts"
import { useBoard } from "../state/context.ts"
import { Bar } from "./Card.tsx"

export function Sheet() {
  const { state, act, finishFrom } = useBoard()
  const card = state.cards.find((item) => item.id === state.openId)
  const closeRef = useRef<HTMLButtonElement>(null)
  const marked = useRef(new Set<string>())

  useEffect(() => {
    if (!state.openId) {
      marked.current.clear()
      return
    }
    closeRef.current?.focus()
  }, [state.openId])

  if (!card) return null
  const color = COLORS[card.color]
  const due = dueInfo(card.due)
  const ready = isReady(card)

  function mark(field: string) {
    if (marked.current.has(field)) return
    marked.current.add(field)
    act({ type: "pushHistory" })
  }

  return (
    <div
      className="sheet"
      onClick={(event) => {
        if (event.target === event.currentTarget) act({ type: "close" })
      }}
    >
      <div
        className="sheet-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheetTitle"
        style={{ ["--card" as string]: color.card, ["--tab" as string]: color.tab }}
      >
        <div className="sheet-top">
          <p className="eyebrow">{card.category}</p>
          <button ref={closeRef} type="button" className="btn" onClick={() => act({ type: "close" })}>
            Close
          </button>
        </div>
        <input
          id="sheetTitle"
          className="sheet-title"
          value={card.title}
          maxLength={80}
          aria-label="Task title"
          onFocus={() => mark("title")}
          onChange={(event) => act({ type: "setField", field: "title", value: event.target.value })}
          onBlur={() => act({ type: "normalizeTitle" })}
        />
        <Bar card={card} big />
        <div className="subbox">
          {card.subtasks.length ? (
            <div className="subs">
              {card.subtasks.map((sub) => (
                <div className="sub-line" key={sub.id}>
                  <label className="sub">
                    <input
                      type="checkbox"
                      checked={sub.done}
                      aria-label={sub.title || "Step"}
                      className={state.justSubId === sub.id ? "just" : ""}
                      onChange={() => act({ type: "toggleSub", cardId: card.id, subId: sub.id })}
                    />
                  </label>
                  <input
                    className="sub-name"
                    value={sub.title}
                    aria-label="Step"
                    maxLength={80}
                    onFocus={() => mark("sub:" + sub.id)}
                    onChange={(event) => act({ type: "setSubTitle", subId: sub.id, title: event.target.value })}
                    onBlur={() => act({ type: "normalizeSubTitle", subId: sub.id })}
                  />
                  <button
                    type="button"
                    className="icon-x"
                    aria-label="Remove step"
                    onClick={() => act({ type: "removeSub", subId: sub.id })}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="quiet">No subtasks yet</p>
          )}
          <button type="button" className="more add-step" onClick={() => act({ type: "addSub" })}>
            Add a step
          </button>
        </div>
        <div className="step">
          <b>Tiny first step</b>
          <input
            value={card.tiny}
            placeholder="Add a tiny first step"
            maxLength={80}
            onFocus={() => mark("tiny")}
            onChange={(event) => act({ type: "setField", field: "tiny", value: event.target.value })}
          />
        </div>
        <div className="fields">
          <div className="row">
            <span>Priority</span>
            <button type="button" className="btn" onClick={() => act({ type: "cyclePriority" })}>
              {priorityLabel(card.priority)}
            </button>
          </div>
          <div className="row">
            <span>Due date</span>
            <label className="btn">
              {due ? due.short : "Add due date"}
              <input
                type="date"
                value={card.due ?? ""}
                aria-label="Due date"
                onChange={(event) => act({ type: "setDue", due: event.target.value || null })}
              />
            </label>
          </div>
          <div className="row">
            <span>Repeat</span>
            <button type="button" className="btn" onClick={() => act({ type: "toggleRepeat" })}>
              {card.repeat ?? "Add repeat"}
            </button>
          </div>
          <div className="row">
            <span>Card colour</span>
            <button type="button" className="btn" onClick={() => act({ type: "cycleColor" })}>
              {color.name}
            </button>
          </div>
        </div>
        <div className="notes">
          <b>Notes and links</b>
          <textarea
            value={card.notes}
            placeholder="Add a note or paste a Drive link"
            onFocus={() => mark("notes")}
            onChange={(event) => act({ type: "setField", field: "notes", value: event.target.value })}
          />
        </div>
        {ready && (
          <button
            type="button"
            className="btn butter wide finish"
            onClick={(event) => finishFrom(card.id, event.currentTarget.getBoundingClientRect())}
          >
            Move to Done
          </button>
        )}
        <button type="button" className="btn wide delete" onClick={() => act({ type: "deleteCard" })}>
          Delete
        </button>
      </div>
    </div>
  )
}
