import { useEffect, useRef, useState } from "react"
import { icons } from "../icons.ts"
import { categories } from "../model/rules.ts"
import { useBoard } from "../state/context.ts"
import { Logo } from "./Logo.tsx"
import { SettingsModal } from "./Settings.tsx"

export function Header() {
  const { state, act } = useBoard()
  const [editing, setEditing] = useState(false)
  const cancelRef = useRef(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!editing) return
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [editing])

  return (
    <>
    <header className="top">
      <div className="brand">
        {editing ? (
          <input
            ref={inputRef}
            className="logo-edit"
            defaultValue={state.title}
            maxLength={18}
            aria-label="Board name"
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur()
              if (event.key === "Escape") {
                cancelRef.current = true
                event.currentTarget.blur()
              }
            }}
            onBlur={(event) => {
              const cancel = cancelRef.current
              cancelRef.current = false
              setEditing(false)
              if (!cancel) act({ type: "renameBoard", title: event.currentTarget.value })
            }}
          />
        ) : (
          <Logo title={state.title} />
        )}
        <button
          type="button"
          className="icon pencil"
          data-tip="Rename"
          aria-label="Rename board"
          onClick={() => {
            if (!editing) setEditing(true)
          }}
        >
          <img src={icons.pencil} alt="" />
        </button>
      </div>
      <div className="tools">
        <button
          type="button"
          className="icon"
          id="archiveBtn"
          data-tip="Archive"
          aria-label="Archive"
          aria-pressed={state.panel === "archive"}
          onClick={() => act({ type: "togglePanel", panel: "archive" })}
        >
          <img className="shut" src={icons.archive} alt="" />
          <img className="open" src={icons.archiveOpen} alt="" />
        </button>
        <button
          type="button"
          className="icon"
          id="filterBtn"
          data-tip="Filter"
          aria-label="Filter"
          aria-pressed={state.panel === "filter"}
          onClick={() => act({ type: "togglePanel", panel: "filter" })}
        >
          <img src={icons.funnel} alt="" />
        </button>
        <button
          type="button"
          className="icon undo"
          data-tip="Undo"
          aria-label="Undo"
          disabled={state.history.length === 0}
          onClick={() => act({ type: "undo" })}
        >
          <img src={icons.undo} alt="" />
        </button>
        <button
          type="button"
          className="icon gear"
          id="settingsBtn"
          data-tip="Settings"
          aria-label="Settings"
          aria-pressed={state.panel === "settings"}
          aria-haspopup="dialog"
          onClick={() => act({ type: "togglePanel", panel: "settings" })}
        >
          <img src={icons.gear} alt="" />
        </button>
        {state.panel === "filter" && (
          <div className="popover" onClick={(event) => event.stopPropagation()}>
            <FilterPanel />
          </div>
        )}
        {state.panel === "archive" && (
          <div className="popover archive-pop" onClick={(event) => event.stopPropagation()}>
            <ArchivePanel />
          </div>
        )}
      </div>
    </header>
    {state.panel === "settings" && <SettingsModal />}
    </>
  )
}

function ArchivePanel() {
  const { state, act } = useBoard()
  if (!state.archived.length) return <p className="pop-label">The box is empty.</p>
  return (
    <>
      <p className="pop-label">Archive</p>
      {[...state.archived].reverse().map((card) => (
        <div className="archive-row" key={card.id}>
          <span>{card.title}</span>
          <button type="button" className="btn" onClick={() => act({ type: "restoreCard", id: card.id })}>
            Put back
          </button>
        </div>
      ))}
    </>
  )
}

function FilterPanel() {
  const { state, act } = useBoard()
  const cats = categories(state.cards)
  return (
    <>
      <p className="pop-label">Category</p>
      <div className="pair wrap">
        <button
          type="button"
          className="btn"
          aria-pressed={state.filter === null}
          onClick={() => act({ type: "setFilter", filter: null })}
        >
          All
        </button>
        {cats.map((cat) => (
          <button
            key={cat}
            type="button"
            className="btn"
            aria-pressed={state.filter === cat}
            onClick={() => act({ type: "setFilter", filter: cat })}
          >
            {cat}
          </button>
        ))}
      </div>
    </>
  )
}

export function Chips() {
  const { state, act } = useBoard()
  return (
    <div id="chips">
      {state.filter && (
        <button type="button" className="chip" onClick={() => act({ type: "clearFilter" })}>
          {state.filter} <span aria-hidden="true">×</span>
        </button>
      )}
    </div>
  )
}
