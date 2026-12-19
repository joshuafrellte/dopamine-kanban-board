import { useEffect, useRef, useState } from "react"
import { icons } from "../icons.ts"
import { THEME_COLORS, THEME_KEYS, isNamedThemeColor, themeHex, themeLabel } from "../model/palette.ts"
import { categories } from "../model/rules.ts"
import type { ThemePaint, ThemeSlot } from "../model/types.ts"
import { useBoard } from "../state/context.ts"
import { ColorPicker } from "./ColorPicker.tsx"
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

function SettingsModal() {
  const { state, act, exportBoard, importFile } = useBoard()
  const closeRef = useRef<HTMLButtonElement>(null)
  const [slot, setSlot] = useState<ThemeSlot | null>(null)

  useEffect(() => {
    closeRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!slot) return
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return
      event.preventDefault()
      event.stopPropagation()
      setSlot(null)
    }
    document.addEventListener("keydown", onKey, true)
    return () => document.removeEventListener("keydown", onKey, true)
  }, [slot])

  return (
    <div className="settings-modal" onClick={() => act({ type: "closePanel" })}>
      <div
        className="settings-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settingsTitle"
        onClick={(event) => {
          event.stopPropagation()
          const target = event.target
          if (!(target instanceof Element) || target.closest(".menu, .menu-anchor")) return
          setSlot(null)
        }}
      >
        <div className="settings-head">
          <h2 id="settingsTitle">Settings</h2>
          <button
            ref={closeRef}
            type="button"
            className="close-x"
            aria-label="Close settings"
            onClick={() => act({ type: "closePanel" })}
          >
            <img src={icons.x} alt="" />
          </button>
        </div>
        <p className="pop-label">Appearance</p>
        <div className="pair">
          <button
            type="button"
            className="btn"
            aria-pressed={!state.darkMode}
            onClick={() => {
              if (state.darkMode) act({ type: "toggleDark" })
            }}
          >
            Light
          </button>
          <button
            type="button"
            className="btn"
            aria-pressed={state.darkMode}
            onClick={() => {
              if (!state.darkMode) act({ type: "toggleDark" })
            }}
          >
            Dark
          </button>
        </div>
        <p className="pop-label">Colours</p>
        <div className="fields">
          {(
            [
              ["background", "Background"],
              ["todo", "To do"],
              ["doing", "Doing"],
              ["done", "Done"],
            ] as const
          ).map(([themeSlot, label]) => (
            <ThemeRow
              key={themeSlot}
              label={label}
              themeSlot={themeSlot}
              open={slot === themeSlot}
              onToggle={() => setSlot(slot === themeSlot ? null : themeSlot)}
              onPick={(color) => {
                act({ type: "setTheme", slot: themeSlot, color })
                setSlot(null)
              }}
            />
          ))}
        </div>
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
      <p className="pop-label">Bar look</p>
      <div className="pair">
        <button
          type="button"
          className="btn"
          aria-pressed={state.barLook === "flat"}
          onClick={() => act({ type: "setBarLook", look: "flat" })}
        >
          Flat
        </button>
        <button
          type="button"
          className="btn"
          aria-pressed={state.barLook === "8bit"}
          onClick={() => act({ type: "setBarLook", look: "8bit" })}
        >
          8-bit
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
      <p className="pop-label">Wheel</p>
      <div className="pair">
        <button
          type="button"
          className="btn"
          aria-pressed={!state.wheelBias}
          onClick={() => act({ type: "setWheelBias", bias: false })}
        >
          Even
        </button>
        <button
          type="button"
          className="btn"
          aria-pressed={state.wheelBias}
          onClick={() => act({ type: "setWheelBias", bias: true })}
        >
          Urgent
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
      </div>
    </div>
  )
}

function ThemeRow({
  label,
  themeSlot,
  open,
  onToggle,
  onPick,
}: {
  label: string
  themeSlot: ThemeSlot
  open: boolean
  onToggle: () => void
  onPick: (color: ThemePaint) => void
}) {
  const { state } = useBoard()
  const current = state.theme[themeSlot]
  const [picker, setPicker] = useState(false)
  const custom = !isNamedThemeColor(current)
  return (
    <div className="row">
      <span>{label}</span>
      <div className="menu-anchor">
        <button
          type="button"
          className="swatch-btn"
          style={{ background: themeHex(current) }}
          aria-label={`${label} colour, ${themeLabel(current)}`}
          aria-expanded={open}
          aria-haspopup="listbox"
          onClick={onToggle}
        />
        {open && (
          <div className="menu theme-grid" role="listbox" aria-label={label}>
            {THEME_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                role="option"
                className="swatch"
                aria-selected={key === current}
                aria-label={THEME_COLORS[key].name}
                style={{ background: THEME_COLORS[key].hex }}
                onClick={() => onPick(key)}
              />
            ))}
            <button
              type="button"
              role="option"
              className="swatch custom-swatch"
              aria-selected={custom}
              aria-label="Custom colour"
              style={{ background: custom ? themeHex(current) : undefined }}
              onClick={() => setPicker(true)}
            >
              Custom
            </button>
          </div>
        )}
        {picker && (
          <ColorPicker
            value={themeHex(current)}
            onClose={() => setPicker(false)}
            onApply={(color) => {
              onPick(color)
              setPicker(false)
            }}
          />
        )}
      </div>
    </div>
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
