import type { ComponentProps } from "react"
import { useTranslate } from "@kanjou/react"
import { Button } from "@robocoins/ui"
import { cn } from "@robocoins/ui/cn"

import styles from "./inline-error.module.css"

export interface InlineErrorProps extends ComponentProps<"div"> {
  onRetry?: () => void
  isRetrying?: boolean
}

export const InlineError = ({
  onRetry,
  isRetrying,
  className,
  children,
  ...props
}: InlineErrorProps) => {
  const t = useTranslate()

  return (
    <div {...props} className={cn(styles.error, className)}>
      <span role="alert">{children}</span>
      {!!onRetry && (
        <Button
          type="button"
          className={styles.retry}
          variant="link"
          onClick={onRetry}
          disabled={isRetrying}
          aria-busy={isRetrying}
        >
          {t("error.retry")}
        </Button>
      )}
    </div>
  )
}
