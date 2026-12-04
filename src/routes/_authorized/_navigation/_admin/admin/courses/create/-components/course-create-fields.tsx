import { useTranslate } from '@kanjou/react'

import { Input } from '#/components/ui'
import { Field } from '#/components/ui/field'
import type { UseFormReturn } from '#/hooks'
import { ALL_COURSE_CATEGORIES } from '#/routes/-constants'

import type { CreateCourseFormValues } from '../-lib'
import { CourseCategoryChips } from '../../-components'

interface CourseCreateFieldsProps {
  form: UseFormReturn<CreateCourseFormValues>
  isSubmitting: boolean
}

export const CourseCreateFields = ({ form, isSubmitting }: CourseCreateFieldsProps) => {
  const t = useTranslate()

  return (
    <>
      <Field.Root>
        <Field.Label>{t('categories.label')}</Field.Label>
        <CourseCategoryChips
          value={form.values.category}
          onSelect={(category) =>
            category !== ALL_COURSE_CATEGORIES && form.setValue('category', category)
          }
        />
      </Field.Root>
      <Field.Root data-invalid={Boolean(form.errors.name) || undefined}>
        <Field.Label htmlFor="course-create-name">{t('courses.name')}</Field.Label>
        <Input
          id="course-create-name"
          placeholder={t('admin.courses.form.name-placeholder')}
          autoComplete="off"
          disabled={isSubmitting}
          value={form.values.name}
          onChange={(event) => form.setValue('name', event.currentTarget.value)}
          aria-invalid={Boolean(form.errors.name)}
        />
        {form.errors.name && <Field.Error>{t('admin.courses.form.name-error')}</Field.Error>}
      </Field.Root>
    </>
  )
}
