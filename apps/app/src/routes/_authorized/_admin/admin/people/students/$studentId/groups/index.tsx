import { useTranslate } from "@kanjou/react"
import {
  AlertDialog,
  Button,
  IconButton,
  Loader,
  Popover,
  SectionHeader,
  Select,
} from "@robocoins/ui"
import { createFileRoute, Link, useParams } from "@tanstack/react-router"

import ArrowLeftBoldIcon from "~icons/solar/arrow-left-linear"

import { LearningCard } from "#/routes/-components/learning-card"
import { Page } from "#/routes/-components/page"
import { RequestError } from "#/routes/-components/request-error"
import { UserAvatar } from "#/routes/-components/user-avatar"
import { formatGroupSchedule } from "#/routes/-lib/parse-group-schedule"

import { parseStudentIdParams } from "../-lib/parse-student-id-params"
import { MembershipResultPanel } from "../../../../-components/membership-result-panel"
import { useStudentGroupsPage } from "./-hooks/use-student-groups-page"

import styles from "./index.module.css"

const StudentGroupsRoute = () => {
  const params = useParams({
    from: "/_authorized/_admin/admin/people/students/$studentId/groups/",
  })

  return <StudentGroupsPage key={params.studentId} />
}

export const Route = createFileRoute(
  "/_authorized/_admin/admin/people/students/$studentId/groups/",
)({
  params: { parse: (params) => parseStudentIdParams(params) },
  component: StudentGroupsRoute,
})

const StudentGroupsPage = () => {
  const { state, functions } = useStudentGroupsPage()

  const t = useTranslate()

  const addGroupItems = state.targetGroups.map((group) => ({
    value: String(group.id),
    label: t("admin.membership.group-option", {
      course: group.courseName,
      group: formatGroupSchedule(group.name, t),
    }),
  }))
  const transferSourceItems = state.memberships.map((group) => ({
    value: String(group.id),
    label: t("admin.membership.group-option", {
      course: group.courseName,
      group: formatGroupSchedule(group.name, t),
    }),
  }))
  const transferTargetItems = state.targetGroups.map((group) => ({
    value: String(group.id),
    label: t("admin.membership.group-option", {
      course: group.courseName,
      group: formatGroupSchedule(group.name, t),
    }),
  }))

  return (
    <Page.Root>
      <Page.Header>
        <IconButton
          nativeButton={false}
          render={
            <Link to="/admin/people/students/$studentId" params={{ studentId: state.studentId }} />
          }
          title={t("navigation.profile")}
        >
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading>
          <Page.Title>{t("admin.students.groups.title")}</Page.Title>
          <Page.Description>
            {!state.student && t("admin.students.groups.description-empty")}
            {!!state.student &&
              t("admin.students.groups.description", { name: state.student.name })}
          </Page.Description>
        </Page.Heading>
      </Page.Header>
      {state.isPending && <Loader grow />}
      {state.isError && (
        <RequestError
          error={state.error}
          fallback={t("admin.students.groups.error")}
          onRetry={functions.handleRetry}
          isRetrying={state.isRetrying}
        />
      )}

      {!!state.student && !state.isError && (
        <>
          <article className={styles.identity}>
            <UserAvatar
              name={state.student.name}
              avatar={state.student.avatar}
              avatarRing={state.student.avatar_ring}
              size="lg"
              className={styles.avatar}
            />
            <div className={styles.identityCopy}>
              <span className={styles.name}>{state.student.name}</span>
              <span className={styles.hint}>
                {t("groups.count", { count: state.memberships.length })}
              </span>
            </div>
          </article>

          {!!state.membership.results.length && !!state.membership.mode && (
            <MembershipResultPanel
              mode={state.membership.mode}
              results={state.membership.results}
              sourceGroupName={state.resultSourceGroupName}
              targetGroupName={state.resultTargetGroupName}
              isOperating={state.membership.isOperating}
              onRetry={functions.handleRetryMembership}
              onReset={functions.handleResetMembership}
              onLogin={functions.handleLogin}
            />
          )}

          <section className={styles.section}>
            <SectionHeader.Root>
              <SectionHeader.Heading>
                <SectionHeader.Title>{t("groups.add.action")}</SectionHeader.Title>
                <SectionHeader.Description>
                  {t("admin.students.groups.add.description")}
                </SectionHeader.Description>
              </SectionHeader.Heading>
            </SectionHeader.Root>

            {!!state.targetGroups.length && (
              <div className={styles.controls}>
                <Select.Root
                  value={state.addTargetValue || null}
                  onValueChange={(value) => functions.handleAddTargetChange(value ?? "")}
                  items={addGroupItems}
                  disabled={state.membership.isOperating}
                >
                  <Select.Trigger aria-label={t("groups.label")}>
                    <Select.Value placeholder={t("groups.select.placeholder")} />
                  </Select.Trigger>
                  <Select.Content>
                    {addGroupItems.map((item) => (
                      <Select.Item key={item.value} value={item.value}>
                        {item.label}
                      </Select.Item>
                    ))}
                  </Select.Content>
                </Select.Root>
                {!state.membership.isOperating && !state.canAdd && (
                  <Popover.Root>
                    <Popover.Trigger
                      openOnHover
                      delay={150}
                      closeDelay={100}
                      render={<Button type="button" data-disabled="" aria-disabled="true" />}
                    >
                      {t("groups.add.action")}
                    </Popover.Trigger>
                    <Popover.Content variant="hint" side="top">
                      <Popover.Description>{t("groups.select.placeholder")}</Popover.Description>
                    </Popover.Content>
                  </Popover.Root>
                )}
                {(state.membership.isOperating || state.canAdd) && (
                  <Button
                    onClick={functions.handleAdd}
                    disabled={state.membership.isOperating}
                    aria-busy={state.membership.isOperating}
                  >
                    {state.membership.isOperating && state.membership.mode === "add" && <Loader />}
                    {t("groups.add.action")}
                  </Button>
                )}
              </div>
            )}
            {!state.targetGroups.length && (
              <p className={styles.empty}>{t("admin.students.groups.add.empty")}</p>
            )}
          </section>

          <section className={styles.section}>
            <SectionHeader.Root>
              <SectionHeader.Heading>
                <SectionHeader.Title>
                  {t("admin.students.groups.transfer.title")}
                </SectionHeader.Title>
                <SectionHeader.Description>
                  {t("admin.students.groups.transfer.description")}
                </SectionHeader.Description>
              </SectionHeader.Heading>
            </SectionHeader.Root>

            {!state.memberships.length && (
              <p className={styles.empty}>{t("students.groups.empty")}</p>
            )}
            {!!state.memberships.length && !state.targetGroups.length && (
              <p className={styles.empty}>{t("groups.transfer.empty")}</p>
            )}
            {!!state.memberships.length && !!state.targetGroups.length && (
              <div className={styles.transferControls}>
                <Select.Root
                  value={state.transferSourceValue || null}
                  onValueChange={(value) => functions.handleTransferSourceChange(value ?? "")}
                  items={transferSourceItems}
                  disabled={state.membership.isOperating}
                >
                  <Select.Trigger aria-label={t("admin.students.groups.transfer.source-label")}>
                    <Select.Value placeholder={t("groups.select.placeholder")} />
                  </Select.Trigger>
                  <Select.Content>
                    {transferSourceItems.map((item) => (
                      <Select.Item key={item.value} value={item.value}>
                        {item.label}
                      </Select.Item>
                    ))}
                  </Select.Content>
                </Select.Root>
                <Select.Root
                  value={state.transferTargetValue || null}
                  onValueChange={(value) => functions.handleTransferTargetChange(value ?? "")}
                  items={transferTargetItems}
                  disabled={state.membership.isOperating}
                >
                  <Select.Trigger aria-label={t("admin.students.groups.transfer.target-label")}>
                    <Select.Value placeholder={t("groups.select.placeholder")} />
                  </Select.Trigger>
                  <Select.Content>
                    {transferTargetItems.map((item) => (
                      <Select.Item key={item.value} value={item.value}>
                        {item.label}
                      </Select.Item>
                    ))}
                  </Select.Content>
                </Select.Root>
                {!state.membership.isOperating && !state.canTransfer && (
                  <Popover.Root>
                    <Popover.Trigger
                      openOnHover
                      delay={150}
                      closeDelay={100}
                      render={<Button type="button" data-disabled="" aria-disabled="true" />}
                    >
                      {t("groups.transfer.action")}
                    </Popover.Trigger>
                    <Popover.Content variant="hint" side="top">
                      <Popover.Description>{t("groups.select.placeholder")}</Popover.Description>
                    </Popover.Content>
                  </Popover.Root>
                )}
                {(state.membership.isOperating || state.canTransfer) && (
                  <Button
                    onClick={functions.handleOpenTransferDialog}
                    disabled={state.membership.isOperating}
                    aria-busy={state.membership.isOperating}
                  >
                    {state.membership.isOperating && state.membership.mode === "transfer" && (
                      <Loader />
                    )}
                    {t("groups.transfer.action")}
                  </Button>
                )}
              </div>
            )}
          </section>

          <section className={styles.section}>
            <SectionHeader.Root>
              <SectionHeader.Heading>
                <SectionHeader.Title>
                  {t("admin.students.groups.memberships.title")}
                </SectionHeader.Title>
                <SectionHeader.Description>
                  {t("admin.students.groups.memberships.description")}
                </SectionHeader.Description>
              </SectionHeader.Heading>
            </SectionHeader.Root>

            {!state.memberships.length && (
              <p className={styles.empty}>{t("students.groups.empty")}</p>
            )}
            {!!state.memberships.length && (
              <div className={styles.memberships}>
                {state.memberships.map((group) => (
                  <LearningCard.Root key={group.id} render={<article />}>
                    <LearningCard.Row>
                      <LearningCard.Content>
                        <LearningCard.Title>{group.courseName}</LearningCard.Title>
                        <LearningCard.Description>
                          {formatGroupSchedule(group.name, t)}
                        </LearningCard.Description>
                      </LearningCard.Content>
                    </LearningCard.Row>
                    <LearningCard.Actions>
                      <Button
                        variant="ghost"
                        onClick={() => functions.handleOpenRemoveDialog(group.id)}
                        disabled={state.membership.isOperating}
                        aria-label={t("admin.students.groups.memberships.remove-label", {
                          group: formatGroupSchedule(group.name, t),
                        })}
                      >
                        {t("admin.students.groups.memberships.remove")}
                      </Button>
                    </LearningCard.Actions>
                  </LearningCard.Root>
                ))}
              </div>
            )}
          </section>

          <AlertDialog.Root
            open={state.isRemoveDialogOpen}
            onOpenChange={functions.handleRemoveDialogOpenChange}
          >
            <AlertDialog.Content>
              <AlertDialog.Header>
                <AlertDialog.Title>
                  {t("admin.students.groups.remove.dialog-title")}
                </AlertDialog.Title>
                <AlertDialog.Description>
                  {t("admin.students.groups.remove.dialog-description", {
                    student: state.student.name,
                    group: state.removalGroupName ?? "",
                  })}
                </AlertDialog.Description>
              </AlertDialog.Header>
              <AlertDialog.Footer>
                <AlertDialog.Cancel disabled={state.membership.isOperating}>
                  {t("action.cancel")}
                </AlertDialog.Cancel>
                <AlertDialog.Action
                  data-variant="danger"
                  onClick={functions.handleConfirmRemove}
                  disabled={state.membership.isOperating}
                >
                  {t("groups.remove.action")}
                </AlertDialog.Action>
              </AlertDialog.Footer>
            </AlertDialog.Content>
          </AlertDialog.Root>

          <AlertDialog.Root
            open={state.isTransferDialogOpen}
            onOpenChange={functions.handleTransferDialogOpenChange}
          >
            <AlertDialog.Content>
              <AlertDialog.Header>
                <AlertDialog.Title>
                  {t("admin.students.groups.transfer.dialog-title")}
                </AlertDialog.Title>
                <AlertDialog.Description>
                  {t("admin.students.groups.transfer.dialog-description", {
                    student: state.student.name,
                    source: state.sourceGroupName ?? "",
                    target: state.transferTargetGroupName ?? "",
                  })}
                </AlertDialog.Description>
              </AlertDialog.Header>
              <p className={styles.dialogNote}>{t("admin.students.groups.transfer.dialog-note")}</p>
              <AlertDialog.Footer>
                <AlertDialog.Cancel disabled={state.membership.isOperating}>
                  {t("action.cancel")}
                </AlertDialog.Cancel>
                <AlertDialog.Action
                  onClick={functions.handleConfirmTransfer}
                  disabled={state.membership.isOperating}
                >
                  {t("groups.transfer.action")}
                </AlertDialog.Action>
              </AlertDialog.Footer>
            </AlertDialog.Content>
          </AlertDialog.Root>
        </>
      )}
    </Page.Root>
  )
}
