import { ADD_COLORS, COLORS, DEFAULT_THEME, PRIORITIES, THEME_COLORS } from "./palette.ts"
import type {
  Action,
  ApplyResult,
  BoardState,
  BoardTheme,
  Card,
  ColumnId,
  DateFormat,
  Priority,
  ProgressMode,
  ProgressStyle,
  Repeat,
  SavedBoard,
  Snapshot,
  Subtask,
  ThemeColor,
  ThemeSlot,
} from "./types.ts"

const HISTORY_CAP = 40

export function uid(): string {
  return Math.random().toString(36).slice(2, 9)
}

export function localISO(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

export function repeatLabel(repeat: Repeat | null): string {
  if (!repeat) return "Add repeat"
  if (repeat.kind === "daily") return "Daily"
  if (repeat.kind === "weekly") return "Weekly"
  return repeat.n === 1 ? "Every day" : `Every ${repeat.n} days`
}

function parseRepeat(value: unknown): Repeat | null | undefined {
  if (value === null) return null
  if (value === "Weekly") return { kind: "weekly" }
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined
  const raw = value as Record<string, unknown>
  if (raw.kind === "daily") return { kind: "daily" }
  if (raw.kind === "weekly") return { kind: "weekly" }
  if (raw.kind === "days" && typeof raw.n === "number" && Number.isInteger(raw.n) && raw.n >= 1 && raw.n <= 365) {
    return { kind: "days", n: raw.n }
  }
  return undefined
}

function cleanRepeat(repeat: Repeat | null): Repeat | null {
  if (!repeat) return null
  if (repeat.kind === "daily" || repeat.kind === "weekly") return { kind: repeat.kind }
  const n = Math.round(repeat.n)
  if (!Number.isInteger(n) || n < 1) return { kind: "days", n: 1 }
  if (n > 365) return { kind: "days", n: 365 }
  return { kind: "days", n }
}

export function doneCount(card: Card): number {
  return card.subtasks.filter((sub) => sub.done).length
}

export function styleOf(card: Card, progressMode: ProgressMode): ProgressStyle {
  if (progressMode) return progressMode
  if (card.subtasks.length > 10) return "percent"
  return card.progressStyle
}

export function isReady(card: Card): boolean {
  return card.subtasks.length > 0 && doneCount(card) === card.subtasks.length && card.column !== "done"
}

export interface DueInfo {
  diff: number
  weekday: string
  short: string
  badge: string | null
  soon: string
}

function numericDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${month}/${day}/${date.getFullYear()}`
}

export function dueInfo(iso: string | null, today = new Date(), format: DateFormat = "named"): DueInfo | null {
  if (!iso) return null
  const [y, m, d] = iso.split("-").map(Number)
  const date = new Date(y, m - 1, d)
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const diff = Math.round((date.getTime() - start.getTime()) / 86400000)
  const weekday = date.toLocaleDateString("en-US", { weekday: "long" })
  const named = date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })
  const short = format === "numeric" ? numericDate(date) : named
  let badge: string | null = null
  if (diff === 0) badge = "Due today"
  else if (diff === 1) badge = "Due tomorrow!"
  else if (diff < 0) badge = "Due " + short
  else if (diff <= 2) badge = format === "numeric" ? "Due " + short : "Due " + weekday
  const soon = format === "numeric" || diff < 0 || diff >= 7 ? short : weekday
  return { diff, weekday, short, badge, soon }
}

export function priorityPhrase(priority: Priority): string {
  if (priority === "high") return "▲ High priority"
  if (priority === "medium") return "Priority medium"
  if (priority === "low") return "Priority low"
  return ""
}

export function priorityLabel(priority: Priority): string {
  if (priority === "high") return "▲ High"
  if (priority === "medium") return "Medium"
  if (priority === "low") return "Low"
  return "Add priority"
}

export function visible(state: Pick<BoardState, "cards" | "filter">, column: ColumnId): Card[] {
  return state.cards.filter((card) => card.column === column && (!state.filter || card.category === state.filter))
}

export function categories(cards: Card[]): string[] {
  const seen: string[] = []
  for (const card of cards) {
    if (card.category && !seen.includes(card.category)) seen.push(card.category)
  }
  return seen
}

export function blankCard(column: ColumnId, title: string, category: string, color: Card["color"]): Card {
  return {
    id: uid(),
    column,
    title,
    category,
    color,
    priority: null,
    due: null,
    progressStyle: "segments",
    tiny: "",
    notes: "",
    repeat: null,
    showAll: false,
    subtasks: [],
  }
}

function snapshotOf(state: BoardState): Snapshot {
  return {
    title: state.title,
    cards: structuredClone(state.cards),
    filter: state.filter,
    progressMode: state.progressMode,
  }
}

function withHistory(state: BoardState): BoardState {
  const history = [...state.history, snapshotOf(state)]
  if (history.length > HISTORY_CAP) history.shift()
  return { ...state, history }
}

function mapCard(cards: Card[], id: string, fn: (card: Card) => Card): Card[] {
  return cards.map((card) => (card.id === id ? fn(card) : card))
}

export function placeInColumn(cards: Card[], id: string, column: ColumnId): Card[] {
  const item = cards.find((card) => card.id === id)
  if (!item) return cards
  const rest = cards.filter((card) => card.id !== id)
  const moved = { ...item, column, ...(item.fresh ? { fresh: false } : {}) }
  const at = rest.findIndex((card) => card.column === column)
  if (at < 0) return [...rest, moved]
  return [...rest.slice(0, at), moved, ...rest.slice(at)]
}

function sameSlot(state: BoardState, item: Card, column: ColumnId, beforeId: string | null): boolean {
  if (item.column !== column) return false
  const ids = visible(state, column).map((card) => card.id)
  const index = ids.indexOf(item.id)
  if (index < 0) return false
  if (beforeId) return ids[index + 1] === beforeId
  return index === ids.length - 1
}

function nextTaskTitle(cards: Card[]): string {
  const used = new Set(cards.map((card) => card.title))
  if (!used.has("New task")) return "New task"
  let n = 2
  while (used.has("New task " + n)) n += 1
  return "New task " + n
}

function nextStepTitle(subs: Subtask[]): string {
  const used = new Set(subs.map((sub) => sub.title))
  if (!used.has("New step")) return "New step"
  let n = 2
  while (used.has("New step " + n)) n += 1
  return "New step " + n
}

function pickScore(card: Card): number {
  const dueN = card.due ? Number(card.due.replace(/-/g, "")) : 99999999
  const priority = card.priority === "high" ? 0 : card.priority === "medium" ? 1 : card.priority === "low" ? 2 : 5
  return dueN * 10 + priority
}

function sameRepeat(a: Repeat | null, b: Repeat | null): boolean {
  if (a === b) return true
  if (!a || !b || a.kind !== b.kind) return false
  return a.kind !== "days" || b.kind !== "days" || a.n === b.n
}

function sameContent(a: Card, b: Card): boolean {
  if (
    a.column !== b.column ||
    a.title !== b.title ||
    a.category !== b.category ||
    a.color !== b.color ||
    a.priority !== b.priority ||
    a.due !== b.due ||
    a.progressStyle !== b.progressStyle ||
    a.tiny !== b.tiny ||
    a.notes !== b.notes ||
    !sameRepeat(a.repeat, b.repeat) ||
    a.subtasks.length !== b.subtasks.length
  ) {
    return false
  }
  return a.subtasks.every((sub, index) => {
    const other = b.subtasks[index]
    return sub.id === other.id && sub.title === other.title && sub.done === other.done
  })
}

function keptFresh(before: Card, after: Card): Card {
  if (!before.fresh || sameContent(before, after)) return after
  return { ...after, fresh: false }
}

function editOpen(state: BoardState, fn: (card: Card) => Card, history: boolean): BoardState {
  if (!state.openId) return state
  const next = history ? withHistory(state) : state
  return {
    ...next,
    cards: mapCard(next.cards, state.openId, (card) => keptFresh(card, fn(card))),
  }
}

export function toSaved(state: BoardState): SavedBoard {
  return {
    version: 1,
    title: state.title,
    cards: state.cards,
    filter: state.filter,
    progressMode: state.progressMode,
    dateFormat: state.dateFormat,
    theme: { ...state.theme },
    motion: state.motion,
    sound: state.sound,
  }
}

export function boardFromSaved(saved: SavedBoard): BoardState {
  return {
    title: saved.title,
    cards: structuredClone(saved.cards),
    filter: saved.filter,
    progressMode: saved.progressMode,
    dateFormat: saved.dateFormat,
    theme: { ...saved.theme },
    motion: saved.motion,
    sound: saved.sound,
    panel: null,
    openId: null,
    pickedId: null,
    justMovedId: null,
    justSubId: null,
    settleToken: 0,
    pickToken: 0,
    history: [],
  }
}

function parseCard(item: unknown): Card | null {
  if (!item || typeof item !== "object") return null
  const card = item as Record<string, unknown>
  if (typeof card.id !== "string" || !card.id) return null
  if (card.column !== "todo" && card.column !== "doing" && card.column !== "done") return null
  if (typeof card.title !== "string" || typeof card.category !== "string") return null
  if (typeof card.color !== "string" || !(card.color in COLORS)) return null
  if (!(card.priority === null || card.priority === "high" || card.priority === "medium" || card.priority === "low")) {
    return null
  }
  if (!(card.due === null || (typeof card.due === "string" && /^\d{4}-\d{2}-\d{2}$/.test(card.due)))) return null
  if (card.progressStyle !== "segments" && card.progressStyle !== "percent") return null
  if (typeof card.tiny !== "string" || typeof card.notes !== "string") return null
  const repeat = parseRepeat(card.repeat)
  if (repeat === undefined) return null
  if (typeof card.showAll !== "boolean" || !Array.isArray(card.subtasks)) return null
  const subtasks: Subtask[] = []
  const seen = new Set<string>()
  for (const entry of card.subtasks) {
    if (!entry || typeof entry !== "object") return null
    const sub = entry as Record<string, unknown>
    if (typeof sub.id !== "string" || !sub.id || seen.has(sub.id)) return null
    if (typeof sub.title !== "string" || typeof sub.done !== "boolean") return null
    seen.add(sub.id)
    subtasks.push({ id: sub.id, title: sub.title, done: sub.done })
  }
  return {
    id: card.id,
    column: card.column,
    title: card.title,
    category: card.category,
    color: card.color as Card["color"],
    priority: card.priority,
    due: card.due,
    progressStyle: card.progressStyle,
    tiny: card.tiny,
    notes: card.notes,
    repeat,
    showAll: card.showAll,
    subtasks,
    ...(card.fresh === true ? { fresh: true } : {}),
  }
}

export function parseSaved(data: unknown): SavedBoard | null {
  if (!data || typeof data !== "object") return null
  const raw = data as Record<string, unknown>
  if (raw.version !== 1 || typeof raw.title !== "string") return null
  if (!(raw.filter === null || typeof raw.filter === "string")) return null
  if (!(raw.progressMode === null || raw.progressMode === "segments" || raw.progressMode === "percent")) return null
  if (typeof raw.motion !== "boolean" || typeof raw.sound !== "boolean" || !Array.isArray(raw.cards)) return null
  const dateFormat = parseDateFormat(raw.dateFormat)
  if (!dateFormat) return null
  const theme = parseTheme(raw.theme)
  if (!theme) return null
  const cards: Card[] = []
  const ids = new Set<string>()
  for (const item of raw.cards) {
    const card = parseCard(item)
    if (!card || ids.has(card.id)) return null
    ids.add(card.id)
    cards.push(card)
  }
  return {
    version: 1,
    title: raw.title,
    cards,
    filter: raw.filter,
    progressMode: raw.progressMode,
    dateFormat,
    theme,
    motion: raw.motion,
    sound: raw.sound,
  }
}

function parseDateFormat(value: unknown): DateFormat | null {
  if (value === undefined) return "named"
  if (value === "named" || value === "numeric") return value
  return null
}

const THEME_SLOTS: ThemeSlot[] = ["background", "todo", "doing", "done"]

function parseTheme(value: unknown): BoardTheme | null {
  if (value === undefined) return { ...DEFAULT_THEME }
  if (!value || typeof value !== "object") return null
  const raw = value as Record<string, unknown>
  const theme = { ...DEFAULT_THEME }
  for (const slot of THEME_SLOTS) {
    const color = raw[slot]
    if (typeof color !== "string" || !(color in THEME_COLORS)) return null
    theme[slot] = color as ThemeColor
  }
  return theme
}

function toggleSub(state: BoardState, cardId: string, subId: string): ApplyResult {
  const card = state.cards.find((item) => item.id === cardId)
  const sub = card?.subtasks.find((item) => item.id === subId)
  if (!card || !sub) return { state }
  const checking = !sub.done
  const next = withHistory(state)
  let cards = mapCard(next.cards, cardId, (item) => ({
    ...item,
    ...(item.fresh ? { fresh: false } : {}),
    subtasks: item.subtasks.map((step) => (step.id === subId ? { ...step, done: !step.done } : step)),
  }))
  let moved = false
  let say: string | undefined
  const updated = cards.find((item) => item.id === cardId)!
  if (checking && card.column === "todo" && doneCount(updated) === 1) {
    cards = placeInColumn(cards, cardId, "doing")
    moved = true
    say = updated.title + " moved to Doing."
  }
  const after = cards.find((item) => item.id === cardId)!
  if (isReady(after)) say = after.title + " is ready to move to Done."
  return {
    state: {
      ...next,
      cards,
      justMovedId: moved ? cardId : next.justMovedId,
      settleToken: moved ? next.settleToken + 1 : next.settleToken,
      justSubId: subId,
    },
    say,
    sound: checking ? "tick" : undefined,
  }
}

function finish(state: BoardState, id: string): ApplyResult {
  const card = state.cards.find((item) => item.id === id)
  if (!card) return { state }
  const next = withHistory(state)
  return {
    state: {
      ...next,
      cards: placeInColumn(next.cards, id, "done"),
      openId: null,
      panel: null,
      justMovedId: id,
      settleToken: next.settleToken + 1,
    },
    sound: "done",
    burstColor: COLORS[card.color].card,
    say: card.title + " cleared.",
  }
}

function moveCard(state: BoardState, id: string, column: ColumnId, beforeId: string | null): ApplyResult {
  const item = state.cards.find((card) => card.id === id)
  if (!item || beforeId === id || sameSlot(state, item, column, beforeId)) return { state }
  const next = withHistory(state)
  const rest = next.cards.filter((card) => card.id !== id)
  const moved = { ...item, column, ...(item.fresh ? { fresh: false } : {}) }
  let cards: Card[]
  if (beforeId) {
    const at = rest.findIndex((card) => card.id === beforeId)
    cards = at < 0 ? [...rest, moved] : [...rest.slice(0, at), moved, ...rest.slice(at)]
  } else {
    let last = -1
    rest.forEach((card, index) => {
      if (card.column === column) last = index
    })
    cards = [...rest.slice(0, last + 1), moved, ...rest.slice(last + 1)]
  }
  return {
    state: {
      ...next,
      cards,
      justMovedId: id,
      settleToken: next.settleToken + 1,
      pickedId: null,
    },
  }
}

function pickOne(state: BoardState): ApplyResult {
  const pool = [...visible(state, "todo")]
  if (!pool.length) return { state, say: "To do is clear." }
  pool.sort((a, b) => pickScore(a) - pickScore(b))
  const chosen = pool[0]
  return {
    state: { ...state, pickedId: chosen.id, pickToken: state.pickToken + 1 },
    say: "Picked " + chosen.title + ".",
  }
}

function undo(state: BoardState): ApplyResult {
  if (!state.history.length) return { state }
  const prev = state.history[state.history.length - 1]
  const history = state.history.slice(0, -1)
  const openId = prev.cards.some((card) => card.id === state.openId) ? state.openId : null
  return {
    state: {
      ...state,
      title: prev.title,
      cards: structuredClone(prev.cards),
      filter: prev.filter,
      progressMode: prev.progressMode,
      history,
      openId,
      justMovedId: null,
      pickedId: null,
    },
    say: "Undone.",
  }
}

export function apply(state: BoardState, action: Action): ApplyResult {
  switch (action.type) {
    case "toggleSub":
      return toggleSub(state, action.cardId, action.subId)
    case "finish":
      return finish(state, action.id)
    case "moveCard":
      return moveCard(state, action.id, action.column, action.beforeId)
    case "pick":
      return pickOne(state)
    case "add": {
      const title = nextTaskTitle(state.cards)
      const item = {
        ...blankCard("todo", title, "Personal", ADD_COLORS[state.cards.length % ADD_COLORS.length]),
        fresh: true,
      }
      const next = withHistory(state)
      let lastTodo = -1
      next.cards.forEach((card, index) => {
        if (card.column === "todo") lastTodo = index
      })
      const at = lastTodo + 1
      return {
        state: {
          ...next,
          cards: [...next.cards.slice(0, at), item, ...next.cards.slice(at)],
          justMovedId: item.id,
          settleToken: next.settleToken + 1,
          panel: null,
        },
        say: "Added " + title + ".",
      }
    }
    case "renameBoard": {
      const title = action.title.trim().slice(0, 18)
      if (!title || title === state.title) return { state }
      const next = withHistory(state)
      return { state: { ...next, title } }
    }
    case "setFilter": {
      const filter = action.filter || null
      if (filter === state.filter) return { state: { ...state, panel: null } }
      const next = withHistory(state)
      return { state: { ...next, filter, panel: null } }
    }
    case "clearFilter": {
      if (!state.filter) return { state }
      const next = withHistory(state)
      return { state: { ...next, filter: null } }
    }
    case "togglePanel":
      return { state: { ...state, panel: state.panel === action.panel ? null : action.panel } }
    case "closePanel":
      return state.panel ? { state: { ...state, panel: null } } : { state }
    case "setProgress": {
      const next = withHistory(state)
      return { state: { ...next, progressMode: state.progressMode === action.mode ? null : action.mode } }
    }
    case "setDateFormat":
      return action.format === state.dateFormat ? { state } : { state: { ...state, dateFormat: action.format } }
    case "setTheme": {
      if (!(action.color in THEME_COLORS) || state.theme[action.slot] === action.color) return { state }
      return { state: { ...state, theme: { ...state.theme, [action.slot]: action.color } } }
    }
    case "toggleMotion":
      return { state: { ...state, motion: !state.motion } }
    case "toggleSound":
      return { state: { ...state, sound: !state.sound } }
    case "open":
      return { state: { ...state, openId: action.id, panel: null, pickedId: null } }
    case "close":
      return { state: { ...state, openId: null } }
    case "showMore":
      return { state: { ...state, cards: mapCard(state.cards, action.id, (card) => ({ ...card, showAll: true })) } }
    case "cyclePriority":
      return {
        state: editOpen(
          state,
          (card) => {
            const index = PRIORITIES.indexOf(card.priority)
            return { ...card, priority: PRIORITIES[(index + 1) % PRIORITIES.length] }
          },
          true,
        ),
      }
    case "setColor":
      if (!(action.color in COLORS)) return { state }
      return { state: editOpen(state, (card) => ({ ...card, color: action.color }), true) }
    case "setRepeat":
      return {
        state: editOpen(state, (card) => ({ ...card, repeat: cleanRepeat(action.repeat) }), action.history !== false),
      }
    case "setDue":
      return { state: editOpen(state, (card) => ({ ...card, due: action.due }), true) }
    case "pushHistory":
      return state.openId ? { state: withHistory(state) } : { state }
    case "setField":
      return { state: editOpen(state, (card) => ({ ...card, [action.field]: action.value }), false) }
    case "normalizeTitle":
      return {
        state: editOpen(state, (card) => (card.title.trim() ? card : { ...card, title: "New task" }), false),
      }
    case "normalizeCategory":
      return normalizeCategory(state)
    case "addSub":
      return {
        state: editOpen(
          state,
          (card) => ({
            ...card,
            subtasks: [...card.subtasks, { id: uid(), title: nextStepTitle(card.subtasks), done: false }],
          }),
          true,
        ),
      }
    case "setSubTitle":
      return {
        state: editOpen(
          state,
          (card) => ({
            ...card,
            subtasks: card.subtasks.map((sub) => (sub.id === action.subId ? { ...sub, title: action.title } : sub)),
          }),
          false,
        ),
      }
    case "normalizeSubTitle":
      return {
        state: editOpen(
          state,
          (card) => ({
            ...card,
            subtasks: card.subtasks.map((sub) =>
              sub.id === action.subId && !sub.title.trim() ? { ...sub, title: "New step" } : sub,
            ),
          }),
          false,
        ),
      }
    case "removeSub":
      return {
        state: editOpen(
          state,
          (card) => ({ ...card, subtasks: card.subtasks.filter((sub) => sub.id !== action.subId) }),
          true,
        ),
      }
    case "deleteCard": {
      if (!state.openId) return { state }
      const id = state.openId
      const next = withHistory(state)
      return {
        state: { ...next, cards: next.cards.filter((card) => card.id !== id), openId: null },
        say: "Card deleted.",
      }
    }
    case "importBoard": {
      const next = withHistory(state)
      return {
        state: {
          ...boardFromSaved(action.saved),
          history: next.history,
        },
        say: "Board replaced.",
      }
    }
    case "undo":
      return undo(state)
    default:
      return assertNever(action)
  }
}

function normalizeCategory(state: BoardState): ApplyResult {
  if (!state.openId) return { state }
  const open = state.cards.find((card) => card.id === state.openId)
  if (!open) return { state }
  const category = open.category.trim() || "Personal"
  let next = category === open.category ? state : editOpen(state, (card) => ({ ...card, category }), false)
  if (next.filter && !next.cards.some((card) => card.category === next.filter)) {
    next = { ...next, filter: null }
  }
  return { state: next }
}

function assertNever(action: never): ApplyResult {
  throw new Error("Unknown action " + JSON.stringify(action))
}

export function emptyBoard(motion: boolean): BoardState {
  return {
    title: "My board",
    filter: null,
    panel: null,
    progressMode: null,
    dateFormat: "named",
    theme: { ...DEFAULT_THEME },
    motion,
    sound: false,
    openId: null,
    pickedId: null,
    justMovedId: null,
    justSubId: null,
    settleToken: 0,
    pickToken: 0,
    history: [],
    cards: [],
  }
}
