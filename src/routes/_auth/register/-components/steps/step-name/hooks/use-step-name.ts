import { useNavigate } from '@tanstack/react-router'
import type { SyntheticEvent } from 'react'

import { useField } from '#/hooks/use-field'

import { RegisterStep } from '../../../../-constants'
import { RegisterNameSchema } from '../../../../-schemas'
import { useRegisterDraft } from '../../../register-provider'

export function useStepName() {
  const navigate = useNavigate({ from: '/register' })

  const register = useRegisterDraft()
  const savedName = register.state.name ?? ''
  const [givenName = ''] = savedName.split(/\s+/, 1)

  const nameField = useField(
    register.state.nameParts ?? {
      givenName,
      familyName: savedName.slice(givenName.length).trimStart(),
    },
    {
      schema: RegisterNameSchema,
      onSubmit: async (value) => {
        const nameParts = {
          givenName: value.givenName.trim(),
          familyName: value.familyName.trim(),
        }
        await register.setState({
          name: `${nameParts.givenName} ${nameParts.familyName}`,
          nameParts,
        })
        await navigate({
          search: { step: RegisterStep.Category },
          viewTransition: { types: ['slide-forward'] },
        })
      },
    },
  )

  const handleNameChange = (field: keyof typeof nameField.value, value: string) => {
    nameField.handleChange({ ...nameField.getValue(), [field]: value })
  }

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    void nameField.handleSubmit()
  }

  return {
    functions: {
      handleNameChange,
      handleSubmit,
    },
    features: {
      nameField,
    },
  }
}
