import { BlockedReason } from '@robocoins/profanity-filter'
import { useNavigate } from '@tanstack/react-router'

import { useForm } from '#/hooks/use-form'

import { RegisterStep } from '../../../../-constants/enum'
import { RegisterNameSchema } from '../../../../-schemas/schemas'
import { useRegisterDraft } from '../../../register-provider'
import { resolveNameReason } from '../lib/resolve-name-reason'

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
    const blocked = resolveNameReason(first, last)

    if (blocked) {
      await register.setState({
        name: {
          first: blocked.isFirstBlocked || blocked.isPairBlocked ? '' : first,
          last: blocked.isLastBlocked || blocked.isPairBlocked ? '' : last,
        },
      })
      await navigate({
        to: blocked.reason === BlockedReason.Profanity ? '/report' : '/real-name',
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
