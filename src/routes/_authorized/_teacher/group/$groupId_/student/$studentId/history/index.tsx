import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import * as v from 'valibot'

import { getGroupByIdGroupIdGroupIdGetQueryOptions } from '#/api/hooks/useGetGroupByIdGroupIdGroupIdGet'
import { getTeacherGroupsTeacherGroupsGetQueryOptions } from '#/api/hooks/useGetTeacherGroupsTeacherGroupsGet'
import { AlertDialog, IconButton, Loader } from '#/components/ui'
import {
  getRewardHistoryQueryOptions,
  RewardHistory,
} from '#/routes/_authorized/-components/reward-history'
import { StudentNotFound } from '#/routes/_authorized/-components/student-not-found'

import { useStudentHistoryPage } from './-hooks'

const HistoryParamsSchema = v.object({
  groupId: v.pipe(
    v.string(),
    v.regex(/^\d+$/),
    v.transform(Number),
    v.safeInteger(),
    v.minValue(1),
  ),
  studentId: v.pipe(
    v.string(),
    v.regex(/^\d+$/),
    v.transform(Number),
    v.safeInteger(),
    v.minValue(1),
  ),
})

const StudentHistoryPage = () => {
  const { state, mutations, functions } = useStudentHistoryPage()

  const t = useTranslate()

  return (
    <>
      <RewardHistory
        studentId={state.studentId}
        studentName={state.studentName}
        isCancelling={mutations.cancelTransactionMutation.isPending}
        onCancel={functions.handleCancel}
        backLink={
          <IconButton
            nativeButton={false}
            render={<Link to="/group/$groupId" params={{ groupId: String(state.groupId) }} />}
            title={t('history.back')}
          >
            <span aria-hidden="true" className="i-ph:arrow-left-bold" />
          </IconButton>
        }
      />
      <AlertDialog.Root open={!!state.transaction} onOpenChange={functions.handleCancelOpenChange}>
        <AlertDialog.Content size="sm">
          <AlertDialog.Header>
            <AlertDialog.Title>{t('balance.cancel.action')}</AlertDialog.Title>
            {!!state.transaction && (
              <AlertDialog.Description>
                {t('award.cancel.confirm.trigger', { amount: state.transaction.amount })}
              </AlertDialog.Description>
            )}
          </AlertDialog.Header>
          <AlertDialog.Footer>
            <AlertDialog.Cancel disabled={mutations.cancelTransactionMutation.isPending}>
              {t('action.cancel')}
            </AlertDialog.Cancel>
            <AlertDialog.Action
              data-variant="danger"
              onClick={functions.handleConfirmCancel}
              disabled={mutations.cancelTransactionMutation.isPending}
              aria-busy={mutations.cancelTransactionMutation.isPending}
            >
              {mutations.cancelTransactionMutation.isPending && <Loader />}
              {t('action.confirm')}
            </AlertDialog.Action>
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </>
  )
}

export const Route = createFileRoute(
  '/_authorized/_teacher/group/$groupId_/student/$studentId/history/',
)({
  params: {
    parse: (params) => {
      const result = v.safeParse(HistoryParamsSchema, params)
      if (!result.success) throw notFound({ routeId: '__root__' })
      return result.output
    },
  },
  loader: async (props) => {
    const groups = await props.context.queryClient.query(
      getTeacherGroupsTeacherGroupsGetQueryOptions(),
    )
    if (!groups.some((group) => group.id === props.params.groupId))
      throw notFound({ routeId: '__root__' })

    const group = await props.context.queryClient.query(
      getGroupByIdGroupIdGroupIdGetQueryOptions({ path: { group_id: props.params.groupId } }),
    )
    const student = group.students?.find((value) => value.id === props.params.studentId)
    if (!student) throw notFound()

    await props.context.queryClient
      .infiniteQuery(getRewardHistoryQueryOptions(student.id))
      .catch(() => undefined)
    return student
  },
  notFoundComponent: StudentNotFound,
  component: StudentHistoryPage,
})
