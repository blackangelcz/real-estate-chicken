import { useEffect, useRef, useState } from 'react'

/**
 * Vlastní kurzor: tenký kroužek, který se nad interaktivními prvky zvětší.
 * Na dotykových zařízeních se nevykresluje vůbec.
 */
export function Cursor() {
  const ringRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)
  const [hovering, setHovering] = useState(false)
  const [visible, setVisible] = useState(false)
  const [fine, setFine] = useState(false)

  useEffect(() => {
    setFine(window.matchMedia('(hover: hover) and (pointer: fine)').matches)
  }, [])

  useEffect(() => {
    if (!fine) return
    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    const ring = { ...target }
    let raf = 0

    const onMove = (e: MouseEvent) => {
      target.x = e.clientX
      target.y = e.clientY
      setVisible(true)
      const el = e.target as HTMLElement | null
      setHovering(Boolean(el?.closest('button, a, [data-hover]')))
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
      }
    }
    const onLeave = () => setVisible(false)

    // kroužek dojíždí za kurzorem se setrvačností
    const loop = () => {
      ring.x += (target.x - ring.x) * 0.18
      ring.y += (target.y - ring.y) * 0.18
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${ring.x}px, ${ring.y}px)`
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    window.addEventListener('mousemove', onMove)
    document.addEventListener('mouseleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [fine])

  if (!fine) return null

  return (
    <>
      <div
        ref={ringRef}
        className="cursor"
        style={{ opacity: visible ? 1 : 0, transition: 'opacity .3s' }}
      >
        <div
          className="rounded-full border border-white/80"
          style={{
            width: hovering ? 46 : 26,
            height: hovering ? 46 : 26,
            marginLeft: hovering ? -23 : -13,
            marginTop: hovering ? -23 : -13,
            transition: 'width .25s ease, height .25s ease, margin .25s ease',
          }}
        />
      </div>
      <div ref={dotRef} className="cursor" style={{ opacity: visible && !hovering ? 1 : 0 }}>
        <div className="-mt-[2px] -ml-[2px] h-1 w-1 rounded-full bg-white" />
      </div>
    </>
  )
}
