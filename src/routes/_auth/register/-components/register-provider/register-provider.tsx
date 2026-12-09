import { type ReactNode, useMemo, useState } from 'react'

import { registerDraft } from '../../-lib/register-draft'
import type { RegisterDraft } from '../../-schemas/schemas'
import { RegisterContext } from './lib/register-context'

export interface RegisterProviderProps {
  initialState: RegisterDraft
  children: ReactNode
}

export const RegisterProvider = ({ initialState, children }: RegisterProviderProps) => {
  const [state, setState] = useState<RegisterDraft>(initialState ?? {})
  const [accessCode, setAccessCode] = useState<string>()

  const _setState = async (newState: Partial<RegisterDraft>) => {
    const next = { ...state, ...newState }
    setState(next)
    registerDraft.save(next)
  }

  const contextValue = useMemo(
    () => ({ state, setState: _setState, accessCode, setAccessCode }),
    [state, accessCode],
  )

  return <RegisterContext value={contextValue}>{children}</RegisterContext>
}
