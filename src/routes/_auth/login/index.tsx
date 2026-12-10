import { useTranslate } from '@kanjou/react'
import { createFileRoute } from '@tanstack/react-router'
import type { CSSProperties } from 'react'

import { Button, Field, InputGroup, Loader } from '#/components/ui'
import { cn } from '#/lib/cn'
import { validateGoogleLoginSearch } from '#/routes/-lib/google-oauth-notice'

import { AuthLayout } from '../-components/auth-layout'
import { useLoginPage } from './-hooks/use-login-page'

import styles from './index.module.css'

const RouteComponent = () => {
  const { state, mutations, functions, features } = useLoginPage()

  const t = useTranslate()

  return (
    <AuthLayout.Form
      method="post"
      className={styles.form}
      style={{ '--keyboard-inset': `${state.keyboardInset}px` } as CSSProperties}
      onSubmit={functions.handleSubmit}
    >
      <AuthLayout.Root className={styles.layout}>
        <AuthLayout.Top>
          <span aria-hidden="true" className={cn('i-ph:coin-bold', styles.coin)} />
          <AuthLayout.Title className={styles.title}>{t('action.login.title')}</AuthLayout.Title>
          <Field.Root>
            <Field.Label htmlFor="password">{t('field.password.caption')}</Field.Label>
            <InputGroup.Root size="lg">
              <InputGroup.Addon aria-hidden="true">
                <span className="i-ph:lock-simple-bold" />
              </InputGroup.Addon>
              <InputGroup.Input
                id="password"
                name="password"
                autoComplete="current-password"
                type={state.passwordType}
                value={features.form.values.password}
                onChange={(event) => features.form.handleChange('password', event.target.value)}
                onBlur={() => features.form.handleBlur('password')}
                aria-invalid={state.hasPasswordError}
                aria-describedby={
                  (state.hasPasswordError && 'password-error password-hint') || 'password-hint'
                }
              />
              <InputGroup.Addon align="inline-end">
                <InputGroup.Button
                  size="lg"
                  onClick={functions.handleTogglePassword}
                  aria-label={t('field.password.show')}
                  aria-pressed={state.isPasswordVisible}
                  aria-controls="password"
                >
                  {!state.isPasswordVisible && (
                    <span className="i-ph:eye-bold" aria-hidden="true" />
                  )}
                  {state.isPasswordVisible && (
                    <span className="i-ph:eye-slash-bold" aria-hidden="true" />
                  )}
                </InputGroup.Button>
              </InputGroup.Addon>
            </InputGroup.Root>
            {state.hasPasswordError && (
              <Field.Error id="password-error">
                <span aria-hidden="true" className="i-ph:warning-circle-bold" />
                {mutations.login.isError && t('error.incorrect-password')}
                {!mutations.login.isError && t('error.password-length')}
              </Field.Error>
            )}
            <Field.Description id="password-hint">
              {t('action.login.description')}
            </Field.Description>
          </Field.Root>
          <Button
            size="lg"
            type="submit"
            className={styles.submit}
            disabled={state.isSignInDisabled}
            aria-busy={mutations.login.isPending}
            aria-label={t('action.enter.title')}
          >
            {mutations.login.isPending && <Loader />}
            {!mutations.login.isPending && t('action.enter.title')}
          </Button>
          <p className={styles.separator}>{t('auth.login.or')}</p>
          <Button
            size="lg"
            type="button"
            data-variant="light"
            disabled={state.isSignInDisabled}
            onClick={functions.handleGoogleLogin}
            aria-busy={mutations.google.isPending}
          >
            <span aria-hidden="true" className={cn('i-logos:google-icon', styles.googleIcon)} />
            {t('auth.google.button')}
          </Button>
          {state.googleNotice === 'not_linked' && (
            <AuthLayout.Error className={styles.googleError}>
              {t('auth.google.not-linked')}
            </AuthLayout.Error>
          )}
          {state.googleNotice === 'session_expired' && (
            <AuthLayout.Error className={styles.googleError}>
              {t('auth.google.session-expired')}
            </AuthLayout.Error>
          )}
          {(state.googleNotice === 'error' || mutations.google.isError) && (
            <AuthLayout.Error className={styles.googleError}>
              {t('auth.google.error')}
            </AuthLayout.Error>
          )}
          <AuthLayout.Footer>
            {t.rich('caption.has-no-account', { to: '/register' })}
          </AuthLayout.Footer>
        </AuthLayout.Top>
      </AuthLayout.Root>
    </AuthLayout.Form>
  )
}

export const Route = createFileRoute('/_auth/login/')({
  validateSearch: validateGoogleLoginSearch,
  component: RouteComponent,
})
