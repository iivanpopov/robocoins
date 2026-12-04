import { useRef, useState } from 'react'

export interface UseDisclosureOptions {
  onClose?: () => void
  onOpen?: () => void
}

export interface UseDisclosureReturn {
  isOpen: boolean
  close: () => void
  open: () => void
  toggle: (value?: boolean) => void
}

export const useDisclosure = (
  initialValue = false,
  options?: UseDisclosureOptions,
): UseDisclosureReturn => {
  const [isOpen, setIsOpen] = useState(initialValue)
  const openedRef = useRef(initialValue)

  const toggle = (value = !openedRef.current) => {
    if (openedRef.current === value) return

    openedRef.current = value
    setIsOpen(value)

    if (value) {
      options?.onOpen?.()
    } else {
      options?.onClose?.()
    }
  }

  const open = () => toggle(true)
  const close = () => toggle(false)

  return { isOpen, close, open, toggle }
}
