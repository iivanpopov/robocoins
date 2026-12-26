import type { PointerEvent, RefObject, WheelEvent } from "react"
import { prefersReducedMotion } from "@robocoins/ui/motion"
import { useEffect, useRef } from "react"

import type { getMapBounds } from "../-lib/map-motion"
import { advanceMapInertia, clampMapOffset } from "../-lib/map-motion"

export const useDraggableMap = (
  offsetRef: RefObject<{ x: number; y: number }>,
  boundsRef: RefObject<ReturnType<typeof getMapBounds>>,
  onChange: () => void,
  isBlocked: () => boolean,
) => {
  const pointerRef = useRef({
    id: null as number | null,
    x: 0,
    y: 0,
    startX: 0,
    startY: 0,
    time: 0,
    moved: false,
  })
  const velocityRef = useRef({ x: 0, y: 0 })
  const frameRef = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
    },
    [],
  )

  const handleStop = () => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
    frameRef.current = null
    velocityRef.current = { x: 0, y: 0 }
  }

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (isBlocked() || pointerRef.current.id !== null || !event.isPrimary || event.button !== 0) {
      return
    }
    handleStop()
    pointerRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      startX: event.clientX,
      startY: event.clientY,
      time: event.timeStamp,
      moved: false,
    }
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const pointer = pointerRef.current
    if (pointer.id !== event.pointerId) return
    if (!pointer.moved) {
      if (Math.hypot(event.clientX - pointer.startX, event.clientY - pointer.startY) <= 3) return
      pointer.moved = true
      pointer.x = event.clientX
      pointer.y = event.clientY
      pointer.time = event.timeStamp
      event.currentTarget.setPointerCapture(event.pointerId)
      return
    }
    const deltaX = event.clientX - pointer.x
    const deltaY = event.clientY - pointer.y
    const elapsed = Math.max(1, event.timeStamp - pointer.time)
    const weight = 1 - Math.exp(-elapsed / 25)
    velocityRef.current = {
      x: velocityRef.current.x * (1 - weight) + (deltaX / elapsed) * weight,
      y: velocityRef.current.y * (1 - weight) + (deltaY / elapsed) * weight,
    }
    pointer.x = event.clientX
    pointer.y = event.clientY
    pointer.time = event.timeStamp
    const target = { x: offsetRef.current.x + deltaX, y: offsetRef.current.y + deltaY }
    offsetRef.current = clampMapOffset(target, boundsRef.current)
    if (offsetRef.current.x !== target.x) velocityRef.current.x = 0
    if (offsetRef.current.y !== target.y) velocityRef.current.y = 0
    onChange()
  }

  const handlePointerCancel = (event: PointerEvent<HTMLDivElement>) => {
    if (pointerRef.current.id !== event.pointerId) return
    pointerRef.current.id = null
    pointerRef.current.moved = true
    handleStop()
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const pointer = pointerRef.current
    if (pointer.id !== event.pointerId) return
    pointer.id = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    if (!pointer.moved || prefersReducedMotion()) {
      handleStop()
      return
    }
    const releaseDecay = Math.exp(-Math.max(0, event.timeStamp - pointer.time) / 50)
    velocityRef.current.x *= releaseDecay
    velocityRef.current.y *= releaseDecay
    if (Math.hypot(velocityRef.current.x, velocityRef.current.y) < 0.05) return
    let lastTime = performance.now()
    const handleInertia = (now: number) => {
      const elapsed = Math.min(50, now - lastTime)
      lastTime = now
      const motion = advanceMapInertia(
        offsetRef.current,
        velocityRef.current,
        elapsed,
        boundsRef.current,
      )
      offsetRef.current = motion.offset
      velocityRef.current = motion.velocity
      onChange()
      frameRef.current = null
      if (Math.hypot(velocityRef.current.x, velocityRef.current.y) >= 0.009) {
        frameRef.current = requestAnimationFrame(handleInertia)
      }
    }
    frameRef.current = requestAnimationFrame(handleInertia)
  }

  const handlePointerLeave = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) handlePointerCancel(event)
  }

  const handleWheel = (event: WheelEvent<HTMLDivElement>) => {
    if (isBlocked() || pointerRef.current.id !== null) return
    handleStop()
    let unit = 1
    if (event.deltaMode === 1) unit = 16
    if (event.deltaMode === 2) unit = event.currentTarget.clientHeight
    offsetRef.current = clampMapOffset(
      {
        x: offsetRef.current.x - event.deltaX * unit,
        y: offsetRef.current.y - event.deltaY * unit,
      },
      boundsRef.current,
    )
    onChange()
  }

  const handleCanSelect = () => pointerRef.current.id === null && !pointerRef.current.moved

  return {
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handlePointerCancel,
    handlePointerLeave,
    handleLostPointerCapture: handlePointerLeave,
    handleWheel,
    handleStop,
    handleCanSelect,
  }
}
