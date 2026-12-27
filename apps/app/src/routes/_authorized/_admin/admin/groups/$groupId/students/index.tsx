import { useTranslate } from "@kanjou/react"
import {
  AlertDialog,
  Button,
  IconButton,
  Popover,
  InputGroup,
  Loader,
  SectionHeader,
  Select,
} from "@robocoins/ui"
import { createFileRoute, Link, useParams } from "@tanstack/react-router"

import ArrowLeftBoldIcon from "~icons/solar/arrow-left-linear"
import MagnifyingGlassBoldIcon from "~icons/solar/rounded-magnifer-bold"
import UsersThreeBoldIcon from "~icons/solar/users-group-rounded-bold"

import { Page } from "#/routes/-components/page"
import { RequestError } from "#/routes/-components/request-error"
import { formatGroupSchedule } from "#/routes/-lib/parse-group-schedule"
import { isForbiddenError } from "#/routes/-lib/request-error"

import { GroupEmptyState } from "../../-components/group-empty-state"
import { parseGroupIdParams } from "../../-lib/parse-group-params"
import { MembershipResultPanel } from "../../../-components/membership-result-panel"
import { MembershipStudentOption } from "./-components/membership-student-option"
import { useGroupStudentsPage } from "./-hooks/use-group-students-page"

import styles from "./index.module.css"

const GroupStudentsRoute = () => {
  const params = useParams({
    from: "/_authorized/_admin/admin/groups/$groupId/students/",
  })

  return <GroupStudentsPage key={params.groupId} />
}

export const Route = createFileRoute("/_authorized/_admin/admin/groups/$groupId/students/")({
  params: { parse: (params) => parseGroupIdParams(params) },
  component: GroupStudentsRoute,
})

const GroupStudentsPage = () => {
  const { state, queries, functions } = useGroupStudentsPage()

  const t = useTranslate()

  const groupErrorMessage = isForbiddenError(queries.group.error)
    ? t("admin.groups.error.forbidden")
    : undefined

  const targetGroupItems = state.targetGroups.map((group) => ({
    value: String(group.id),
    label: t("admin.membership.group-option", {
      course: group.courseName,
      group: formatGroupSchedule(group.name, t),
    }),
  }))
  const groupLabel = state.group ? formatGroupSchedule(state.group.name, t) : ""
  const targetGroupLabel = state.targetGroupName
    ? formatGroupSchedule(state.targetGroupName, t)
    : ""

  let transferDisabledReason: string | undefined
  if (!state.membership.isOperating && !state.selectedMemberCount) {
    transferDisabledReason = t("admin.operations.students.none-selected")
  } else if (!state.membership.isOperating && !state.targetGroupName) {
    transferDisabledReason = t("groups.select.placeholder")
  }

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
          <Page.Title>{t("admin.groups.membership.title")}</Page.Title>
          <Page.Description>
            {!state.group && t("admin.groups.membership.description-empty")}
            {!!state.group && t("admin.groups.membership.description", { group: groupLabel })}
          </Page.Description>
        </Page.Heading>
      </Page.Header>
      {state.isPending && <Loader grow />}
      {state.isError && (
        <RequestError
          error={queries.group.error}
          fallback={t("admin.groups.detail.error")}
          message={groupErrorMessage}
          onRetry={functions.handleRetryGroup}
          isRetrying={state.isGroupFetching}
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

      {!!state.group && !state.isError && (
        <>
          <section className={styles.summary}>
            <div className={styles.stat}>
              <span className={styles.statValue}>{state.studentsCount}</span>
              <span className={styles.statLabel}>{t("students.title")}</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statValue}>{state.availableCount}</span>
              <span className={styles.statLabel}>{t("admin.groups.membership.available")}</span>
            </div>
          </section>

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
                <SectionHeader.Title>{t("admin.groups.membership.add.title")}</SectionHeader.Title>
                <SectionHeader.Description>
                  {t("admin.groups.membership.add.description")}
                </SectionHeader.Description>
              </SectionHeader.Heading>
            </SectionHeader.Root>

            {!state.hasStudentList && (
              <p className={styles.note}>{t("admin.groups.membership.add.list-unavailable")}</p>
            )}
            {state.hasStudentList && state.isStudentsPending && <Loader grow />}
            {state.hasStudentList && state.isStudentsError && (
              <RequestError
                error={queries.students.error}
                fallback={t("students.error.load")}
                onRetry={functions.handleRetryStudents}
                isRetrying={state.isStudentsFetching}
              />
            )}
            {state.hasStudentList && !state.isStudentsPending && !state.isStudentsError && (
              <>
                <InputGroup.Root>
                  <InputGroup.Addon aria-hidden="true">
                    <MagnifyingGlassBoldIcon />
                  </InputGroup.Addon>
                  <InputGroup.Input
                    type="search"
                    value={state.search}
                    onChange={(event) => functions.handleSearchChange(event.target.value)}
                    placeholder={t("admin.groups.membership.add.search-placeholder")}
                    aria-label={t("admin.groups.membership.add.search-label")}
                    autoComplete="off"
                  />
                </InputGroup.Root>

                {!state.availableCount && (
                  <p className={styles.empty}>{t("admin.groups.membership.add.empty")}</p>
                )}
                {!!state.availableCount && !state.candidateCount && (
                  <p className={styles.empty}>{t("admin.groups.membership.add.empty-filtered")}</p>
                )}
                {!!state.candidateCount && (
                  <div className={styles.list}>
                    {state.candidates.map((student) => (
                      <MembershipStudentOption
                        key={student.id}
                        id={`group-add-${student.id}`}
                        student={student}
                        isChecked={state.selectedCandidateIds.includes(student.id)}
                        isDisabled={state.membership.isOperating}
                        meta={t("groups.count", { count: student.groupIds.length })}
                        onCheckedChange={functions.handleCandidateToggle}
                      />
                    ))}
                  </div>
                )}

                <div className={styles.actions}>
                  {!state.membership.isOperating && !state.selectedCandidateCount && (
                    <Popover.Root>
                      <Popover.Trigger
                        openOnHover
                        delay={150}
                        closeDelay={100}
                        render={<Button type="button" data-disabled="" aria-disabled="true" />}
                      >
                        {t("admin.groups.membership.add.submit", {
                          count: state.selectedCandidateCount,
                        })}
                      </Popover.Trigger>
                      <Popover.Content variant="hint" side="top">
                        <Popover.Description>
                          {t("admin.operations.students.none-selected")}
                        </Popover.Description>
                      </Popover.Content>
                    </Popover.Root>
                  )}
                  {(state.membership.isOperating || !!state.selectedCandidateCount) && (
                    <Button
                      onClick={functions.handleAddSelected}
                      disabled={state.membership.isOperating}
                      aria-busy={state.membership.isOperating}
                    >
                      {state.membership.isOperating && state.membership.mode === "add" && (
                        <Loader />
                      )}
                      {t("admin.groups.membership.add.submit", {
                        count: state.selectedCandidateCount,
                      })}
                    </Button>
                  )}
                </div>
              </>
            )}
          </section>

          <section className={styles.section}>
            <SectionHeader.Root>
              <SectionHeader.Heading>
                <SectionHeader.Title>
                  {t("admin.groups.membership.students.title")}
                </SectionHeader.Title>
                <SectionHeader.Description>
                  {t("admin.groups.membership.students.description")}
                </SectionHeader.Description>
              </SectionHeader.Heading>
            </SectionHeader.Root>

            {!state.hasStudentList && (
              <p className={styles.note}>{t("admin.groups.detail.students-unavailable")}</p>
            )}
            {state.hasStudentList && !state.students.length && (
              <p className={styles.empty}>{t("admin.groups.detail.students-empty")}</p>
            )}
            {!!state.students.length && (
              <div className={styles.list}>
                {state.students.map((student) => (
                  <MembershipStudentOption
                    key={student.id}
                    id={`group-member-${student.id}`}
                    student={student}
                    isChecked={state.selectedMemberIds.includes(student.id)}
                    isDisabled={state.membership.isOperating}
                    meta={t("groups.count", { count: student.groupIds.length })}
                    onCheckedChange={functions.handleMemberToggle}
                  />
                ))}
              </div>
            )}

            {!!state.students.length && (
              <div className={styles.actions}>
                {!state.membership.isOperating && !state.selectedMemberCount && (
                  <Popover.Root>
                    <Popover.Trigger
                      openOnHover
                      delay={150}
                      closeDelay={100}
                      render={
                        <Button
                          type="button"
                          variant="ghost"
                          data-disabled=""
                          aria-disabled="true"
                        />
                      }
                    >
                      {t("admin.groups.membership.remove.submit", {
                        count: state.selectedMemberCount,
                      })}
                    </Popover.Trigger>
                    <Popover.Content variant="hint" side="top">
                      <Popover.Description>
                        {t("admin.operations.students.none-selected")}
                      </Popover.Description>
                    </Popover.Content>
                  </Popover.Root>
                )}
                {(state.membership.isOperating || !!state.selectedMemberCount) && (
                  <Button
                    variant="ghost"
                    onClick={functions.handleOpenRemoveDialog}
                    disabled={state.membership.isOperating}
                  >
                    {t("admin.groups.membership.remove.submit", {
                      count: state.selectedMemberCount,
                    })}
                  </Button>
                )}
              </div>
            )}

            {!!state.students.length && (
              <div className={styles.transfer}>
                <h3 className={styles.subtitle}>{t("admin.groups.membership.transfer.title")}</h3>
                <p className={styles.note}>{t("admin.groups.membership.transfer.description")}</p>
                {state.isCoursesPending && <Loader grow />}
                {state.isCoursesError && (
                  <RequestError
                    error={queries.courses.error}
                    fallback={t("admin.groups.membership.transfer.groups-error")}
                    onRetry={functions.handleRetryCourses}
                    isRetrying={state.isCoursesFetching}
                  />
                )}
                {!state.isCoursesPending &&
                  !state.isCoursesError &&
                  !!state.targetGroups.length && (
                    <>
                      <Select.Root
                        value={state.targetGroupValue || null}
                        onValueChange={(value) => functions.handleTargetGroupChange(value ?? "")}
                        items={targetGroupItems}
                        disabled={state.membership.isOperating}
                      >
                        <Select.Trigger
                          aria-label={t("admin.groups.membership.transfer.target-label")}
                        >
                          <Select.Value placeholder={t("groups.select.placeholder")} />
                        </Select.Trigger>
                        <Select.Content>
                          {targetGroupItems.map((item) => (
                            <Select.Item key={item.value} value={item.value}>
                              {item.label}
                            </Select.Item>
                          ))}
                        </Select.Content>
                      </Select.Root>
                      <div className={styles.actions}>
                        {!!transferDisabledReason && (
                          <Popover.Root>
                            <Popover.Trigger
                              openOnHover
                              delay={150}
                              closeDelay={100}
                              render={
                                <Button type="button" data-disabled="" aria-disabled="true" />
                              }
                            >
                              {t("admin.groups.membership.transfer.submit", {
                                count: state.selectedMemberCount,
                              })}
                            </Popover.Trigger>
                            <Popover.Content variant="hint" side="top">
                              <Popover.Description>{transferDisabledReason}</Popover.Description>
                            </Popover.Content>
                          </Popover.Root>
                        )}
                        {!transferDisabledReason && (
                          <Button
                            onClick={functions.handleOpenTransferDialog}
                            disabled={state.membership.isOperating}
                            aria-busy={state.membership.isOperating}
                          >
                            {state.membership.isOperating &&
                              state.membership.mode === "transfer" && <Loader />}
                            {t("admin.groups.membership.transfer.submit", {
                              count: state.selectedMemberCount,
                            })}
                          </Button>
                        )}
                      </div>
                    </>
                  )}
                {!state.isCoursesPending && !state.isCoursesError && !state.targetGroups.length && (
                  <p className={styles.note}>{t("groups.transfer.empty")}</p>
                )}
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
                  {t("admin.groups.membership.remove.dialog-title")}
                </AlertDialog.Title>
                <AlertDialog.Description>
                  {t("admin.groups.membership.remove.dialog-description", {
                    group: groupLabel,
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
                  {t("admin.groups.membership.transfer.dialog-title")}
                </AlertDialog.Title>
                <AlertDialog.Description>
                  {t("admin.groups.membership.transfer.dialog-description", {
                    source: groupLabel,
                    target: targetGroupLabel,
                  })}
                </AlertDialog.Description>
              </AlertDialog.Header>
              <p className={styles.dialogNote}>
                {t("admin.groups.membership.transfer.dialog-note")}
              </p>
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
