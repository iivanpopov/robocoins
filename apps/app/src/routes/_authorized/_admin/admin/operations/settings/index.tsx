import { useTranslate } from "@kanjou/react"
import { Button, Field, IconButton, Input, Loader, Popover, Select } from "@robocoins/ui"
import { createFileRoute, Link } from "@tanstack/react-router"

import ArrowLeftBoldIcon from "~icons/solar/arrow-left-linear"

import { getAllStudentsStudentGetQueryOptions } from "#/api/hooks/useGetAllStudentsStudentGet"
import { getBalanceChangeReasonsExtBalanceBalanceChangeReasonsGetQueryOptions } from "#/api/hooks/useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet"
import { Page } from "#/routes/-components/page"
import { RequestError } from "#/routes/-components/request-error"
import { queryClient } from "#/routes/-lib/query"

import {
  AMOUNT_INPUT_MAX_LENGTH,
  EXPLANATION_MAX_LENGTH,
  TARIFF_INPUT_MAX_LENGTH,
} from "../-constants"
import { LocalDraftNotice } from "./-components/local-draft-notice"
import { useLocalSettingsPage } from "./-hooks/use-local-settings-page"

import styles from "./index.module.css"

const LocalSettingsPage = () => {
  const { state, queries, functions, features } = useLocalSettingsPage()

  const t = useTranslate()

  const correctionDisabledReason = state.students.length
    ? undefined
    : t("admin.operations.settings.correction.empty")
  const tariffsDisabledReason = state.configuredTariffCount
    ? undefined
    : t("admin.operations.settings.tariffs.empty-hint")

  return (
    <Page.Root className={styles.page}>
      <Page.Header position="center">
        <IconButton
          nativeButton={false}
          render={<Link to="/admin/operations" />}
          title={t("admin.operations.back-to-list")}
        >
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading className={styles.heading}>
          <Page.Title>{t("admin.operations.settings.title")}</Page.Title>
          <Page.Description>{t("admin.operations.settings.description")}</Page.Description>
        </Page.Heading>
      </Page.Header>

      <article className={styles.card}>
        <header className={styles.cardHeader}>
          <h2 className={styles.cardTitle}>{t("admin.operations.settings.correction.title")}</h2>
          <p className={styles.cardDescription}>
            {t("admin.operations.settings.correction.description")}
          </p>
        </header>

        {state.studentsIsPending && <Loader grow />}
        {state.studentsIsError && (
          <RequestError
            error={queries.students.error}
            fallback={t("students.error.load")}
            onRetry={functions.handleRetryStudents}
            isRetrying={state.studentsIsFetching}
          />
        )}

        {!state.studentsIsPending && !state.studentsIsError && (
          <form className={styles.form} onSubmit={functions.handleCorrectionSubmit} noValidate>
            {!state.students.length && (
              <p className={styles.empty}>{t("admin.operations.settings.correction.empty")}</p>
            )}

            <Field.Root data-invalid={!!features.correctionForm.errors.studentId || undefined}>
              <Field.Label htmlFor="operations-correction-student">{t("role.student")}</Field.Label>
              <Select.Root
                id="operations-correction-student"
                value={features.correctionForm.values.studentId}
                onValueChange={(value) =>
                  features.correctionForm.handleChange("studentId", value ?? "")
                }
                disabled={!state.students.length}
                items={state.studentItems}
              >
                <Select.Trigger>
                  <Select.Value
                    placeholder={t("admin.operations.settings.correction.student-placeholder")}
                  />
                </Select.Trigger>
                <Select.Content>
                  {state.studentItems.map((item) => (
                    <Select.Item key={item.value} value={item.value}>
                      {item.label}
                    </Select.Item>
                  ))}
                </Select.Content>
              </Select.Root>
              {!!state.selectedStudent && (
                <Field.Description>
                  {t("admin.operations.settings.correction.current-balance", {
                    count: state.selectedStudent.balance,
                  })}
                </Field.Description>
              )}
              {!!features.correctionForm.errors.studentId && (
                <Field.Error>{t("admin.operations.settings.correction.student-error")}</Field.Error>
              )}
            </Field.Root>

            <Field.Root data-invalid={!!features.correctionForm.errors.amount || undefined}>
              <Field.Label htmlFor="operations-correction-amount">
                {t("admin.operations.settings.correction.amount")}
              </Field.Label>
              <Input
                id="operations-correction-amount"
                inputMode="decimal"
                maxLength={AMOUNT_INPUT_MAX_LENGTH}
                placeholder={t("admin.operations.settings.correction.amount-placeholder")}
                value={features.correctionForm.values.amount}
                onChange={(event) =>
                  features.correctionForm.handleChange("amount", event.currentTarget.value)
                }
                aria-invalid={!!features.correctionForm.errors.amount}
              />
              {!!features.correctionForm.errors.amount && (
                <Field.Error>{t("admin.operations.settings.correction.amount-error")}</Field.Error>
              )}
            </Field.Root>

            <Field.Root data-invalid={!!features.correctionForm.errors.explanation || undefined}>
              <Field.Label htmlFor="operations-correction-explanation">
                {t("admin.operations.settings.correction.explanation")}
              </Field.Label>
              <textarea
                id="operations-correction-explanation"
                className={styles.textarea}
                maxLength={EXPLANATION_MAX_LENGTH}
                rows={4}
                placeholder={t("admin.operations.settings.correction.explanation-placeholder")}
                value={features.correctionForm.values.explanation}
                onChange={(event) =>
                  features.correctionForm.handleChange("explanation", event.currentTarget.value)
                }
                aria-invalid={!!features.correctionForm.errors.explanation}
              />
              <Field.Description>
                {t("admin.operations.settings.correction.explanation-hint", {
                  count: EXPLANATION_MAX_LENGTH,
                })}
              </Field.Description>
              {!!features.correctionForm.errors.explanation && (
                <Field.Error>
                  {t("admin.operations.settings.correction.explanation-error")}
                </Field.Error>
              )}
            </Field.Root>
            <div className={styles.actions}>
              {!!correctionDisabledReason && (
                <Popover.Root>
                  <Popover.Trigger
                    openOnHover
                    delay={150}
                    closeDelay={100}
                    render={<Button type="button" data-disabled="" aria-disabled="true" />}
                  >
                    {t("admin.operations.settings.correction.submit")}
                  </Popover.Trigger>
                  <Popover.Content variant="hint" side="top">
                    <Popover.Description>{correctionDisabledReason}</Popover.Description>
                  </Popover.Content>
                </Popover.Root>
              )}
              {!correctionDisabledReason && (
                <Button type="submit">{t("admin.operations.settings.correction.submit")}</Button>
              )}
              <Button type="button" variant="ghost" onClick={functions.handleCorrectionReset}>
                {t("admin.operations.settings.reset")}
              </Button>
            </div>
          </form>
        )}

        {!!state.correctionDraft && (
          <LocalDraftNotice
            title={t("admin.operations.settings.correction.result.title")}
            description={t("admin.operations.settings.correction.result.description")}
          >
            <dl className={styles.draft}>
              <div className={styles.draftRow}>
                <dt>{t("role.student")}</dt>
                <dd>{state.correctionDraft.studentName}</dd>
              </div>
              <div className={styles.draftRow}>
                <dt>{t("admin.operations.settings.correction.amount")}</dt>
                <dd>
                  {`${t("coins.amount", { count: state.correctionDraft.amount })} ${t("coins.unit", { count: state.correctionDraft.amount })}`}
                </dd>
              </div>
              <div className={styles.draftRow}>
                <dt>{t("admin.operations.settings.correction.explanation")}</dt>
                <dd>{state.correctionDraft.explanation}</dd>
              </div>
            </dl>
          </LocalDraftNotice>
        )}
      </article>

      <article className={styles.card}>
        <header className={styles.cardHeader}>
          <h2 className={styles.cardTitle}>{t("admin.operations.settings.tariffs.title")}</h2>
          <p className={styles.cardDescription}>
            {t("admin.operations.settings.tariffs.description")}
          </p>
        </header>

        {state.reasonsIsPending && <Loader grow />}
        {state.reasonsIsError && (
          <RequestError
            error={queries.reasons.error}
            fallback={t("reasons.error.load")}
            onRetry={functions.handleRetryReasons}
            isRetrying={state.reasonsIsFetching}
          />
        )}

        {!state.reasonsIsPending && !state.reasonsIsError && (
          <>
            {!state.reasons.length && (
              <p className={styles.empty}>{t("admin.operations.settings.tariffs.empty")}</p>
            )}
            {!!state.reasons.length && (
              <form className={styles.form} onSubmit={functions.handleTariffSubmit} noValidate>
                <div className={styles.reasons}>
                  {state.reasons.map((reason) => {
                    const isInvalidTariff = state.invalidTariffReasonKeys.includes(reason.reason)
                    const errorId = `tariff-${encodeURIComponent(reason.reason)}-error`

                    return (
                      <div key={reason.reason} className={styles.reason}>
                        <div className={styles.reasonCopy}>
                          <span className={styles.reasonName}>
                            {t.unsafe(`reason.${reason.reason}`)}
                          </span>
                          <span className={styles.reasonType}>
                            {t.unsafe(`admin.operations.direction.${reason.type}`)}
                          </span>
                        </div>
                        <div className={styles.reasonField}>
                          <Input
                            value={features.tariffForm.values.tariffs[reason.reason] ?? ""}
                            inputMode="decimal"
                            maxLength={TARIFF_INPUT_MAX_LENGTH}
                            placeholder={t("admin.operations.settings.tariffs.placeholder")}
                            aria-label={t("admin.operations.settings.tariffs.input-label", {
                              reason: t.unsafe(`reason.${reason.reason}`),
                            })}
                            aria-invalid={isInvalidTariff}
                            aria-describedby={(isInvalidTariff && errorId) || undefined}
                            onChange={(event) =>
                              features.tariffForm.handleChange("tariffs", {
                                ...features.tariffForm.values.tariffs,
                                [reason.reason]: event.target.value,
                              })
                            }
                          />
                          {isInvalidTariff && (
                            <p id={errorId} className={styles.validation}>
                              {t("admin.operations.settings.tariffs.validation")}
                            </p>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>

                {!!state.configuredTariffCount && (
                  <p className={styles.note}>
                    {t("admin.operations.settings.tariffs.configured", {
                      count: state.configuredTariffCount,
                    })}
                  </p>
                )}

                <div className={styles.actions}>
                  {!!tariffsDisabledReason && (
                    <Popover.Root>
                      <Popover.Trigger
                        openOnHover
                        delay={150}
                        closeDelay={100}
                        render={<Button type="button" data-disabled="" aria-disabled="true" />}
                      >
                        {t("admin.operations.settings.tariffs.submit")}
                      </Popover.Trigger>
                      <Popover.Content variant="hint" side="top">
                        <Popover.Description>{tariffsDisabledReason}</Popover.Description>
                      </Popover.Content>
                    </Popover.Root>
                  )}
                  {!tariffsDisabledReason && (
                    <Button type="submit">{t("admin.operations.settings.tariffs.submit")}</Button>
                  )}
                  <Button type="button" variant="ghost" onClick={functions.handleTariffReset}>
                    {t("admin.operations.settings.reset")}
                  </Button>
                </div>
              </form>
            )}
            <p className={styles.note}>{t("admin.operations.settings.tariffs.note")}</p>
          </>
        )}

        {!!state.tariffDraft && (
          <LocalDraftNotice
            title={t("admin.operations.settings.tariffs.result.title")}
            description={t("admin.operations.settings.tariffs.result.description", {
              count: state.tariffDraft.reasonCount,
            })}
          />
        )}
      </article>
    </Page.Root>
  )
}

export const Route = createFileRoute("/_authorized/_admin/admin/operations/settings/")({
  loader: async () => {
    await Promise.all([
      queryClient.query(getAllStudentsStudentGetQueryOptions()).catch(() => {}),
      queryClient
        .query(getBalanceChangeReasonsExtBalanceBalanceChangeReasonsGetQueryOptions())
        .catch(() => {}),
    ])
  },
  component: LocalSettingsPage,
})
