import { useTranslate } from "@kanjou/react"
import { Button, Field, IconButton, Input, Loader } from "@robocoins/ui"
import { createFileRoute, Link } from "@tanstack/react-router"

import ArrowLeftBoldIcon from "~icons/solar/arrow-left-linear"
import UsersThreeBoldIcon from "~icons/solar/users-group-rounded-bold"

import { Page } from "#/routes/-components/page"
import { RequestError } from "#/routes/-components/request-error"
import { isForbiddenError } from "#/routes/-lib/request-error"

import { GroupEmptyState } from "../../-components/group-empty-state"
import { GroupForm } from "../../-components/group-form"
import { GroupResultPanel } from "../../-components/group-result-panel"
import { parseGroupIdParams } from "../../-lib/parse-group-params"
import { GroupDeleteDialog } from "./-components/group-delete-dialog"
import { useGroupDeletePage } from "./-hooks/use-group-delete-page"

import styles from "./index.module.css"

const GroupDeletePage = () => {
  const { state, functions, features } = useGroupDeletePage()

  const t = useTranslate()

  const confirmationErrorId = features.form.errors.confirmation ? "group-delete-error" : undefined
  const errorMessage = isForbiddenError(state.error) ? t("admin.groups.error.forbidden") : undefined

  return (
    <Page.Root>
      <Page.Header align="end">
        <IconButton
          nativeButton={false}
          render={<Link to="/admin/groups/$groupId" params={{ groupId: state.groupId }} />}
          title={t("admin.groups.back-to-group")}
        >
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading>
          <Page.Title>{t("admin.groups.delete.title")}</Page.Title>
          <Page.Description>
            {!state.group && t("admin.groups.delete.description-empty")}
            {!!state.group && t("admin.groups.delete.description", { group: state.group.name })}
          </Page.Description>
        </Page.Heading>
      </Page.Header>
      {state.isPending && <Loader grow />}
      {!!state.error && (
        <RequestError
          error={state.error}
          fallback={t("admin.groups.detail.error")}
          message={errorMessage}
          onRetry={functions.handleRetry}
          isRetrying={state.isFetching}
        />
      )}
      {state.isNotFound && (
        <GroupEmptyState
          icon={UsersThreeBoldIcon}
          title={t("admin.groups.not-found.title")}
          description={t("admin.groups.not-found.description")}
        >
          <Button nativeButton={false} render={<Link to="/admin" />}>
            {t("navigation.groups")}
          </Button>
        </GroupEmptyState>
      )}

      {!!state.group && !state.isDeletedLocally && (
        <GroupForm
          onSubmit={functions.handleSubmit}
          submitLabel={t("admin.groups.delete.action")}
          submitClassName={styles.danger}
          note={t("admin.groups.delete.note")}
        >
          <Field.Description>{t("admin.groups.delete.warning")}</Field.Description>
          <Field.Root>
            <Field.Label htmlFor="group-delete-confirmation">
              {t("admin.groups.delete.confirm-label")}
            </Field.Label>
            <Input
              id="group-delete-confirmation"
              name="confirmation"
              value={features.form.values.confirmation}
              placeholder={t("groups.name")}
              autoComplete="off"
              aria-invalid={!!features.form.errors.confirmation}
              aria-describedby={confirmationErrorId}
              onChange={functions.handleConfirmationChange}
              onBlur={() => features.form.handleBlur("confirmation")}
            />
            {!!confirmationErrorId && (
              <Field.Error id={confirmationErrorId}>
                {t("admin.groups.delete.confirm-error")}
              </Field.Error>
            )}
          </Field.Root>
        </GroupForm>
      )}

      {!!state.group && (
        <GroupDeleteDialog
          groupName={state.group.name}
          isOpen={state.isDialogOpen}
          onOpenChange={functions.handleDialogOpenChange}
          onConfirm={functions.handleConfirmDelete}
        />
      )}

      {!!state.group && state.isDeletedLocally && (
        <GroupResultPanel
          tone="local"
          title={t("admin.shared.local-result")}
          description={t("admin.groups.delete.result-description")}
          details={[
            {
              label: t("groups.label"),
              value: state.group.name,
            },
          ]}
        >
          <Button
            nativeButton={false}
            render={<Link to="/admin/groups/$groupId" params={{ groupId: state.groupId }} />}
          >
            {t("admin.groups.back-to-group")}
          </Button>
          <Button variant="ghost" nativeButton={false} render={<Link to="/admin" />}>
            {t("navigation.groups")}
          </Button>
        </GroupResultPanel>
      )}
    </Page.Root>
  )
}

export const Route = createFileRoute("/_authorized/_admin/admin/groups/$groupId/delete/")({
  params: { parse: parseGroupIdParams },
  remountDeps: (options) => options.params.groupId,
  component: GroupDeletePage,
})
