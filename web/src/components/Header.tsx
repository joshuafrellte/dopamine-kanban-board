import { useEffect, useRef, useState } from "react"
import { icons } from "../icons.ts"
import { categories } from "../model/rules.ts"
import { useBoard } from "../state/context.ts"
import { Logo } from "./Logo.tsx"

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
          onClick={() => act({ type: "togglePanel", panel: "settings" })}
        >
          <img src={icons.gear} alt="" />
        </button>
        {state.panel && (
          <div className="popover" onClick={(event) => event.stopPropagation()}>
            {state.panel === "filter" ? <FilterPanel /> : <SettingsPanel />}
          </div>
        )}
      </div>
    </header>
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

function SettingsPanel() {
  const { state, act, exportBoard, importFile } = useBoard()
  return (
    <>
      <p className="pop-label">Progress</p>
      <div className="pair">
        <button
          type="button"
          className="btn"
          aria-pressed={state.progressMode === "segments"}
          onClick={() => act({ type: "setProgress", mode: "segments" })}
        >
          Blocks
        </button>
        <button
          type="button"
          className="btn"
          aria-pressed={state.progressMode === "percent"}
          onClick={() => act({ type: "setProgress", mode: "percent" })}
        >
          Percent
        </button>
      </div>
      <p className="pop-label">Date format</p>
      <div className="pair formats">
        <button
          type="button"
          className="btn"
          aria-pressed={state.dateFormat === "named"}
          onClick={() => act({ type: "setDateFormat", format: "named" })}
        >
          Fri, Dec 18
        </button>
        <button
          type="button"
          className="btn"
          aria-pressed={state.dateFormat === "numeric"}
          onClick={() => act({ type: "setDateFormat", format: "numeric" })}
        >
          mm/dd/yyyy
        </button>
      </div>
      <p className="pop-label">Motion</p>
      <button
        type="button"
        className="switch btn"
        aria-pressed={state.motion}
        onClick={() => act({ type: "toggleMotion" })}
      >
        <i />
        {state.motion ? "On" : "Off"}
      </button>
      <p className="pop-label">Sound</p>
      <button
        type="button"
        className="switch btn"
        aria-pressed={state.sound}
        onClick={() => act({ type: "toggleSound" })}
      >
        <i />
        {state.sound ? "On" : "Off"}
      </button>
      <p className="pop-label">Board file</p>
      <div className="file-row">
        <button type="button" className="btn" onClick={exportBoard}>
          Export
        </button>
        <label className="btn">
          Import
          <input
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0]
              event.target.value = ""
              if (file) importFile(file)
            }}
          />
        </label>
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
