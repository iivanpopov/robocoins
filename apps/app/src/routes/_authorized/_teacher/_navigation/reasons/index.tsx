import { useTranslate } from "@kanjou/react"
import { AlertDialog, Card, IconButton } from "@robocoins/ui"
import { createFileRoute } from "@tanstack/react-router"

import PlusBoldIcon from "~icons/solar/add-bold"
import PencilSimpleBoldIcon from "~icons/solar/pen-bold"
import CoinBoldIcon from "~icons/solar/star-circle-bold"
import TrashBoldIcon from "~icons/solar/trash-bin-trash-bold"

import { Page } from "#/routes/-components/page"
import { ReasonFormDrawer } from "#/routes/_authorized/_teacher/-components/reason-form-drawer"

import { useReasonsPage } from "./-hooks/use-reasons-page"

import styles from "./index.module.css"

const TeacherReasonsPage = () => {
  const { state, functions } = useReasonsPage()

  const t = useTranslate()

  return (
    <Page.Root className={styles.root}>
      <Page.Header position="center">
        <Page.Heading>
          <Page.Title>{t("reasons.global.title")}</Page.Title>
        </Page.Heading>
        <Page.Actions>
          <IconButton
            type="button"
            title={t("reasons.create.action")}
            aria-label={t("reasons.create.action")}
            onClick={functions.handleOpenCreate}
          >
            <PlusBoldIcon />
          </IconButton>
        </Page.Actions>
      </Page.Header>

      {!state.reasons.length && <p className={styles.empty}>{t("reasons.global.empty")}</p>}

      {!!state.reasons.length && (
        <div className={styles.list}>
          {state.reasons.map((reason) => (
            <Card.Root key={reason.id}>
              <Card.Row>
                <Card.Content>
                  <Card.Title>{reason.title}</Card.Title>
                  <Card.Description className={styles.amount}>
                    +{t("coins.amount", { count: reason.amount })}
                    <CoinBoldIcon className={styles.icon} />
                  </Card.Description>
                </Card.Content>
                <Card.Meta>
                  <IconButton
                    type="button"
                    variant="ghost"
                    title={t("action.edit")}
                    aria-label={t("action.edit")}
                    onClick={() => functions.handleOpenEdit(reason)}
                  >
                    <PencilSimpleBoldIcon />
                  </IconButton>
                  <IconButton
                    type="button"
                    variant="ghost"
                    title={t("action.delete")}
                    aria-label={t("action.delete")}
                    onClick={() => functions.handleOpenDelete(reason)}
                  >
                    <TrashBoldIcon />
                  </IconButton>
                </Card.Meta>
              </Card.Row>
            </Card.Root>
          ))}
        </div>
      )}

      <ReasonFormDrawer
        isOpen={state.isFormOpen}
        isEdit={state.isEditing}
        initialTitle={state.initialTitle}
        initialAmount={state.initialAmount}
        existingTitles={state.existingTitles}
        onSubmit={functions.handleFormSubmit}
        onOpenChange={functions.handleFormOpenChange}
      />

      <AlertDialog.Root open={state.isDeleteOpen} onOpenChange={functions.handleDeleteOpenChange}>
        <AlertDialog.Content>
          <AlertDialog.Header>
            <AlertDialog.Title>{t("reasons.delete.confirm.title")}</AlertDialog.Title>
            {!!state.deleteTarget && (
              <AlertDialog.Description>
                {t("reasons.delete.confirm.global-description", {
                  title: state.deleteTarget.title,
                })}
              </AlertDialog.Description>
            )}
          </AlertDialog.Header>
          <AlertDialog.Footer>
            <AlertDialog.Cancel>{t("action.cancel")}</AlertDialog.Cancel>
            <AlertDialog.Action data-variant="danger" onClick={functions.handleConfirmDelete}>
              {t("action.delete")}
            </AlertDialog.Action>
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </Page.Root>
  )
}

export const Route = createFileRoute("/_authorized/_teacher/_navigation/reasons/")({
  component: TeacherReasonsPage,
})
