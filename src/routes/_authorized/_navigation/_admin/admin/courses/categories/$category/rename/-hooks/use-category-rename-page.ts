import { useParams } from '@tanstack/react-router'
import { useState } from 'react'

import { useForm } from '#/hooks/use-form'

import { RenameCategoryStateSchema } from '../../../../-schemas/schemas'

export const useCategoryRenamePage = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/courses/categories/$category/rename/',
  })

  const category = params.category

  const [renamedName, setRenamedName] = useState<string | null>(null)

  const form = useForm({
    initialValues: { name: '' },
    schema: RenameCategoryStateSchema,
    shouldValidateOnChange: true,
  })

  const handleSubmit = form.handleSubmit((values) => {
    if (renamedName) return
    setRenamedName(values.name.trim())
  })

  return {
    state: {
      category,
      renamedName,
    },
    functions: { handleSubmit },
    features: { form },
  }
}
