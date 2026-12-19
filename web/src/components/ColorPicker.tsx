import { useEffect, useMemo, useState } from "react"
import { icons } from "../icons.ts"
import { formatHex, formatRgba, parseColor, type RgbaColor } from "../model/palette.ts"

const FALLBACK: RgbaColor = { r: 246, g: 241, b: 230, a: 1 }

export function ColorPicker({
  value,
  onApply,
  onClose,
}: {
  value: string
  onApply: (color: string) => void
  onClose: () => void
}) {
  const start = parseColor(value) ?? FALLBACK
  const [rgba, setRgba] = useState<RgbaColor>(start)
  const [hex, setHex] = useState(formatHex(start, start.a < 1))
  const [rgbaText, setRgbaText] = useState(formatRgba(start))
  const preview = useMemo(() => formatRgba(rgba), [rgba])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return
      event.preventDefault()
      event.stopPropagation()
      onClose()
    }
    document.addEventListener("keydown", onKey, true)
    return () => document.removeEventListener("keydown", onKey, true)
  }, [onClose])

  function applyParsed(next: RgbaColor) {
    setRgba(next)
    setHex(formatHex(next, next.a < 1))
    setRgbaText(formatRgba(next))
  }

  function setChannel(channel: keyof RgbaColor, raw: string) {
    const next = { ...rgba }
    if (channel === "a") {
      const n = Number(raw)
      if (!Number.isFinite(n)) return
      next.a = Math.max(0, Math.min(1, n))
    } else {
      const n = Number(raw)
      if (!Number.isFinite(n)) return
      next[channel] = Math.max(0, Math.min(255, Math.round(n)))
    }
    applyParsed(next)
  }

  return (
    <div
      className="picker-modal"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="picker-card" role="dialog" aria-modal="true" aria-labelledby="pickerTitle">
        <div className="settings-head">
          <h2 id="pickerTitle">Custom colour</h2>
          <button type="button" className="close-x" aria-label="Close colour picker" onClick={onClose}>
            <img src={icons.x} alt="" />
          </button>
        </div>
        <div className="picker-preview" style={{ background: preview }} />
        <label className="picker-field">
          Hex
          <input
            value={hex}
            aria-label="Hex colour"
            spellCheck={false}
            onChange={(event) => {
              const next = event.target.value
              setHex(next)
              const parsed = parseColor(next)
              if (parsed) {
                setRgba(parsed)
                setRgbaText(formatRgba(parsed))
              }
            }}
          />
        </label>
        <label className="picker-field">
          RGBA
          <input
            value={rgbaText}
            aria-label="RGBA colour"
            spellCheck={false}
            onChange={(event) => {
              const next = event.target.value
              setRgbaText(next)
              const parsed = parseColor(next)
              if (parsed) {
                setRgba(parsed)
                setHex(formatHex(parsed, parsed.a < 1))
              }
            }}
          />
        </label>
        <div className="picker-channels">
          {(
            [
              ["r", "R", 255],
              ["g", "G", 255],
              ["b", "B", 255],
              ["a", "A", 1],
            ] as const
          ).map(([channel, label, max]) => (
            <label key={channel} className="picker-channel">
              {label}
              <input
                type="range"
                min={0}
                max={max}
                step={channel === "a" ? 0.01 : 1}
                value={rgba[channel]}
                aria-label={label}
                onChange={(event) => setChannel(channel, event.target.value)}
              />
              <input
                className="picker-num"
                value={channel === "a" ? String(Math.round(rgba.a * 100) / 100) : String(rgba[channel])}
                aria-label={`${label} value`}
                onChange={(event) => setChannel(channel, event.target.value)}
              />
            </label>
          ))}
        </div>
        <button
          type="button"
          className="btn butter wide"
          onClick={() => onApply(rgba.a < 1 ? formatRgba(rgba) : formatHex(rgba))}
        >
          Use this colour
        </button>
      </div>
    </div>
  )
}
