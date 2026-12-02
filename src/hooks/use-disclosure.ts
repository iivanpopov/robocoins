import { useRef, useState } from 'react'

export interface UseDisclosureOptions {
  onClose?: () => void
  onOpen?: () => void
}

export interface UseDisclosureReturn {
  opened: boolean
  close: () => void
  open: () => void
  toggle: (value?: boolean) => void
}

export const useDisclosure = (
  initialValue = false,
  options?: UseDisclosureOptions,
): UseDisclosureReturn => {
  const [opened, setOpened] = useState(initialValue)
  const openedRef = useRef(initialValue)

  const toggle = (value = !openedRef.current) => {
    if (openedRef.current === value) return

    openedRef.current = value
    setOpened(value)

    if (value) {
      options?.onOpen?.()
    } else {
      options?.onClose?.()
    }
  }

  const open = () => toggle(true)
  const close = () => toggle(false)

  return { opened, close, open, toggle }
}
