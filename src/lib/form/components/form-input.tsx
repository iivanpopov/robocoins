import type { ChangeEvent, ComponentProps } from 'react'

import { Input } from '#/components/ui/input'

import { useFieldContext } from '../contexts'
import { FormBase, type FormFieldProps } from './form-base'

interface FormInputProps extends FormFieldProps {
  input?: Omit<
    ComponentProps<typeof Input>,
    | 'id'
    | 'aria-invalid'
    | 'aria-describedby'
    | 'defaultValue'
    | 'name'
    | 'onBlur'
    | 'onChange'
    | 'onValueChange'
    | 'value'
  >
}

export const FormInput = ({ id, label, description, error, input }: FormInputProps) => {
  const field = useFieldContext<string>()

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    field.handleChange(event.currentTarget.value)
  }

  return (
    <FormBase
      id={id}
      label={label}
      description={description}
      error={error}
      onRenderControl={(controlProps) => (
        <Input
          {...input}
          {...controlProps}
          name={field.name}
          value={field.state.value}
          onChange={handleChange}
          onBlur={field.handleBlur}
        />
      )}
    />
  )
}
