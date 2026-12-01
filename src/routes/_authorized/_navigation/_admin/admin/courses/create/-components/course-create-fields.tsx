import { useTranslate } from '@kanjou/react'

import { Field } from '#/components/ui/field'
import { withForm } from '#/lib/form'
import { ALL_COURSE_CATEGORIES } from '#/routes/-constants'

import { createCourseFormOptions } from '../-lib'
import { CourseCategoryChips } from '../../-components'

export const CourseCreateFields = withForm({
  ...createCourseFormOptions,
  props: { isSubmitting: false },
  render: function RenderCourseCreateFields(props) {
    const t = useTranslate()

    return (
      <>
        <props.form.AppField name="category">
          {(field) => (
            <Field>
              <Field.Label>{t('categories.label')}</Field.Label>
              <CourseCategoryChips
                value={field.state.value}
                onSelect={(category) =>
                  category !== ALL_COURSE_CATEGORIES && field.handleChange(category)
                }
              />
            </Field>
          )}
        </props.form.AppField>
        <props.form.AppField name="name">
          {(field) => (
            <field.Input
              id="course-create-name"
              label={t('courses.name')}
              error={t('admin.courses.form.name-error')}
              input={{
                placeholder: t('admin.courses.form.name-placeholder'),
                autoComplete: 'off',
                disabled: props.isSubmitting,
              }}
            />
          )}
        </props.form.AppField>
      </>
    )
  },
})
