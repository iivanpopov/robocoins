import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link, useParams } from '@tanstack/react-router'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'
import UsersThreeBoldIcon from '~icons/ph/users-three-bold'

import { Button, Field, IconButton, Input, Loader } from '#/components/ui'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'
import { isForbiddenError } from '#/routes/-lib/request-error'

import { GroupEmptyState } from '../../-components/group-empty-state'
import { GroupForm } from '../../-components/group-form'
import { GroupResultPanel } from '../../-components/group-result-panel'
import { parseGroupIdParams } from '../../-lib/parse-group-params'

import { useGroupRenamePage } from './-hooks/use-group-rename-page'

const GroupRenameRoute = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/groups/$groupId/rename/',
  })

  return <GroupRenamePage key={params.groupId} />
}

export const Route = createFileRoute(
  '/_authorized/_navigation/_admin/admin/groups/$groupId/rename/',
)({
  params: { parse: (params) => parseGroupIdParams(params) },
  component: GroupRenameRoute,
})

const GroupRenamePage = () => {
  const { state, functions, features } = useGroupRenamePage()

  const t = useTranslate()

  const errorMessage = isForbiddenError(state.error) ? t('admin.groups.error.forbidden') : undefined

  return (
    <Page.Root>
      <Page.Header align="end">
        <IconButton
          nativeButton={false}
          render={<Link to="/admin/groups/$groupId" params={{ groupId: state.groupId }} />}
          title={t('admin.groups.back-to-group')}
        >
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading>
          <Page.Title>{t('admin.groups.rename.title')}</Page.Title>
          <Page.Description>
            {!state.group && t('admin.groups.rename.description-empty')}
            {!!state.group && t('admin.groups.rename.description', { group: state.group.name })}
          </Page.Description>
        </Page.Heading>
      </Page.Header>
      {state.isPending && <Loader grow />}
      {state.isError && (
        <RequestError
          error={state.error}
          fallback={t('admin.groups.detail.error')}
          message={errorMessage}
          onRetry={functions.handleRetry}
          isRetrying={state.isFetching}
        />
      )}
      {state.isNotFound && (
        <GroupEmptyState
          icon={UsersThreeBoldIcon}
          title={t('admin.groups.not-found.title')}
          description={t('admin.groups.not-found.description')}
        >
          <Button nativeButton={false} render={<Link to="/admin" />}>
            {t('navigation.groups')}
          </Button>
        </GroupEmptyState>
      )}

      {!!state.group && !state.renamedName && (
        <GroupForm
          onSubmit={functions.handleSubmit}
          submitLabel={t('action.rename')}
          isSubmitDisabled={state.isUnchanged}
          note={t('admin.groups.rename.note')}
        >
          <Field>
            <Field.Label htmlFor="group-rename-name">{t('groups.name')}</Field.Label>
            <Input
              id="group-rename-name"
              name="name"
              value={features.form.values.name}
              placeholder={t('admin.groups.create.name-placeholder')}
              autoComplete="off"
              aria-invalid={!!features.form.errors.name}
              onChange={(event) => features.form.handleChange('name', event.target.value)}
              onBlur={() => features.form.handleBlur('name')}
            />
            {!!features.form.errors.name && (
              <Field.Error>{t('admin.groups.create.name-error')}</Field.Error>
            )}
            {state.isUnchanged && (
              <Field.Description>{t('validation.name-unchanged')}</Field.Description>
            )}
          </Field>
        </GroupForm>
      )}

      {!!state.group && !!state.renamedName && (
        <GroupResultPanel
          tone="local"
          title={t('admin.shared.local-result')}
          description={t('admin.groups.rename.result-description')}
          details={[
            {
              label: t('field.current-name'),
              value: state.group.name,
            },
            {
              label: t('field.proposed-name'),
              value: state.renamedName,
            },
          ]}
        >
          <Button
            nativeButton={false}
            render={<Link to="/admin/groups/$groupId" params={{ groupId: state.groupId }} />}
          >
            {t('admin.groups.back-to-group')}
          </Button>
          <Button variant="ghost" nativeButton={false} render={<Link to="/admin" />}>
            {t('navigation.groups')}
          </Button>
        </GroupResultPanel>
      )}
    </Page.Root>
  )
}
