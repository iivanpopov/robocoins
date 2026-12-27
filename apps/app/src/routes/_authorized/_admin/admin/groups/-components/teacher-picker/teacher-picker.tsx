import { useTranslate } from "@kanjou/react"
import { Checkbox, Field, InputGroup, Loader } from "@robocoins/ui"
import { cn } from "@robocoins/ui/cn"
import { useId, useState } from "react"

import MagnifyingGlassBoldIcon from "~icons/solar/rounded-magnifer-bold"

import { InlineError } from "#/routes/-components/inline-error"
import { UserCard } from "#/routes/-components/user-card"
import { UKRAINIAN_LOCALE } from "#/routes/-constants"

import type { TeacherOption } from "../../-lib/teacher-option"
import { TEACHER_ASSIGNMENT_MAX } from "../../../-constants"

import styles from "./teacher-picker.module.css"

export interface TeacherPickerProps {
  options: TeacherOption[]
  selectedIds: number[]
  onChange: (teacherIds: number[]) => void
  label: string
  isDisabled?: boolean
  isPending?: boolean
  isError?: boolean
  isRetrying?: boolean
  onRetry?: () => void
  isInvalid?: boolean
  className?: string
}

export const TeacherPicker = (props: TeacherPickerProps) => {
  const t = useTranslate()

  const [query, setQuery] = useState("")

  const labelId = useId()
  const searchId = useId()

  const handleToggle = (userId: number, checked: boolean | "indeterminate") => {
    if (props.isDisabled) return
    if (checked === true) {
      if (
        props.selectedIds.includes(userId) ||
        props.selectedIds.length >= TEACHER_ASSIGNMENT_MAX
      ) {
        return
      }
      props.onChange([...props.selectedIds, userId])
      return
    }
    props.onChange(props.selectedIds.filter((teacherId) => teacherId !== userId))
  }

  const normalizedQuery = query.trim().toLocaleLowerCase(UKRAINIAN_LOCALE)
  const filteredOptions = props.options.filter((option) => {
    if (!normalizedQuery) return true
    if (option.name?.toLocaleLowerCase(UKRAINIAN_LOCALE).includes(normalizedQuery)) return true
    return String(option.userId).includes(normalizedQuery)
  })

  return (
    <Field.Root className={cn(styles.picker, props.className)} aria-labelledby={labelId}>
      <div className={styles.header}>
        <span id={labelId} className={styles.title}>
          {props.label}
        </span>
        <span className={styles.count}>
          {t("admin.groups.teachers.picker.selected", { count: props.selectedIds.length })}
        </span>
      </div>

      <label className={styles.searchLabel} htmlFor={searchId}>
        {t("admin.groups.teachers.picker.search-label")}
      </label>
      <InputGroup.Root>
        <InputGroup.Addon align="inline-start">
          <MagnifyingGlassBoldIcon />
        </InputGroup.Addon>
        <InputGroup.Input
          id={searchId}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("teachers.name")}
          autoComplete="off"
          disabled={props.isDisabled}
        />
      </InputGroup.Root>

      {!!props.isPending && <Loader />}
      {!!props.isError && (
        <InlineError onRetry={props.onRetry} isRetrying={props.isRetrying}>
          {t("admin.groups.teachers.picker.error")}
        </InlineError>
      )}
      {!props.isPending && !props.isError && !props.options.length && (
        <p className={styles.empty}>{t("teachers.empty")}</p>
      )}
      {!props.isPending && !props.isError && !!props.options.length && !filteredOptions.length && (
        <p className={styles.empty}>{t("admin.groups.teachers.picker.search-empty")}</p>
      )}
      {!props.isPending && !props.isError && !!filteredOptions.length && (
        <div className={styles.options}>
          {filteredOptions.map((option) => {
            const isSelected = props.selectedIds.includes(option.userId)
            const isLimited = !isSelected && props.selectedIds.length >= TEACHER_ASSIGNMENT_MAX
            const optionId = `${searchId}-teacher-${option.userId}`
            const optionName =
              option.name ?? t("admin.groups.teacher-unknown", { id: option.userId })
            return (
              <UserCard.Root
                key={option.userId}
                isSelected={isSelected}
                render={<Field.Root orientation="horizontal" />}
              >
                <UserCard.Avatar name={optionName} />
                <UserCard.Content render={<Field.Label htmlFor={optionId} />}>
                  <UserCard.Name>{optionName}</UserCard.Name>
                  <UserCard.Description>{t("role.teacher")}</UserCard.Description>
                </UserCard.Content>
                <Checkbox
                  id={optionId}
                  checked={isSelected}
                  disabled={props.isDisabled || isLimited}
                  onCheckedChange={(checked) => handleToggle(option.userId, checked)}
                />
              </UserCard.Root>
            )
          })}
        </div>
      )}

      <Field.Description>{t("admin.groups.teachers.picker.limit")}</Field.Description>
      {!!props.isInvalid && (
        <Field.Error>{t("admin.groups.teachers.picker.validation")}</Field.Error>
      )}
    </Field.Root>
  )
}
