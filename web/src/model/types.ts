export type ColumnId = "todo" | "doing" | "done"
export type Priority = "high" | "medium" | "low" | null
export type ProgressStyle = "segments" | "percent"
export type ProgressMode = ProgressStyle | null
export type DateFormat = "named" | "numeric"
export type ColorKey =
  | "blue"
  | "lilac"
  | "pink"
  | "teal"
  | "peach"
  | "lime"
  | "butter"
  | "sage"
export type ThemeColor = "cream" | "yellow" | "lilac" | "mint" | "sky" | "pink" | "peach" | "teal"
export type ThemeSlot = "background" | "todo" | "doing" | "done"

export interface BoardTheme {
  background: ThemeColor
  todo: ThemeColor
  doing: ThemeColor
  done: ThemeColor
}

export interface Subtask {
  id: string
  title: string
  done: boolean
}

export type Repeat = { kind: "daily" } | { kind: "weekly" } | { kind: "days"; n: number }

export interface Card {
  id: string
  column: ColumnId
  title: string
  category: string
  color: ColorKey
  priority: Priority
  due: string | null
  progressStyle: ProgressStyle
  tiny: string
  notes: string
  repeat: Repeat | null
  showAll: boolean
  subtasks: Subtask[]
  fresh?: boolean
}

export interface Snapshot {
  title: string
  cards: Card[]
  filter: string | null
  progressMode: ProgressMode
}

export interface BoardState {
  title: string
  filter: string | null
  panel: "filter" | "settings" | null
  progressMode: ProgressMode
  dateFormat: DateFormat
  theme: BoardTheme
  motion: boolean
  sound: boolean
  openId: string | null
  pickedId: string | null
  justMovedId: string | null
  justSubId: string | null
  settleToken: number
  pickToken: number
  history: Snapshot[]
  cards: Card[]
}

export interface SavedBoard {
  version: 1
  title: string
  cards: Card[]
  filter: string | null
  progressMode: ProgressMode
  dateFormat: DateFormat
  theme: BoardTheme
  motion: boolean
  sound: boolean
}

export type Action =
  | { type: "toggleSub"; cardId: string; subId: string }
  | { type: "finish"; id: string }
  | { type: "moveCard"; id: string; column: ColumnId; beforeId: string | null }
  | { type: "pick" }
  | { type: "add" }
  | { type: "renameBoard"; title: string }
  | { type: "setFilter"; filter: string | null }
  | { type: "clearFilter" }
  | { type: "togglePanel"; panel: "filter" | "settings" }
  | { type: "closePanel" }
  | { type: "setProgress"; mode: ProgressStyle }
  | { type: "setDateFormat"; format: DateFormat }
  | { type: "setTheme"; slot: ThemeSlot; color: ThemeColor }
  | { type: "toggleMotion" }
  | { type: "toggleSound" }
  | { type: "open"; id: string }
  | { type: "close" }
  | { type: "showMore"; id: string }
  | { type: "cyclePriority" }
  | { type: "setColor"; color: ColorKey }
  | { type: "setRepeat"; repeat: Repeat | null; history?: boolean }
  | { type: "setDue"; due: string | null }
  | { type: "pushHistory" }
  | { type: "setField"; field: "title" | "tiny" | "notes" | "category"; value: string }
  | { type: "normalizeTitle" }
  | { type: "normalizeCategory" }
  | { type: "addSub" }
  | { type: "setSubTitle"; subId: string; title: string }
  | { type: "normalizeSubTitle"; subId: string }
  | { type: "removeSub"; subId: string }
  | { type: "deleteCard" }
  | { type: "importBoard"; saved: SavedBoard }
  | { type: "undo" }

export interface ApplyResult {
  state: BoardState
  say?: string
  sound?: "tick" | "done"
  burstColor?: string
}
