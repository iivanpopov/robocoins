import { useTranslate } from "@kanjou/react"
import { AlertDialog, Button, Loader, Popover, SectionHeader } from "@robocoins/ui"
import { useState } from "react"

import PlusBoldIcon from "~icons/solar/add-bold"

import type { Avatar as AvatarName } from "#/routes/-constants"
import { InlineError } from "#/routes/-components/inline-error"

import { GroupPicker } from "./components/group-picker"
import { MembershipRow } from "./components/membership-row"
import { CONFIRM_LABELS } from "./constants"
import { useStudentGroupAssignment } from "./hooks/use-student-group-assignment"

import styles from "./student-group-assignment.module.css"

export interface StudentGroupAssignmentProps {
  studentId: number
  studentName: string
  studentAvatar: AvatarName
  studentAvatarRing: string | null
  groupIds: number[]
  onSuccess: () => void
}

export const StudentGroupAssignment = (props: StudentGroupAssignmentProps) => {
  const assignment = useStudentGroupAssignment(props)
  const t = useTranslate()

  const isBusy = assignment.state.isOperating
  const options = assignment.state.groupOptions
  const hasOptions = !options.isPending && !options.isError
  const confirmation = assignment.state.confirmation
  const [lastConfirmation, setLastConfirmation] = useState(confirmation)

  if (confirmation && confirmation !== lastConfirmation) {
    setLastConfirmation(confirmation)
  }

  const displayedConfirmation = confirmation ?? lastConfirmation

  return (
    <div className={styles.layout}>
      <SectionHeader.Root render={<div />}>
        <SectionHeader.Title render={<span />} size="sm" className={styles.hint}>
          {t("groups.count", { count: assignment.state.memberships.length })}
        </SectionHeader.Title>
        <SectionHeader.Action>
          {!isBusy && !options.groups.length && (
            <Popover.Root>
              <Popover.Trigger
                openOnHover
                delay={150}
                closeDelay={100}
                render={
                  <Button type="button" variant="ghost" data-disabled="" aria-disabled="true" />
                }
              >
                <PlusBoldIcon />
                {t("student.edit.groups.add-action")}
              </Popover.Trigger>
              <Popover.Content variant="hint" side="top">
                <Popover.Description>{t("student.edit.groups.target-empty")}</Popover.Description>
              </Popover.Content>
            </Popover.Root>
          )}
          {(isBusy || !!options.groups.length) && (
            <Button variant="ghost" onClick={assignment.functions.handleOpenAdd} disabled={isBusy}>
              <PlusBoldIcon />
              {t("student.edit.groups.add-action")}
            </Button>
          )}
        </SectionHeader.Action>
      </SectionHeader.Root>

      {options.isPending && <Loader className={styles.loader} />}
      {options.isError && (
        <InlineError
          onRetry={assignment.functions.handleRetryOptions}
          isRetrying={options.isRetrying}
        >
          {t("group.error")}
        </InlineError>
      )}
      {hasOptions && !assignment.state.memberships.length && (
        <p className={styles.empty}>{t("student.edit.groups.source-empty")}</p>
      )}
      {hasOptions && !!assignment.state.memberships.length && (
        <div className={styles.memberships}>
          {assignment.state.memberships.map((group) => (
            <MembershipRow
              key={group.id}
              group={group}
              isDisabled={isBusy}
              onTransfer={assignment.functions.handleOpenTransfer}
              onRemove={assignment.functions.handleOpenRemove}
            />
          ))}
        </div>
      )}

      <GroupPicker
        isOpen={!!assignment.state.selection}
        mode={assignment.state.selection?.kind ?? "add"}
        options={options}
        onClose={assignment.functions.handleCloseDialog}
        onRetry={assignment.functions.handleRetryOptions}
        onSelect={assignment.functions.handleSelectTarget}
      />

      <AlertDialog.Root
        open={!!confirmation}
        onOpenChange={(open) => {
          if (!open) assignment.functions.handleCloseDialog()
        }}
      >
        <AlertDialog.Content>
          {!!displayedConfirmation && (
            <>
              <AlertDialog.Header>
                <AlertDialog.Title>
                  {t(`student.edit.groups.${displayedConfirmation.action.kind}-confirm-title`)}
                </AlertDialog.Title>
                <AlertDialog.Description>
                  {displayedConfirmation.action.kind === "add" &&
                    t("student.edit.groups.confirm.add-description", {
                      student: props.studentName,
                      group: displayedConfirmation.action.target.name,
                    })}
                  {displayedConfirmation.action.kind === "transfer" &&
                    t("student.edit.groups.confirm.transfer-description", {
                      student: props.studentName,
                      source: displayedConfirmation.action.source.name,
                      target: displayedConfirmation.action.target.name,
                    })}
                  {displayedConfirmation.action.kind === "remove" &&
                    t("student.edit.groups.remove-confirm-description", {
                      student: props.studentName,
                      group: displayedConfirmation.action.source.name,
                    })}
                </AlertDialog.Description>
              </AlertDialog.Header>
              {!!displayedConfirmation.failure && (
                <InlineError onRetry={assignment.functions.handleConfirm} isRetrying={isBusy}>
                  {displayedConfirmation.failure === "partial" &&
                    t("student.edit.groups.partial-error")}
                  {displayedConfirmation.failure === "error" && t("student.edit.groups.error")}
                </InlineError>
              )}
              <AlertDialog.Footer>
                <AlertDialog.Cancel disabled={isBusy}>{t("action.cancel")}</AlertDialog.Cancel>
                <AlertDialog.Action
                  className={styles.action}
                  data-kind={displayedConfirmation.action.kind}
                  onClick={assignment.functions.handleConfirm}
                  disabled={isBusy}
                  aria-busy={isBusy}
                >
                  {isBusy && <Loader />}
                  {t(CONFIRM_LABELS[displayedConfirmation.action.kind])}
                </AlertDialog.Action>
              </AlertDialog.Footer>
            </>
          )}
        </AlertDialog.Content>
      </AlertDialog.Root>
    </div>
  )
}
