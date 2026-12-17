import { useCallback, useLayoutEffect, useRef, useState } from "react"

export function Logo({ title }: { title: string }) {
  const fillRef = useRef<SVGTextElement>(null)
  const [width, setWidth] = useState(520)

  const measure = useCallback(() => {
    const len = fillRef.current?.getComputedTextLength()
    if (len) setWidth(Math.ceil(len + 22))
  }, [])

  useLayoutEffect(() => {
    measure()
    const fonts = document.fonts
    if (!fonts) return
    let cancel = false
    void fonts.ready.then(() => {
      if (!cancel) measure()
    })
    return () => {
      cancel = true
    }
  }, [measure, title])

  return (
    <h1 className="logo" aria-label={title}>
      <svg viewBox={`0 0 ${width} 72`} aria-hidden="true">
        <defs>
          <linearGradient id="logoBand" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ff5c2e" />
            <stop offset="33%" stopColor="#ff5c2e" />
            <stop offset="34%" stopColor="#ff3b86" />
            <stop offset="66%" stopColor="#ff3b86" />
            <stop offset="67%" stopColor="#9b3dff" />
            <stop offset="100%" stopColor="#9b3dff" />
          </linearGradient>
        </defs>
        <text className="logo-shadow" x="4" y="50" fill="#1a120c" fontSize="40" transform="translate(6,6)">
          {title}
        </text>
        <text
          className="logo-stroke"
          x="4"
          y="50"
          fill="none"
          stroke="#1a120c"
          strokeWidth="8"
          strokeLinejoin="round"
          fontSize="40"
        >
          {title}
        </text>
        <text ref={fillRef} className="logo-fill" x="4" y="50" fill="url(#logoBand)" fontSize="40">
          {title}
        </text>
      </svg>
    </h1>
  )
}
