import { useEffect, useRef, useState } from "react"
import { icons } from "../icons.ts"
import { THEME_COLORS, THEME_KEYS, isNamedThemeColor, themeHex, themeLabel } from "../model/palette.ts"
import type { ThemePaint, ThemeSlot } from "../model/types.ts"
import { useBoard } from "../state/context.ts"
import { ColorPicker } from "./ColorPicker.tsx"
import { PixelScroll } from "./PixelScroll.tsx"

export function SettingsModal() {
  const { state, act, exportBoard, importFile } = useBoard()
  const closeRef = useRef<HTMLButtonElement>(null)
  const [slot, setSlot] = useState<ThemeSlot | null>(null)

  useEffect(() => {
    document.body.classList.add("settings-open")
    closeRef.current?.focus()
    return () => document.body.classList.remove("settings-open")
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
        <PixelScroll>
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

          <section className="settings-block">
            <p className="pop-label">Appearance</p>
            <div className="appear-toggle" role="group" aria-label="Appearance">
              <button
                type="button"
                aria-pressed={!state.darkMode}
                aria-label="Light"
                onClick={() => {
                  if (state.darkMode) act({ type: "toggleDark" })
                }}
              >
                <img src={icons.sun} alt="" />
              </button>
              <button
                type="button"
                aria-pressed={state.darkMode}
                aria-label="Dark"
                onClick={() => {
                  if (!state.darkMode) act({ type: "toggleDark" })
                }}
              >
                <img src={icons.moon} alt="" />
              </button>
            </div>
            <div className="appear-labels" aria-hidden="true">
              <span>Light</span>
              <span>Dark</span>
            </div>
          </section>

          <section className="settings-block">
            <p className="pop-label">Colours</p>
            <ThemeRow
              label="Background"
              themeSlot="background"
              open={slot === "background"}
              onToggle={() => setSlot(slot === "background" ? null : "background")}
              onPick={(color) => {
                act({ type: "setTheme", slot: "background", color })
                setSlot(null)
              }}
            />
            <div className="colour-cards">
              {(
                [
                  ["todo", "To do"],
                  ["doing", "Doing"],
                  ["done", "Done"],
                ] as const
              ).map(([themeSlot, label]) => (
                <ColourCard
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
          </section>

          <section className="settings-block">
            <p className="pop-label">Progress</p>
            <div className="choice-grid">
              <button
                type="button"
                className="btn choice-card"
                aria-pressed={state.progressMode === "segments"}
                onClick={() => act({ type: "setProgress", mode: "segments" })}
              >
                <span className="choice-name">Blocks</span>
                <span className="look-preview look-flat">
                  <span className="segments">
                    <i className="seg on" />
                    <i className="seg on" />
                    <i className="seg" />
                  </span>
                  <span className="num">2/3</span>
                </span>
              </button>
              <button
                type="button"
                className="btn choice-card"
                aria-pressed={state.progressMode === "percent"}
                onClick={() => act({ type: "setProgress", mode: "percent" })}
              >
                <span className="choice-name">Percent</span>
                <span className="look-preview look-flat">
                  <span className="percent">
                    <span style={{ width: "62%" }} />
                  </span>
                  <span className="num">62%</span>
                </span>
              </button>
            </div>
          </section>

          <section className="settings-block">
            <p className="pop-label">Bar look</p>
            <div className="choice-grid">
              <button
                type="button"
                className="btn choice-card"
                aria-pressed={state.barLook === "flat"}
                onClick={() => act({ type: "setBarLook", look: "flat" })}
              >
                <span className="choice-name">Flat</span>
                <span className="look-preview look-flat">
                  <span className="percent">
                    <span style={{ width: "62%" }} />
                  </span>
                </span>
              </button>
              <button
                type="button"
                className="btn choice-card"
                aria-pressed={state.barLook === "8bit"}
                onClick={() => act({ type: "setBarLook", look: "8bit" })}
              >
                <span className="choice-name">8-bit</span>
                <span className="look-preview look-8bit">
                  <span className="percent">
                    <span style={{ width: "62%" }} />
                  </span>
                </span>
              </button>
            </div>
          </section>

          <section className="settings-block">
            <p className="pop-label">Checkbox look</p>
            <div className="choice-grid">
              <button
                type="button"
                className="btn choice-card"
                aria-pressed={state.checkLook === "flat"}
                onClick={() => act({ type: "setCheckLook", look: "flat" })}
              >
                <span className="choice-name">Flat</span>
                <span className="look-preview checks">
                  <i className="mini-check" />
                  <i className="mini-check on" />
                </span>
              </button>
              <button
                type="button"
                className="btn choice-card"
                aria-pressed={state.checkLook === "8bit"}
                onClick={() => act({ type: "setCheckLook", look: "8bit" })}
              >
                <span className="choice-name">8-bit</span>
                <span className="look-preview checks">
                  <img src={icons.checkOff} alt="" />
                  <img src={icons.checkOn} alt="" />
                </span>
              </button>
            </div>
          </section>

          <section className="settings-block">
            <p className="pop-label">Date format</p>
            <div className="choice-grid">
              <button
                type="button"
                className="btn choice-card"
                aria-pressed={state.dateFormat === "named"}
                onClick={() => act({ type: "setDateFormat", format: "named" })}
              >
                <span className="choice-name">Fri, Dec 18</span>
                <span className="look-preview icon-line">
                  <img src={icons.calendar} alt="" />
                  <span>DEC 18</span>
                </span>
              </button>
              <button
                type="button"
                className="btn choice-card"
                aria-pressed={state.dateFormat === "numeric"}
                onClick={() => act({ type: "setDateFormat", format: "numeric" })}
              >
                <span className="choice-name">mm/dd/yyyy</span>
                <span className="look-preview icon-line">
                  <img src={icons.calendar} alt="" />
                  <span>12 / 18</span>
                </span>
              </button>
            </div>
          </section>

          <section className="settings-block">
            <p className="pop-label">Wheel</p>
            <div className="choice-grid">
              <button
                type="button"
                className="btn choice-card"
                aria-pressed={!state.wheelBias}
                onClick={() => act({ type: "setWheelBias", bias: false })}
              >
                <span className="choice-name">Even</span>
                <span className="look-preview icon-line">
                  <i className="mini-wheel even" />
                  <span>Same slice</span>
                </span>
              </button>
              <button
                type="button"
                className="btn choice-card"
                aria-pressed={state.wheelBias}
                onClick={() => act({ type: "setWheelBias", bias: true })}
              >
                <span className="choice-name">Urgent</span>
                <span className="look-preview icon-line">
                  <i className="mini-wheel urgent" />
                  <img src={icons.warn} alt="" />
                </span>
              </button>
            </div>
          </section>

          <section className="settings-block">
            <p className="pop-label">Motion</p>
            <div className="choice-grid">
              <button
                type="button"
                className="btn choice-card"
                aria-pressed={state.motion}
                onClick={() => {
                  if (!state.motion) act({ type: "toggleMotion" })
                }}
              >
                <span className="choice-name">On</span>
                <span className="look-preview icon-line">
                  <i className="mini-check on" />
                  <img src={icons.spark} alt="" />
                </span>
              </button>
              <button
                type="button"
                className="btn choice-card"
                aria-pressed={!state.motion}
                onClick={() => {
                  if (state.motion) act({ type: "toggleMotion" })
                }}
              >
                <span className="choice-name">Off</span>
                <span className="look-preview icon-line">
                  <i className="mini-check" />
                </span>
              </button>
            </div>
          </section>

          <section className="settings-block">
            <p className="pop-label">Sound</p>
            <div className="choice-grid">
              <button
                type="button"
                className="btn choice-card"
                aria-pressed={state.sound}
                onClick={() => {
                  if (!state.sound) act({ type: "toggleSound" })
                }}
              >
                <span className="choice-name">On</span>
                <span className="look-preview icon-line">
                  <i className="mini-check on" />
                  <img src={icons.speaker} alt="" />
                </span>
              </button>
              <button
                type="button"
                className="btn choice-card"
                aria-pressed={!state.sound}
                onClick={() => {
                  if (state.sound) act({ type: "toggleSound" })
                }}
              >
                <span className="choice-name">Off</span>
                <span className="look-preview icon-line">
                  <i className="mini-check" />
                  <img src={icons.speakerOff} alt="" />
                </span>
              </button>
            </div>
          </section>

          <section className="settings-block">
            <p className="pop-label">Board file</p>
            <div className="choice-grid">
              <button type="button" className="btn choice-card file-choice" onClick={exportBoard}>
                <span className="look-preview icon-line">
                  <img src={icons.floppy} alt="" />
                  <span>Export</span>
                  <img src={icons.arrowUp} alt="" />
                </span>
              </button>
              <label className="btn choice-card file-choice">
                <span className="look-preview icon-line">
                  <img src={icons.floppy} alt="" />
                  <span>Import</span>
                  <img src={icons.arrowDown} alt="" />
                </span>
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
          </section>
        </PixelScroll>
      </div>
    </div>
  )
}

function ColourCard({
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
  return (
    <div className="menu-anchor">
      <button
        type="button"
        className="colour-card"
        style={{ background: themeHex(current) }}
        aria-label={`${label} colour, ${themeLabel(current)}`}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={onToggle}
      >
        <span>{label}</span>
        <img src={icons.pencil} alt="" />
        <i className="colour-chip" />
      </button>
      {open && <ThemeGrid label={label} current={current} onPick={onPick} />}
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
  return (
    <div className="row settings-colour-row">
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
        {open && <ThemeGrid label={label} current={current} onPick={onPick} />}
      </div>
    </div>
  )
}

function ThemeGrid({
  label,
  current,
  onPick,
}: {
  label: string
  current: ThemePaint
  onPick: (color: ThemePaint) => void
}) {
  const [picker, setPicker] = useState(false)
  const custom = !isNamedThemeColor(current)
  return (
    <>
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
    </>
  )
}
