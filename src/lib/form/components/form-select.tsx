import type { ComponentProps, ReactNode } from 'react'

import { Select } from '#/components/ui/select'

import { useFieldContext } from '../contexts'
import { FormBase, type FormFieldProps } from './form-base'

interface FormSelectProps extends FormFieldProps {
  children: ReactNode
  items: ComponentProps<typeof Select.Root<string>>['items']
  isDisabled?: boolean
  placeholder?: ReactNode
}

export const FormSelect = (props: FormSelectProps) => {
  const field = useFieldContext<string>()

  const handleValueChange = (value: string | null) => {
    field.handleChange(value ?? '')
  }

  return (
    <FormBase
      id={props.id}
      label={props.label}
      description={props.description}
      error={props.error}
      onRenderControl={(controlProps) => (
        <Select.Root
          name={field.name}
          value={field.state.value || null}
          onValueChange={handleValueChange}
          items={props.items}
          disabled={props.isDisabled}
        >
          <Select.Trigger {...controlProps} onBlur={field.handleBlur}>
            <Select.Value placeholder={props.placeholder} />
          </Select.Trigger>
          <Select.Content>{props.children}</Select.Content>
        </Select.Root>
      )}
    />
  )
}
