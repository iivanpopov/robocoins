import { useSelector } from '@tanstack/react-form'
import { useNavigate } from '@tanstack/react-router'
import type { SyntheticEvent } from 'react'

import { useAppForm } from '#/lib/form'

import { RegisterStep } from '../../../../-constants'
import { RegisterNameSchema } from '../../../../-schemas'
import { useRegisterDraft } from '../../../register-provider'

export const useStepName = () => {
  const navigate = useNavigate({ from: '/register' })

  const register = useRegisterDraft()
  const form = useAppForm({
    defaultValues: register.state.name ?? { first: '', last: '' },
    validators: { onSubmit: RegisterNameSchema },
    onSubmit: async (submission) => {
      await register.setState({
        name: { first: submission.value.first.trim(), last: submission.value.last.trim() },
      })
      await navigate({
        search: { step: RegisterStep.Category },
        viewTransition: { types: ['slide-forward'] },
      })
    },
  })

  const isSubmitting = useSelector(form.store, (state) => state.isSubmitting)

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (form.state.isSubmitting) return
    void form.handleSubmit()
  }

  return {
    state: { isSubmitting },
    functions: { handleSubmit },
    features: { form },
  }
}
