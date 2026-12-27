import { useTranslate } from "@kanjou/react"
import { AlertDialog, Card, IconButton, SectionHeader } from "@robocoins/ui"
import { createFileRoute, Link } from "@tanstack/react-router"

import PlusBoldIcon from "~icons/solar/add-bold"
import ArrowLeftBoldIcon from "~icons/solar/arrow-left-linear"
import EyeBoldIcon from "~icons/solar/eye-bold"
import EyeSlashBoldIcon from "~icons/solar/eye-closed-bold"
import PencilSimpleBoldIcon from "~icons/solar/pen-bold"
import CoinBoldIcon from "~icons/solar/star-circle-bold"
import TrashBoldIcon from "~icons/solar/trash-bin-trash-bold"
import ArrowCounterClockwiseBoldIcon from "~icons/solar/undo-left-round-linear"

import { Page } from "#/routes/-components/page"
import { ReasonFormDrawer } from "#/routes/_authorized/_teacher/-components/reason-form-drawer"

import { OverrideAmountDrawer } from "./-components/override-amount-drawer"
import { useGroupReasonsPage } from "./-hooks/use-group-reasons-page"

import styles from "./index.module.css"

const GroupReasonsPage = () => {
  const { state, functions } = useGroupReasonsPage()

  const t = useTranslate()

  return (
    <Page.Root className={styles.root}>
      <Page.Header position="center">
        <IconButton
          nativeButton={false}
          render={<Link to="/group/$groupId" params={{ groupId: state.groupId }} />}
          title={t("action.back")}
          aria-label={t("action.back")}
        >
          <ArrowLeftBoldIcon />
        </IconButton>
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

      <section className={styles.section}>
        <SectionHeader.Root>
          <SectionHeader.Title>{t("reasons.group.local-section")}</SectionHeader.Title>
        </SectionHeader.Root>
        {!state.groupReasons.length && <p className={styles.empty}>{t("reasons.group.empty")}</p>}
        {!!state.groupReasons.length && (
          <div className={styles.list}>
            {state.groupReasons.map((reason) => (
              <Card.Root key={`${reason.source}:${reason.id}`}>
                <Card.Row>
                  <Card.Content>
                    <Card.Title>{reason.title}</Card.Title>
                    <Card.Description className={styles.meta}>
                      <span className={styles.amount}>
                        +{t("coins.amount", { count: reason.amount })}
                        <CoinBoldIcon className={styles.icon} />
                      </span>
                      {reason.source === "override" && reason.baseAmount !== undefined && (
                        <span>
                          {t("reasons.group.override-badge", { amount: reason.baseAmount })}
                        </span>
                      )}
                    </Card.Description>
                  </Card.Content>
                  <Card.Meta>
                    {reason.source === "local" && (
                      <>
                        <IconButton
                          type="button"
                          variant="ghost"
                          title={t("action.edit")}
                          aria-label={t("action.edit")}
                          onClick={() => functions.handleOpenEditLocal(reason)}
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
                      </>
                    )}
                    {reason.source === "override" && (
                      <>
                        <IconButton
                          type="button"
                          variant="ghost"
                          title={t("reasons.group.override.action")}
                          aria-label={t("reasons.group.override.action")}
                          onClick={() => functions.handleOpenOverride(reason)}
                        >
                          <PencilSimpleBoldIcon />
                        </IconButton>
                        <IconButton
                          type="button"
                          variant="ghost"
                          title={t("reasons.group.override.reset")}
                          aria-label={t("reasons.group.override.reset")}
                          onClick={() => functions.handleResetOverride(reason.id)}
                        >
                          <ArrowCounterClockwiseBoldIcon />
                        </IconButton>
                      </>
                    )}
                  </Card.Meta>
                </Card.Row>
              </Card.Root>
            ))}
          </div>
        )}
      </section>

      <section className={styles.section}>
        <SectionHeader.Root>
          <SectionHeader.Title>{t("reasons.group.global-section")}</SectionHeader.Title>
        </SectionHeader.Root>
        {!state.globalReasons.length && (
          <p className={styles.empty}>{t("reasons.group.global-empty")}</p>
        )}
        {!!state.globalReasons.length && (
          <div className={styles.list}>
            {state.globalReasons.map((reason) => (
              <Card.Root key={reason.id}>
                <Card.Row>
                  <Card.Content>
                    <Card.Title>{reason.title}</Card.Title>
                    <Card.Description className={styles.meta}>
                      <span className={styles.amount}>
                        +{t("coins.amount", { count: reason.amount })}
                        <CoinBoldIcon className={styles.icon} />
                      </span>
                    </Card.Description>
                  </Card.Content>
                  <Card.Meta>
                    <IconButton
                      type="button"
                      variant="ghost"
                      title={t("reasons.group.override.action")}
                      aria-label={t("reasons.group.override.action")}
                      onClick={() => functions.handleOpenOverride(reason)}
                    >
                      <PencilSimpleBoldIcon />
                    </IconButton>
                    <IconButton
                      type="button"
                      variant="ghost"
                      title={t("action.hide")}
                      aria-label={t("action.hide")}
                      onClick={() => functions.handleHideGlobal(reason.id)}
                    >
                      <EyeSlashBoldIcon />
                    </IconButton>
                  </Card.Meta>
                </Card.Row>
              </Card.Root>
            ))}
          </div>
        )}
      </section>

      {!!state.hiddenGlobalReasons.length && (
        <section className={styles.section}>
          <SectionHeader.Root>
            <SectionHeader.Title>{t("reasons.group.hidden-section")}</SectionHeader.Title>
          </SectionHeader.Root>
          <div className={styles.list}>
            {state.hiddenGlobalReasons.map((reason) => (
              <Card.Root key={reason.id} className={styles.card} data-hidden="">
                <Card.Row>
                  <Card.Content>
                    <Card.Title>{reason.title}</Card.Title>
                    <Card.Description className={styles.meta}>
                      <span className={styles.amount}>
                        +{t("coins.amount", { count: reason.amount })}
                        <CoinBoldIcon className={styles.icon} />
                      </span>
                    </Card.Description>
                  </Card.Content>
                  <Card.Meta>
                    <IconButton
                      type="button"
                      variant="ghost"
                      title={t("action.restore")}
                      aria-label={t("action.restore")}
                      onClick={() => functions.handleUnhideGlobal(reason)}
                    >
                      <EyeBoldIcon />
                    </IconButton>
                  </Card.Meta>
                </Card.Row>
              </Card.Root>
            ))}
          </div>
        </section>
      )}

      <ReasonFormDrawer
        isOpen={state.isReasonDrawerOpen}
        isEdit={state.isEditingReason}
        initialTitle={state.initialReasonTitle}
        initialAmount={state.initialReasonAmount}
        existingTitles={state.existingTitles}
        onSubmit={functions.handleReasonSubmit}
        onOpenChange={functions.handleReasonDrawerOpenChange}
      />

      <OverrideAmountDrawer
        isOpen={state.isOverrideDrawerOpen}
        reasonTitle={state.overrideTarget?.title ?? ""}
        baseAmount={state.overrideTarget?.baseAmount ?? 0}
        initialAmount={state.overrideTarget?.initialAmount ?? 0}
        onSubmit={functions.handleOverrideSubmit}
        onOpenChange={functions.handleOverrideDrawerOpenChange}
      />

      <AlertDialog.Root open={state.isDeleteOpen} onOpenChange={functions.handleDeleteOpenChange}>
        <AlertDialog.Content>
          <AlertDialog.Header>
            <AlertDialog.Title>{t("reasons.delete.confirm.title")}</AlertDialog.Title>
            {!!state.deleteTarget && (
              <AlertDialog.Description>
                {t("reasons.delete.confirm.description", { title: state.deleteTarget.title })}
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

export const Route = createFileRoute("/_authorized/_teacher/group/$groupId/reasons/")({
  component: GroupReasonsPage,
})
