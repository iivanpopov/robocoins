import type { ChangeEvent, ComponentProps } from 'react'

import { InputGroup } from '#/components/ui/input-group'

import { useFieldContext } from '../contexts'
import { FormBase, type FormFieldProps } from './form-base'

interface FormTextareaProps extends FormFieldProps {
  textarea?: Omit<
    ComponentProps<typeof InputGroup.Textarea>,
    | 'id'
    | 'aria-invalid'
    | 'aria-describedby'
    | 'defaultValue'
    | 'name'
    | 'onBlur'
    | 'onChange'
    | 'value'
  >
}

export const FormTextarea = (props: FormTextareaProps) => {
  const field = useFieldContext<string>()

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    field.handleChange(event.currentTarget.value)
  }

  return (
    <FormBase id={props.id} label={props.label} description={props.description} error={props.error}>
      {(controlProps) => (
        <InputGroup.Textarea
          {...props.textarea}
          {...controlProps}
          name={field.name}
          value={field.state.value}
          onChange={handleChange}
          onBlur={field.handleBlur}
        />
      )}
    </FormBase>
  )
}
