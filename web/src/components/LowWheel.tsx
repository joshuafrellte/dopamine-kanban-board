import { useMemo, type RefObject } from "react"
import { CX, CY, PAINT, labelOf, pie, polar, type WheelFaceSlice } from "./wheel-geometry.ts"

// Very low-resolution wheel. Kept so it can be mounted again later.
// The board currently renders ChunkyWheel instead.
const CELL = 16
const INK = "#1a120c"
const RED = "#e23b3b"

function angleOf(dx: number, dy: number): number {
  let angle = (Math.atan2(dx, -dy) * 180) / Math.PI
  if (angle < 0) angle += 360
  return angle >= 359.999 ? 0 : angle
}

function paintCell(dx: number, dy: number, radius: number, slices: WheelFaceSlice[]): string | null {
  if (radius > 184) return null
  if (radius > 168) return INK
  if (radius > 148) return dy > 36 ? "#c4922a" : "#e2b043"
  if (radius > 132) return "#f6d98a"
  if (radius > 120) return INK
  let index = slices.findIndex((slice) => {
    const angle = angleOf(dx, dy)
    return angle >= slice.start && angle < slice.end
  })
  if (index < 0) index = slices.length - 1
  const slice = slices[index]
  const span = slice.end - slice.start
  const angle = angleOf(dx, dy)
  const edge = Math.min(angle - slice.start, slice.end - angle)
  if (span > 16 && edge < 4) return INK
  return PAINT[index % PAINT.length].fill
}

export function LowWheel({
  slices,
  rotorRef,
  pointerRef,
}: {
  slices: WheelFaceSlice[]
  rotorRef: RefObject<SVGGElement | null>
  pointerRef: RefObject<SVGGElement | null>
}) {
  const cells = useMemo(() => {
    const nodes: { x: number; y: number; fill: string }[] = []
    for (let y = 0; y < 460; y += CELL) {
      for (let x = 0; x < 400; x += CELL) {
        const dx = x + CELL / 2 - CX
        const dy = y + CELL / 2 - CY
        const fill = paintCell(dx, dy, Math.hypot(dx, dy), slices)
        if (fill) nodes.push({ x, y, fill })
      }
    }
    return nodes
  }, [slices])

  const rivets = useMemo(
    () =>
      Array.from({ length: 8 }, (_, index) => {
        const [x, y] = polar(index * 45 + 22.5, 156)
        return { x: Math.floor(x / CELL) * CELL, y: Math.floor(y / CELL) * CELL }
      }),
    [],
  )

  return (
    <svg viewBox="0 0 400 460" role="img" aria-hidden="true" shapeRendering="crispEdges">
      <g ref={rotorRef}>
        <defs>
          {slices.map((slice) => (
            <clipPath id={`wheel-clip-${slice.id}`} key={slice.id}>
              <path d={pie(slice.start, slice.end)} />
            </clipPath>
          ))}
        </defs>
        {cells.map((cell) => (
          <rect key={`${cell.x}-${cell.y}`} x={cell.x} y={cell.y} width={CELL} height={CELL} fill={cell.fill} />
        ))}
        {rivets.map((rivet) => (
          <rect key={`rivet-${rivet.x}-${rivet.y}`} x={rivet.x + 2} y={rivet.y + 2} width={CELL - 4} height={CELL - 4} fill="#f3d48a" />
        ))}
        {slices.map((slice, index) => {
          const label = labelOf(slice)
          const paint = PAINT[index % PAINT.length]
          const [x, y] = label.at
          return (
            <text
              key={slice.id}
              x={x}
              y={y}
              fill={paint.light ? "#1a120c" : "#fff6ea"}
              fontFamily='"Pixelify Sans", monospace'
              fontSize={label.size}
              fontWeight="600"
              textAnchor="middle"
              dominantBaseline="middle"
              clipPath={`url(#wheel-clip-${slice.id})`}
              transform={`rotate(${label.rot} ${x} ${y})`}
            >
              <title>{slice.title || "New task"}</title>
              {label.text}
            </text>
          )
        })}
      </g>
      <g ref={pointerRef}>
        <rect x="160" y="0" width="80" height="16" fill={INK} />
        <rect x="160" y="16" width="16" height="16" fill={INK} />
        <rect x="176" y="16" width="48" height="16" fill={RED} />
        <rect x="224" y="16" width="16" height="16" fill={INK} />
        <rect x="176" y="32" width="16" height="16" fill={INK} />
        <rect x="192" y="32" width="16" height="16" fill={RED} />
        <rect x="208" y="32" width="16" height="16" fill={INK} />
        <rect x="192" y="48" width="16" height="16" fill={INK} />
      </g>
    </svg>
  )
}
