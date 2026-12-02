import { type ReactNode, useState } from 'react'

import { Field, FieldLabel, InputGroup } from '#/components/ui'
import { cn } from '#/utils/cn'

export const MaskedReadOnlyField = (props: {
  id: string
  label: string
  value: string
  showLabel: string
  hideLabel?: string
  placeholder?: string
  children?: ReactNode
}) => {
  const [isVisible, setIsVisible] = useState(false)

  const inputType = isVisible ? 'text' : 'password'
  const toggleLabel = isVisible && props.hideLabel ? props.hideLabel : props.showLabel

  const handleToggle = () => {
    setIsVisible((value) => !value)
  }

  return (
    <Field>
      <FieldLabel htmlFor={props.id}>{props.label}</FieldLabel>
      <InputGroup.Root>
        <InputGroup.Input
          id={props.id}
          type={inputType}
          value={props.value}
          placeholder={props.placeholder}
          readOnly
          autoComplete="off"
        />
        <InputGroup.Addon align="inline-end">
          <InputGroup.Button
            type="button"
            aria-label={toggleLabel}
            aria-pressed={isVisible}
            onClick={handleToggle}
          >
            <span
              aria-hidden="true"
              className={cn(isVisible && 'i-ph:eye-slash-bold', !isVisible && 'i-ph:eye-bold')}
            />
          </InputGroup.Button>
        </InputGroup.Addon>
      </InputGroup.Root>
      {props.children}
    </Field>
  )
}
