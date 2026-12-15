import type { ReactNode } from 'react'

import { Select as SelectPrimitive } from '@base-ui/react/select'

import CaretDownBoldIcon from '~icons/ph/caret-down-bold'
import CheckBoldIcon from '~icons/ph/check-bold'

import { cn } from '#/lib/cn'

import styles from './select.module.css'

const SelectGroup = (props: SelectPrimitive.Group.Props) => {
  return <SelectPrimitive.Group {...props} className={cn(styles.group, props.className)} />
}

const SelectValue = (props: SelectPrimitive.Value.Props) => {
  return <SelectPrimitive.Value {...props} className={cn(styles.value, props.className)} />
}

interface SelectTriggerProps extends SelectPrimitive.Trigger.Props {
  size?: 'sm' | 'md' | 'lg'
}

const SelectTrigger = ({ size = 'md', className, children, ...props }: SelectTriggerProps) => {
  return (
    <SelectPrimitive.Trigger
      {...props}
      data-ui-size={size}
      className={cn(styles.trigger, className)}
    >
      {children}
      <SelectPrimitive.Icon className={styles.icon} render={<CaretDownBoldIcon />} />
    </SelectPrimitive.Trigger>
  )
}

interface SelectContentProps extends SelectPrimitive.Popup.Props {
  positioner?: Pick<
    SelectPrimitive.Positioner.Props,
    'side' | 'sideOffset' | 'align' | 'alignOffset'
  >
}

const SelectContent = ({ positioner, className, ...props }: SelectContentProps) => {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        side={positioner?.side ?? 'bottom'}
        sideOffset={positioner?.sideOffset ?? 6}
        align={positioner?.align ?? 'center'}
        alignOffset={positioner?.alignOffset ?? 0}
        alignItemWithTrigger={false}
        className={styles.positioner}
      >
        <SelectPrimitive.Popup {...props} className={cn(styles.content, className)}>
          <SelectPrimitive.List>{props.children}</SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

const SelectLabel = (props: SelectPrimitive.GroupLabel.Props) => {
  return <SelectPrimitive.GroupLabel {...props} className={cn(styles.label, props.className)} />
}

const SelectItem = (props: SelectPrimitive.Item.Props) => {
  return (
    <SelectPrimitive.Item {...props} className={cn(styles.item, props.className)}>
      <SelectPrimitive.ItemText className={styles.itemText}>
        {props.children}
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className={styles.indicator} render={<CheckBoldIcon />} />
    </SelectPrimitive.Item>
  )
}

interface SelectOptionLabelProps {
  icon: ReactNode
  children: ReactNode
}

const SelectOptionLabel = ({ icon, children }: SelectOptionLabelProps) => {
  return (
    <span className={styles.optionLabel}>
      <span className={styles.optionIcon} aria-hidden="true">
        {icon}
      </span>
      <span className={styles.itemText}>{children}</span>
    </span>
  )
}

const SelectSeparator = (props: SelectPrimitive.Separator.Props) => {
  return <SelectPrimitive.Separator {...props} className={cn(styles.separator, props.className)} />
}

export const Select = {
  Root: SelectPrimitive.Root,
  Trigger: SelectTrigger,
  Value: SelectValue,
  Content: SelectContent,
  Group: SelectGroup,
  Label: SelectLabel,
  Item: SelectItem,
  OptionLabel: SelectOptionLabel,
  Separator: SelectSeparator,
}
