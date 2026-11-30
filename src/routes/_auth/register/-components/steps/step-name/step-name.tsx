import { useTranslate } from '@kanjou/react'

import { Button, Field, InputGroup, Loader } from '#/components/ui'
import { AuthLayout } from '#/routes/_auth/-components'

import { RegisterStepHeader } from '../../register-step-header'
import { useStepName } from './hooks'

const NAME_FIELDS = [
  {
    name: 'givenName',
    id: 'given-name',
    label: 'field.first-name.label',
    error: 'error.first-name-required',
  },
  {
    name: 'familyName',
    id: 'family-name',
    label: 'field.last-name.label',
    error: 'error.last-name-required',
  },
] as const

export function StepName() {
  const { functions, features } = useStepName()

  const t = useTranslate()

  return (
    <AuthLayout.Form method="post" noValidate onSubmit={functions.handleSubmit}>
      <AuthLayout.Root>
        <AuthLayout.Top>
          <RegisterStepHeader step={1} title={t('step.name.title')} />
          <Field.Root>
            <Field.Group>
              {NAME_FIELDS.map((field) => {
                const value = features.nameField.value[field.name]
                const hasError = features.nameField.touched && !value.trim()
                const errorId = `${field.id}-error`

                return (
                  <Field.Root key={field.id}>
                    <Field.Label htmlFor={field.id}>{t(field.label)}</Field.Label>
                    <InputGroup.Root size="lg">
                      <InputGroup.Input
                        id={field.id}
                        name={field.id}
                        autoComplete={field.id}
                        value={value}
                        onChange={(event) =>
                          functions.handleNameChange(field.name, event.currentTarget.value)
                        }
                        required
                        aria-invalid={hasError}
                        aria-describedby={(hasError && `${errorId} name-hint`) || 'name-hint'}
                      />
                    </InputGroup.Root>
                    {hasError && (
                      <Field.Error id={errorId}>
                        <span aria-hidden="true" className="i-ph:warning-circle-bold" />
                        {t(field.error)}
                      </Field.Error>
                    )}
                  </Field.Root>
                )
              })}
            </Field.Group>
            <Field.Description id="name-hint">{t('step.name.description')}</Field.Description>
          </Field.Root>
        </AuthLayout.Top>

        <AuthLayout.Bottom>
          <Button size="lg" type="submit" disabled={features.nameField.isSubmitting}>
            {features.nameField.isSubmitting && <Loader />}
            {!features.nameField.isSubmitting && t('action.next.title')}
          </Button>
          <AuthLayout.Footer>{t.rich('caption.has-account', { to: '/login' })}</AuthLayout.Footer>
        </AuthLayout.Bottom>
      </AuthLayout.Root>
    </AuthLayout.Form>
  )
}
