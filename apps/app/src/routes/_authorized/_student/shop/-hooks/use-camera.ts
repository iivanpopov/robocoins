import type { RefObject } from "react"
import { prefersReducedMotion } from "@robocoins/ui/motion"
import { useEffect, useRef } from "react"

import { getCameraProgress } from "../-lib/map-motion"

interface Camera {
  x: number
  y: number
  zoom: number
}

export const useCamera = (cameraRef: RefObject<Camera>, onChange: () => void) => {
  const frameRef = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
    },
    [],
  )

  const handleAnimate = (target: Camera, duration: number, onComplete?: () => void) => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
    frameRef.current = null
    if (prefersReducedMotion() || duration <= 0) {
      cameraRef.current = { ...target }
      onChange()
      onComplete?.()
      return
    }
    const origin = { ...cameraRef.current }
    const startedAt = performance.now()
    const handleFrame = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration)
      const eased = getCameraProgress(progress)
      cameraRef.current = {
        x: origin.x + (target.x - origin.x) * eased,
        y: origin.y + (target.y - origin.y) * eased,
        zoom: origin.zoom + (target.zoom - origin.zoom) * eased,
      }
      onChange()
      frameRef.current = null
      if (progress < 1) frameRef.current = requestAnimationFrame(handleFrame)
      else onComplete?.()
    }
    frameRef.current = requestAnimationFrame(handleFrame)
  }

  return { handleAnimate }
}
