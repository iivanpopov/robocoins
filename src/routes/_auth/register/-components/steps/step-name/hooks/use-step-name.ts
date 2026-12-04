import { useNavigate } from '@tanstack/react-router'

import { useForm } from '#/hooks'

import { RegisterStep } from '../../../../-constants'
import { RegisterNameSchema } from '../../../../-schemas'
import { useRegisterDraft } from '../../../register-provider'

export const useStepName = () => {
  const navigate = useNavigate({ from: '/register' })

  const register = useRegisterDraft()
  const form = useForm({
    initialValues: register.state.name ?? { first: '', last: '' },
    schema: RegisterNameSchema,
  })

  const handleSubmit = form.handleSubmit(async (values) => {
    await register.setState({
      name: { first: values.first.trim(), last: values.last.trim() },
    })
    await navigate({
      search: { step: RegisterStep.Category },
      viewTransition: { types: ['slide-forward'] },
    })
  })

  return {
    state: { isSubmitting: form.isSubmitting },
    functions: { handleSubmit },
    features: { form },
  }
}
