import { createContext, useContext } from "react"
import type { Action, BoardState } from "../model/types.ts"

export interface BoardApi {
  state: BoardState
  act: (action: Action) => void
  finishFrom: (id: string, rect: DOMRect) => void
  noteBurst: (x: number, y: number) => void
  exportBoard: () => void
  importFile: (file: File) => void
  status: string
}

export const BoardContext = createContext<BoardApi | null>(null)

export function useBoard(): BoardApi {
  const value = useContext(BoardContext)
  if (!value) throw new Error("Board is missing")
  return value
}
