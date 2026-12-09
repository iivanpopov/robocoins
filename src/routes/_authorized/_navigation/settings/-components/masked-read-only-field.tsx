import { Field, InputGroup } from '#/components/ui'
import { useDisclosure } from '#/hooks/use-disclosure'
import { cn } from '#/lib/cn'

interface MaskedReadOnlyFieldControlProps {
  id: string
  value: string
  showLabel: string
  hideLabel?: string
  placeholder?: string
}

const Control = (props: MaskedReadOnlyFieldControlProps) => {
  const visibility = useDisclosure()

  const inputType = visibility.isOpen ? 'text' : 'password'
  const toggleLabel = visibility.isOpen && props.hideLabel ? props.hideLabel : props.showLabel

  const handleToggle = () => {
    visibility.toggle()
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
          aria-pressed={visibility.isOpen}
          onClick={handleToggle}
        >
          <span
            aria-hidden="true"
            className={cn(
              visibility.isOpen && 'i-ph:eye-slash-bold',
              !visibility.isOpen && 'i-ph:eye-bold',
            )}
          />
        </InputGroup.Button>
      </InputGroup.Addon>
    </InputGroup.Root>
  )
}

export const MaskedReadOnlyField = { Root: Field, Label: Field.Label, Control }
