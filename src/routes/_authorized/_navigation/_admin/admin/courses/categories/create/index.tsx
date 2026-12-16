import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link } from '@tanstack/react-router'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'

import { Button, Field, IconButton, Input } from '#/components/ui'
import { Page } from '#/routes/-components/page'

import { CourseForm } from '../../-components/course-form'
import { ResultPanel } from '../../-components/result-panel'

import { useCategoryCreatePage } from './-hooks/use-category-create-page'

import styles from './index.module.css'

const CategoryCreatePage = () => {
  const { state, functions, features } = useCategoryCreatePage()

  const t = useTranslate()

  const nameDescription = features.form.errors.name
    ? 'category-create-hint category-create-error'
    : 'category-create-hint'

  return (
    <Page.Root>
      <Page.Header align="end">
        <IconButton
          nativeButton={false}
          render={<Link to="/admin/courses/categories" />}
          title={t('admin.courses.categories.back')}
        >
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading>
          <Page.Title>{t('admin.courses.categories.create.title')}</Page.Title>
        </Page.Heading>
      </Page.Header>
      {!!state.createdName && (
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
            <Field.Label htmlFor="category-create-name">
              {t('admin.courses.categories.name-label')}
            </Field.Label>
            <Input
              id="category-create-name"
              name="name"
              value={features.form.values.name}
              placeholder={t('admin.courses.categories.name-placeholder')}
              autoComplete="off"
              aria-invalid={!!features.form.errors.name}
              aria-describedby={nameDescription}
              onChange={(event) => features.form.handleChange('name', event.target.value)}
              onBlur={() => features.form.handleBlur('name')}
            />
            <Field.Description id="category-create-hint">
              {t('admin.courses.categories.create.description')}
            </Field.Description>
            {!!features.form.errors.name && (
              <Field.Error id="category-create-error">
                {t('admin.courses.categories.name-error')}
              </Field.Error>
            )}
          </Field>
        </CourseForm>
      )}
    </Page.Root>
  )
}

export const Route = createFileRoute(
  '/_authorized/_navigation/_admin/admin/courses/categories/create/',
)({
  component: CategoryCreatePage,
})
