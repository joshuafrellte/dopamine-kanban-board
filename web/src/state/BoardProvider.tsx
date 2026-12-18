import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { burst, playDone, playMove, playTick, setSoundEnabled } from "../audio.ts"
import { THEME_COLORS } from "../model/palette.ts"
import { apply, localISO, parseSaved, toSaved } from "../model/rules.ts"
import { loadBoard, writeSaved } from "../model/storage.ts"
import type { Action, ApplyResult, BoardState } from "../model/types.ts"
import { BoardContext } from "./context.ts"

export function BoardProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<BoardState>(() => {
    const loaded = loadBoard(!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    return apply(loaded, { type: "spawnRepeats", today: localISO(new Date()) }).state
  })
  const [status, setStatus] = useState("")
  const burstAt = useRef<{ x: number; y: number } | null>(null)

  const act = useCallback((action: Action) => {
    let result: ApplyResult | null = null
    setState((prev) => {
      result = apply(prev, action)
      return result.state
    })
    if (!result) return
    const applied: ApplyResult = result
    if (applied.say) setStatus(applied.say)
    setSoundEnabled(applied.state.sound)
    if (applied.sound === "tick") playTick()
    if (applied.sound === "move") playMove()
    if (applied.sound === "done") {
      playDone()
      if (applied.state.motion && applied.burstColor && burstAt.current) {
        burst(burstAt.current.x, burstAt.current.y, applied.burstColor)
      }
    }
    burstAt.current = null
  }, [])

  const finishFrom = useCallback(
    (id: string, rect: DOMRect) => {
      burstAt.current = { x: rect.left + rect.width / 2, y: rect.top + 20 }
      act({ type: "finish", id })
    },
    [act],
  )

  const exportBoard = useCallback(() => {
    const blob = new Blob([JSON.stringify(toSaved(state), null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "kanban-board.json"
    link.click()
    URL.revokeObjectURL(url)
    setStatus("Board exported.")
  }, [state])

  const importFile = useCallback(
    (file: File) => {
      void file.text().then((text) => {
        let parsed: unknown
        try {
          parsed = JSON.parse(text)
        } catch {
          setStatus("That file is not a board.")
          return
        }
        const saved = parseSaved(parsed)
        if (!saved) {
          setStatus("That file is not a board.")
          return
        }
        act({ type: "importBoard", saved })
      })
    },
    [act],
  )

  useLayoutEffect(() => {
    document.body.classList.toggle("motion", state.motion)
    document.body.classList.toggle("still", !state.motion)
    document.title = state.title
    const root = document.documentElement
    root.style.setProperty("--page", THEME_COLORS[state.theme.background].hex)
    root.style.setProperty("--stage-todo", THEME_COLORS[state.theme.todo].hex)
    root.style.setProperty("--stage-doing", THEME_COLORS[state.theme.doing].hex)
    root.style.setProperty("--stage-done", THEME_COLORS[state.theme.done].hex)
  }, [state.motion, state.title, state.theme])

  const { title, cards, archived, schedules, filter, progressMode, dateFormat, theme, motion, sound, wheelBias } = state
  useEffect(() => {
    writeSaved(toSaved(state))
  }, [state, title, cards, archived, schedules, filter, progressMode, dateFormat, theme, motion, sound, wheelBias])

  useEffect(() => {
    let day = localISO(new Date())
    function onMaybeNewDay() {
      if (document.visibilityState === "hidden") return
      const today = localISO(new Date())
      if (today === day) return
      day = today
      act({ type: "spawnRepeats", today })
    }
    document.addEventListener("visibilitychange", onMaybeNewDay)
    const timer = window.setInterval(onMaybeNewDay, 60_000)
    return () => {
      document.removeEventListener("visibilitychange", onMaybeNewDay)
      window.clearInterval(timer)
    }
  }, [act])

  useEffect(() => {
    if (!state.settleToken || !state.justMovedId) return
    document.querySelector(`[data-id="${CSS.escape(state.justMovedId)}"]`)?.scrollIntoView({ block: "nearest" })
  }, [state.settleToken, state.justMovedId])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (state.openId) {
          act({ type: "close" })
          return
        }
        if (state.panel) act({ type: "closePanel" })
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z" && !event.shiftKey) {
        const tag = document.activeElement?.tagName
        if (tag === "INPUT" || tag === "TEXTAREA") return
        event.preventDefault()
        act({ type: "undo" })
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [act, state.openId, state.panel])

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (!state.panel) return
      const target = event.target
      if (!(target instanceof Element)) return
      if (target.closest(".popover, .settings-modal, #archiveBtn, #filterBtn, #settingsBtn")) return
      act({ type: "closePanel" })
    }
    document.addEventListener("click", onClick)
    return () => document.removeEventListener("click", onClick)
  }, [act, state.panel])

  return (
    <BoardContext.Provider value={{ state, act, finishFrom, exportBoard, importFile, status }}>
      {children}
    </BoardContext.Provider>
  )
}
