import { Field, InputGroup } from "@robocoins/ui"

import EyeBoldIcon from "~icons/solar/eye-bold"
import EyeSlashBoldIcon from "~icons/solar/eye-closed-bold"
import LockSimpleBoldIcon from "~icons/solar/lock-keyhole-bold"

import { useDisclosure } from "#/hooks/use-disclosure"

interface MaskedReadOnlyFieldControlProps {
  id: string
  value: string
  showLabel: string
  hideLabel?: string
  placeholder?: string
}

const Control = (props: MaskedReadOnlyFieldControlProps) => {
  const visibility = useDisclosure()

  const VisibilityIcon = visibility.isOpen ? EyeSlashBoldIcon : EyeBoldIcon
  const inputType = visibility.isOpen ? "text" : "password"
  const toggleLabel = visibility.isOpen && props.hideLabel ? props.hideLabel : props.showLabel

  const handleToggle = () => {
    visibility.toggle()
  }

  return (
    <InputGroup.Root>
      <InputGroup.Addon align="inline-start">
        <LockSimpleBoldIcon />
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
          aria-pressed={visibility.isOpen}
          onClick={handleToggle}
        >
          <VisibilityIcon />
        </InputGroup.Button>
      </InputGroup.Addon>
    </InputGroup.Root>
  )
}

export const MaskedReadOnlyField = { Root: Field.Root, Label: Field.Label, Control }
