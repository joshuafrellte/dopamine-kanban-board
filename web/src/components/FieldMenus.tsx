import { useState } from "react"
import { COLORS, COLOR_KEYS } from "../model/palette.ts"
import { localISO } from "../model/rules.ts"
import type { ColorKey, Repeat } from "../model/types.ts"

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]

function parseISO(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number)
  return new Date(year, month - 1, day)
}

function monthCells(year: number, month: number) {
  const first = new Date(year, month, 1)
  const start = new Date(year, month, 1 - first.getDay())
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start)
    date.setDate(start.getDate() + index)
    return { iso: localISO(date), day: date.getDate(), inMonth: date.getMonth() === month }
  })
}

export function DueCalendar({
  due,
  onPick,
  onClear,
}: {
  due: string | null
  onPick: (iso: string) => void
  onClear: () => void
}) {
  const [cursor, setCursor] = useState(() => {
    const initial = due ? parseISO(due) : new Date()
    return { year: initial.getFullYear(), month: initial.getMonth() }
  })
  const [today] = useState(() => localISO(new Date()))
  const cells = monthCells(cursor.year, cursor.month)

  function shift(delta: number) {
    const next = new Date(cursor.year, cursor.month + delta, 1)
    setCursor({ year: next.getFullYear(), month: next.getMonth() })
  }

  return (
    <div className="menu cal" role="dialog" aria-label="Due date">
      <div className="cal-head">
        <button type="button" className="cal-nav" aria-label="Previous month" onClick={() => shift(-1)}>
          &lt;
        </button>
        <strong>
          {MONTHS[cursor.month]} {cursor.year}
        </strong>
        <button type="button" className="cal-nav" aria-label="Next month" onClick={() => shift(1)}>
          &gt;
        </button>
      </div>
      <div className="cal-grid">
        {WEEKDAYS.map((name) => (
          <span className="dow" key={name}>
            {name}
          </span>
        ))}
        {cells.map((cell) => (
          <button
            key={cell.iso}
            type="button"
            className={["day", cell.inMonth ? "" : "out", cell.iso === today ? "today" : "", cell.iso === due ? "on" : ""]
              .filter(Boolean)
              .join(" ")}
            aria-pressed={cell.iso === due}
            aria-label={cell.iso}
            onClick={() => onPick(cell.iso)}
          >
            {cell.day}
          </button>
        ))}
      </div>
      <button type="button" className="btn cal-clear" onClick={onClear} disabled={!due}>
        Clear date
      </button>
    </div>
  )
}

export function RepeatMenu({
  repeat,
  onChoose,
  onDays,
}: {
  repeat: Repeat | null
  onChoose: (repeat: Repeat | null) => void
  onDays: (n: number) => void
}) {
  const committed = repeat?.kind === "days" ? repeat.n : 2
  const [draft, setDraft] = useState(String(committed))
  const [editing, setEditing] = useState(false)
  const shown = editing ? draft : String(committed)

  function chooseDays(raw: string) {
    const n = Number(raw)
    if (Number.isInteger(n) && n >= 1 && n <= 365) onDays(n)
  }

  return (
    <div className="menu repeat-menu" role="menu" aria-label="Repeat">
      <button type="button" role="menuitemradio" aria-checked={repeat === null} className="btn" onClick={() => onChoose(null)}>
        None
      </button>
      <button
        type="button"
        role="menuitemradio"
        aria-checked={repeat?.kind === "daily"}
        className="btn"
        onClick={() => onChoose({ kind: "daily" })}
      >
        Daily
      </button>
      <button
        type="button"
        role="menuitemradio"
        aria-checked={repeat?.kind === "weekly"}
        className="btn"
        onClick={() => onChoose({ kind: "weekly" })}
      >
        Weekly
      </button>
      <div className="every-row">
        <button
          type="button"
          role="menuitemradio"
          aria-checked={repeat?.kind === "days"}
          className="btn"
          onClick={() => onChoose({ kind: "days", n: committed })}
        >
          Every
        </button>
        <input
          type="number"
          min={1}
          max={365}
          inputMode="numeric"
          aria-label="Days between repeats"
          value={shown}
          onFocus={() => {
            setDraft(String(committed))
            setEditing(true)
          }}
          onBlur={() => {
            setEditing(false)
            setDraft(String(committed))
          }}
          onChange={(event) => {
            setDraft(event.target.value)
            chooseDays(event.target.value)
          }}
        />
        <span>days</span>
      </div>
    </div>
  )
}

export function ColorMenu({
  color,
  onPick,
}: {
  color: ColorKey
  onPick: (color: ColorKey) => void
}) {
  return (
    <div className="menu swatch-grid" role="listbox" aria-label="Card colours">
      {COLOR_KEYS.map((key) => (
        <button
          key={key}
          type="button"
          role="option"
          className="swatch"
          aria-selected={key === color}
          aria-label={COLORS[key].name}
          style={{ background: COLORS[key].card }}
          onClick={() => onPick(key)}
        />
      ))}
    </div>
  )
}
