import type { ChangeEvent } from "react"
import { useTranslate } from "@kanjou/react"
import { IconButton, InputGroup, Popover } from "@robocoins/ui"

import CheckBoldIcon from "~icons/solar/check-bold"
import XBoldIcon from "~icons/solar/close-bold"
import MagnifyingGlassBoldIcon from "~icons/solar/rounded-magnifer-bold"
import ArrowsDownUpBoldIcon from "~icons/solar/sort-vertical-linear"

import { StudentSortOrder } from "../../-constants"

import styles from "./student-search-bar.module.css"

export interface StudentSearchBarProps {
  searchQuery: string
  onSearchChange: (query: string) => void
  sortOrder: StudentSortOrder
  onSortChange: (sortOrder: StudentSortOrder) => void
}

const SORT_ORDERS = Object.values(StudentSortOrder)
const SORT_TRANSLATION_KEYS = {
  NameAsc: "sort.name-asc",
  NameDesc: "sort.name-desc",
  BalanceDesc: "sort.balance-desc",
  BalanceAsc: "sort.balance-asc",
} as const satisfies Record<StudentSortOrder, string>

export const StudentSearchBar = ({
  onSearchChange,
  searchQuery,
  sortOrder,
  onSortChange,
}: StudentSearchBarProps) => {
  const t = useTranslate()

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    onSearchChange(event.target.value)
  }

  const handleClearSearch = () => {
    onSearchChange("")
  }

  const hasSearchValue = !!searchQuery

  return (
    <div className={styles.row}>
      <InputGroup.Root className={styles.searchWrapper}>
        <InputGroup.Addon align="inline-start">
          <MagnifyingGlassBoldIcon />
        </InputGroup.Addon>
        <InputGroup.Input
          type="text"
          placeholder={t("field.student-search.placeholder")}
          value={searchQuery}
          onChange={handleInputChange}
        />
        {hasSearchValue && (
          <InputGroup.Addon align="inline-end">
            <InputGroup.Button onClick={handleClearSearch} title={t("action.clear-search.title")}>
              <XBoldIcon />
            </InputGroup.Button>
          </InputGroup.Addon>
        )}
      </InputGroup.Root>

      <Popover.Root>
        <Popover.Trigger render={<IconButton title={t("sort.students")} />}>
          <ArrowsDownUpBoldIcon />
        </Popover.Trigger>

        <Popover.Content align="end">
          <Popover.Title className={styles.popoverTitle}>{t("sort.title")}</Popover.Title>
          {SORT_ORDERS.map((order) => {
            const isActive = sortOrder === order

            return (
              <Popover.Close
                key={order}
                className={styles.popoverOption}
                data-active={isActive || undefined}
                onClick={() => onSortChange(order)}
              >
                <span>{t(SORT_TRANSLATION_KEYS[order])}</span>
                {isActive && <CheckBoldIcon className={styles.checkIcon} />}
              </Popover.Close>
            )
          })}
        </Popover.Content>
      </Popover.Root>
    </div>
  )
}
