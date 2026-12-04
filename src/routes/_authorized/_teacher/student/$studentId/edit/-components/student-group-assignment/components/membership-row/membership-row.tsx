import { useTranslate } from '@kanjou/react'

import { Button } from '#/components/ui'
import { GroupCard, type GroupCardData } from '#/routes/_authorized/-components/group-card'

import styles from './membership-row.module.css'

interface MembershipRowProps {
  group: GroupCardData
  isDisabled: boolean
  onTransfer: (group: GroupCardData) => void
  onRemove: (group: GroupCardData) => void
}

export const MembershipRow = ({ group, onTransfer, isDisabled, onRemove }: MembershipRowProps) => {
  const t = useTranslate()

  return (
    <GroupCard
      group={group}
      actions={
        <>
          <Button variant="ghost" onClick={() => onTransfer(group)} disabled={isDisabled}>
            <span aria-hidden="true" className="i-ph:arrows-left-right-bold" />
            {t('student.edit.groups.transfer-action')}
          </Button>
          <Button
            variant="ghost"
            className={styles.remove}
            onClick={() => onRemove(group)}
            disabled={isDisabled}
          >
            <span aria-hidden="true" className="i-ph:sign-out-bold" />
            {t('student.edit.groups.remove-action')}
          </Button>
        </>
      }
    />
  )
}
