import type { FormEvent, ReactNode } from "react"
import { Button, Loader } from "@robocoins/ui"
import { cn } from "@robocoins/ui/cn"

import InfoBoldIcon from "~icons/solar/info-circle-bold"

import styles from "./teacher-form.module.css"

export interface TeacherFormProps {
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  submitLabel: string
  isSubmitting?: boolean
  isSubmitDisabled?: boolean
  submitClassName?: string
  note?: string
  children: ReactNode
  className?: string
}

export const TeacherForm = (props: TeacherFormProps) => (
  <form className={cn(styles.form, props.className)} onSubmit={props.onSubmit} noValidate>
    {!!props.note && (
      <p className={styles.note}>
        <InfoBoldIcon />
        <span>{props.note}</span>
      </p>
    )}
    <div className={styles.fields}>{props.children}</div>
    <div className={styles.actions}>
      <Button
        type="submit"
        className={props.submitClassName}
        disabled={props.isSubmitting || props.isSubmitDisabled}
        aria-busy={props.isSubmitting}
      >
        {!!props.isSubmitting && <Loader />}
        {props.submitLabel}
      </Button>
    </div>
  </form>
)
