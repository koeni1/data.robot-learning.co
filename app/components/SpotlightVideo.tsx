'use client'

import { useEffect, useRef } from 'react'

export default function SpotlightVideo({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!el.src) {
            el.src = src
            el.load()
          }
          el.play().catch(() => {})
        } else {
          el.pause()
        }
      },
      { threshold: 0.3 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [src])

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      className="w-full h-full object-cover"
    />
  )
}
