import { useTranslate } from "@kanjou/react"
import { Button, Field, IconButton, Input, Loader, Popover } from "@robocoins/ui"
import { createFileRoute, Link, useParams } from "@tanstack/react-router"

import ArrowLeftBoldIcon from "~icons/solar/arrow-left-linear"

import { AvatarPicker } from "#/routes/-components/avatar-picker"
import { Page } from "#/routes/-components/page"
import { RequestError } from "#/routes/-components/request-error"
import { UserAvatar } from "#/routes/-components/user-avatar"
import { isNotFoundError } from "#/routes/-lib/request-error"

import { parseStudentIdParams } from "../-lib/parse-student-id-params"
import { useStudentEditPage } from "./-hooks/use-student-edit-page"

import styles from "./index.module.css"

const StudentEditRoute = () => {
  const params = useParams({
    from: "/_authorized/_admin/admin/people/students/$studentId/edit/",
  })

  return <StudentEditPage key={params.studentId} />
}

export const Route = createFileRoute("/_authorized/_admin/admin/people/students/$studentId/edit/")({
  params: { parse: (params) => parseStudentIdParams(params) },
  component: StudentEditRoute,
})

const StudentEditPage = () => {
  const { state, queries, mutations, functions, features } = useStudentEditPage()

  const t = useTranslate()

  const studentErrorMessage = isNotFoundError(queries.student.error)
    ? t("students.not-found")
    : undefined
  const nicknameErrorMessage = isNotFoundError(mutations.nickname.error)
    ? t("students.not-found")
    : undefined
  const avatarErrorMessage = isNotFoundError(mutations.avatar.error)
    ? t("students.not-found")
    : undefined

  const nicknameDescription =
    [
      state.isNicknameUnchanged && "student-edit-nickname-hint",
      features.nicknameForm.errors.nickname && "student-edit-nickname-error",
    ]
      .filter(Boolean)
      .join(" ") || undefined

  return (
    <Page.Root>
      <Page.Header>
        <IconButton
          nativeButton={false}
          render={
            <Link to="/admin/people/students/$studentId" params={{ studentId: state.studentId }} />
          }
          title={t("navigation.profile")}
        >
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading>
          <Page.Title>{t("students.edit.title")}</Page.Title>
          <Page.Description>{t("students.edit.description")}</Page.Description>
        </Page.Heading>
      </Page.Header>
      {state.isPending && <Loader grow />}
      {!state.isPending && state.isError && !state.student && (
        <RequestError
          error={queries.student.error}
          fallback={t("students.profile.error")}
          message={studentErrorMessage}
          onRetry={functions.handleRetry}
          isRetrying={state.isFetching}
        />
      )}

      {!!state.student && (
        <>
          <article className={styles.card}>
            <div className={styles.identity}>
              <UserAvatar
                name={state.student.name}
                avatar={state.student.avatar}
                avatarRing={state.student.avatar_ring}
                size="lg"
                className={styles.avatar}
              />
              <div className={styles.identityCopy}>
                <span className={styles.name}>{state.student.name}</span>
                <span className={styles.hint}>{t("students.edit.nickname.description")}</span>
              </div>
            </div>
          </article>

          <section className={styles.card}>
            <h2 className={styles.sectionTitle}>{t("field.nickname.label")}</h2>
            <form className={styles.form} onSubmit={functions.handleSubmitNickname} noValidate>
              <Field.Root>
                <Field.Label htmlFor="student-edit-nickname">
                  {t("field.student-nickname.placeholder")}
                </Field.Label>
                <Input
                  id="student-edit-nickname"
                  name="nickname"
                  value={features.nicknameForm.values.nickname}
                  maxLength={200}
                  autoComplete="off"
                  placeholder={t("field.student-nickname.placeholder")}
                  aria-invalid={!!features.nicknameForm.errors.nickname}
                  aria-describedby={nicknameDescription}
                  onChange={(event) =>
                    features.nicknameForm.handleChange("nickname", event.target.value)
                  }
                  onBlur={() => features.nicknameForm.handleBlur("nickname")}
                />
                {!!features.nicknameForm.errors.nickname && (
                  <Field.Error id="student-edit-nickname-error">
                    {t("students.edit.nickname.error")}
                  </Field.Error>
                )}
                {state.isNicknameUnchanged && (
                  <Field.Description id="student-edit-nickname-hint">
                    {t("students.edit.nickname.same")}
                  </Field.Description>
                )}
              </Field.Root>

              {mutations.nickname.isError && (
                <RequestError
                  error={mutations.nickname.error}
                  fallback={t("students.edit.nickname.save-error")}
                  message={nicknameErrorMessage}
                  onRetry={functions.handleRetryNickname}
                  isRetrying={mutations.nickname.isPending}
                />
              )}
              {mutations.nickname.isSuccess && (
                <p role="status" className={styles.status}>
                  {t("students.edit.nickname.saved")}
                </p>
              )}

              <div className={styles.actions}>
                {!mutations.nickname.isPending && !state.canSaveNickname && (
                  <Popover.Root>
                    <Popover.Trigger
                      openOnHover
                      delay={150}
                      closeDelay={100}
                      render={<Button type="button" data-disabled="" aria-disabled="true" />}
                    >
                      {t("action.save-nickname")}
                    </Popover.Trigger>
                    <Popover.Content variant="hint" side="top">
                      <Popover.Description>{t("students.edit.nickname.same")}</Popover.Description>
                    </Popover.Content>
                  </Popover.Root>
                )}
                {(mutations.nickname.isPending || state.canSaveNickname) && (
                  <Button
                    type="submit"
                    disabled={mutations.nickname.isPending}
                    aria-busy={mutations.nickname.isPending}
                  >
                    {mutations.nickname.isPending && <Loader />}
                    {t("action.save-nickname")}
                  </Button>
                )}
              </div>
            </form>
          </section>

          <section className={styles.card}>
            <h2 className={styles.sectionTitle}>{t("field.avatar.label")}</h2>
            <p className={styles.note}>{t("students.edit.avatar.description")}</p>
            <form className={styles.form} onSubmit={functions.handleSubmitAvatar} noValidate>
              <AvatarPicker
                value={features.avatarForm.values.avatar}
                onChange={(avatar) => features.avatarForm.handleChange("avatar", avatar)}
                name={state.student?.name ?? ""}
                isDisabled={mutations.avatar.isPending}
              />

              {mutations.avatar.isError && (
                <RequestError
                  error={mutations.avatar.error}
                  fallback={t("students.edit.avatar.save-error")}
                  message={avatarErrorMessage}
                  onRetry={functions.handleRetryAvatar}
                  isRetrying={mutations.avatar.isPending}
                />
              )}
              {mutations.avatar.isSuccess && (
                <p role="status" className={styles.status}>
                  {t("students.edit.avatar.saved")}
                </p>
              )}

              <div className={styles.actions}>
                {!mutations.avatar.isPending && state.isAvatarUnchanged && (
                  <Popover.Root>
                    <Popover.Trigger
                      openOnHover
                      delay={150}
                      closeDelay={100}
                      render={<Button type="button" data-disabled="" aria-disabled="true" />}
                    >
                      {t("action.save-avatar")}
                    </Popover.Trigger>
                    <Popover.Content variant="hint" side="top">
                      <Popover.Description>{t("students.edit.avatar.same")}</Popover.Description>
                    </Popover.Content>
                  </Popover.Root>
                )}
                {(mutations.avatar.isPending || !state.isAvatarUnchanged) && (
                  <Button
                    type="submit"
                    disabled={mutations.avatar.isPending}
                    aria-busy={mutations.avatar.isPending}
                  >
                    {mutations.avatar.isPending && <Loader />}
                    {t("action.save-avatar")}
                  </Button>
                )}
              </div>
            </form>
          </section>
        </>
      )}
    </Page.Root>
  )
}
