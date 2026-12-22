import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"

import CheckBoldIcon from "~icons/ph/check-bold"

import { cn } from "#/lib/cn"

import styles from "./checkbox.module.css"

export interface CheckboxProps extends CheckboxPrimitive.Root.Props {
  size?: "md" | "lg"
  variant?: "error"
}

export const Checkbox = ({ size = "md", variant, className, ...props }: CheckboxProps) => {
  return (
    <CheckboxPrimitive.Root
      {...props}
      data-slot="checkbox"
      data-size={size}
      data-variant={variant}
      className={cn(styles.checkbox, className)}
    >
      <CheckboxPrimitive.Indicator data-slot="checkbox-indicator" className={styles.indicator}>
        <CheckBoldIcon />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}
