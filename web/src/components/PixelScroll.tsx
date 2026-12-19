import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react"

export function PixelScroll({ children }: { children: ReactNode }) {
  const bodyRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const railRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ pointer: number; startY: number; startTop: number } | null>(null)
  const [needed, setNeeded] = useState(false)
  const [thumb, setThumb] = useState({ top: 0, height: 32 })

  useEffect(() => {
    const body = bodyRef.current
    const content = contentRef.current
    if (!body || !content) return

    function update() {
      const node = bodyRef.current
      if (!node) return
      const overflow = node.scrollHeight - node.clientHeight
      const canScroll = overflow > 1
      setNeeded((prev) => (prev === canScroll ? prev : canScroll))
      if (!canScroll) {
        setThumb((prev) => (prev.top === 0 && prev.height === 32 ? prev : { top: 0, height: 32 }))
        return
      }
      const rail = railRef.current
      const track = (rail ? rail.clientHeight : node.clientHeight) - 8
      const height = Math.max(32, Math.round((node.clientHeight / node.scrollHeight) * track))
      const maxTop = Math.max(0, track - height)
      const top = 4 + (maxTop === 0 ? 0 : Math.round((node.scrollTop / overflow) * maxTop))
      setThumb((prev) => (prev.top === top && prev.height === height ? prev : { top, height }))
    }

    update()
    body.addEventListener("scroll", update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(body)
    observer.observe(content)
    return () => {
      body.removeEventListener("scroll", update)
      observer.disconnect()
    }
  }, [needed])

  function scrollToThumb(nextTop: number) {
    const body = bodyRef.current
    const rail = railRef.current
    if (!body || !rail) return
    const overflow = body.scrollHeight - body.clientHeight
    const maxTop = Math.max(0, rail.clientHeight - 8 - thumb.height)
    const top = Math.max(0, Math.min(maxTop, nextTop - 4))
    body.scrollTop = maxTop === 0 ? 0 : (top / maxTop) * overflow
  }

  function onThumbDown(event: PointerEvent<HTMLDivElement>) {
    event.preventDefault()
    event.stopPropagation()
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { pointer: event.pointerId, startY: event.clientY, startTop: thumb.top }
  }

  function onThumbMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointer !== event.pointerId) return
    scrollToThumb(drag.startTop + (event.clientY - drag.startY))
  }

  function onThumbUp(event: PointerEvent<HTMLDivElement>) {
    if (dragRef.current?.pointer !== event.pointerId) return
    dragRef.current = null
  }

  function onRailDown(event: PointerEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return
    const rail = railRef.current
    if (!rail) return
    const rect = rail.getBoundingClientRect()
    scrollToThumb(event.clientY - rect.top - thumb.height / 2)
  }

  function onRailWheel(event: { deltaY: number }) {
    const body = bodyRef.current
    if (!body) return
    body.scrollTop += event.deltaY
  }

  return (
    <div className={needed ? "pixel-scroll is-scrollable" : "pixel-scroll"}>
      <div className="pixel-scroll-body" ref={bodyRef}>
        <div className="pixel-scroll-content" ref={contentRef}>
          {children}
        </div>
      </div>
      {needed && (
        <div
          className="pixel-scroll-rail"
          ref={railRef}
          aria-hidden="true"
          onPointerDown={onRailDown}
          onWheel={onRailWheel}
        >
          <div
            className="pixel-scroll-thumb"
            style={{ top: thumb.top, height: thumb.height }}
            onPointerDown={onThumbDown}
            onPointerMove={onThumbMove}
            onPointerUp={onThumbUp}
            onPointerCancel={onThumbUp}
          />
        </div>
      )}
    </div>
  )
}
