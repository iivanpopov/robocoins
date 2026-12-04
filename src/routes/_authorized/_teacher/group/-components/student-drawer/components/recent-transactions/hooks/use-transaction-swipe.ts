import { type RefObject, useRef, useState } from 'react'

import { type SwipeEvent, type UseSwipeValue, useSwipe } from '#/hooks'

import {
  isCancelledSwipe,
  isPrimaryPointer,
  resolveSwipeAxis,
  SWIPE_AXIS_DOMINANCE_RATIO,
} from '../../../lib'

const FULL_SWIPE_WIDTH_RATIO = 0.4

interface UseTransactionSwipeProps {
  isEnabled: boolean
}

export const useTransactionSwipe = (
  props: UseTransactionSwipeProps,
  elementReference: RefObject<HTMLDivElement | null>,
) => {
  const [offset, setOffset] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [isReady, setIsReady] = useState(false)
  const [isConfirming, setIsConfirming] = useState(false)
  const gestureReference = useRef<{
    width: number
    axis: 'horizontal' | 'vertical' | null
  } | null>(null)

  const handleOpenConfirmation = () => {
    if (props.isEnabled) setIsConfirming(true)
  }

  const handleCloseConfirmation = () => {
    setIsConfirming(false)
  }

  const handleSwipeStart = (_value: UseSwipeValue, event: SwipeEvent) => {
    if (event.target instanceof Element && event.target.closest('[data-confirm-action]')) return

    gestureReference.current = null
    if (!props.isEnabled) return
    if (!isPrimaryPointer(event)) return

    const width = elementReference.current?.getBoundingClientRect().width ?? 0
    if (!width) return

    handleCloseConfirmation()

    gestureReference.current = { width, axis: null }
    setOffset(0)
    setIsReady(false)
    setIsDragging(true)
  }

  const handleSwipeMove = (value: UseSwipeValue) => {
    const gesture = gestureReference.current
    if (!gesture || !props.isEnabled) return

    gesture.axis = resolveSwipeAxis(value, gesture.axis)

    if (gesture.axis !== 'horizontal') return

    const nextOffset = Math.max(0, Math.min(value.lengthX, gesture.width))
    setOffset(nextOffset)
    setIsReady(nextOffset >= gesture.width * FULL_SWIPE_WIDTH_RATIO)
  }

  const handleSwipeEnd = (value: UseSwipeValue, event: SwipeEvent) => {
    handleSwipeMove(value)
    const gesture = gestureReference.current
    gestureReference.current = null
    setOffset(0)
    setIsDragging(false)
    setIsReady(false)

    if (isCancelledSwipe(event)) return
    if (!props.isEnabled || !gesture || gesture.axis !== 'horizontal') return
    if (value.lengthX <= Math.abs(value.lengthY) * SWIPE_AXIS_DOMINANCE_RATIO) return
    if (value.lengthX < gesture.width * FULL_SWIPE_WIDTH_RATIO) return

    handleOpenConfirmation()
  }

  useSwipe(elementReference, {
    onStart: handleSwipeStart,
    onMove: handleSwipeMove,
    onEnd: handleSwipeEnd,
  })

  return {
    offset,
    isDragging,
    isReady,
    isConfirming,
    handleOpenConfirmation,
    handleCloseConfirmation,
  }
}
