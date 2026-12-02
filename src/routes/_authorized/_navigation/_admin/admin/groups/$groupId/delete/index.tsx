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
  Loader,
} from '#/components/ui'
import { PageLayout } from '#/routes/-components/page-layout'

import { GroupEmptyState, GroupForm, GroupRequestError, GroupResultPanel } from '../../-components'
import { getGroupErrorKey, parseGroupIdParams } from '../../-utils'
import { GroupDeleteDialog } from './-components'
import { useGroupDeletePage } from './-hooks'

import styles from './index.module.css'

const GroupDeletePage = () => {
  const { state, functions, features } = useGroupDeletePage()

  const t = useTranslate()

  const confirmationErrorId = features.confirmationField.error ? 'group-delete-error' : undefined

  return (
    <PageLayout.Root>
      <PageLayout.Header align="end">
        <IconButton
          nativeButton={false}
          render={<Link to="/admin/groups/$groupId" params={{ groupId: state.groupId }} />}
          title={t('admin.groups.back-to-group')}
        >
          <span aria-hidden="true" className="i-ph:arrow-left-bold" />
        </IconButton>
        <PageLayout.Heading>
          <PageLayout.Title>{t('admin.groups.delete.title')}</PageLayout.Title>
          <PageLayout.Description>
            {!state.group && t('admin.groups.delete.description-empty')}
            {state.group && t('admin.groups.delete.description', { group: state.group.name })}
          </PageLayout.Description>
        </PageLayout.Heading>
      </PageLayout.Header>
      {state.isPending && <Loader grow />}
      {state.error && (
        <GroupRequestError
          message={getGroupErrorKey(state.error, 'admin.groups.detail.error')}
          onRetry={functions.handleRetry}
          isRetrying={state.isFetching}
        />
      )}
      {state.isNotFound && (
        <GroupEmptyState
          icon="i-ph:users-three-bold"
          title={t('admin.groups.not-found.title')}
          description={t('admin.groups.not-found.description')}
        >
          <Button nativeButton={false} render={<Link to="/admin" />}>
            {t('navigation.groups')}
          </Button>
        </GroupEmptyState>
      )}

      {state.group && !state.isDeletedLocally && (
        <GroupForm
          onSubmit={functions.handleSubmit}
          submitLabel={t('admin.groups.delete.action')}
          submitClassName={styles.danger}
          note={t('admin.groups.delete.note')}
        >
          <FieldDescription>{t('admin.groups.delete.warning')}</FieldDescription>
          <Field>
            <FieldLabel htmlFor="group-delete-confirmation">
              {t('admin.groups.delete.confirm-label')}
            </FieldLabel>
            <Input
              id="group-delete-confirmation"
              name="confirmation"
              value={features.confirmationField.value}
              placeholder={t('groups.name')}
              autoComplete="off"
              aria-invalid={!!features.confirmationField.error}
              aria-describedby={confirmationErrorId}
              onChange={functions.handleConfirmationChange}
              onBlur={features.confirmationField.handleBlur}
            />
            {confirmationErrorId && (
              <FieldError id={confirmationErrorId}>
                {t('admin.groups.delete.confirm-error')}
              </FieldError>
            )}
          </Field>
        </GroupForm>
      )}

      {state.group && (
        <GroupDeleteDialog
          groupName={state.group.name}
          open={state.isDialogOpen}
          onOpenChange={functions.handleDialogOpenChange}
          onConfirm={functions.handleConfirmDelete}
        />
      )}

      {state.group && state.isDeletedLocally && (
        <GroupResultPanel
          tone="local"
          title={t('admin.shared.local-result')}
          description={t('admin.groups.delete.result-description')}
          details={[
            {
              label: t('groups.label'),
              value: state.group.name,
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
    </PageLayout.Root>
  )
}

export const Route = createFileRoute(
  '/_authorized/_navigation/_admin/admin/groups/$groupId/delete/',
)({
  params: { parse: parseGroupIdParams },
  remountDeps: (options) => options.params.groupId,
  component: GroupDeletePage,
})
