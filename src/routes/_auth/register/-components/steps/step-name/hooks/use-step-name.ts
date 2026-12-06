import { hasProfanity } from '@robocoins/profanity-filter'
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
    const first = values.first.trim()
    const last = values.last.trim()

    if (hasProfanity(first) || hasProfanity(last)) {
      await register.setState({
        name: {
          first: hasProfanity(first) ? '' : first,
          last: hasProfanity(last) ? '' : last,
        },
      })
      await navigate({
        to: '/report',
        viewTransition: { types: ['slide-forward'] },
      })
      return
    }

    await register.setState({
      name: { first, last },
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
