import { useTranslate } from '@kanjou/react'

import type { StudentProfileResponse } from '#/api/types'
import { Drawer, IconButton } from '#/components/ui'
import { cn } from '#/lib/cn'
import { UserAvatar } from '#/routes/-components/user-avatar'
import type { Avatar as AvatarName } from '#/routes/-constants/constants'

import { BalanceChange } from './components/balance-change'
import { RecentTransactions } from './components/recent-transactions'
import { useStudentDrawer } from './hooks/use-student-drawer'

import styles from './student-drawer.module.css'

export interface StudentDrawerProps {
  isOpen: boolean
  groupId: number
  student: (StudentProfileResponse & { avatar: AvatarName }) | null
  onOpenChange: (open: boolean) => void
  onOpenChangeComplete: (open: boolean) => void
}

export const StudentDrawer = (props: StudentDrawerProps) => {
  const studentDrawer = useStudentDrawer(props)

  const t = useTranslate()

  return (
    <Drawer.Root
      open={props.isOpen}
      onOpenChange={studentDrawer.handleOpenChange}
      onOpenChangeComplete={props.onOpenChangeComplete}
      showSwipeHandle
    >
      <Drawer.Content>
        {!!props.student && (
          <>
            <Drawer.Header>
              <Drawer.Title className={styles.titleRow}>
                <button
                  type="button"
                  className={styles.studentWrap}
                  onClick={studentDrawer.handleViewProfile}
                  title={t('step.success.profile')}
                >
                  <UserAvatar
                    name={props.student.name}
                    avatar={props.student.avatar}
                    avatarRing={props.student.avatar_ring}
                    className={styles.avatar}
                  />
                  <span className={styles.studentDetails}>
                    <span className={styles.studentName}>{props.student.name}</span>
                    <span
                      className={styles.studentBalance}
                      aria-label={`${t('coins.amount', { count: props.student.balance })} ${t('coins.unit', { count: props.student.balance })}`}
                    >
                      <span aria-hidden="true">
                        {t('coins.amount', { count: props.student.balance })}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn('i-ph:coin-bold', styles.balanceIcon)}
                      />
                    </span>
                  </span>
                </button>
                <IconButton
                  type="button"
                  onClick={studentDrawer.handleEditStudent}
                  aria-label={t('student.profile.edit')}
                  title={t('student.profile.edit')}
                >
                  <span aria-hidden="true" className="i-ph:pencil-simple-bold" />
                </IconButton>
              </Drawer.Title>
            </Drawer.Header>
            <BalanceChange
              key={`${studentDrawer.groupId}:${props.student.id}:${props.isOpen}`}
              studentId={props.student.id}
              groupId={studentDrawer.groupId}
              isEnabled={props.isOpen}
              onSuccess={studentDrawer.handleClose}
            >
              <RecentTransactions
                key={props.student.id}
                studentId={props.student.id}
                studentName={props.student.name}
                groupId={studentDrawer.groupId}
                isEnabled={props.isOpen}
                onViewAll={studentDrawer.handleViewHistory}
              />
            </BalanceChange>
          </>
        )}
      </Drawer.Content>
    </Drawer.Root>
  )
}
