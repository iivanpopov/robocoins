import { useTranslate } from "@kanjou/react"
import { Button } from "@robocoins/ui"

import SignOutBoldIcon from "~icons/solar/logout-2-bold"
import ArrowsLeftRightBoldIcon from "~icons/solar/sort-horizontal-linear"

import type { GroupCardData } from "#/routes/_authorized/-components/group-card"
import { GroupCard } from "#/routes/_authorized/-components/group-card"

import styles from "./membership-row.module.css"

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
            <ArrowsLeftRightBoldIcon />
            {t("student.edit.groups.transfer-action")}
          </Button>
          <Button
            variant="ghost"
            className={styles.remove}
            onClick={() => onRemove(group)}
            disabled={isDisabled}
          >
            <SignOutBoldIcon />
            {t("student.edit.groups.remove-action")}
          </Button>
        </>
      }
    />
  )
}
