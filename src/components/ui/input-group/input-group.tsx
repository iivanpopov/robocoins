import { Input as InputPrimitive } from '@base-ui/react'
import { ComponentProps, MouseEvent } from 'react'

import { cn } from '#/utils/cn'

import { focusInputGroup } from '../utils'

import styles from './input-group.module.css'

export interface InputGroupProps extends ComponentProps<'div'> {
  size?: 'sm' | 'md' | 'lg'
}

const InputGroupRoot = (props: InputGroupProps) => {
  const groupProps = { ...props, size: undefined }

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    props.onClick?.(event)
    if (event.defaultPrevented) return
    focusInputGroup(event, event.currentTarget)
  }

  return (
    <div
      {...groupProps}
      role="group"
      data-slot="input-group"
      data-ui-size={props.size ?? 'md'}
      className={cn(styles.group, props.className)}
      onClick={handleClick}
    />
  )
}

export interface InputGroupAddonProps extends ComponentProps<'div'> {
  align?: 'inline-start' | 'inline-end' | 'block-start' | 'block-end'
}

const InputGroupAddon = (props: InputGroupAddonProps) => {
  const align = props.align ?? 'inline-start'
  const addonProps = { ...props, align: undefined }

  return (
    <div
      {...addonProps}
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(styles.addon, styles[align], props.className)}
    />
  )
}

export interface InputGroupButtonProps extends ComponentProps<'button'> {
  size?: 'xs' | 'sm' | 'md' | 'lg'
}

const InputGroupButton = (props: InputGroupButtonProps) => {
  const buttonProps = { ...props, size: undefined }

  return (
    <button
      {...buttonProps}
      type={props.type ?? 'button'}
      data-slot="input-group-button"
      data-size={props.size ?? 'md'}
      className={cn(styles.button, props.className)}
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
