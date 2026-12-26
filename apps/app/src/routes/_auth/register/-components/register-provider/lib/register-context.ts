import { createContext } from "react"

import type { RegisterDraft } from "../../../-schemas"

interface RegisterContextValue {
  accessCode: string | undefined
  clearState: () => void
  setAccessCode: (accessCode: string) => void
  setState: (newState: Partial<RegisterDraft>) => void
  state: RegisterDraft
}

export const RegisterContext = createContext<RegisterContextValue | null>(null)
