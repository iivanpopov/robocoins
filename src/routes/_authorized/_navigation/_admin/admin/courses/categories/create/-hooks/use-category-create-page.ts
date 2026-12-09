import { useState } from 'react'

import { useForm } from '#/hooks/use-form'

import { CreateCategoryStateSchema } from '../../../-schemas/schemas'

export const useCategoryCreatePage = () => {
  const [createdName, setCreatedName] = useState<string | null>(null)

  const form = useForm({
    initialValues: { name: '' },
    schema: CreateCategoryStateSchema,
    shouldValidateOnChange: true,
  })

  const handleSubmit = form.handleSubmit((values) => {
    if (createdName) return
    setCreatedName(values.name.trim())
  })

  const handleCreateAnother = () => {
    setCreatedName(null)
    form.reset()
  }

  return {
    state: { createdName },
    functions: {
      handleSubmit,
      handleCreateAnother,
    },
    features: { form },
  }
}
