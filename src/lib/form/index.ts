import { createFormHook } from '@tanstack/react-form'

import { FormInput, FormSelect, FormTextarea, FormValidationSummary } from './components'
import { fieldContext, formContext } from './contexts'

export const { useAppForm, withForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { Input: FormInput, Textarea: FormTextarea, Select: FormSelect },
  formComponents: { ValidationSummary: FormValidationSummary },
})
