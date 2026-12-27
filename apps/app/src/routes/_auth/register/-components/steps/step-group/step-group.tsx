import { useTranslate } from "@kanjou/react"
import { Button, Drawer, Loader, Popover, Typography } from "@robocoins/ui"

import WarningCircleBoldIcon from "~icons/solar/danger-circle-bold"

import { LearningCard } from "#/routes/-components/learning-card"
import { WEEKDAY_TRANSLATION_KEYS } from "#/routes/-constants"
import { parseGroupSchedule } from "#/routes/-lib/parse-group-schedule"
import { AuthLayout } from "#/routes/_auth/-components/auth-layout"

import { useStepGroup } from "./hooks/use-step-group"

import styles from "./step-group.module.css"

export const StepGroup = () => {
  const { state, queries, functions } = useStepGroup()

  const t = useTranslate()

  return (
    <AuthLayout.Form className={styles.form} onSubmit={functions.handleSubmit}>
      <Drawer.Header className={styles.header}>
        <Drawer.Title className={styles.title}>{t("step.group.title")}</Drawer.Title>
        {!!state.course && (
          <Drawer.Description className={styles.description}>
            {t("step.group.description", { course: state.course.name })}
          </Drawer.Description>
        )}
      </Drawer.Header>
      <div className={styles.groups}>
        {queries.courses.isPending && <Loader />}
        {queries.courses.isError && (
          <AuthLayout.Error
            onRetry={functions.handleRetryCourses}
            isRetrying={queries.courses.isFetching}
          >
            {t("error.description")}
          </AuthLayout.Error>
        )}
        {queries.courses.isSuccess && !state.course?.groups?.length && (
          <Typography variant="caption">{t("step.selection.empty")}</Typography>
        )}
        {state.course?.groups?.map((group) => {
          const schedule = parseGroupSchedule(group.name)
          return (
            <LearningCard.Root key={group.id} size="lg">
              <LearningCard.Row
                render={
                  <button
                    type="button"
                    aria-pressed={state.selectedGroupId === group.id}
                    onClick={() => functions.handleSelectGroup(group.id)}
                  />
                }
              >
                <LearningCard.Content>
                  {!!schedule.weekday && (
                    <LearningCard.Title>
                      {t(WEEKDAY_TRANSLATION_KEYS[schedule.weekday])}
                    </LearningCard.Title>
                  )}
                  <LearningCard.Description>{schedule.time}</LearningCard.Description>
                </LearningCard.Content>
                <LearningCard.Indicator kind="select" />
              </LearningCard.Row>
            </LearningCard.Root>
          )
        })}
        {queries.courses.isSuccess && state.hasSelectionError && (
          <AuthLayout.Error>
            <WarningCircleBoldIcon />
            {t("error.group-required")}
          </AuthLayout.Error>
        )}
      </div>
      {!!state.course?.groups?.length && (
        <Drawer.Footer className={styles.footer}>
          {queries.courses.isError && (
            <Popover.Root>
              <Popover.Trigger
                openOnHover
                delay={150}
                closeDelay={100}
                render={<Button size="lg" type="button" data-disabled="" aria-disabled="true" />}
              >
                {t("action.next.title")}
              </Popover.Trigger>
              <Popover.Content variant="hint" side="top">
                <Popover.Description>{t("error.description")}</Popover.Description>
              </Popover.Content>
            </Popover.Root>
          )}
          {!queries.courses.isError && (
            <Button size="lg" type="submit" disabled={!queries.courses.isSuccess}>
              {t("action.next.title")}
            </Button>
          )}
        </Drawer.Footer>
      )}
    </AuthLayout.Form>
  )
}
