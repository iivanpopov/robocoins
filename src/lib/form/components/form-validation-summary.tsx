import { useTranslate } from '@kanjou/react'
import { useStore } from '@tanstack/react-form'

import { Field } from '#/components/ui/field'

import { useFormContext } from '../contexts'

import styles from './form-validation-summary.module.css'

export const FormValidationSummary = () => {
  const t = useTranslate()
  const form = useFormContext()
  const hasInvalidSubmission = useStore(
    form.store,
    (state) => state.submissionAttempts > 0 && !state.isSubmitting && !state.isValid,
  )

  return (
    <div role="status" className={styles.root}>
      {hasInvalidSubmission && (
        <Field.Error role={undefined}>{t('field.validation.check')}</Field.Error>
      )}
    </div>
  )
}
