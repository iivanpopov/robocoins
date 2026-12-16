import type { ComponentProps, MouseEvent } from 'react'

import { Input as InputPrimitive } from '@base-ui/react'

import { cn } from '#/lib/cn'

import { focusInputGroup } from '../lib/focus-input-group'

import styles from './input-group.module.css'

export interface InputGroupProps extends ComponentProps<'div'> {
  size?: 'sm' | 'md' | 'lg'
}

const InputGroupRoot = ({ size = 'md', className, onClick, ...props }: InputGroupProps) => {
  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    onClick?.(event)
    if (event.defaultPrevented) return
    focusInputGroup(event, event.currentTarget)
  }

  return (
    <div
      {...props}
      role="group"
      data-slot="input-group"
      data-ui-size={size}
      className={cn(styles.group, className)}
      onClick={handleClick}
    />
  )
}

export interface InputGroupAddonProps extends ComponentProps<'div'> {
  align?: 'inline-start' | 'inline-end' | 'block-start' | 'block-end'
}

const ALIGN_CLASSES = {
  'inline-start': styles.inlineStart,
  'inline-end': styles.inlineEnd,
  'block-start': styles.blockStart,
  'block-end': styles.blockEnd,
} as const

const InputGroupAddon = ({ align = 'inline-start', className, ...props }: InputGroupAddonProps) => {
  return (
    <div
      {...props}
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(styles.addon, ALIGN_CLASSES[align], className)}
    />
  )
}

export interface InputGroupButtonProps extends ComponentProps<'button'> {
  size?: 'xs' | 'sm' | 'md' | 'lg'
}

const InputGroupButton = ({
  size = 'md',
  type = 'button',
  className,
  ...props
}: InputGroupButtonProps) => {
  return (
    <button
      {...props}
      type={type}
      data-slot="input-group-button"
      data-size={size}
      className={cn(styles.button, className)}
    />
  )
}

export interface InputGroupTextProps extends ComponentProps<'span'> {}

const InputGroupText = (props: InputGroupTextProps) => {
  return (
    <span {...props} data-slot="input-group-text" className={cn(styles.text, props.className)} />
  )
}

export interface InputGroupInputProps extends InputPrimitive.Props {}

const InputGroupInput = (props: InputGroupInputProps) => {
  return (
    <InputPrimitive
      {...props}
      data-slot="input-group-control"
      className={cn(styles.input, props.className)}
    />
  )
}

export interface InputGroupTextareaProps extends ComponentProps<'textarea'> {}

const InputGroupTextarea = (props: InputGroupTextareaProps) => {
  return (
    <textarea
      {...props}
      data-slot="input-group-control"
      className={cn(styles.textarea, props.className)}
    />
  )
}

export const InputGroup = {
  Root: InputGroupRoot,
  Addon: InputGroupAddon,
  Button: InputGroupButton,
  Text: InputGroupText,
  Input: InputGroupInput,
  Textarea: InputGroupTextarea,
}
