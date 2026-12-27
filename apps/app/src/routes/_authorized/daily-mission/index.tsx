import { useTranslate } from "@kanjou/react"
import { Button, IconButton, Input, Loader, Popover } from "@robocoins/ui"
import { createFileRoute, redirect } from "@tanstack/react-router"

import ArrowLeftBoldIcon from "~icons/solar/arrow-left-linear"
import StarFourBoldIcon from "~icons/solar/stars-bold"

import type { StudentProfileResponse } from "#/api/types"
import { getDailyTaskDailyStudentIdDailyTaskGetQueryOptions } from "#/api/hooks/useGetDailyTaskDailyStudentIdDailyTaskGet"
import { InlineError } from "#/routes/-components/inline-error"
import { Page } from "#/routes/-components/page"
import { getHomePathByRole } from "#/routes/-lib/get-home-path"
import { queryClient } from "#/routes/-lib/query"

import { useDailyMissionPage } from "./-hooks/use-daily-mission-page"

import styles from "./index.module.css"

const DailyMissionPage = () => {
  const { state, queries, mutations, functions } = useDailyMissionPage()

  const t = useTranslate()

  return (
    <Page.Root render={<main />} className={styles.page}>
      <Page.Header align="end" position="center" className={styles.header}>
        <IconButton onClick={functions.handleHome} title={t("navigation.home")}>
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading>
          <Page.Title>{t("daily-mission.title")}</Page.Title>
        </Page.Heading>
      </Page.Header>
      <div className={styles.scene}>
        <div className={styles.content}>
          {queries.task.isPending && (
            <Loader grow role="status" aria-label={t("daily-mission.loading")} />
          )}
          {queries.task.isError && !state.isCompleted && (
            <InlineError onRetry={functions.handleRetry} isRetrying={queries.task.isFetching}>
              {t("daily-mission.task.error")}
            </InlineError>
          )}
          {state.isCompleted && (
            <section className={styles.success} aria-labelledby="mission-completed">
              <h2 id="mission-completed">{t("daily-mission.completed")}!</h2>
              <Button onClick={functions.handleHome}>{t("navigation.home")}</Button>
            </section>
          )}
          {!!state.task && !queries.task.isError && !state.isCompleted && (
            <form
              className={styles.task}
              onSubmit={functions.handleSubmit}
              aria-busy={mutations.answer.isPending}
            >
              <h2 id="mission-question" className={styles.question}>
                {state.task.question}
              </h2>
              {!!state.task.image_url && (
                <img
                  src={state.task.image_url}
                  alt={t("daily-mission.task.image-alt")}
                  className={styles.picture}
                />
              )}
              {!state.isSupported && (
                <InlineError>{t("daily-mission.task.unsupported")}</InlineError>
              )}
              {state.isSupported && state.task.type === "text" && (
                <label className={styles.text}>
                  {t("daily-mission.answer.label")}
                  <Input
                    value={state.answer}
                    onChange={functions.handleTextChange}
                    maxLength={200}
                    disabled={mutations.answer.isPending}
                    autoComplete="off"
                  />
                </label>
              )}
              {state.isSupported && state.task.type !== "text" && (
                <fieldset
                  className={styles.options}
                  aria-labelledby="mission-question"
                  disabled={mutations.answer.isPending}
                >
                  {state.options.map((option) => (
                    <label
                      key={option}
                      className={styles.option}
                      data-selected={state.answer === option || undefined}
                    >
                      <input
                        type="radio"
                        name="answer"
                        value={option}
                        checked={state.answer === option}
                        onChange={() => functions.handleSelectAnswer(option)}
                      />
                      <span>{option}</span>
                      <StarFourBoldIcon className={styles.signal} />
                    </label>
                  ))}
                </fieldset>
              )}
              <div className={styles.feedback} aria-live="polite">
                {state.isAnswerMissing && (
                  <p role="alert" className={styles.feedbackError}>
                    {state.task.type === "text" && t("daily-mission.answer.required-text")}
                    {state.task.type !== "text" && t("daily-mission.answer.required-choice")}
                  </p>
                )}
                {!!mutations.answer.data && !mutations.answer.data.correct && (
                  <p>{t("daily-mission.answer.incorrect")}</p>
                )}
                {mutations.answer.isError && <p role="alert">{t("daily-mission.answer.error")}</p>}
              </div>
              {mutations.answer.isError && (
                <Button
                  type="button"
                  variant="link"
                  disabled={queries.task.isFetching}
                  onClick={functions.handleRetry}
                >
                  {t("daily-mission.answer.retry")}
                </Button>
              )}
              {!mutations.answer.isPending && !queries.task.isFetching && !state.isSupported && (
                <Popover.Root>
                  <Popover.Trigger
                    openOnHover
                    delay={150}
                    closeDelay={100}
                    render={
                      <Button
                        type="button"
                        className={styles.check}
                        data-disabled=""
                        aria-disabled="true"
                      />
                    }
                  >
                    {t("daily-mission.answer.submit")}
                  </Popover.Trigger>
                  <Popover.Content variant="hint" side="top">
                    <Popover.Description>{t("daily-mission.task.unsupported")}</Popover.Description>
                  </Popover.Content>
                </Popover.Root>
              )}
              {(mutations.answer.isPending || queries.task.isFetching || state.isSupported) && (
                <Button type="submit" className={styles.check} disabled={state.isSubmitDisabled}>
                  {!mutations.answer.isPending && t("daily-mission.answer.submit")}
                  {mutations.answer.isPending && t("daily-mission.answer.submitting")}
                </Button>
              )}
            </form>
          )}
        </div>
      </div>
    </Page.Root>
  )
}

export const Route = createFileRoute("/_authorized/daily-mission/")({
  beforeLoad: (props) => {
    if (props.context.user && props.context.user.role !== "student") {
      throw redirect({ to: getHomePathByRole(props.context.user.role) })
    }
  },
  loader: async (props) => {
    const profile = props.context.user as StudentProfileResponse
    return queryClient
      .query({
        ...getDailyTaskDailyStudentIdDailyTaskGetQueryOptions({
          path: { student_id: profile.id },
        }),
        retry: false,
        staleTime: 0,
      })
      .catch(() => {})
  },
  component: DailyMissionPage,
})
