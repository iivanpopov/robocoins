import { useTranslate } from '@kanjou/react'
import { Navigate } from '@tanstack/react-router'

import { Button, Field, InputGroup, Typography } from '#/components/ui'
import { useBoolean } from '#/hooks'
import { AuthLayout } from '#/routes/_auth/-components'

import { RegisterStep } from '../../../-constants'
import { useStepSuccess } from './hooks'

import styles from './step-success.module.css'

export const StepSuccess = () => {
  const { state, mutations, functions } = useStepSuccess()
  const [isRevealed, toggleRevealed] = useBoolean()
  const t = useTranslate()

  const passwordLabel = (isRevealed && t('field.password.hide')) || t('field.password.show')
  const passwordType = (isRevealed && 'text') || 'password'

  if (!state.accessCode) {
    return <Navigate to="/register" search={{ step: RegisterStep.Name }} replace />
  }

  return (
    <AuthLayout.Root className={styles.root}>
      <AuthLayout.Top>
        <header className={styles.header}>
          <AuthLayout.Title className={styles.title}>{t('step.success.title')}</AuthLayout.Title>
          <Typography variant="caption">{t('step.success.description')}</Typography>
        </header>
        <Field.Root>
          <Field.Label htmlFor="access-code">{t('field.password.caption')}</Field.Label>
          <InputGroup.Root size="lg">
            <InputGroup.Addon aria-hidden="true">
              <span className="i-ph:lock-simple-bold" />
            </InputGroup.Addon>
            <InputGroup.Input
              id="access-code"
              type={passwordType}
              readOnly
              value={state.accessCode}
              aria-describedby="access-code-hint"
            />
            <InputGroup.Addon align="inline-end">
              <InputGroup.Button
                size="lg"
                aria-label={passwordLabel}
                aria-pressed={isRevealed}
                aria-controls="access-code"
                onClick={() => toggleRevealed()}
              >
                {isRevealed && <span className="i-ph:eye-slash-bold" aria-hidden="true" />}
                {!isRevealed && <span className="i-ph:eye-bold" aria-hidden="true" />}
              </InputGroup.Button>
            </InputGroup.Addon>
          </InputGroup.Root>
          <Field.Description id="access-code-hint">
            {t('step.success.password-hint')}
          </Field.Description>
        </Field.Root>
      </AuthLayout.Top>
      <AuthLayout.Bottom>
        <Button
          size="lg"
          type="button"
          disabled={mutations.login.isPending}
          onClick={functions.handleProfile}
        >
          {t('step.success.profile')}
        </Button>
      </AuthLayout.Bottom>
    </AuthLayout.Root>
  )
}
