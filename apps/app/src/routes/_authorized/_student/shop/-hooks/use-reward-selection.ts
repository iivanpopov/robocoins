import type { AnimationEvent } from "react"
import { prefersReducedMotion } from "@robocoins/ui/motion"
import { useEffect, useRef, useState } from "react"

import type { RewardResponse } from "#/api/types/RewardResponse"

type RewardState =
  | { phase: "idle"; reward: null }
  | { phase: "approaching" | "open" | "closing"; reward: RewardResponse }

type AnimateCamera = (
  target: { x: number; y: number; zoom: number },
  duration: number,
  onComplete?: () => void,
) => void

export const useRewardSelection = (onAnimate: AnimateCamera) => {
  const phaseRef = useRef<RewardState["phase"]>("idle")
  const isDirectRef = useRef(false)
  const closeFrameRef = useRef<number | null>(null)
  const [selection, setSelection] = useState<RewardState>({ phase: "idle", reward: null })

  useEffect(
    () => () => {
      if (closeFrameRef.current !== null) cancelAnimationFrame(closeFrameRef.current)
    },
    [],
  )

  const handleOpen = (reward: RewardResponse, position: { x: number; y: number }) => {
    if (phaseRef.current !== "idle") return
    if (prefersReducedMotion()) {
      isDirectRef.current = true
      phaseRef.current = "open"
      setSelection({ phase: "open", reward })
      return
    }
    isDirectRef.current = false
    phaseRef.current = "approaching"
    setSelection({ phase: "approaching", reward })
    onAnimate({ x: (50 - position.x) * 4, y: (50 - position.y) * 4, zoom: 4 }, 500, () => {
      phaseRef.current = "open"
      setSelection({ phase: "open", reward })
    })
  }

  const handleOpenDirect = (reward: RewardResponse) => {
    if (phaseRef.current !== "idle") return
    isDirectRef.current = true
    phaseRef.current = "open"
    setSelection({ phase: "open", reward })
  }

  const handleClose = () => {
    if (phaseRef.current !== "open" || !selection.reward) return
    if (isDirectRef.current) {
      phaseRef.current = "idle"
      setSelection({ phase: "idle", reward: null })
      return
    }
    phaseRef.current = "closing"
    onAnimate({ x: 0, y: 0, zoom: 1 }, 0)
    if (prefersReducedMotion()) {
      phaseRef.current = "idle"
      setSelection({ phase: "idle", reward: null })
      return
    }
    const reward = selection.reward
    closeFrameRef.current = requestAnimationFrame(() => {
      closeFrameRef.current = requestAnimationFrame(() => {
        closeFrameRef.current = null
        setSelection({ phase: "closing", reward })
      })
    })
  }

  const handleRewardAnimationEnd = (event: AnimationEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return
    if (isDirectRef.current) return
    if (phaseRef.current === "open") {
      onAnimate({ x: 0, y: 0, zoom: 1 }, 0)
      return
    }
    if (selection.phase !== "closing") return
    phaseRef.current = "idle"
    setSelection({ phase: "idle", reward: null })
  }

  const handleIsBlocked = () => phaseRef.current !== "idle"

  return {
    selection,
    handleOpen,
    handleOpenDirect,
    handleClose,
    handleRewardAnimationEnd,
    handleIsBlocked,
  }
}
