import type { BoardTheme, ColorKey, LightThemeColor, NamedThemeColor, ThemePaint } from "./types.ts"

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

export const THEME_COLORS: Record<NamedThemeColor, { hex: string; name: string }> = {
  cream: { hex: "#f6f1e6", name: "Cream" },
  yellow: { hex: "#f7e7a2", name: "Yellow" },
  lilac: { hex: "#d2bef6", name: "Lilac" },
  mint: { hex: "#c6e8aa", name: "Mint" },
  sky: { hex: "#9ed4f8", name: "Sky" },
  pink: { hex: "#f8c6dc", name: "Pink" },
  peach: { hex: "#f8c896", name: "Peach" },
  teal: { hex: "#7fe0c8", name: "Teal" },
}

export const LIGHT_THEME_KEYS: LightThemeColor[] = ["cream", "yellow", "lilac", "mint", "sky", "pink", "peach", "teal"]
export const THEME_KEYS = LIGHT_THEME_KEYS

const FROM_DARK: Record<string, LightThemeColor> = {
  creamDark: "cream",
  yellowDark: "yellow",
  lilacDark: "lilac",
  mintDark: "mint",
  skyDark: "sky",
  pinkDark: "pink",
  peachDark: "peach",
  tealDark: "teal",
}

export const DEFAULT_THEME: BoardTheme = {
  background: "cream",
  todo: "yellow",
  doing: "lilac",
  done: "mint",
}

export const ADD_COLORS: ColorKey[] = ["pink", "blue", "lilac", "peach", "butter", "sage"]

export const PRIORITIES = [null, "high", "medium", "low"] as const

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i
const RGB = /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*(0|1|0?\.\d+|1(?:\.0+)?))?\s*\)$/i

export function isNamedThemeColor(value: string): value is NamedThemeColor {
  return value in THEME_COLORS
}

export function isCssColor(value: string): boolean {
  const text = value.trim()
  if (HEX.test(text)) return true
  const match = text.match(RGB)
  if (!match) return false
  return [match[1], match[2], match[3]].every((part) => Number(part) <= 255)
}

export function isThemePaint(value: string): boolean {
  return isNamedThemeColor(value) || isCssColor(value)
}

export function themeHex(paint: ThemePaint): string {
  return isNamedThemeColor(paint) ? THEME_COLORS[paint].hex : paint
}

export function themeLabel(paint: ThemePaint): string {
  return isNamedThemeColor(paint) ? THEME_COLORS[paint].name : "Custom"
}

export function migrateThemePaint(paint: string): string {
  return FROM_DARK[paint] ?? paint
}

export interface RgbaColor {
  r: number
  g: number
  b: number
  a: number
}

function clampByte(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)))
}

function clampAlpha(value: number): number {
  return Math.max(0, Math.min(1, value))
}

function hexByte(value: number): string {
  return clampByte(value).toString(16).padStart(2, "0")
}

export function parseColor(value: string): RgbaColor | null {
  const text = value.trim()
  if (isNamedThemeColor(text)) return parseColor(THEME_COLORS[text].hex)
  const hex = text.match(HEX)
  if (hex) {
    const raw = text.slice(1)
    if (raw.length === 3 || raw.length === 4) {
      const r = parseInt(raw[0] + raw[0], 16)
      const g = parseInt(raw[1] + raw[1], 16)
      const b = parseInt(raw[2] + raw[2], 16)
      const a = raw.length === 4 ? parseInt(raw[3] + raw[3], 16) / 255 : 1
      return { r, g, b, a }
    }
    const r = parseInt(raw.slice(0, 2), 16)
    const g = parseInt(raw.slice(2, 4), 16)
    const b = parseInt(raw.slice(4, 6), 16)
    const a = raw.length === 8 ? parseInt(raw.slice(6, 8), 16) / 255 : 1
    return { r, g, b, a }
  }
  const rgb = text.match(RGB)
  if (!rgb) return null
  const r = Number(rgb[1])
  const g = Number(rgb[2])
  const b = Number(rgb[3])
  if (r > 255 || g > 255 || b > 255) return null
  const a = rgb[4] === undefined ? 1 : Number(rgb[4])
  return { r, g, b, a: clampAlpha(a) }
}

export function formatHex(color: RgbaColor, withAlpha = color.a < 1): string {
  const base = `#${hexByte(color.r)}${hexByte(color.g)}${hexByte(color.b)}`
  return withAlpha ? `${base}${hexByte(color.a * 255)}` : base
}

export function formatRgba(color: RgbaColor): string {
  const alpha = Math.round(clampAlpha(color.a) * 1000) / 1000
  return `rgba(${clampByte(color.r)}, ${clampByte(color.g)}, ${clampByte(color.b)}, ${alpha})`
}
