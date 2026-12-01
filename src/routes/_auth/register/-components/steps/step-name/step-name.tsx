import { useTranslate } from '@kanjou/react'

import { Button, Field, InputGroup, Loader } from '#/components/ui'
import { AuthLayout } from '#/routes/_auth/-components'

import { RegisterStepHeader } from '../../register-step-header'
import { useStepName } from './hooks'

export const StepName = () => {
  const { state, functions, features } = useStepName()

  const t = useTranslate()

  return (
    <AuthLayout.Form method="post" noValidate onSubmit={functions.handleSubmit}>
      <AuthLayout.Root>
        <AuthLayout.Top>
          <RegisterStepHeader step={1} title={t('step.name.title')} />
          <Field.Root>
            <Field.Group>
              <features.form.AppField name="first">
                {(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

                  return (
                    <Field.Root data-invalid={isInvalid || undefined}>
                      <Field.Label htmlFor="given-name">{t('field.first-name.label')}</Field.Label>
                      <InputGroup.Root size="lg">
                        <InputGroup.Input
                          id="given-name"
                          name={field.name}
                          autoComplete="given-name"
                          value={field.state.value}
                          onChange={(event) => field.handleChange(event.currentTarget.value)}
                          onBlur={field.handleBlur}
                          required
                          aria-invalid={isInvalid}
                          aria-describedby={
                            (isInvalid && 'given-name-error name-hint') || 'name-hint'
                          }
                        />
                      </InputGroup.Root>
                      {isInvalid && (
                        <Field.Error id="given-name-error" role={undefined}>
                          <span aria-hidden="true" className="i-ph:warning-circle-bold" />
                          {t('error.first-name-required')}
                        </Field.Error>
                      )}
                    </Field.Root>
                  )
                }}
              </features.form.AppField>
              <features.form.AppField name="last">
                {(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

                  return (
                    <Field.Root data-invalid={isInvalid || undefined}>
                      <Field.Label htmlFor="family-name">{t('field.last-name.label')}</Field.Label>
                      <InputGroup.Root size="lg">
                        <InputGroup.Input
                          id="family-name"
                          name={field.name}
                          autoComplete="family-name"
                          value={field.state.value}
                          onChange={(event) => field.handleChange(event.currentTarget.value)}
                          onBlur={field.handleBlur}
                          required
                          aria-invalid={isInvalid}
                          aria-describedby={
                            (isInvalid && 'family-name-error name-hint') || 'name-hint'
                          }
                        />
                      </InputGroup.Root>
                      {isInvalid && (
                        <Field.Error id="family-name-error" role={undefined}>
                          <span aria-hidden="true" className="i-ph:warning-circle-bold" />
                          {t('error.last-name-required')}
                        </Field.Error>
                      )}
                    </Field.Root>
                  )
                }}
              </features.form.AppField>
            </Field.Group>
            <Field.Description id="name-hint">{t('step.name.description')}</Field.Description>
          </Field.Root>
        </AuthLayout.Top>

        <AuthLayout.Bottom>
          <features.form.AppForm>
            <features.form.ValidationSummary />
          </features.form.AppForm>
          <Button
            size="lg"
            type="submit"
            disabled={state.isSubmitting}
            aria-busy={state.isSubmitting}
            aria-label={t('action.next.title')}
          >
            {state.isSubmitting && <Loader />}
            {!state.isSubmitting && t('action.next.title')}
          </Button>
          <AuthLayout.Footer>{t.rich('caption.has-account', { to: '/login' })}</AuthLayout.Footer>
        </AuthLayout.Bottom>
      </AuthLayout.Root>
    </AuthLayout.Form>
  )
}
