import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"

import CheckBoldIcon from "~icons/solar/check-bold"

import { cn } from "../../../lib/cn"

import styles from "./checkbox.module.css"

export interface CheckboxProps extends CheckboxPrimitive.Root.Props {
  size?: "md" | "lg"
  variant?: "error"
}

export const Checkbox = ({ size = "md", variant, className, ...props }: CheckboxProps) => (
  <CheckboxPrimitive.Root
    {...props}
    data-slot="checkbox"
    data-size={size}
    data-variant={variant}
    className={cn(styles.root, className)}
  >
    <CheckboxPrimitive.Indicator data-slot="checkbox-indicator" className={styles.indicator}>
      <CheckBoldIcon />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
)
