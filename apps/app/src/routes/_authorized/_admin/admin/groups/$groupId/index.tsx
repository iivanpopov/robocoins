import { useTranslate } from "@kanjou/react"
import { IconButton, Loader, SectionHeader } from "@robocoins/ui"
import { createFileRoute, Link } from "@tanstack/react-router"

import CaretRightBoldIcon from "~icons/solar/alt-arrow-right-linear"
import ArrowLeftBoldIcon from "~icons/solar/arrow-left-linear"
import CheckCircleBoldIcon from "~icons/solar/check-circle-bold"
import UsersThreeBoldIcon from "~icons/solar/users-group-rounded-bold"

import { Page } from "#/routes/-components/page"
import { RequestError } from "#/routes/-components/request-error"
import { formatGroupSchedule } from "#/routes/-lib/parse-group-schedule"
import { isForbiddenError } from "#/routes/-lib/request-error"

import { GroupEmptyState } from "../-components/group-empty-state"
import { GroupStudentRow } from "../-components/group-student-row"
import { GroupTeacherRow } from "../-components/group-teacher-row"
import { parseGroupIdParams } from "../-lib/parse-group-params"
import { useGroupDetailsPage } from "./-hooks/use-group-details-page"

import styles from "./index.module.css"

const GroupDetailsPage = () => {
  const { state, functions } = useGroupDetailsPage()

  const t = useTranslate()

  const groupName = state.group ? formatGroupSchedule(state.group.name, t) : t("groups.label")
  const errorMessage = isForbiddenError(state.error) ? t("admin.groups.error.forbidden") : undefined

  return (
    <Page.Root>
      <Page.Header align="end">
        <IconButton
          nativeButton={false}
          render={<Link to="/admin" />}
          title={t("navigation.groups")}
        >
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading>
          <Page.Title>{groupName}</Page.Title>
          <Page.Description>
            {!!state.course && state.course.name}
            {!state.course &&
              !!state.group &&
              t("admin.groups.detail.course-fallback", { id: state.group.course_id })}
            {!state.group && t("admin.groups.detail.description-empty")}
          </Page.Description>
        </Page.Heading>
      </Page.Header>
      {state.isPending && <Loader grow />}
      {state.isError && (
        <RequestError
          error={state.error}
          fallback={t("admin.groups.detail.error")}
          message={errorMessage}
          onRetry={functions.handleRetry}
          isRetrying={state.isFetching}
        />
      )}
      {state.isNotFound && (
        <GroupEmptyState
          icon={UsersThreeBoldIcon}
          title={t("admin.groups.not-found.title")}
          description={t("admin.groups.not-found.description")}
        >
          <Link to="/admin" className={styles.back}>
            {t("navigation.groups")}
          </Link>
        </GroupEmptyState>
      )}

      {!!state.group && (
        <>
          <section className={styles.section}>
            <SectionHeader.Root>
              <SectionHeader.Title>{t("admin.groups.teachers.title")}</SectionHeader.Title>
              <SectionHeader.Action>
                <Link
                  to="/admin/groups/$groupId/teachers"
                  params={{ groupId: state.groupId }}
                  className={styles.manageLink}
                >
                  <span>{t("admin.groups.teachers.entry")}</span>
                  <CaretRightBoldIcon />
                </Link>
              </SectionHeader.Action>
            </SectionHeader.Root>
            {!state.teachers.length && (
              <p className={styles.empty}>{t("admin.groups.detail.teachers-empty")}</p>
            )}
            {!!state.teachers.length && (
              <div className={styles.list}>
                {state.teachers.map((teacher) => (
                  <GroupTeacherRow
                    key={teacher.userId}
                    userId={teacher.userId}
                    name={teacher.name}
                  />
                ))}
              </div>
            )}
          </section>

          <section className={styles.section}>
            <SectionHeader.Root>
              <SectionHeader.Title>{t("admin.groups.detail.students")}</SectionHeader.Title>
              <SectionHeader.Action>
                <Link
                  to="/admin/groups/$groupId/students"
                  params={{ groupId: state.groupId }}
                  className={styles.manageLink}
                >
                  <span>{t("admin.groups.detail.students-manage")}</span>
                  <CaretRightBoldIcon />
                </Link>
              </SectionHeader.Action>
            </SectionHeader.Root>
            {!state.students.length && !state.studentsCount && (
              <p className={styles.empty}>{t("admin.groups.detail.students-empty")}</p>
            )}
            {!state.students.length && !!state.studentsCount && (
              <p className={styles.empty}>{t("admin.groups.detail.students-unavailable")}</p>
            )}
            {!!state.students.length && (
              <div className={styles.list}>
                {state.students.map((student) => (
                  <GroupStudentRow key={student.id} student={student} />
                ))}
              </div>
            )}
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t("admin.groups.detail.manage")}</h2>
            <div className={styles.actions}>
              <Link
                to="/admin/operations/practice"
                search={{ groupId: state.groupId }}
                className={styles.action}
              >
                <span aria-hidden="true" className={styles.actionIcon} data-icon="practice">
                  <CheckCircleBoldIcon />
                </span>
                <span className={styles.actionCopy}>
                  <span className={styles.actionTitle}>{t("group.practice.title")}</span>
                  <span className={styles.actionDescription}>
                    {t("admin.groups.detail.practice-description")}
                  </span>
                </span>
                <CaretRightBoldIcon />
              </Link>
            </div>
          </section>
        </>
      )}
    </Page.Root>
  )
}

export const Route = createFileRoute("/_authorized/_admin/admin/groups/$groupId/")({
  params: { parse: (params) => parseGroupIdParams(params) },
  component: GroupDetailsPage,
})
