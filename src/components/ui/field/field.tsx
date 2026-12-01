import { ComponentProps, useMemo } from 'react'

import { cn } from '#/utils/cn'

import styles from './field.module.css'

export interface FieldProps extends ComponentProps<'div'> {
  orientation?: 'vertical' | 'horizontal'
}

const FieldRoot = (props: FieldProps) => {
  const orientation = props.orientation ?? 'vertical'
  const elementProps = { ...props, orientation: undefined }

  return (
    <div
      {...elementProps}
      role="group"
      data-slot="field"
      data-orientation={orientation}
      className={cn(styles.root, props.className)}
    />
  )
}

export const FieldGroup = ({ className, ...props }: ComponentProps<'div'>) => {
  return <div {...props} data-slot="field-group" className={cn(styles.group, className)} />
}

export const FieldSet = ({ className, ...props }: ComponentProps<'fieldset'>) => {
  return <fieldset {...props} data-slot="field-set" className={cn(styles.set, className)} />
}

export interface FieldLegendProps extends ComponentProps<'legend'> {
  variant?: 'legend' | 'label'
}

export const FieldLegend = ({ variant = 'legend', className, ...props }: FieldLegendProps) => {
  return (
    <legend
      {...props}
      data-slot="field-legend"
      data-variant={variant}
      className={cn(styles.legend, className)}
    />
  )
}

export const FieldLabel = ({ className, ...props }: ComponentProps<'label'>) => {
  return <label {...props} data-slot="field-label" className={cn(styles.label, className)} />
}

export const FieldTitle = ({ className, ...props }: ComponentProps<'div'>) => {
  return <div {...props} data-slot="field-title" className={cn(styles.title, className)} />
}

export const FieldDescription = ({ className, ...props }: ComponentProps<'p'>) => {
  return (
    <p {...props} data-slot="field-description" className={cn(styles.description, className)} />
  )
}

export interface FieldErrorProps extends ComponentProps<'div'> {
  errors?: Array<{ message?: string } | undefined>
}

export const FieldError = ({ className, children, errors, ...props }: FieldErrorProps) => {
  const content = useMemo(() => {
    if (children) return children
    if (!errors?.length) return null

    const uniqueErrors = [...new Map(errors.map((error) => [error?.message, error])).values()]

    if (uniqueErrors.length === 1) return uniqueErrors[0]?.message

    return (
      <ul className={styles['error-list']}>
        {uniqueErrors.map(
          (error, index) =>
            error?.message && <li key={`${error.message}-${index}`}>{error.message}</li>,
        )}
      </ul>
    )
  }, [children, errors])

  if (!content) return null

  return (
    <div role="alert" {...props} data-slot="field-error" className={cn(styles.error, className)}>
      {content}
    </div>
  )
}

export const Field = Object.assign(FieldRoot, {
  Root: FieldRoot,
  Group: FieldGroup,
  Set: FieldSet,
  Legend: FieldLegend,
  Label: FieldLabel,
  Title: FieldTitle,
  Description: FieldDescription,
  Error: FieldError,
})
