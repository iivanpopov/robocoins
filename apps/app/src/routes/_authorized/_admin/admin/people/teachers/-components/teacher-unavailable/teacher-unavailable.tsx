import { useTranslate } from "@kanjou/react"
import { Button } from "@robocoins/ui"
import { Link } from "@tanstack/react-router"

import UserMinusBoldIcon from "~icons/solar/user-minus-bold"

import { InlineError } from "#/routes/-components/inline-error"

import styles from "./teacher-unavailable.module.css"

export interface TeacherUnavailableProps {
  isNotFound: boolean
  isNotTeacher: boolean
  isMismatch: boolean
}

export const TeacherUnavailable = ({
  isNotFound,
  isNotTeacher,
  isMismatch,
}: TeacherUnavailableProps) => {
  const t = useTranslate()

  return (
    <>
      {isNotFound && (
        <div className={styles.empty}>
          <UserMinusBoldIcon />
          <h2 className={styles.title}>{t("admin.teachers.profile.not-found")}</h2>
          <Button nativeButton={false} render={<Link to="/admin/people/teachers" />}>
            {t("admin.teachers.profile.back")}
          </Button>
        </div>
      )}
      {isNotTeacher && <InlineError>{t("admin.teachers.profile.not-teacher")}</InlineError>}
      {isMismatch && <InlineError>{t("admin.teachers.profile.mismatch")}</InlineError>}
    </>
  )
}
