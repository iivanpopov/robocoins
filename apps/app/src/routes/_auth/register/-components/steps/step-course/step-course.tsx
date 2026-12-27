import { useTranslate } from "@kanjou/react"
import { Button, Drawer, Loader, Popover, Typography } from "@robocoins/ui"

import WarningCircleBoldIcon from "~icons/solar/danger-circle-bold"

import { LearningCard } from "#/routes/-components/learning-card"
import { formatGroupSchedule } from "#/routes/-lib/parse-group-schedule"
import { AuthLayout } from "#/routes/_auth/-components/auth-layout"

import { RegisterStepHeader } from "../../register-step-header"
import { StepGroup } from "../step-group"
import { useStepCourse } from "./hooks/use-step-course"

import styles from "./step-course.module.css"

export const StepCourse = () => {
  const { state, queries, functions } = useStepCourse()

  const t = useTranslate()

  return (
    <AuthLayout.Root>
      <AuthLayout.Top>
        <RegisterStepHeader
          step={3}
          title={t("step.course.title")}
          description={t("step.course.description")}
          backSearch={state.previousSearch}
        />
        {state.total > 1 && (
          <div className={styles.progress}>
            <Typography variant="subtitle">
              {t("course.category", { category: state.category ?? "" })}
            </Typography>
            <Typography variant="caption">
              {t("step.direction.progress", { current: state.index + 1, total: state.total })}
            </Typography>
          </div>
        )}
        <div className={styles.courses}>
          {queries.courses.isPending && <Loader />}
          {queries.courses.isError && (
            <AuthLayout.Error
              onRetry={functions.handleRetryCourses}
              isRetrying={queries.courses.isFetching}
            >
              {t("error.description")}
            </AuthLayout.Error>
          )}
          {queries.courses.isSuccess && !state.courses.length && (
            <Typography variant="caption">{t("step.selection.empty")}</Typography>
          )}
          {state.courses.map((course) => (
            <LearningCard.Root key={course.id} size="lg">
              <LearningCard.Row
                render={
                  <button
                    type="button"
                    aria-pressed={state.selectedCourseId === course.id}
                    onClick={() => functions.handleSelectCourse(course.id)}
                  />
                }
              >
                <LearningCard.Icon category={course.category} />
                <LearningCard.Content>
                  <LearningCard.Title>{course.name}</LearningCard.Title>
                  {state.selectedCourseId === course.id && !!state.selectedGroup && (
                    <LearningCard.Description>
                      {formatGroupSchedule(state.selectedGroup.name, t)}
                    </LearningCard.Description>
                  )}
                </LearningCard.Content>
                <LearningCard.Indicator kind="select" />
              </LearningCard.Row>
            </LearningCard.Root>
          ))}
          {queries.courses.isSuccess && state.hasSelectionError && (
            <AuthLayout.Error>
              <WarningCircleBoldIcon />
              {!!state.courses.length && t("error.course-required")}
              {!state.courses.length && t("error.course-unavailable")}
            </AuthLayout.Error>
          )}
        </div>
      </AuthLayout.Top>

      <AuthLayout.Bottom>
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
          <Button
            size="lg"
            type="button"
            disabled={!queries.courses.isSuccess}
            onClick={functions.handleNext}
          >
            {t("action.next.title")}
          </Button>
        )}
      </AuthLayout.Bottom>
      <Drawer.Root
        open={state.isDrawerOpen}
        onOpenChange={functions.handleDrawerOpenChange}
        showSwipeHandle
      >
        <Drawer.Content>
          <StepGroup />
        </Drawer.Content>
      </Drawer.Root>
    </AuthLayout.Root>
  )
}
