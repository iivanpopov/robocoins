import { useTranslate } from '@kanjou/react'
import { createFileRoute } from '@tanstack/react-router'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'

import { Button, Field, IconButton, Input, Loader } from '#/components/ui'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'
import { isForbiddenError } from '#/routes/-lib/request-error'

import { TeacherRegistrationResult } from '../-components/teacher-registration-result'
import { useTeacherRegistrationPage } from '../-hooks/use-teacher-registration-page'

import styles from './index.module.css'

const TeacherRegistrationPage = () => {
  const { state, mutations, functions, features } = useTeacherRegistrationPage()

  const t = useTranslate()

  const errorMessage = isForbiddenError(mutations.register.error)
    ? t('admin.teachers.error.forbidden')
    : undefined

  if (state.result) {
    return (
      <TeacherRegistrationResult
        result={state.result}
        isCopied={state.isCopied}
        onCopy={functions.handleCopyCode}
        onRegisterAnother={functions.handleRegisterAnother}
      />
    )
  }

  return (
    <Page.Root className={styles.page}>
      <Page.Header align="end" className={styles.header}>
        <IconButton
          onClick={functions.handleBack}
          title={t('admin.teachers.profile.back')}
          aria-label={t('admin.teachers.profile.back')}
          disabled={mutations.register.isPending}
        >
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading>
          <Page.Title>{t('admin.teachers.register.title')}</Page.Title>
        </Page.Heading>
      </Page.Header>

      <form className={styles.form} onSubmit={functions.handleSubmit}>
        <Field>
          <Field.Label htmlFor="teacher-registration-name">{t('teachers.name')}</Field.Label>
          <Input
            id="teacher-registration-name"
            name="name"
            value={features.form.values.name}
            maxLength={200}
            autoComplete="off"
            placeholder={t('field.full-name.placeholder')}
            aria-invalid={!!features.form.errors.name}
            onBlur={() => features.form.handleBlur('name')}
            onChange={(event) => features.form.handleChange('name', event.target.value)}
          />
          {!!features.form.errors.name && (
            <Field.Error>{t('admin.teachers.register.name.error')}</Field.Error>
          )}
        </Field>

        {mutations.register.isError && (
          <RequestError
            error={mutations.register.error}
            fallback={t('admin.teachers.register.error')}
            message={errorMessage}
          />
        )}

        <Button
          type="submit"
          disabled={mutations.register.isPending}
          aria-busy={mutations.register.isPending}
        >
          {mutations.register.isPending && <Loader />}
          {t('action.register')}
        </Button>
      </form>
    </Page.Root>
  )
}

export const Route = createFileRoute(
  '/_authorized/_navigation/_admin/admin/people/teachers/register/',
)({
  component: TeacherRegistrationPage,
})
