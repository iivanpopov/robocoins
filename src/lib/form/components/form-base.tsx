import { useId, type ReactNode } from 'react'

import { Field } from '#/components/ui/field'

import { useFieldContext } from '../contexts'

export interface FormFieldProps {
  id?: string
  label: ReactNode
  description?: ReactNode
  error?: ReactNode
}

interface ControlProps {
  id: string
  'aria-invalid': boolean
  'aria-describedby'?: string
}

interface FormBaseProps extends FormFieldProps {
  onRenderControl: (controlProps: ControlProps) => ReactNode
}

export const FormBase = ({
  id: idProp,
  error,
  description,
  label,
  onRenderControl,
}: FormBaseProps) => {
  const field = useFieldContext<unknown>()
  const generatedId = useId()

  const id = idProp ?? generatedId
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
  const descriptionId = `${id}-description`
  const errorId = `${id}-error`
  const errors = field.state.meta.errors.flatMap((error: unknown) => {
    if (typeof error === 'string') return [{ message: error }]
    if (
      error &&
      typeof error === 'object' &&
      'message' in error &&
      typeof error.message === 'string'
    ) {
      return [{ message: error.message }]
    }
    return []
  })
  const hasErrorMessage = isInvalid && (!!error || errors.some((error) => !!error.message))
  const describedBy = [description && descriptionId, hasErrorMessage && errorId]
    .filter(Boolean)
    .join(' ')

  return (
    <Field data-invalid={isInvalid || undefined}>
      <Field.Label htmlFor={id}>{label}</Field.Label>
      {onRenderControl({
        id,
        'aria-invalid': isInvalid,
        'aria-describedby': describedBy || undefined,
      })}
      {description && <Field.Description id={descriptionId}>{description}</Field.Description>}
      {hasErrorMessage && (
        <Field.Error id={errorId} errors={errors} role={undefined}>
          {error}
        </Field.Error>
      )}
    </Field>
  )
}
