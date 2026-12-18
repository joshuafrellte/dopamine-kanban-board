export const CX = 200
export const CY = 230
export const SLICE_R = 160

export const PAINT = [
  { fill: "#e23b3b", light: false },
  { fill: "#f08a2a", light: true },
  { fill: "#ffe14a", light: true },
  { fill: "#7dce3a", light: true },
  { fill: "#1fa2c4", light: false },
  { fill: "#3b6fe0", light: false },
  { fill: "#7a3fd1", light: false },
  { fill: "#e84393", light: false },
]

export type Paint = (typeof PAINT)[number]

export function shuffledPaint(count: number): Paint[] {
  const bag = PAINT.slice()
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const held = bag[i]
    bag[i] = bag[j]
    bag[j] = held
  }
  const colors = Array.from({ length: count }, (_, index) => bag[index % bag.length])
  if (count > 1 && colors[0].fill === colors[count - 1].fill) {
    const standIn = bag.find((paint) => paint.fill !== colors[0].fill && paint.fill !== colors[count - 2].fill)
    if (standIn) colors[count - 1] = standIn
  }
  return colors
}

export interface WheelFaceSlice {
  id: string
  title: string
  start: number
  end: number
}

export function polar(deg: number, radius: number): [number, number] {
  const rad = (deg * Math.PI) / 180
  return [CX + radius * Math.sin(rad), CY - radius * Math.cos(rad)]
}

export function pie(start: number, end: number, radius = SLICE_R): string {
  const span = end - start
  const [x0, y0] = polar(start, radius)
  if (span >= 359.9) {
    const [mx, my] = polar(start + 180, radius)
    return `M ${CX} ${CY} L ${x0} ${y0} A ${radius} ${radius} 0 1 1 ${mx} ${my} A ${radius} ${radius} 0 1 1 ${x0} ${y0} Z`
  }
  const [x1, y1] = polar(end, radius)
  const large = span > 180 ? 1 : 0
  return `M ${CX} ${CY} L ${x0} ${y0} A ${radius} ${radius} 0 ${large} 1 ${x1} ${y1} Z`
}

export function labelOf(slice: WheelFaceSlice, radius = 105): { text: string; size: number; at: [number, number]; rot: number } {
  const span = slice.end - slice.start
  const mid = slice.start + span / 2
  const size = Math.max(10, Math.min(14, span * 0.2))
  const room = Math.max(1, Math.min(Math.floor(72 / (size * 0.58)), Math.floor(span / 7)))
  const name = slice.title || "New task"
  const text = name.length <= room ? name : name.slice(0, Math.max(1, room - 1)) + "…"
  const flip = mid >= 180 && mid < 360
  return {
    text,
    size,
    at: polar(mid, radius),
    rot: flip ? mid + 90 : mid - 90,
  }
}
