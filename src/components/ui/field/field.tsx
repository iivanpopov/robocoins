import { type ComponentProps, useMemo } from "react"

import { cn } from "#/lib/cn"

import styles from "./field.module.css"

export interface FieldProps extends ComponentProps<"div"> {
  orientation?: "vertical" | "horizontal"
}

const FieldRoot = ({ orientation = "vertical", className, ...props }: FieldProps) => {
  return (
    <div
      {...props}
      role="group"
      data-slot="field"
      data-orientation={orientation}
      className={cn(styles.root, className)}
    />
  )
}

const FieldGroup = ({ className, ...props }: ComponentProps<"div">) => {
  return <div {...props} data-slot="field-group" className={cn(styles.group, className)} />
}

const FieldSet = ({ className, ...props }: ComponentProps<"fieldset">) => {
  return <fieldset {...props} data-slot="field-set" className={cn(styles.set, className)} />
}

export interface FieldLegendProps extends ComponentProps<"legend"> {
  variant?: "legend" | "label"
}

const FieldLegend = ({ variant = "legend", className, ...props }: FieldLegendProps) => {
  return (
    <legend
      {...props}
      data-slot="field-legend"
      data-variant={variant}
      className={cn(styles.legend, className)}
    />
  )
}

const FieldLabel = ({ className, ...props }: ComponentProps<"label">) => {
  return <label {...props} data-slot="field-label" className={cn(styles.label, className)} />
}

const FieldTitle = ({ className, ...props }: ComponentProps<"div">) => {
  return <div {...props} data-slot="field-title" className={cn(styles.title, className)} />
}

const FieldDescription = ({ className, ...props }: ComponentProps<"p">) => {
  return (
    <p {...props} data-slot="field-description" className={cn(styles.description, className)} />
  )
}

export interface FieldErrorProps extends ComponentProps<"div"> {
  errors?: Array<{ message?: string } | undefined>
}

const FieldError = ({ className, children, errors, ...props }: FieldErrorProps) => {
  const content = useMemo(() => {
    if (children) return children
    if (!errors || !errors.length) return null

    const uniqueMessages = [
      ...new Set(
        errors.map((error) => error?.message).filter((message): message is string => !!message),
      ),
    ]

    if (!uniqueMessages.length) return null
    if (uniqueMessages.length === 1) return uniqueMessages[0]

    return (
      <ul className={styles.errorList}>
        {uniqueMessages.map((message) => (
          <li key={message}>{message}</li>
        ))}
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
