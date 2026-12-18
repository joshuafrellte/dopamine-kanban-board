import type { RefObject } from "react"
import { CX, CY, PAINT, labelOf, pie, type WheelFaceSlice } from "./wheel-geometry.ts"

// Smooth wheel. Kept so it can be mounted again later.
// The board currently renders ChunkyWheel. LowWheel is the very blocky one.
export function SmoothWheel({
  slices,
  rotorRef,
  pointerRef,
}: {
  slices: WheelFaceSlice[]
  rotorRef: RefObject<SVGGElement | null>
  pointerRef: RefObject<SVGGElement | null>
}) {
  return (
    <svg viewBox="0 0 400 460" role="img" aria-hidden="true">
      <g ref={rotorRef}>
        <defs>
          {slices.map((slice) => (
            <clipPath id={`wheel-clip-${slice.id}`} key={slice.id}>
              <path d={pie(slice.start, slice.end)} />
            </clipPath>
          ))}
        </defs>
        <g shapeRendering="crispEdges">
          {slices.map((slice, index) => {
            const paint = PAINT[index % PAINT.length]
            return <path key={slice.id} d={pie(slice.start, slice.end)} fill={paint.fill} stroke="#1a120c" strokeWidth="3" />
          })}
          <circle cx={CX} cy={CY} r="168" fill="none" stroke="#e2b043" strokeWidth="28" />
          <circle cx={CX} cy={CY} r="158" fill="none" stroke="#f6d98a" strokeWidth="6" />
          <circle cx={CX} cy={CY} r="182" fill="none" stroke="#1a120c" strokeWidth="6" />
          <circle cx={CX} cy={CY} r="154" fill="none" stroke="#1a120c" strokeWidth="4" />
          {Array.from({ length: 16 }, (_, index) => {
            const rad = ((index / 16) * 360 * Math.PI) / 180
            const x = CX + 168 * Math.sin(rad)
            const y = CY - 168 * Math.cos(rad)
            return <rect key={index} x={x - 5} y={y - 5} width="10" height="10" fill="#f3d48a" stroke="#1a120c" strokeWidth="2" />
          })}
        </g>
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
        <polygon points="200,128 148,2 252,2" fill="#1a120c" />
        <polygon points="200,112 164,14 236,14" fill="#e23b3b" />
        <polygon points="200,78 182,24 218,24" fill="#ff5a4a" />
      </g>
    </svg>
  )
}
