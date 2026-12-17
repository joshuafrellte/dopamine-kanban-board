import type { ColorKey } from "./types.ts"

export const COLORS: Record<ColorKey, { card: string; tab: string; name: string }> = {
  blue: { card: "#9ed4f8", tab: "#c7e7fb", name: "Blue" },
  lilac: { card: "#e4c6f8", tab: "#f3e1fc", name: "Lilac" },
  pink: { card: "#f8c6dc", tab: "#fde0ec", name: "Pink" },
  teal: { card: "#7fe0c8", tab: "#c4f4e6", name: "Teal" },
  peach: { card: "#f8c896", tab: "#fde3c4", name: "Peach" },
  lime: { card: "#d6e86e", tab: "#e8f4a6", name: "Lime" },
  butter: { card: "#ffe08a", tab: "#fff0c2", name: "Butter" },
  sage: { card: "#c5dfa0", tab: "#e0efc8", name: "Sage" },
}

export const COLOR_KEYS = Object.keys(COLORS) as ColorKey[]

export const ADD_COLORS: ColorKey[] = ["pink", "blue", "lilac", "peach", "butter", "sage"]

export const PRIORITIES = [null, "high", "medium", "low"] as const
