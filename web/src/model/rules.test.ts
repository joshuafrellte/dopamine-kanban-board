import { describe, expect, it } from "vitest"
import { DEFAULT_THEME } from "./palette.ts"
import { apply, categories, dueInfo, emptyBoard, parseSaved, repeatLabel, styleOf, toSaved, wheelWeight } from "./rules.ts"
import type { Card } from "./types.ts"

function step(id: string, done = false): Card["subtasks"][number] {
  return { id, title: id, done }
}

function task(partial: Partial<Card> & Pick<Card, "id" | "column" | "title">): Card {
  return {
    category: "Personal",
    color: "pink",
    priority: null,
    due: null,
    progressStyle: "segments",
    tiny: "",
    notes: "",
    repeat: null,
    showAll: false,
    subtasks: [],
    ...partial,
  }
}

function board(cards: Card[]) {
  return { ...emptyBoard(true), cards }
}

const today = new Date(2026, 11, 18)

describe("due labels", () => {
  it("names today, tomorrow, the next weekday, and an overdue date", () => {
    expect(dueInfo("2026-12-18", today)?.badge).toBe("Due today")
    expect(dueInfo("2026-12-19", today)?.badge).toBe("Due tomorrow!")
    expect(dueInfo("2026-12-20", today)?.badge).toBe("Due Sunday")
    expect(dueInfo("2026-12-21", today)?.badge).toBeNull()
    expect(dueInfo("2026-12-17", today)?.badge).toMatch(/^Due /)
    expect(dueInfo("2026-12-18", today)?.short).toBe("Fri, Dec 18")
    expect(dueInfo(null, today)).toBeNull()
  })

  it("writes mm/dd/yyyy when that format is chosen, and keeps today and tomorrow", () => {
    expect(dueInfo("2026-12-18", today, "numeric")?.badge).toBe("Due today")
    expect(dueInfo("2026-12-19", today, "numeric")?.badge).toBe("Due tomorrow!")
    expect(dueInfo("2026-12-20", today, "numeric")?.badge).toBe("Due 12/20/2026")
    expect(dueInfo("2026-12-17", today, "numeric")?.badge).toBe("Due 12/17/2026")
    expect(dueInfo("2026-12-21", today, "numeric")?.short).toBe("12/21/2026")
    expect(dueInfo("2026-12-19", today, "numeric")?.soon).toBe("12/19/2026")
    expect(dueInfo("2026-01-05", today, "numeric")?.short).toBe("01/05/2026")
  })
})

describe("progress style", () => {
  it("lets the board setting override the card, and uses percent past ten steps", () => {
    const card = task({ id: "a", column: "todo", title: "A", progressStyle: "segments" })
    expect(styleOf(card, null)).toBe("segments")
    expect(styleOf(card, "percent")).toBe("percent")
    const many = task({
      id: "b",
      column: "todo",
      title: "B",
      subtasks: Array.from({ length: 11 }, (_, i) => step("s" + i)),
    })
    expect(styleOf(many, null)).toBe("percent")
    expect(styleOf({ ...card, progressStyle: "percent" }, null)).toBe("percent")
  })
})

describe("column movement", () => {
  it("moves to Doing only when a check makes the completed count exactly 1", () => {
    const start = board([
      task({ id: "a", column: "todo", title: "Write", subtasks: [step("1"), step("2")] }),
    ])
    const once = apply(start, { type: "toggleSub", cardId: "a", subId: "1" })
    expect(once.state.cards[0].column).toBe("doing")
    expect(once.sound).toBe("move")
    expect(once.say).toBe("Write moved to Doing.")
    const twice = apply(once.state, { type: "toggleSub", cardId: "a", subId: "2" })
    expect(twice.state.cards[0].column).toBe("doing")
    expect(twice.sound).toBe("tick")
    expect(twice.say).toBe("Write is ready to move to Done.")
    expect(twice.state.cards[0].column).not.toBe("done")
  })

  it("does not move a To do card that already has one step done", () => {
    const start = board([
      task({
        id: "net",
        column: "todo",
        title: "Network",
        subtasks: [step("1", true), step("2")],
      }),
    ])
    const next = apply(start, { type: "toggleSub", cardId: "net", subId: "2" })
    expect(next.state.cards[0].column).toBe("todo")
  })

  it("does not send a card backward when a step is unchecked", () => {
    const start = board([
      task({ id: "a", column: "doing", title: "Write", subtasks: [step("1", true), step("2")] }),
    ])
    const next = apply(start, { type: "toggleSub", cardId: "a", subId: "1" })
    expect(next.state.cards[0].column).toBe("doing")
    expect(next.sound).toBeUndefined()
  })

  it("puts a finished card at the top of Done and leaves undo able to restore it", () => {
    const start = board([
      task({ id: "a", column: "doing", title: "Write", subtasks: [step("1", true)] }),
      task({ id: "old", column: "done", title: "Old" }),
    ])
    const done = apply(start, { type: "finish", id: "a" })
    expect(done.state.cards.map((card) => card.id)).toEqual(["a", "old"])
    expect(done.state.cards.find((card) => card.id === "a")?.column).toBe("done")
    expect(done.sound).toBe("done")
    expect(done.state.openId).toBeNull()
    const back = apply(done.state, { type: "undo" })
    expect(back.state.cards.find((card) => card.id === "a")?.column).toBe("doing")
  })

  it("ignores a drop on the current slot", () => {
    const start = board([
      task({ id: "a", column: "todo", title: "A" }),
      task({ id: "b", column: "todo", title: "B" }),
    ])
    const same = apply(start, { type: "moveCard", id: "b", column: "todo", beforeId: null })
    expect(same.state).toBe(start)
    const moved = apply(start, { type: "moveCard", id: "b", column: "todo", beforeId: "a" })
    expect(moved.state.cards.map((card) => card.id)).toEqual(["b", "a"])
    expect(moved.state.history).toHaveLength(1)
    expect(moved.sound).toBeUndefined()
  })

  it("clicks when a card enters Doing, knocks when it enters Done, and stays quiet back in To do", () => {
    const start = board([task({ id: "a", column: "todo", title: "Write" })])
    const doing = apply(start, { type: "moveCard", id: "a", column: "doing", beforeId: null })
    expect(doing.sound).toBe("move")
    const done = apply(doing.state, { type: "moveCard", id: "a", column: "done", beforeId: null })
    expect(done.sound).toBe("done")
    const back = apply(done.state, { type: "moveCard", id: "a", column: "todo", beforeId: null })
    expect(back.sound).toBeUndefined()
  })
})

describe("spin for me", () => {
  const today = "2026-12-18"

  it("weighs every task the same until urgent mode", () => {
    const plain = task({ id: "a", column: "todo", title: "A" })
    const urgent = task({ id: "b", column: "todo", title: "B", priority: "high", due: "2026-12-18" })
    expect(wheelWeight(plain, today, false)).toBe(1)
    expect(wheelWeight(urgent, today, false)).toBe(1)
    expect(wheelWeight(plain, today, true)).toBe(1)
    expect(wheelWeight(urgent, today, true)).toBe(7)
    expect(wheelWeight(task({ id: "c", column: "todo", title: "C", priority: "medium", due: "2026-12-25" }), today, true)).toBe(5)
    expect(wheelWeight(task({ id: "d", column: "todo", title: "D", priority: "low", due: "2026-12-26" }), today, true)).toBe(3)
    expect(wheelWeight(task({ id: "e", column: "todo", title: "E", priority: "high", due: "2026-12-17" }), today, true)).toBe(7)
    expect(wheelWeight(task({ id: "f", column: "todo", title: "F", due: "2027-01-02" }), today, true)).toBe(2)
  })

  it("moves the landed card to the front of visible To do and can be undone", () => {
    let state = board([
      task({ id: "later", column: "todo", title: "Later", category: "Work" }),
      task({ id: "soon", column: "todo", title: "Soon", category: "Work" }),
      task({ id: "home", column: "todo", title: "Home", category: "Personal" }),
      task({ id: "doing", column: "doing", title: "Doing" }),
    ])
    state = apply(state, { type: "setFilter", filter: "Work" }).state
    state = apply(state, { type: "setWheelBias", bias: true }).state
    const landed = apply(state, { type: "landSpin", id: "soon" })
    expect(landed.state.cards.map((card) => card.id)).toEqual(["soon", "later", "home", "doing"])
    expect(landed.state.pickedId).toBe("soon")
    expect(landed.say).toBe("Landed on Soon.")
    expect(landed.state.cards.find((card) => card.id === "doing")?.column).toBe("doing")
    const back = apply(landed.state, { type: "undo" })
    expect(back.state.cards.map((card) => card.id)).toEqual(["later", "soon", "home", "doing"])
    expect(back.state.wheelBias).toBe(true)
    expect(back.state.filter).toBe("Work")
  })

  it("leaves a card that is already first, and ignores a card that is not on the wheel", () => {
    const start = board([
      task({ id: "a", column: "todo", title: "First" }),
      task({ id: "b", column: "todo", title: "Second" }),
      task({ id: "c", column: "doing", title: "Busy" }),
    ])
    const same = apply(start, { type: "landSpin", id: "a" })
    expect(same.state.history).toHaveLength(0)
    expect(same.state.cards.map((card) => card.id)).toEqual(["a", "b", "c"])
    expect(same.state.pickedId).toBe("a")
    expect(apply(start, { type: "landSpin", id: "c" }).state.cards.map((card) => card.id)).toEqual(["a", "b", "c"])
    expect(apply(start, { type: "landSpin", id: "missing" }).state).toBe(start)
  })

  it("says To do is clear only when that list is empty", () => {
    expect(apply(board([]), { type: "pick" }).say).toBe("To do is clear.")
    const filled = board([task({ id: "a", column: "todo", title: "Write" })])
    const picked = apply(filled, { type: "pick" })
    expect(picked.state.pickedId).toBeNull()
    expect(picked.say).toBeUndefined()
    expect(picked.state.cards.map((card) => card.id)).toEqual(["a"])
  })

  it("reads an older save with no wheel setting as even, and refuses a bad one", () => {
    const saved = toSaved(emptyBoard(true))
    const old = { ...saved } as { wheelBias?: boolean }
    delete old.wheelBias
    expect(parseSaved(old)?.wheelBias).toBe(false)
    expect(parseSaved({ ...saved, wheelBias: "urgent" })).toBeNull()
    expect(toSaved(apply(emptyBoard(true), { type: "setWheelBias", bias: true }).state).wheelBias).toBe(true)
  })
})

describe("edits and undo", () => {
  it("changes one card's category and lists each distinct name once", () => {
    let state = board([
      task({ id: "a", column: "todo", title: "Write", category: "Personal" }),
      task({ id: "b", column: "todo", title: "Read", category: "Personal" }),
    ])
    state = apply(state, { type: "setFilter", filter: "Personal" }).state
    state = apply(state, { type: "open", id: "a" }).state
    state = apply(state, { type: "pushHistory" }).state
    state = apply(state, { type: "setField", field: "category", value: "  School  " }).state
    state = apply(state, { type: "normalizeCategory" }).state
    expect(state.cards.map((card) => card.category)).toEqual(["School", "Personal"])
    expect(categories(state.cards)).toEqual(["School", "Personal"])
    expect(state.filter).toBe("Personal")
    state = apply(state, { type: "undo" }).state
    expect(state.cards[0].category).toBe("Personal")
    expect(state.filter).toBe("Personal")

    state = apply(state, { type: "open", id: "a" }).state
    state = apply(state, { type: "setField", field: "category", value: "School" }).state
    state = apply(state, { type: "normalizeCategory" }).state
    state = apply(state, { type: "open", id: "b" }).state
    state = apply(state, { type: "setField", field: "category", value: "School" }).state
    state = apply(state, { type: "normalizeCategory" }).state
    expect(categories(state.cards)).toEqual(["School"])
    expect(state.filter).toBeNull()

    state = apply(state, { type: "open", id: "a" }).state
    state = apply(state, { type: "setField", field: "category", value: "   " }).state
    state = apply(state, { type: "normalizeCategory" }).state
    expect(state.cards[0].category).toBe("Personal")
    expect(categories(state.cards)).toEqual(["Personal", "School"])
  })

  it("keeps one undo step for a typing session and restores the previous title", () => {
    let state = board([task({ id: "a", column: "todo", title: "Write" })])
    state = apply(state, { type: "open", id: "a" }).state
    state = apply(state, { type: "pushHistory" }).state
    state = apply(state, { type: "setField", field: "title", value: "Rewrite" }).state
    expect(state.history).toHaveLength(1)
    state = apply(state, { type: "undo" }).state
    expect(state.cards[0].title).toBe("Write")
  })

  it("deletes a card and can undo it", () => {
    let state = board([task({ id: "a", column: "todo", title: "Write" })])
    state = apply(state, { type: "open", id: "a" }).state
    const deleted = apply(state, { type: "deleteCard" })
    expect(deleted.state.cards).toHaveLength(0)
    expect(deleted.state.openId).toBeNull()
    expect(apply(deleted.state, { type: "undo" }).state.cards[0].title).toBe("Write")
  })

  it("adds a task at the bottom of To do and keeps it fresh until it changes", () => {
    let state = board([
      task({ id: "a", column: "todo", title: "First" }),
      task({ id: "b", column: "doing", title: "Busy" }),
    ])
    state = apply(state, { type: "add" }).state
    expect(state.cards.map((card) => card.title)).toEqual(["First", "New task", "Busy"])
    expect(state.cards[1].fresh).toBe(true)
    state = apply(state, { type: "open", id: state.cards[1].id }).state
    state = apply(state, { type: "normalizeTitle" }).state
    expect(state.cards[1].fresh).toBe(true)
    state = apply(state, { type: "setField", field: "title", value: "Named" }).state
    expect(state.cards[1].fresh).toBe(false)
  })

  it("does not undo motion, the date format, or theme colours", () => {
    let state = board([task({ id: "a", column: "todo", title: "Write" })])
    state = apply(state, { type: "renameBoard", title: "Other" }).state
    state = apply(state, { type: "toggleMotion" }).state
    state = apply(state, { type: "setDateFormat", format: "numeric" }).state
    state = apply(state, { type: "setTheme", slot: "background", color: "sky" }).state
    state = apply(state, { type: "setTheme", slot: "done", color: "pink" }).state
    const undone = apply(state, { type: "undo" })
    expect(undone.state.title).toBe("My board")
    expect(undone.state.motion).toBe(false)
    expect(undone.state.dateFormat).toBe("numeric")
    expect(undone.state.theme.background).toBe("sky")
    expect(undone.state.theme.done).toBe("pink")
    expect(undone.state.theme.todo).toBe("yellow")
    expect(undone.state.history).toHaveLength(0)
  })

  it("caps history at 40", () => {
    let state = board([task({ id: "a", column: "todo", title: "Write" })])
    state = apply(state, { type: "open", id: "a" }).state
    for (let i = 0; i < 45; i++) state = apply(state, { type: "pushHistory" }).state
    expect(state.history).toHaveLength(40)
  })
})

describe("import", () => {
  it("refuses a file that is not this shape", () => {
    expect(parseSaved(null)).toBeNull()
    expect(parseSaved({ version: 2 })).toBeNull()
    expect(parseSaved({ ...toSaved(emptyBoard(true)), cards: [{ id: "a" }] })).toBeNull()
    const dup = toSaved(board([task({ id: "a", column: "todo", title: "A" })]))
    dup.cards.push({ ...dup.cards[0] })
    expect(parseSaved(dup)).toBeNull()
  })

  it("reads an old Weekly label and stores a chosen repeat", () => {
    const weekly = toSaved(board([task({ id: "a", column: "todo", title: "A" })]))
    ;(weekly.cards[0] as { repeat: unknown }).repeat = "Weekly"
    expect(parseSaved(weekly)?.cards[0].repeat).toEqual({ kind: "weekly" })
    expect(repeatLabel({ kind: "days", n: 3 })).toBe("Every 3 days")

    let state = board([task({ id: "a", column: "todo", title: "A" })])
    state = apply(state, { type: "open", id: "a" }).state
    state = apply(state, { type: "setRepeat", repeat: { kind: "days", n: 3 } }).state
    expect(state.cards[0].repeat).toEqual({ kind: "days", n: 3 })
    expect(apply(state, { type: "undo" }).state.cards[0].repeat).toBeNull()

    const bad = toSaved(board([task({ id: "b", column: "todo", title: "B" })]))
    ;(bad.cards[0] as { repeat: unknown }).repeat = { kind: "days", n: 0 }
    expect(parseSaved(bad)).toBeNull()
  })

  it("reads an older save with no date format as the weekday style, and refuses a bad format", () => {
    const saved = toSaved(emptyBoard(true))
    const old = { ...saved } as { dateFormat?: string }
    delete old.dateFormat
    expect(parseSaved(old)?.dateFormat).toBe("named")
    expect(parseSaved({ ...saved, dateFormat: "iso" })).toBeNull()
    const older = { ...saved } as { theme?: unknown }
    delete older.theme
    expect(parseSaved(older)?.theme).toEqual(DEFAULT_THEME)
    expect(parseSaved({ ...saved, theme: { ...DEFAULT_THEME, background: "nope" } })).toBeNull()
    expect(parseSaved({ ...saved, theme: { ...DEFAULT_THEME, background: "creamDark" } })?.theme.background).toBe("cream")
    expect(parseSaved({ ...saved, theme: { ...DEFAULT_THEME, background: "noDark" } })).toBeNull()
    expect(parseSaved({ ...saved, theme: { ...DEFAULT_THEME, todo: "#336699" } })?.theme.todo).toBe("#336699")
    expect(parseSaved({ ...saved, theme: { ...DEFAULT_THEME, done: "rgba(12, 34, 56, 0.5)" } })?.theme.done).toBe(
      "rgba(12, 34, 56, 0.5)",
    )
    const oldDark = { ...saved } as { darkMode?: boolean }
    delete oldDark.darkMode
    expect(parseSaved(oldDark)?.darkMode).toBe(false)
    expect(parseSaved({ ...saved, darkMode: "yes" })).toBeNull()
    const oldLook = { ...saved } as { barLook?: string }
    delete oldLook.barLook
    expect(parseSaved(oldLook)?.barLook).toBe("8bit")
    expect(parseSaved({ ...saved, barLook: "flat" })?.barLook).toBe("flat")
    expect(parseSaved({ ...saved, barLook: "pixel" })).toBeNull()
    const oldCheck = { ...saved } as { checkLook?: string }
    delete oldCheck.checkLook
    expect(parseSaved(oldCheck)?.checkLook).toBe("8bit")
    expect(parseSaved({ ...saved, checkLook: "flat" })?.checkLook).toBe("flat")
    expect(parseSaved({ ...saved, checkLook: "pixel" })).toBeNull()
  })

  it("saves the 8-bit bar look and leaves it out of undo", () => {
    let state = emptyBoard(true)
    expect(state.barLook).toBe("8bit")
    state = apply(state, { type: "setBarLook", look: "flat" }).state
    expect(state.barLook).toBe("flat")
    expect(toSaved(state).barLook).toBe("flat")
    state = apply(state, { type: "add" }).state
    state = apply(state, { type: "setBarLook", look: "8bit" }).state
    expect(apply(state, { type: "undo" }).state.barLook).toBe("8bit")
    expect(apply(state, { type: "undo" }).state.cards).toHaveLength(0)
  })

  it("saves the checkbox look and leaves it out of undo", () => {
    let state = emptyBoard(true)
    expect(state.checkLook).toBe("8bit")
    state = apply(state, { type: "setCheckLook", look: "flat" }).state
    expect(state.checkLook).toBe("flat")
    expect(toSaved(state).checkLook).toBe("flat")
    state = apply(state, { type: "add" }).state
    state = apply(state, { type: "setCheckLook", look: "8bit" }).state
    expect(apply(state, { type: "undo" }).state.checkLook).toBe("8bit")
    expect(apply(state, { type: "undo" }).state.cards).toHaveLength(0)
  })

  it("turns dark mode on without changing the saved theme colours", () => {
    let state = emptyBoard(true)
    state = apply(state, { type: "setTheme", slot: "todo", color: "#112233" }).state
    state = apply(state, { type: "toggleDark" }).state
    expect(state.darkMode).toBe(true)
    expect(state.theme.background).toBe("cream")
    expect(state.theme.todo).toBe("#112233")
    expect(state.theme.doing).toBe("lilac")
    state = apply(state, { type: "toggleDark" }).state
    expect(state.darkMode).toBe(false)
    expect(state.theme.background).toBe("cream")
    expect(state.theme.doing).toBe("lilac")
  })

  it("replaces the board and keeps the previous one on the undo stack", () => {
    const start = board([task({ id: "a", column: "todo", title: "Write" })])
    const incoming = toSaved({
      ...emptyBoard(false),
      title: "Imported",
      sound: true,
      dateFormat: "numeric",
      theme: { background: "sky", todo: "pink", doing: "peach", done: "teal" },
      cards: [task({ id: "b", column: "doing", title: "Brought" })],
    })
    const next = apply(start, { type: "importBoard", saved: incoming })
    expect(next.state.title).toBe("Imported")
    expect(next.state.cards.map((card) => card.id)).toEqual(["b"])
    expect(next.state.sound).toBe(true)
    expect(next.state.dateFormat).toBe("numeric")
    expect(next.state.theme.todo).toBe("pink")
    const back = apply(next.state, { type: "undo" })
    expect(back.state.title).toBe("My board")
    expect(back.state.cards[0].id).toBe("a")
    expect(back.state.sound).toBe(true)
    expect(back.state.dateFormat).toBe("numeric")
    expect(back.state.theme.todo).toBe("pink")
  })

  it("reads an older save with no archive and no schedules, and refuses a bad one", () => {
    const saved = toSaved(emptyBoard(true))
    const old = { ...saved } as { archived?: unknown; schedules?: unknown }
    delete old.archived
    delete old.schedules
    expect(parseSaved(old)?.archived).toEqual([])
    expect(parseSaved(old)?.schedules).toEqual([])
    expect(parseSaved({ ...saved, archived: {} })).toBeNull()
    expect(parseSaved({ ...saved, schedules: [{ id: "s", repeat: { kind: "daily" }, nextDue: "soon" }] })).toBeNull()
  })
})

describe("archive", () => {
  it("files a card and puts it back in the column it left", () => {
    const start = board([
      task({ id: "a", column: "doing", title: "Write" }),
      task({ id: "b", column: "todo", title: "Read" }),
    ])
    const filed = apply(start, { type: "archiveCard", id: "a" })
    expect(filed.state.cards.map((card) => card.id)).toEqual(["b"])
    expect(filed.state.archived.map((card) => card.id)).toEqual(["a"])
    expect(filed.say).toBe("Archived Write.")
    const back = apply(filed.state, { type: "restoreCard", id: "a" })
    expect(back.state.archived).toHaveLength(0)
    expect(back.state.cards.find((card) => card.id === "a")?.column).toBe("doing")
    const undone = apply(filed.state, { type: "undo" })
    expect(undone.state.cards.map((card) => card.id)).toEqual(["a", "b"])
    expect(undone.state.archived).toHaveLength(0)
  })
})

describe("repeat", () => {
  function weekly(due: string | null, column: Card["column"] = "doing") {
    return board([
      task({
        id: "a",
        column,
        title: "Water",
        due,
        repeat: { kind: "weekly" },
        tiny: "Fill the can",
        notes: "The fern",
        subtasks: [step("1", true), step("2", column === "doing")],
      }),
    ])
  }

  it("keeps the finished card and waits for one copy on the next due date", () => {
    const done = apply(weekly("2026-12-18"), { type: "finish", id: "a", today: "2026-12-18" })
    expect(done.state.cards).toHaveLength(1)
    expect(done.state.cards[0].column).toBe("done")
    expect(done.state.cards[0].subtasks.every((sub) => sub.done)).toBe(true)
    expect(done.state.schedules[0].nextDue).toBe("2026-12-25")
    const early = apply(done.state, { type: "spawnRepeats", today: "2026-12-24" })
    expect(early.state).toBe(done.state)
    const due = apply(done.state, { type: "spawnRepeats", today: "2026-12-25" })
    const copy = due.state.cards.find((card) => card.column === "todo")
    expect(copy?.title).toBe("Water")
    expect(copy?.due).toBe("2026-12-25")
    expect(copy?.tiny).toBe("Fill the can")
    expect(copy?.subtasks.map((sub) => sub.done)).toEqual([false, false])
    expect(copy?.seriesId).toBe(done.state.schedules[0].id)
    const again = apply(due.state, { type: "spawnRepeats", today: "2026-12-25" })
    expect(again.state.cards.filter((card) => card.column === "todo")).toHaveLength(1)
  })

  it("adds one card after several missed weeks, not a pile", () => {
    const done = apply(weekly("2026-11-06"), { type: "finish", id: "a", today: "2026-11-06" })
    expect(done.state.schedules[0].nextDue).toBe("2026-11-13")
    const later = apply(done.state, { type: "spawnRepeats", today: "2026-12-18" })
    expect(later.state.cards.filter((card) => card.column === "todo")).toHaveLength(1)
    expect(later.state.cards.find((card) => card.column === "todo")?.due).toBe("2026-11-13")
  })

  it("lands a late finish on a future date and does not spawn another card today", () => {
    const done = apply(weekly("2026-12-04"), { type: "finish", id: "a", today: "2026-12-30" })
    expect(done.state.schedules[0].nextDue).toBe("2027-01-01")
    const spawned = apply(done.state, { type: "spawnRepeats", today: "2026-12-30" })
    expect(spawned.state).toBe(done.state)
  })

  it("counts from the finish day when the card has no due date", () => {
    const done = apply(weekly(null), { type: "finish", id: "a", today: "2026-12-18" })
    expect(done.state.schedules[0].nextDue).toBe("2026-12-25")
  })

  it("uses the edited card as the next template", () => {
    let state = apply(weekly("2026-12-18"), { type: "open", id: "a" }).state
    state = apply(state, { type: "setField", field: "title", value: "Plants" }).state
    const done = apply(state, { type: "finish", id: "a", today: "2026-12-18" })
    expect(done.state.schedules[0].template.title).toBe("Plants")
  })

  it("stops future copies when the active card's repeat is cleared, and not when the receipt's is", () => {
    const done = apply(weekly("2026-12-18"), { type: "finish", id: "a", today: "2026-12-18" })
    let receipt = apply(done.state, { type: "open", id: "a" }).state
    receipt = apply(receipt, { type: "setRepeat", repeat: null }).state
    expect(receipt.schedules).toHaveLength(1)
    const due = apply(done.state, { type: "spawnRepeats", today: "2026-12-25" })
    const copy = due.state.cards.find((card) => card.column === "todo")!
    let cleared = apply(due.state, { type: "open", id: copy.id }).state
    cleared = apply(cleared, { type: "setRepeat", repeat: null }).state
    expect(cleared.schedules).toHaveLength(0)
    expect(apply(cleared, { type: "spawnRepeats", today: "2026-12-25" }).state).toBe(cleared)
  })

  it("stops future copies when the active card is archived, and not when the receipt is", () => {
    const done = apply(weekly("2026-12-18"), { type: "finish", id: "a", today: "2026-12-18" })
    const filed = apply(done.state, { type: "archiveCard", id: "a" })
    expect(filed.state.schedules).toHaveLength(1)
    const due = apply(filed.state, { type: "spawnRepeats", today: "2026-12-25" })
    const copy = due.state.cards.find((card) => card.column === "todo")!
    const away = apply(due.state, { type: "archiveCard", id: copy.id })
    expect(away.state.schedules).toHaveLength(0)
    expect(apply(away.state, { type: "spawnRepeats", today: "2027-01-01" }).state.cards).toHaveLength(0)
  })

  it("does not create a second copy when the receipt is back in To do", () => {
    const done = apply(weekly("2026-12-18"), { type: "finish", id: "a", today: "2026-12-18" })
    const back = apply(done.state, { type: "moveCard", id: "a", column: "todo", beforeId: null, today: "2026-12-25" })
    const spawned = apply(back.state, { type: "spawnRepeats", today: "2026-12-25" })
    expect(spawned.state).toBe(back.state)
    expect(spawned.state.cards.filter((card) => card.column === "todo")).toHaveLength(1)
  })
})
