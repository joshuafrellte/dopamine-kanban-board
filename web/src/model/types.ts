export type ColumnId = "todo" | "doing" | "done"
export type Priority = "high" | "medium" | "low" | null
export type ProgressStyle = "segments" | "percent"
export type ProgressMode = ProgressStyle | null
export type BarLook = "flat" | "8bit"
export type CheckLook = "flat" | "8bit"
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
export type LightThemeColor = "cream" | "yellow" | "lilac" | "mint" | "sky" | "pink" | "peach" | "teal"
export type NamedThemeColor = LightThemeColor
export type ThemePaint = NamedThemeColor | string
export type ThemeSlot = "background" | "todo" | "doing" | "done"

export interface BoardTheme {
  background: ThemePaint
  todo: ThemePaint
  doing: ThemePaint
  done: ThemePaint
}

export interface Subtask {
  id: string
  title: string
  done: boolean
}

export type Repeat = { kind: "daily" } | { kind: "weekly" } | { kind: "days"; n: number }

export interface RepeatTemplate {
  title: string
  category: string
  color: ColorKey
  priority: Priority
  progressStyle: ProgressStyle
  tiny: string
  notes: string
  steps: string[]
}

export interface RepeatSchedule {
  id: string
  repeat: Repeat
  nextDue: string
  template: RepeatTemplate
}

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
  seriesId?: string
  showAll: boolean
  subtasks: Subtask[]
  fresh?: boolean
}

export interface Snapshot {
  title: string
  cards: Card[]
  archived: Card[]
  schedules: RepeatSchedule[]
  filter: string | null
  progressMode: ProgressMode
}

export interface BoardState {
  title: string
  filter: string | null
  panel: "filter" | "settings" | "archive" | null
  archived: Card[]
  schedules: RepeatSchedule[]
  progressMode: ProgressMode
  barLook: BarLook
  checkLook: CheckLook
  dateFormat: DateFormat
  theme: BoardTheme
  darkMode: boolean
  motion: boolean
  sound: boolean
  wheelBias: boolean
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
  barLook: BarLook
  checkLook: CheckLook
  dateFormat: DateFormat
  theme: BoardTheme
  darkMode: boolean
  motion: boolean
  sound: boolean
  wheelBias: boolean
  archived: Card[]
  schedules: RepeatSchedule[]
}

export type Action =
  | { type: "toggleSub"; cardId: string; subId: string }
  | { type: "finish"; id: string; today?: string }
  | { type: "moveCard"; id: string; column: ColumnId; beforeId: string | null; today?: string }
  | { type: "archiveCard"; id: string }
  | { type: "restoreCard"; id: string }
  | { type: "spawnRepeats"; today: string }
  | { type: "pick" }
  | { type: "landSpin"; id: string }
  | { type: "setWheelBias"; bias: boolean }
  | { type: "add" }
  | { type: "renameBoard"; title: string }
  | { type: "setFilter"; filter: string | null }
  | { type: "clearFilter" }
  | { type: "togglePanel"; panel: "filter" | "settings" | "archive" }
  | { type: "closePanel" }
  | { type: "setProgress"; mode: ProgressStyle }
  | { type: "setBarLook"; look: BarLook }
  | { type: "setCheckLook"; look: CheckLook }
  | { type: "setDateFormat"; format: DateFormat }
  | { type: "setTheme"; slot: ThemeSlot; color: ThemePaint }
  | { type: "toggleDark" }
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
  sound?: "tick" | "move" | "done"
  burstColor?: string
}
