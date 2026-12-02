import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link } from '@tanstack/react-router'

import {
  Button,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  IconButton,
  Input,
} from '#/components/ui'
import { PageLayout } from '#/routes/-components/page-layout'

import { CourseForm, ResultPanel } from '../../-components'
import { useCategoryCreatePage } from './-hooks'

import styles from './index.module.css'

const CategoryCreatePage = () => {
  const { state, functions, features } = useCategoryCreatePage()

  const t = useTranslate()
  const nameDescription = features.nameField.error
    ? 'category-create-hint category-create-error'
    : 'category-create-hint'

  return (
    <PageLayout.Root>
      <PageLayout.Header align="end">
        <IconButton
          nativeButton={false}
          render={<Link to="/admin/courses/categories" />}
          title={t('admin.courses.categories.back')}
        >
          <span aria-hidden="true" className="i-ph:arrow-left-bold" />
        </IconButton>
        <PageLayout.Heading>
          <PageLayout.Title>{t('admin.courses.categories.create.title')}</PageLayout.Title>
        </PageLayout.Heading>
      </PageLayout.Header>
      {state.createdName && (
        <ResultPanel
          tone="local"
          title={t('admin.shared.local-result')}
          description={t('admin.courses.categories.create.result-description')}
          details={[
            {
              label: t('field.proposed-name'),
              value: state.createdName,
            },
          ]}
        >
          <div className={styles.actions}>
            <Button variant="ghost" onClick={functions.handleCreateAnother}>
              {t('action.create-another')}
            </Button>
            <Button nativeButton={false} render={<Link to="/admin/courses/categories" />}>
              {t('admin.courses.categories.back')}
            </Button>
          </div>
        </ResultPanel>
      )}

      {!state.createdName && (
        <CourseForm
          onSubmit={functions.handleSubmit}
          submitLabel={t('admin.courses.categories.create.submit')}
        >
          <Field>
            <FieldLabel htmlFor="category-create-name">
              {t('admin.courses.categories.name-label')}
            </FieldLabel>
            <Input
              id="category-create-name"
              name="name"
              value={features.nameField.value}
              placeholder={t('admin.courses.categories.name-placeholder')}
              autoComplete="off"
              aria-invalid={!!features.nameField.error}
              aria-describedby={nameDescription}
              onChange={(event) => features.nameField.handleChange(event.target.value)}
              onBlur={features.nameField.handleBlur}
            />
            <FieldDescription id="category-create-hint">
              {t('admin.courses.categories.create.description')}
            </FieldDescription>
            {features.nameField.error && (
              <FieldError id="category-create-error">
                {t('admin.courses.categories.name-error')}
              </FieldError>
            )}
          </Field>
        </CourseForm>
      )}
    </PageLayout.Root>
  )
}

export const Route = createFileRoute(
  '/_authorized/_navigation/_admin/admin/courses/categories/create/',
)({
  component: CategoryCreatePage,
})
