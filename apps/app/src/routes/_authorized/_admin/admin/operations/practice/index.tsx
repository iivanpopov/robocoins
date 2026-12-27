import { useTranslate } from "@kanjou/react"
import {
  AlertDialog,
  Button,
  Combobox,
  IconButton,
  InputGroup,
  Loader,
  Popover,
} from "@robocoins/ui"
import { createFileRoute, Link, useSearch } from "@tanstack/react-router"

import ArrowLeftBoldIcon from "~icons/solar/arrow-left-linear"
import WarningCircleBoldIcon from "~icons/solar/danger-circle-bold"
import MagnifyingGlassBoldIcon from "~icons/solar/rounded-magnifer-bold"
import UsersThreeBoldIcon from "~icons/solar/users-group-rounded-bold"

import { Page } from "#/routes/-components/page"
import { RequestError } from "#/routes/-components/request-error"

import { getOperationError } from "../-lib/get-operation-error"
import { GROUP_FILTER_ALL } from "../../-constants"
import { PracticeGroupOption } from "./-components/practice-group-option"
import { PracticeResult } from "./-components/practice-result"
import { usePracticePage } from "./-hooks/use-practice-page"
import { PracticeSearchSchema } from "./-schemas"

import styles from "./index.module.css"

const PracticePage = () => {
  const search = useSearch({
    from: "/_authorized/_admin/admin/operations/practice/",
  })

  return <PracticeContent key={search.groupId ?? "none"} />
}

export const Route = createFileRoute("/_authorized/_admin/admin/operations/practice/")({
  validateSearch: PracticeSearchSchema,
  component: PracticePage,
})

const PracticeContent = () => {
  const { state, queries, mutations, functions } = usePracticePage()

  const t = useTranslate()

  const awardError = mutations.award.isError ? getOperationError(mutations.award.error, "") : ""
  const awardErrorMessage = awardError ? t.unsafe(awardError) : undefined

  let awardDisabledReason: string | undefined
  if (!state.isAwarding && state.unknownResult) {
    awardDisabledReason = t("admin.operations.result.unknown-blocked")
  } else if (
    !state.isAwarding &&
    !state.groupIsPending &&
    !state.groupIsError &&
    !state.groupStudentsCount
  ) {
    awardDisabledReason = t("student.group-empty")
  }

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
          <Page.Title>{t("group.practice.title")}</Page.Title>
          <Page.Description>{t("admin.operations.practice.description")}</Page.Description>
        </Page.Heading>
      </Page.Header>

      <article className={styles.card}>
        <header className={styles.cardHeader}>
          <h2 className={styles.cardTitle}>{t("groups.select.placeholder")}</h2>
          <p className={styles.cardDescription}>
            {t("admin.operations.practice.select-description")}
          </p>
        </header>

        {state.coursesIsPending && <Loader grow />}
        {state.coursesIsError && (
          <RequestError
            error={queries.courses.error}
            fallback={t("courses.error.load")}
            onRetry={functions.handleRetryCourses}
            isRetrying={state.coursesIsFetching}
          />
        )}

        {!state.coursesIsPending && !state.coursesIsError && (
          <>
            <div className={styles.controls}>
              <InputGroup.Root>
                <InputGroup.Addon aria-hidden="true">
                  <MagnifyingGlassBoldIcon />
                </InputGroup.Addon>
                <InputGroup.Input
                  type="search"
                  value={state.query}
                  onChange={(event) => functions.handleQueryChange(event.target.value)}
                  placeholder={t("admin.operations.practice.search-placeholder")}
                  aria-label={t("groups.search.label")}
                  autoComplete="off"
                />
              </InputGroup.Root>
              <Combobox.Root
                items={state.courses}
                value={state.selectedCourse}
                onValueChange={(course) =>
                  functions.handleCourseFilterChange(course ? String(course.id) : GROUP_FILTER_ALL)
                }
                itemToStringLabel={(course) => course.name}
                isItemEqualToValue={(course, value) => course.id === value.id}
              >
                <Combobox.Input
                  placeholder={t("filters.all-courses")}
                  aria-label={t("filters.course")}
                  showClear={!!state.selectedCourse}
                />
                <Combobox.Content>
                  <Combobox.List>
                    {(course: (typeof state.courses)[number]) => (
                      <Combobox.Item key={course.id} value={course}>
                        {course.name}
                      </Combobox.Item>
                    )}
                  </Combobox.List>
                </Combobox.Content>
              </Combobox.Root>
            </div>

            {state.groupsIsPending && <Loader grow />}
            {state.groupsIsError && (
              <RequestError
                error={state.groupsError}
                fallback={t("groups.error.load")}
                onRetry={functions.handleRetryGroups}
                isRetrying={state.groupsIsFetching}
              />
            )}

            {!state.groupsIsPending && !state.groupsIsError && (
              <>
                {!state.totalGroupCount && (
                  <div className={styles.empty}>
                    <UsersThreeBoldIcon />
                    <p>{t("groups.empty")}</p>
                    <Button nativeButton={false} render={<Link to="/admin" />}>
                      {t("navigation.groups")}
                    </Button>
                  </div>
                )}
                {!!state.totalGroupCount && !state.groups.length && (
                  <p className={styles.empty}>{t("groups.empty-filtered")}</p>
                )}
                {!!state.groups.length && (
                  <div
                    className={styles.groups}
                    role="group"
                    aria-label={t("groups.select.placeholder")}
                  >
                    {state.groups.map((group) => (
                      <PracticeGroupOption
                        key={group.id}
                        group={group}
                        isSelected={state.selectedGroupId === group.id}
                        isDisabled={state.isAwarding || state.unknownResult}
                        onSelect={functions.handleSelectGroup}
                      />
                    ))}
                  </div>
                )}
                {state.selectedGroupMissing && (
                  <div className={styles.warning} role="alert">
                    <p>{t("admin.operations.practice.group-missing")}</p>
                    <Button variant="ghost" onClick={functions.handleClearGroup}>
                      {t("admin.operations.practice.clear-selection")}
                    </Button>
                  </div>
                )}
              </>
            )}
          </>
        )}

        {!!state.selectedGroup && (
          <section className={styles.selected}>
            <div className={styles.selectedHeading}>
              <h3 className={styles.selectedTitle}>{state.selectedGroup.name}</h3>
              <p className={styles.selectedCourse}>{state.selectedGroup.courseName}</p>
            </div>
            {state.groupIsPending && <Loader grow />}
            {state.groupIsError && (
              <RequestError
                error={queries.group.error}
                fallback={t("admin.operations.practice.group-error")}
                onRetry={functions.handleRetryGroup}
                isRetrying={state.groupIsFetching}
              />
            )}
            {!state.groupIsPending && !state.groupIsError && (
              <p className={styles.selectedCount}>
                {t("group.students-count", { count: state.groupStudentsCount })}
              </p>
            )}
            {!!awardDisabledReason && (
              <Popover.Root>
                <Popover.Trigger
                  openOnHover
                  delay={150}
                  closeDelay={100}
                  render={
                    <Button
                      type="button"
                      className={styles.submit}
                      data-disabled=""
                      aria-disabled="true"
                    />
                  }
                >
                  {t("admin.operations.practice.submit")}
                </Popover.Trigger>
                <Popover.Content variant="hint" side="top">
                  <Popover.Description>{awardDisabledReason}</Popover.Description>
                </Popover.Content>
              </Popover.Root>
            )}
            {!awardDisabledReason && (
              <Button
                className={styles.submit}
                disabled={!state.canAward}
                aria-busy={state.isAwarding}
                onClick={functions.handleRequestAward}
              >
                {state.isAwarding && <Loader />}
                {t("admin.operations.practice.submit")}
              </Button>
            )}
            <p className={styles.note}>{t("admin.operations.practice.note")}</p>
          </section>
        )}

        {mutations.award.isError && !state.unknownResult && (
          <RequestError
            error={mutations.award.error}
            fallback={t("admin.operations.practice.error")}
            message={awardErrorMessage}
          />
        )}

        {state.unknownResult && (
          <section className={styles.unknown} role="alert">
            <span aria-hidden="true" className={styles.unknownIcon}>
              <WarningCircleBoldIcon />
            </span>
            <div className={styles.unknownDetails}>
              <h2 className={styles.unknownTitle}>{t("admin.balance.unknown.title")}</h2>
              <p className={styles.unknownDescription}>
                {t("admin.operations.practice.unknown-description")}
              </p>
              {state.unknownHistoryChecked && (
                <p className={styles.unknownSuccess}>{t("admin.balance.unknown.checked")}</p>
              )}
              {state.unknownReadError && (
                <p className={styles.unknownError} role="status">
                  {t("admin.operations.practice.unknown-verify-error")}
                </p>
              )}
            </div>
            {!state.unknownHistoryChecked && (
              <Button
                variant="ghost"
                onClick={functions.handleVerifyUnknown}
                disabled={state.isVerifyingUnknown}
                aria-busy={state.isVerifyingUnknown}
              >
                {state.isVerifyingUnknown && <Loader />}
                {t("admin.balance.unknown.verify")}
              </Button>
            )}
            {state.unknownHistoryChecked && (
              <Button variant="ghost" onClick={functions.handleAcknowledgeUnknown}>
                {t("balance.acknowledge")}
              </Button>
            )}
          </section>
        )}
      </article>

      {!!state.awardResult && (
        <article className={styles.card}>
          <PracticeResult
            result={state.awardResult}
            studentNames={state.groupStudentNames}
            groupStudentsCount={state.groupStudentsCount}
            hasRefreshError={state.refreshError}
            isRefreshing={state.isRefreshing}
            onReset={functions.handleResetAward}
            onRefreshData={functions.handleRefreshData}
          />
        </article>
      )}

      <AlertDialog.Root open={state.isConfirmOpen} onOpenChange={functions.handleConfirmOpenChange}>
        <AlertDialog.Content>
          <AlertDialog.Header>
            <AlertDialog.Title>{t("admin.operations.practice.confirm.title")}</AlertDialog.Title>
            {!!state.selectedGroup && (
              <AlertDialog.Description>
                {t("admin.operations.practice.confirm.description", {
                  group: state.selectedGroup.name,
                  count: state.groupStudentsCount,
                })}
              </AlertDialog.Description>
            )}
          </AlertDialog.Header>
          <AlertDialog.Footer>
            <AlertDialog.Cancel disabled={state.isAwarding}>
              {t("action.cancel")}
            </AlertDialog.Cancel>
            <AlertDialog.Action
              onClick={functions.handleConfirmAward}
              disabled={state.isAwarding}
              aria-busy={state.isAwarding}
            >
              {state.isAwarding && <Loader />}
              {t("action.award")}
            </AlertDialog.Action>
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </Page.Root>
  )
}
