import { useSearch } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'

import { redirectAfterCallback } from '../-lib/redirect-after-callback'

export const useGoogleCallbackPage = () => {
  const search = useSearch({ from: '/auth/google/callback/' })
  const startedRef = useRef(false)

  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true

    void redirectAfterCallback(search)
  }, [search])
}
