import { createSample } from "./sample.ts"
import { boardFromSaved, parseSaved } from "./rules.ts"
import type { BoardState, SavedBoard } from "./types.ts"

export const STORAGE_KEY = "dopamine-kanban-v1"

export function readSaved(): SavedBoard | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return parseSaved(JSON.parse(raw))
  } catch {
    return null
  }
}

export function writeSaved(saved: SavedBoard): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
  } catch {
    /* The board still works for this tab if storage is full or blocked. */
  }
}

export function loadBoard(prefersMotion: boolean): BoardState {
  const saved = readSaved()
  if (saved) return boardFromSaved(saved)
  return createSample(prefersMotion)
}
