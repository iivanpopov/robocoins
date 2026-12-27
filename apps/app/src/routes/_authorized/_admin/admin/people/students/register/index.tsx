import { useTranslate } from "@kanjou/react"
import { Button, ChipGroup, Field, IconButton, Input, Loader, Popover } from "@robocoins/ui"
import { createFileRoute, Link } from "@tanstack/react-router"

import ArrowLeftBoldIcon from "~icons/solar/arrow-left-linear"
import CheckBoldIcon from "~icons/solar/check-bold"
import CheckCircleBoldIcon from "~icons/solar/check-circle-bold"
import CopyBoldIcon from "~icons/solar/copy-bold"

import { getCoursesCourseGetQueryOptions } from "#/api/hooks/useGetCoursesCourseGet"
import { AvatarPicker } from "#/routes/-components/avatar-picker"
import { LearningCard } from "#/routes/-components/learning-card"
import { Page } from "#/routes/-components/page"
import { RequestError } from "#/routes/-components/request-error"
import { ThemedChip } from "#/routes/-components/themed-chip"
import { formatGroupSchedule } from "#/routes/-lib/parse-group-schedule"
import { queryClient } from "#/routes/-lib/query"

import { focusResultHeading } from "../../../-lib/focus-result-heading"
import { useRegisterStudentPage } from "./-hooks/use-register-student-page"

import styles from "./index.module.css"

const RegisterStudentPage = () => {
  const { state, queries, mutations, functions, features } = useRegisterStudentPage()

  const t = useTranslate()

  return (
    <Page.Root>
      <Page.Header align="end" position="center">
        <IconButton onClick={functions.handleBack} title={t("students.profile.back")}>
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading>
          <Page.Title>{t("students.register.title")}</Page.Title>
        </Page.Heading>
      </Page.Header>

      {!!state.created && (
        <article className={styles.success}>
          <CheckCircleBoldIcon className={styles.successIcon} />
          <h2 ref={focusResultHeading} tabIndex={-1} className={styles.successTitle}>
            {t("students.register.success.title")}
          </h2>
          <p className={styles.successDescription}>
            {t("students.register.success.description", { name: state.created.name })}
          </p>
          <div className={styles.codeBlock}>
            <span className={styles.codeLabel}>{t("access.code.label")}</span>
            <span className={styles.code}>{state.created.accessCode}</span>
          </div>
          <Button
            variant="contain"
            className={styles.copyButton}
            onClick={features.clipboard.functions.handleCopy}
          >
            {features.clipboard.state.isCopied && <CheckBoldIcon />}
            {!features.clipboard.state.isCopied && <CopyBoldIcon />}
            {t("students.register.success.copy")}
          </Button>
          <p
            role="status"
            aria-live="polite"
            className={styles.copyStatus}
            data-tone={(features.clipboard.state.isCopyError && "error") || undefined}
          >
            {features.clipboard.state.isCopied && t("access.code.copied")}
            {features.clipboard.state.isCopyError && t("students.register.success.copy-error")}
          </p>
          <div className={styles.successActions}>
            <Link
              to="/admin/people/students/$studentId"
              params={{ studentId: state.created.id }}
              className={styles.primaryLink}
            >
              {t("profile.open")}
            </Link>
            <Link to="/admin/people/students" className={styles.secondaryLink}>
              {t("students.register.success.list")}
            </Link>
          </div>
        </article>
      )}

      {!state.created && (
        <form className={styles.form} onSubmit={functions.handleSubmit} noValidate>
          <section className={styles.section}>
            <Field.Root data-invalid={!!features.form.errors.name || undefined}>
              <Field.Label htmlFor="student-register-name">
                {t("students.register.name.label")}
              </Field.Label>
              <Input
                id="student-register-name"
                placeholder={t("students.register.name.placeholder")}
                autoComplete="name"
                maxLength={200}
                value={features.form.values.name}
                onChange={(event) => features.form.handleChange("name", event.currentTarget.value)}
                aria-invalid={!!features.form.errors.name}
              />
              {!!features.form.errors.name && (
                <Field.Error>{t("students.register.name.error")}</Field.Error>
              )}
            </Field.Root>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t("field.avatar.label")}</h2>
            <AvatarPicker
              value={features.form.values.avatar}
              onChange={(avatar) => features.form.handleChange("avatar", avatar)}
              name={state.studentName}
              isDisabled={mutations.create.isPending}
            />
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t("groups.title")}</h2>
            <p className={styles.sectionDescription}>{t("students.register.groups.description")}</p>
            {state.isGroupsPending && <Loader grow />}
            {state.isGroupsError && (
              <RequestError
                error={queries.courses.error}
                fallback={t("groups.error.load")}
                onRetry={functions.handleRetryGroups}
                isRetrying={state.isGroupsRetrying}
              />
            )}
            {state.isGroupsEmpty && (
              <p className={styles.empty}>{t("students.register.groups.empty")}</p>
            )}
            {!state.isGroupsPending && !state.isGroupsError && !!state.groups.length && (
              <>
                <div className={styles.filters}>
                  <div className={styles.filterGroup}>
                    <span className={styles.filterLabel}>{t("categories.label")}</span>
                    <ChipGroup.Root aria-label={t("categories.label")}>
                      <ChipGroup.Item
                        type="button"
                        selected={state.categoryFilter === "all"}
                        onClick={() => functions.handleCategoryChange("all")}
                      >
                        {t("filters.all-catalog-categories")}
                      </ChipGroup.Item>
                      {state.categories.map((category) => (
                        <ThemedChip
                          key={category}
                          type="category"
                          value={category}
                          selected={state.categoryFilter === category}
                          onClick={() => functions.handleCategoryChange(category)}
                        >
                          {t("course.category", { category })}
                        </ThemedChip>
                      ))}
                    </ChipGroup.Root>
                  </div>
                  <div className={styles.filterGroup}>
                    <span className={styles.filterLabel}>{t("courses.title")}</span>
                    <ChipGroup.Root aria-label={t("courses.title")}>
                      {state.courses.map((course) => (
                        <ThemedChip
                          key={course.id}
                          type="course"
                          category={course.category}
                          selected={state.courseFilter === course.id}
                          onClick={() => functions.handleCourseFilterChange(course.id)}
                        >
                          {course.name}
                        </ThemedChip>
                      ))}
                    </ChipGroup.Root>
                  </div>
                </div>
                <div className={styles.groups} role="group" aria-label={t("groups.title")}>
                  {state.filteredGroups.map((group) => {
                    const isSelected = features.form.values.groupIds.includes(group.id)

                    return (
                      <LearningCard.Root key={group.id}>
                        <LearningCard.Row
                          render={
                            <button
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => functions.handleGroupToggle(group.id)}
                            />
                          }
                        >
                          <LearningCard.Icon category={group.category} />
                          <LearningCard.Content>
                            <LearningCard.Title>{group.courseName}</LearningCard.Title>
                            <LearningCard.Description>
                              {formatGroupSchedule(group.name, t)}
                            </LearningCard.Description>
                          </LearningCard.Content>
                          <LearningCard.Indicator kind="select" />
                        </LearningCard.Row>
                      </LearningCard.Root>
                    )
                  })}
                </div>
                {!!features.form.errors.groupIds && (
                  <p className={styles.validation}>{t("students.register.groups.validation")}</p>
                )}
              </>
            )}
          </section>

          {mutations.create.isError && (
            <RequestError
              error={mutations.create.error}
              fallback={t("students.register.error")}
              onRetry={functions.handleRetrySubmit}
              isRetrying={mutations.create.isPending}
            />
          )}

          {!mutations.create.isPending && !state.isGroupsPending && !state.groups.length && (
            <Popover.Root>
              <Popover.Trigger
                openOnHover
                delay={150}
                closeDelay={100}
                render={
                  <Button
                    type="button"
                    variant="contain"
                    className={styles.submit}
                    data-disabled=""
                    aria-disabled="true"
                  />
                }
              >
                {t("action.register")}
              </Popover.Trigger>
              <Popover.Content variant="hint" side="top">
                <Popover.Description>{t("groups.empty")}</Popover.Description>
              </Popover.Content>
            </Popover.Root>
          )}
          {(mutations.create.isPending || state.isGroupsPending || !!state.groups.length) && (
            <Button
              type="submit"
              variant="contain"
              className={styles.submit}
              disabled={state.isGroupsPending || state.isGroupsError || mutations.create.isPending}
              aria-busy={mutations.create.isPending}
            >
              {mutations.create.isPending && <Loader />}
              {t("action.register")}
            </Button>
          )}
        </form>
      )}
    </Page.Root>
  )
}

export const Route = createFileRoute("/_authorized/_admin/admin/people/students/register/")({
  loader: async () => {
    await queryClient.query(getCoursesCourseGetQueryOptions()).catch(() => {})
  },
  component: RegisterStudentPage,
})
