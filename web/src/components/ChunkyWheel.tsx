import { useMemo, type RefObject } from "react"
import { CX, CY, labelOf, pie, polar, type Paint, type WheelFaceSlice } from "./wheel-geometry.ts"

const CELL = 6
const INK = "#1a120c"
const RED = "#e23b3b"
const POINTER_TOP = 30
const POINTER_HALF = [4, 3, 3, 2, 2, 2, 1, 1, 1, 1, 0, 0]

function pointerCells(): { x: number; y: number; fill: string }[] {
  const cells: { x: number; y: number; fill: string }[] = []
  POINTER_HALF.forEach((half, row) => {
    const y = POINTER_TOP + row * CELL
    for (let column = -half; column <= half; column++) {
      const edge = row === 0 || row === POINTER_HALF.length - 1 || column === -half || column === half
      cells.push({ x: 198 + column * CELL, y, fill: edge ? INK : RED })
    }
  })
  return cells
}

function angleOf(dx: number, dy: number): number {
  let angle = (Math.atan2(dx, -dy) * 180) / Math.PI
  if (angle < 0) angle += 360
  return angle >= 359.999 ? 0 : angle
}

function paintCell(dx: number, dy: number, radius: number, slices: WheelFaceSlice[], colors: Paint[]): string | null {
  if (radius > 184) return null
  if (radius > 176) return INK
  if (radius > 164) return dy > 24 ? "#c4922a" : "#e2b043"
  if (radius > 156) return "#f6d98a"
  if (radius > 148) return INK
  let index = slices.findIndex((slice) => {
    const angle = angleOf(dx, dy)
    return angle >= slice.start && angle < slice.end
  })
  if (index < 0) index = slices.length - 1
  const slice = slices[index]
  const span = slice.end - slice.start
  const angle = angleOf(dx, dy)
  const edge = Math.min(angle - slice.start, slice.end - angle)
  if (span > 12 && edge < 2.4) return INK
  return colors[index % colors.length].fill
}

export function ChunkyWheel({
  slices,
  colors,
  rotorRef,
  pointerRef,
}: {
  slices: WheelFaceSlice[]
  colors: Paint[]
  rotorRef: RefObject<SVGGElement | null>
  pointerRef: RefObject<SVGGElement | null>
}) {
  const cells = useMemo(() => {
    const nodes: { x: number; y: number; fill: string }[] = []
    for (let y = 0; y < 460; y += CELL) {
      for (let x = 0; x < 400; x += CELL) {
        const dx = x + CELL / 2 - CX
        const dy = y + CELL / 2 - CY
        const fill = paintCell(dx, dy, Math.hypot(dx, dy), slices, colors)
        if (fill) nodes.push({ x, y, fill })
      }
    }
    return nodes
  }, [slices, colors])

  const rivets = useMemo(
    () =>
      Array.from({ length: 12 }, (_, index) => {
        const [x, y] = polar(index * 30 + 15, 170)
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
              <path d={pie(slice.start, slice.end, 146)} />
            </clipPath>
          ))}
        </defs>
        {cells.map((cell) => (
          <rect key={`${cell.x}-${cell.y}`} x={cell.x} y={cell.y} width={CELL} height={CELL} fill={cell.fill} />
        ))}
        {rivets.map((rivet) => (
          <rect key={`rivet-${rivet.x}-${rivet.y}`} x={rivet.x + 1} y={rivet.y + 1} width={CELL - 2} height={CELL - 2} fill="#f3d48a" />
        ))}
        {slices.map((slice, index) => {
          const label = labelOf(slice, 100)
          const paint = colors[index % colors.length]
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
        {pointerCells().map((cell) => (
          <rect key={`${cell.x}-${cell.y}`} x={cell.x} y={cell.y} width={CELL} height={CELL} fill={cell.fill} />
        ))}
      </g>
    </svg>
  )
}
