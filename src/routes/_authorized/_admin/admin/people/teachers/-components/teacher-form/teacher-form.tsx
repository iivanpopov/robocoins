import type { FormEvent, ReactNode } from "react"

import InfoBoldIcon from "~icons/ph/info-bold"

import { Button, Loader } from "#/components/ui"
import { cn } from "#/lib/cn"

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

export const TeacherForm = (props: TeacherFormProps) => {
  return (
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
}
