import { useEffect, useRef, useState } from "react"
import { icons } from "../icons.ts"
import { COLORS } from "../model/palette.ts"
import { dueInfo, isReady, priorityLabel, repeatLabel } from "../model/rules.ts"
import { useBoard } from "../state/context.ts"
import { Bar } from "./Card.tsx"
import { ColorMenu, DueCalendar, RepeatMenu } from "./FieldMenus.tsx"
import { PixelScroll } from "./PixelScroll.tsx"

export function Sheet() {
  const { state, act, finishFrom } = useBoard()
  const card = state.cards.find((item) => item.id === state.openId)
  const closeRef = useRef<HTMLButtonElement>(null)
  const marked = useRef(new Set<string>())
  const [menu, setMenu] = useState<null | "due" | "repeat" | "color">(null)
  const [menuCard, setMenuCard] = useState(state.openId)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const cancelRef = useRef<HTMLButtonElement>(null)
  if (menuCard !== state.openId) {
    setMenuCard(state.openId)
    setMenu(null)
    setConfirmDelete(false)
  }

  useEffect(() => {
    if (!state.openId) {
      marked.current.clear()
      return
    }
    document.body.classList.add("sheet-open")
    closeRef.current?.focus()
    return () => document.body.classList.remove("sheet-open")
  }, [state.openId])

  useEffect(() => {
    if (!menu) return
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return
      event.preventDefault()
      event.stopPropagation()
      setMenu(null)
    }
    document.addEventListener("keydown", onKey, true)
    return () => document.removeEventListener("keydown", onKey, true)
  }, [menu])

  useEffect(() => {
    if (!confirmDelete) return
    cancelRef.current?.focus()
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return
      event.preventDefault()
      event.stopPropagation()
      setConfirmDelete(false)
    }
    document.addEventListener("keydown", onKey, true)
    return () => document.removeEventListener("keydown", onKey, true)
  }, [confirmDelete])

  if (!card) return null
  const color = COLORS[card.color]
  const due = dueInfo(card.due, new Date(), state.dateFormat)
  const ready = isReady(card)

  function askDelete() {
    if (card?.fresh) {
      act({ type: "deleteCard" })
      return
    }
    setConfirmDelete(true)
  }

  function mark(field: string) {
    if (marked.current.has(field)) return
    marked.current.add(field)
    act({ type: "pushHistory" })
  }

  return (
    <>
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
        onClick={(event) => {
          const target = event.target
          if (!(target instanceof Element) || target.closest(".menu, .menu-anchor")) return
          setMenu(null)
        }}
      >
        <PixelScroll>
          <div className="sheet-top">
          <p className="eyebrow">{card.category}</p>
          <button ref={closeRef} type="button" className="close-x" aria-label="Close" onClick={() => act({ type: "close" })}>
            <img src={icons.x} alt="" />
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
                  <div className="sub">
                    <input
                      type="checkbox"
                      checked={sub.done}
                      aria-label={sub.title || "Step"}
                      className={state.justSubId === sub.id ? "just" : ""}
                      onChange={() => act({ type: "toggleSub", cardId: card.id, subId: sub.id })}
                    />
                  </div>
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
            <span>Category</span>
            <input
              className="category"
              value={card.category}
              maxLength={40}
              aria-label="Category"
              onFocus={() => mark("category")}
              onChange={(event) => act({ type: "setField", field: "category", value: event.target.value })}
              onBlur={() => act({ type: "normalizeCategory" })}
              onKeyDown={(event) => {
                if (event.key === "Enter") event.currentTarget.blur()
              }}
            />
          </div>
          <div className="row">
            <span>Priority</span>
            <button type="button" className="btn" onClick={() => act({ type: "cyclePriority" })}>
              {priorityLabel(card.priority)}
            </button>
          </div>
          <div className="row">
            <span>Due date</span>
            <div className="menu-anchor">
              <button
                type="button"
                className="btn"
                aria-expanded={menu === "due"}
                aria-haspopup="dialog"
                onClick={() => setMenu(menu === "due" ? null : "due")}
              >
                {due ? due.short : "Add due date"}
              </button>
              {menu === "due" && (
                <DueCalendar
                  due={card.due}
                  onPick={(iso) => {
                    act({ type: "setDue", due: iso })
                    setMenu(null)
                  }}
                  onClear={() => {
                    act({ type: "setDue", due: null })
                    setMenu(null)
                  }}
                />
              )}
            </div>
          </div>
          <div className="row">
            <span>Repeat</span>
            <div className="menu-anchor">
              <button
                type="button"
                className="btn"
                aria-expanded={menu === "repeat"}
                aria-haspopup="menu"
                onClick={() => setMenu(menu === "repeat" ? null : "repeat")}
              >
                {repeatLabel(card.repeat)}
              </button>
              {menu === "repeat" && (
                <RepeatMenu
                  repeat={card.repeat}
                  onChoose={(repeat) => {
                    act({ type: "setRepeat", repeat })
                    if (repeat?.kind !== "days") setMenu(null)
                  }}
                  onDays={(n) => {
                    mark("repeat-n")
                    act({ type: "setRepeat", repeat: { kind: "days", n }, history: false })
                  }}
                />
              )}
            </div>
          </div>
          <div className="row">
            <span>Card colour</span>
            <div className="menu-anchor">
              <button
                type="button"
                className="swatch-btn"
                style={{ background: color.card }}
                aria-label={`Card colour, ${color.name}`}
                aria-expanded={menu === "color"}
                aria-haspopup="listbox"
                onClick={() => setMenu(menu === "color" ? null : "color")}
              />
              {menu === "color" && (
                <ColorMenu
                  color={card.color}
                  onPick={(next) => {
                    act({ type: "setColor", color: next })
                    setMenu(null)
                  }}
                />
              )}
            </div>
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
        <button type="button" className="btn wide delete" aria-label="Delete" onClick={askDelete}>
          <img src={icons.trash} alt="" />
        </button>
        </PixelScroll>
      </div>
    </div>
    {confirmDelete && (
      <div
        className="confirm"
        onClick={(event) => {
          if (event.target === event.currentTarget) setConfirmDelete(false)
        }}
      >
        <div className="confirm-card" role="dialog" aria-modal="true" aria-labelledby="confirmTitle">
          <p id="confirmTitle">Are you sure you want to delete this task?</p>
          <div className="confirm-actions">
            <button
              ref={cancelRef}
              type="button"
              className="choice back"
              aria-label="Cancel"
              onClick={() => setConfirmDelete(false)}
            >
              <img src={icons.back} alt="" />
            </button>
            <button type="button" className="choice trash" aria-label="Confirm" onClick={() => act({ type: "deleteCard" })}>
              <img src={icons.trash} alt="" />
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  )
}
