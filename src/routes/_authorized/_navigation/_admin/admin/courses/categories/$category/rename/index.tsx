import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link, useParams } from '@tanstack/react-router'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'

import { Button, Field, IconButton, Input } from '#/components/ui'
import { Page } from '#/routes/-components/page'

import { CourseForm } from '../../../-components/course-form'
import { ResultPanel } from '../../../-components/result-panel'
import { parseCategoryKeyParams } from '../../../-lib/parse-category-params'

import { useCategoryRenamePage } from './-hooks/use-category-rename-page'

import styles from './index.module.css'

const CategoryRenameRoute = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/courses/categories/$category/rename/',
  })

  return <CategoryRenamePage key={params.category} />
}

export const Route = createFileRoute(
  '/_authorized/_navigation/_admin/admin/courses/categories/$category/rename/',
)({
  params: { parse: (params) => parseCategoryKeyParams(params) },
  component: CategoryRenameRoute,
})

const CategoryRenamePage = () => {
  const { state, functions, features } = useCategoryRenamePage()

  const t = useTranslate()

  const categoryLabel = t('course.category', { category: state.category })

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
          <Page.Title>{t('admin.courses.categories.rename.title')}</Page.Title>
          <Page.Description>
            {t('admin.courses.categories.rename.description', { category: categoryLabel })}
          </Page.Description>
        </Page.Heading>
      </Page.Header>
      {!state.renamedName && (
        <CourseForm onSubmit={functions.handleSubmit} submitLabel={t('action.rename')}>
          <Field>
            <Field.Label htmlFor="category-rename-name">
              {t('admin.courses.categories.name-label')}
            </Field.Label>
            <Input
              id="category-rename-name"
              name="name"
              value={features.form.values.name}
              placeholder={categoryLabel}
              autoComplete="off"
              aria-invalid={!!features.form.errors.name}
              onChange={(event) => features.form.handleChange('name', event.target.value)}
              onBlur={() => features.form.handleBlur('name')}
            />
            {!!features.form.errors.name && (
              <Field.Error>{t('admin.courses.categories.name-error')}</Field.Error>
            )}
          </Field>
        </CourseForm>
      )}

      {!!state.renamedName && (
        <ResultPanel
          tone="local"
          title={t('admin.shared.local-result')}
          description={t('admin.courses.categories.rename.result-description')}
          details={[
            {
              label: t('field.current-name'),
              value: categoryLabel,
            },
            {
              label: t('field.proposed-name'),
              value: state.renamedName,
            },
          ]}
        >
          <div className={styles.actions}>
            <Button nativeButton={false} render={<Link to="/admin/courses/categories" />}>
              {t('admin.courses.categories.back')}
            </Button>
          </div>
        </ResultPanel>
      )}
    </Page.Root>
  )
}
