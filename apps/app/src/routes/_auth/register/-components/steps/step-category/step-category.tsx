import { useTranslate } from "@kanjou/react"
import { Button, Loader, Popover, Typography } from "@robocoins/ui"

import WarningCircleBoldIcon from "~icons/solar/danger-circle-bold"

import { LearningCard } from "#/routes/-components/learning-card"
import { AuthLayout } from "#/routes/_auth/-components/auth-layout"

import { RegisterStep } from "../../../-constants"
import { RegisterStepHeader } from "../../register-step-header"
import { useStepCategory } from "./hooks/use-step-category"

import styles from "./step-category.module.css"

export const StepCategory = () => {
  const { state, queries, functions } = useStepCategory()

  const t = useTranslate()

  return (
    <AuthLayout.Form onSubmit={functions.handleSubmit}>
      <AuthLayout.Root>
        <AuthLayout.Top>
          <RegisterStepHeader
            step={2}
            title={t("step.category.title")}
            description={t("step.category.description")}
            backSearch={{ step: RegisterStep.Name }}
          />
          <div className={styles.categories}>
            {queries.courses.isPending && <Loader />}
            {queries.courses.isError && (
              <AuthLayout.Error
                onRetry={functions.handleRetryCourses}
                isRetrying={queries.courses.isFetching}
              >
                {t("error.description")}
              </AuthLayout.Error>
            )}
            {queries.courses.isSuccess && !state.categories.length && (
              <Typography variant="caption">{t("step.selection.empty")}</Typography>
            )}
            {state.categories.map((item) => (
              <LearningCard.Root key={item.category} size="lg">
                <LearningCard.Row
                  render={
                    <button
                      type="button"
                      aria-pressed={state.selectedCategories.includes(item.category)}
                      onClick={() => functions.handleToggleCategory(item.category)}
                    />
                  }
                >
                  <LearningCard.Icon category={item.category} />
                  <LearningCard.Content>
                    <LearningCard.Title>
                      {t("course.category", { category: item.category })}
                    </LearningCard.Title>
                    <LearningCard.Description>{item.courses}</LearningCard.Description>
                  </LearningCard.Content>
                  <LearningCard.Indicator kind="select" />
                </LearningCard.Row>
              </LearningCard.Root>
            ))}
            {queries.courses.isSuccess && state.hasSelectionError && (
              <AuthLayout.Error className={styles.error}>
                <WarningCircleBoldIcon />
                {t("error.category-required")}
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
            <Button size="lg" type="submit" disabled={!queries.courses.isSuccess}>
              {t("action.next.title")}
            </Button>
          )}
        </AuthLayout.Bottom>
      </AuthLayout.Root>
    </AuthLayout.Form>
  )
}
