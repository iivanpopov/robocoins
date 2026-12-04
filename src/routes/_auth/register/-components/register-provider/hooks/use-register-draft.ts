import { use } from 'react'

import { RegisterContext } from '../lib'

export const useRegisterDraft = () => {
  const register = use(RegisterContext)

  if (!register) throw new Error('Registration draft provider is unavailable')
  return register
}
