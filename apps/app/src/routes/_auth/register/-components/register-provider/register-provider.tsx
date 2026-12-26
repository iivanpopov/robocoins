import type { ReactNode } from "react"
import { useCallback, useMemo, useState } from "react"
import * as v from "valibot"

import type { RegisterDraft } from "../../-schemas"
import { registerDraft } from "../../-lib/register-draft"
import { RegisterDraftSchema } from "../../-schemas"
import { RegisterContext } from "./lib/register-context"

export interface RegisterProviderProps {
  initialState: RegisterDraft
  children: ReactNode
}

export const RegisterProvider = ({ initialState, children }: RegisterProviderProps) => {
  const [state, setState] = useState<RegisterDraft>(
    () => initialState ?? v.parse(RegisterDraftSchema, {}),
  )
  const [accessCode, setAccessCode] = useState<string>()

  const handleSetState = useCallback(
    (newState: Partial<RegisterDraft>) => {
      const next = { ...state, ...newState }

      setState(next)
      registerDraft.save(next)
    },
    [state],
  )

  const handleClearState = useCallback(() => {
    setState(v.parse(RegisterDraftSchema, {}))
    registerDraft.clear()
  }, [])

  const contextValue = useMemo(
    () => ({
      state,
      setState: handleSetState,
      clearState: handleClearState,
      accessCode,
      setAccessCode,
    }),
    [state, accessCode, handleSetState, handleClearState],
  )

  return <RegisterContext value={contextValue}>{children}</RegisterContext>
}
