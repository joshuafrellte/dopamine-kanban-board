import { DEFAULT_THEME } from "./palette.ts"
import { localISO } from "./rules.ts"
import type { BoardState, Card } from "./types.ts"

function card(
  id: string,
  column: Card["column"],
  title: string,
  category: string,
  color: Card["color"],
  extra: Partial<Card> = {},
): Card {
  return {
    id,
    column,
    title,
    category,
    color,
    priority: extra.priority ?? null,
    due: extra.due ?? null,
    progressStyle: extra.progressStyle ?? "segments",
    tiny: extra.tiny ?? "",
    notes: extra.notes ?? "",
    repeat: extra.repeat ?? null,
    showAll: false,
    subtasks: extra.subtasks ?? [],
  }
}

function steps(pairs: [string, string, boolean][]): Card["subtasks"] {
  return pairs.map(([id, title, done]) => ({ id, title, done }))
}

export function createSample(motion: boolean, now = new Date()): BoardState {
  const due = new Date(now)
  due.setDate(due.getDate() + 1)
  const dueIso = localISO(due)
  return {
    title: "My board",
    filter: null,
    panel: null,
    progressMode: null,
    barLook: "flat",
    checkLook: "8bit",
    dateFormat: "named",
    theme: { ...DEFAULT_THEME },
    darkMode: false,
    motion,
    sound: false,
    wheelBias: false,
    openId: null,
    pickedId: null,
    justMovedId: null,
    justSubId: null,
    settleToken: 0,
    pickToken: 0,
    history: [],
    archived: [],
    schedules: [],
    cards: [
      card("net", "todo", "Network design in Packet Tracer", "IT188", "blue", {
        due: dueIso,
        subtasks: steps([
          ["net-1", "Sketch the topology", true],
          ["net-2", "Label the subnets", false],
          ["net-3", "Configure the routers", false],
          ["net-4", "Ping across the network", false],
        ]),
      }),
      card("lit", "todo", "Revise related literature", "Thesis", "lilac", {
        priority: "medium",
        subtasks: steps([
          ["lit-1", "Collect recent papers", false],
          ["lit-2", "Annotate two sources", false],
          ["lit-3", "Rewrite the gap paragraph", false],
        ]),
      }),
      card("desk", "todo", "Clean up desk", "Personal", "pink"),
      card("proposal", "doing", "Finish project proposal", "Data Mining", "teal", {
        priority: "high",
        due: dueIso,
        tiny: "Open the draft and write one sentence",
        subtasks: steps([
          ["prop-1", "Pick dataset", true],
          ["prop-2", "Draft objectives", true],
          ["prop-3", "Outline CRISP-DM phases", true],
          ["prop-4", "Write methodology", false],
          ["prop-5", "Proofread", false],
        ]),
      }),
      card("gifts", "doing", "Plan holiday gifts", "Personal", "peach", {
        progressStyle: "percent",
        subtasks: steps([
          ["gift-1", "List people", true],
          ["gift-2", "Set a budget", false],
        ]),
      }),
      card("books", "done", "Return library books", "Personal", "lime"),
      card("subnet", "done", "Subnetting worksheet", "IT188", "blue", {
        subtasks: steps([
          ["sub-1", "Map the address blocks", true],
          ["sub-2", "Write the host ranges", true],
          ["sub-3", "Check the wildcard masks", true],
        ]),
      }),
    ],
  }
}
