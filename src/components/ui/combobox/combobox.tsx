import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox'

import { cn } from '#/lib/cn'

import { Button } from '../button'
import { InputGroup } from '../input-group'

import styles from './combobox.module.css'

const ComboboxValue = (props: ComboboxPrimitive.Value.Props) => {
  return <ComboboxPrimitive.Value {...props} />
}

const ComboboxTrigger = ({ className, children, ...props }: ComboboxPrimitive.Trigger.Props) => {
  return (
    <ComboboxPrimitive.Trigger {...props} className={cn(styles.trigger, className)}>
      {children}
      <span aria-hidden="true" className={cn(styles.icon, 'i-ph:caret-down-bold')} />
    </ComboboxPrimitive.Trigger>
  )
}

const ComboboxClear = ({ className, ...props }: ComboboxPrimitive.Clear.Props) => {
  return (
    <ComboboxPrimitive.Clear
      {...props}
      className={className}
      render={
        <InputGroup.Button size="xs">
          <span aria-hidden="true" className="i-ph:x-bold" />
        </InputGroup.Button>
      }
    />
  )
}

interface ComboboxInputProps extends Omit<ComboboxPrimitive.Input.Props, 'className'> {
  className?: string
  showTrigger?: boolean
  showClear?: boolean
}

const ComboboxInput = ({
  className,
  children,
  disabled = false,
  showTrigger = true,
  showClear = false,
  ...props
}: ComboboxInputProps) => {
  return (
    <InputGroup.Root className={className}>
      <ComboboxPrimitive.Input render={<InputGroup.Input disabled={disabled} />} {...props} />
      <InputGroup.Addon align="inline-end">
        {showTrigger && (
          <ComboboxTrigger
            render={<InputGroup.Button size="xs" disabled={disabled} />}
            disabled={disabled}
          />
        )}
        {showClear && <ComboboxClear disabled={disabled} />}
      </InputGroup.Addon>
      {children}
    </InputGroup.Root>
  )
}

interface ComboboxContentProps
  extends
    ComboboxPrimitive.Popup.Props,
    Pick<
      ComboboxPrimitive.Positioner.Props,
      'side' | 'align' | 'sideOffset' | 'alignOffset' | 'anchor'
    > {}

const ComboboxContent = ({
  className,
  side = 'bottom',
  sideOffset = 6,
  align = 'start',
  alignOffset = 0,
  anchor,
  ...props
}: ComboboxContentProps) => {
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className={styles.positioner}
      >
        <ComboboxPrimitive.Popup
          {...props}
          data-chips={!!anchor}
          className={cn(styles.content, className)}
        />
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  )
}

const ComboboxList = ({ className, ...props }: ComboboxPrimitive.List.Props) => {
  return <ComboboxPrimitive.List {...props} className={cn(styles.list, className)} />
}

const ComboboxItem = ({ className, children, ...props }: ComboboxPrimitive.Item.Props) => {
  return (
    <ComboboxPrimitive.Item {...props} className={cn(styles.item, className)}>
      {children}
      <ComboboxPrimitive.ItemIndicator
        className={styles.indicator}
        render={<span aria-hidden="true" className="i-ph:check-bold" />}
      />
    </ComboboxPrimitive.Item>
  )
}

const ComboboxGroup = (props: ComboboxPrimitive.Group.Props) => {
  return <ComboboxPrimitive.Group {...props} />
}

const ComboboxLabel = ({ className, ...props }: ComboboxPrimitive.GroupLabel.Props) => {
  return <ComboboxPrimitive.GroupLabel {...props} className={cn(styles.label, className)} />
}

const ComboboxCollection = (props: ComboboxPrimitive.Collection.Props) => {
  return <ComboboxPrimitive.Collection {...props} />
}

const ComboboxEmpty = ({ className, ...props }: ComboboxPrimitive.Empty.Props) => {
  return <ComboboxPrimitive.Empty {...props} className={cn(styles.empty, className)} />
}

const ComboboxSeparator = ({ className, ...props }: ComboboxPrimitive.Separator.Props) => {
  return <ComboboxPrimitive.Separator {...props} className={cn(styles.separator, className)} />
}

const ComboboxChips = ({ className, ...props }: ComboboxPrimitive.Chips.Props) => {
  return <ComboboxPrimitive.Chips {...props} className={cn(styles.chips, className)} />
}

interface ComboboxChipProps extends ComboboxPrimitive.Chip.Props {
  showRemove?: boolean
}

const ComboboxChip = ({ className, children, showRemove = true, ...props }: ComboboxChipProps) => {
  return (
    <ComboboxPrimitive.Chip {...props} className={cn(styles.chip, className)}>
      {children}
      {showRemove && (
        <ComboboxPrimitive.ChipRemove
          className={styles.chipRemove}
          render={
            <Button variant="ghost" size="sm">
              <span aria-hidden="true" className="i-ph:x-bold" />
            </Button>
          }
        />
      )}
    </ComboboxPrimitive.Chip>
  )
}

const ComboboxChipsInput = ({ className, ...props }: ComboboxPrimitive.Input.Props) => {
  return <ComboboxPrimitive.Input {...props} className={cn(styles.chipsInput, className)} />
}

export const Combobox = {
  Root: ComboboxPrimitive.Root,
  Value: ComboboxValue,
  Trigger: ComboboxTrigger,
  Clear: ComboboxClear,
  Input: ComboboxInput,
  Content: ComboboxContent,
  List: ComboboxList,
  Item: ComboboxItem,
  Group: ComboboxGroup,
  Label: ComboboxLabel,
  Collection: ComboboxCollection,
  Empty: ComboboxEmpty,
  Separator: ComboboxSeparator,
  Chips: ComboboxChips,
  Chip: ComboboxChip,
  ChipsInput: ComboboxChipsInput,
}
