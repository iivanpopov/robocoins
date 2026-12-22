import { useEffect, useRef, useState } from "react"

const COPY_FEEDBACK_DURATION = 2000

export const useCopyAccessCode = (code: string) => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [copyErrorCode, setCopyErrorCode] = useState<string | null>(null)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

  const handleCopy = async () => {
    if (!code) return

    try {
      await navigator.clipboard.writeText(code)
      setCopyErrorCode(null)
      setCopiedCode(code)
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      timeoutRef.current = setTimeout(() => {
        setCopiedCode(null)
        timeoutRef.current = null
      }, COPY_FEEDBACK_DURATION)
    } catch {
      setCopiedCode(null)
      setCopyErrorCode(code)
    }
  }

  const isCopied = !!code && copiedCode === code
  const isCopyError = !!code && copyErrorCode === code

  return {
    state: { isCopied, isCopyError },
    functions: { handleCopy },
  }
}
