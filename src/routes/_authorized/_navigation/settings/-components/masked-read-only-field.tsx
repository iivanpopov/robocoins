import { useState } from 'react'

import { Field, InputGroup } from '#/components/ui'
import { cn } from '#/lib/cn'

interface MaskedReadOnlyFieldControlProps {
  id: string
  value: string
  showLabel: string
  hideLabel?: string
  placeholder?: string
}

const Control = (props: MaskedReadOnlyFieldControlProps) => {
  const [isVisible, setIsVisible] = useState(false)

  const inputType = isVisible ? 'text' : 'password'
  const toggleLabel = isVisible && props.hideLabel ? props.hideLabel : props.showLabel

  const handleToggle = () => {
    setIsVisible((value) => !value)
  }

  return (
    <InputGroup.Root>
      <InputGroup.Addon align="inline-start">
        <span aria-hidden="true" className="i-ph:lock-simple-bold" />
      </InputGroup.Addon>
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
  )
}

export const MaskedReadOnlyField = { Root: Field, Label: Field.Label, Control }
