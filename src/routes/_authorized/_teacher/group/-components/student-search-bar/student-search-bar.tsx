import { useTranslate } from '@kanjou/react'
import type { ChangeEvent } from 'react'

import { IconButton, InputGroup, Popover } from '#/components/ui'
import { cn } from '#/lib/cn'

import { StudentSortOrder } from '../../-constants'

import styles from './student-search-bar.module.css'

export interface StudentSearchBarProps {
  searchQuery: string
  onSearchChange: (query: string) => void
  sortOrder: StudentSortOrder
  onSortChange: (sortOrder: StudentSortOrder) => void
}

const SORT_ORDERS = Object.values(StudentSortOrder)
const SORT_TRANSLATION_KEYS = {
  NameAsc: 'sort.name-asc',
  NameDesc: 'sort.name-desc',
  BalanceDesc: 'sort.balance-desc',
  BalanceAsc: 'sort.balance-asc',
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
    onSearchChange('')
  }

  const hasSearchValue = !!searchQuery

  return (
    <div className={styles.row}>
      <InputGroup.Root className={styles['search-wrapper']}>
        <InputGroup.Addon align="inline-start">
          <span className="i-ph:magnifying-glass-bold" />
        </InputGroup.Addon>
        <InputGroup.Input
          type="text"
          placeholder={t('field.student-search.placeholder')}
          value={searchQuery}
          onChange={handleInputChange}
        />
        {hasSearchValue && (
          <InputGroup.Addon align="inline-end">
            <InputGroup.Button onClick={handleClearSearch} title={t('action.clear-search.title')}>
              <span className="i-ph:x-bold" />
            </InputGroup.Button>
          </InputGroup.Addon>
        )}
      </InputGroup.Root>

      <Popover.Root>
        <Popover.Trigger render={<IconButton title={t('sort.students')} />}>
          <span className="i-ph:arrows-down-up-bold" />
        </Popover.Trigger>

        <Popover.Content align="end">
          <Popover.Title className={styles['popover-title']}>{t('sort.title')}</Popover.Title>
          {SORT_ORDERS.map((order) => {
            const isActive = sortOrder === order

            return (
              <Popover.Close
                key={order}
                className={styles['popover-option']}
                data-active={isActive || undefined}
                onClick={() => onSortChange(order)}
              >
                <span>{t(SORT_TRANSLATION_KEYS[order])}</span>
                {isActive && <span className={cn('i-ph:check-bold', styles['check-icon'])} />}
              </Popover.Close>
            )
          })}
        </Popover.Content>
      </Popover.Root>
    </div>
  )
}
