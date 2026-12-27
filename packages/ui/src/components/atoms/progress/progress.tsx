import type { ComponentProps } from "react"

import { cn } from "../../../lib/cn"

import styles from "./progress.module.css"

export interface ProgressProps extends Omit<ComponentProps<"div">, "children"> {
  value?: number
  max?: number
  tone?: "brand" | "success"
}

export const Progress = ({
  value = 0,
  max = 100,
  tone = "brand",
  className,
  ...props
}: ProgressProps) => {
  const safeMax = max > 0 ? max : 100
  const percent = Math.min(100, Math.max(0, (value / safeMax) * 100))

  return (
    <div
      {...props}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={Math.min(safeMax, Math.max(0, value))}
      data-tone={tone}
      className={cn(styles.root, className)}
    >
      <div className={styles.fill} style={{ width: `${percent}%` }} />
    </div>
  )
}
