import { useTranslate } from "@kanjou/react"
import { Button, Drawer, IconButton, Loader } from "@robocoins/ui"
import { createFileRoute, Link, useParams } from "@tanstack/react-router"
import { useState } from "react"

import CaretRightBoldIcon from "~icons/solar/alt-arrow-right-linear"
import ArrowLeftBoldIcon from "~icons/solar/arrow-left-linear"
import KeyBoldIcon from "~icons/solar/key-bold"
import LockSimpleBoldIcon from "~icons/solar/lock-keyhole-bold"
import LockSimpleOpenBoldIcon from "~icons/solar/lock-keyhole-unlocked-bold"
import SignOutBoldIcon from "~icons/solar/logout-2-bold"

import { Page } from "#/routes/-components/page"
import { RequestError } from "#/routes/-components/request-error"
import { isForbiddenError } from "#/routes/-lib/request-error"

import { TeacherResultPanel } from "../../-components/teacher-result-panel"
import { TeacherUnavailable } from "../../-components/teacher-unavailable"
import { TeacherAccessAction } from "../../-constants"
import { useTeacherAccessPage } from "../../-hooks/use-teacher-access-page"
import { parseTeacherIdParams } from "../../-lib/parse-teacher-params"

import styles from "./index.module.css"

const ACCESS_ACTIONS = [
  {
    value: TeacherAccessAction.Block,
    Icon: LockSimpleBoldIcon,
    title: "admin.teachers.access.block",
    description: "admin.teachers.access.block-description",
    confirmTitle: "admin.teachers.access.block-confirm-title",
    confirmDescription: "admin.teachers.access.block-confirm-description",
    confirmLabel: "admin.teachers.access.block-confirm-action",
    resultTitle: "admin.teachers.access.block-result-title",
    resultDescription: "admin.teachers.access.block-result-description",
    resultAction: "admin.teachers.access.block-result-action",
  },
  {
    value: TeacherAccessAction.Unblock,
    Icon: LockSimpleOpenBoldIcon,
    title: "admin.teachers.access.unblock",
    description: "admin.teachers.access.unblock-description",
    confirmTitle: "admin.teachers.access.unblock-confirm-title",
    confirmDescription: "admin.teachers.access.unblock-confirm-description",
    confirmLabel: "admin.teachers.access.unblock-confirm-action",
    resultTitle: "admin.teachers.access.unblock-result-title",
    resultDescription: "admin.teachers.access.unblock-result-description",
    resultAction: "admin.teachers.access.unblock-result-action",
  },
  {
    value: TeacherAccessAction.ResetCode,
    Icon: KeyBoldIcon,
    title: "admin.teachers.access.reset-code",
    description: "admin.teachers.access.reset-code-description",
    confirmTitle: "access.code.reset-confirm-title",
    confirmDescription: "admin.teachers.access.reset-code-confirm-description",
    confirmLabel: "admin.teachers.access.reset-code-confirm-action",
    resultTitle: "admin.teachers.access.reset-code-result-title",
    resultDescription: "admin.teachers.access.reset-code-result-description",
    resultAction: "admin.teachers.access.reset-code-result-action",
  },
  {
    value: TeacherAccessAction.RevokeSessions,
    Icon: SignOutBoldIcon,
    title: "access.sessions.end",
    description: "admin.teachers.access.revoke-sessions-description",
    confirmTitle: "access.sessions.confirm-title",
    confirmDescription: "admin.teachers.access.revoke-sessions-confirm-description",
    confirmLabel: "admin.teachers.access.revoke-sessions-confirm-action",
    resultTitle: "access.sessions.result-title",
    resultDescription: "admin.teachers.access.revoke-sessions-result-description",
    resultAction: "admin.teachers.access.revoke-sessions-result-action",
  },
] as const

const TeacherAccessRoute = () => {
  const params = useParams({
    from: "/_authorized/_admin/admin/people/teachers/$userId/access/",
  })

  return <TeacherAccessPage key={params.userId} />
}

export const Route = createFileRoute("/_authorized/_admin/admin/people/teachers/$userId/access/")({
  params: { parse: (params) => parseTeacherIdParams(params) },
  component: TeacherAccessRoute,
})

const TeacherAccessPage = () => {
  const { state, functions } = useTeacherAccessPage()

  const t = useTranslate()

  const pendingActionItem = ACCESS_ACTIONS.find(
    (actionItem) => actionItem.value === state.pendingAction,
  )
  const [lastPendingActionItem, setLastPendingActionItem] = useState(pendingActionItem)

  if (pendingActionItem && pendingActionItem !== lastPendingActionItem) {
    setLastPendingActionItem(pendingActionItem)
  }

  const displayedPendingActionItem = pendingActionItem ?? lastPendingActionItem
  const completedActionItem = ACCESS_ACTIONS.find(
    (actionItem) => actionItem.value === state.completedAction,
  )
  const errorMessage = isForbiddenError(state.error)
    ? t("admin.teachers.error.forbidden")
    : undefined

  return (
    <Page.Root>
      <Page.Header>
        <IconButton
          nativeButton={false}
          render={<Link to="/admin/people/teachers/$userId" params={{ userId: state.teacherId }} />}
          title={t("navigation.profile")}
        >
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading>
          <Page.Title>{t("admin.teachers.access.title")}</Page.Title>
          <Page.Description>
            {!state.isAvailable && t("admin.teachers.access.description-empty")}
            {state.isAvailable && t("admin.teachers.access.description", { name: state.name })}
          </Page.Description>
        </Page.Heading>
      </Page.Header>
      {state.isPending && <Loader grow />}
      {!state.isPending && state.isError && !state.notFound && (
        <RequestError
          error={state.error}
          fallback={t("admin.teachers.profile.error")}
          message={errorMessage}
          onRetry={functions.handleRetry}
          isRetrying={state.isFetching}
        />
      )}
      <TeacherUnavailable
        isNotFound={state.notFound}
        isNotTeacher={state.notTeacher}
        isMismatch={state.isMismatch}
      />

      {state.isAvailable && !state.completedAction && (
        <section className={styles.section}>
          <p className={styles.note}>{t("admin.teachers.access.note")}</p>
          <h2 className={styles.sectionTitle}>{t("admin.teachers.access.actions")}</h2>
          <div className={styles.actions}>
            {ACCESS_ACTIONS.map((actionItem) => (
              <button
                key={actionItem.value}
                type="button"
                className={styles.action}
                onClick={() => functions.handleActionSelect(actionItem.value)}
              >
                <span aria-hidden="true" className={styles.actionIcon}>
                  <actionItem.Icon />
                </span>
                <span className={styles.actionCopy}>
                  <span className={styles.actionTitle}>{t(actionItem.title)}</span>
                  <span className={styles.actionDescription}>{t(actionItem.description)}</span>
                </span>
                <CaretRightBoldIcon />
              </button>
            ))}
          </div>
        </section>
      )}

      {state.isAvailable && !!completedActionItem && (
        <TeacherResultPanel
          title={t(completedActionItem.resultTitle)}
          description={t(completedActionItem.resultDescription)}
          details={[
            {
              label: t("role.teacher"),
              value: state.name,
            },
            {
              label: t("field.action.label"),
              value: t(completedActionItem.resultAction),
            },
          ]}
        >
          <div className={styles.resultActions}>
            <Button
              nativeButton={false}
              render={
                <Link to="/admin/people/teachers/$userId" params={{ userId: state.teacherId }} />
              }
            >
              {t("navigation.profile")}
            </Button>
            <Button type="button" variant="ghost" onClick={functions.handleResetResult}>
              {t("admin.teachers.access.again")}
            </Button>
          </div>
        </TeacherResultPanel>
      )}

      <Drawer.Root
        open={!!state.pendingAction}
        onOpenChange={functions.handleDrawerOpenChange}
        showSwipeHandle
      >
        <Drawer.Content>
          {!!displayedPendingActionItem && (
            <>
              <Drawer.Header>
                <Drawer.Title>{t(displayedPendingActionItem.confirmTitle)}</Drawer.Title>
                <Drawer.Description>
                  {t(displayedPendingActionItem.confirmDescription, { name: state.name })}
                </Drawer.Description>
              </Drawer.Header>
              <Drawer.Footer>
                <Button type="button" onClick={functions.handleConfirm}>
                  {t(displayedPendingActionItem.confirmLabel)}
                </Button>
                <Button type="button" variant="ghost" onClick={functions.handleCancel}>
                  {t("action.cancel")}
                </Button>
              </Drawer.Footer>
            </>
          )}
        </Drawer.Content>
      </Drawer.Root>
    </Page.Root>
  )
}
