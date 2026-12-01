import { useTranslate } from '@kanjou/react'
import { ChangeEvent } from 'react'

import {
  IconButton,
  InputGroup,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from '#/components/ui'
import { cn } from '#/utils/cn'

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
  searchQuery,
  onSearchChange,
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

      <Popover>
        <PopoverTrigger render={<IconButton title={t('sort.students')} />}>
          <span className="i-ph:arrows-down-up-bold" />
        </PopoverTrigger>

        <PopoverContent align="end">
          <PopoverTitle className={styles['popover-title']}>{t('sort.title')}</PopoverTitle>
          {SORT_ORDERS.map((order) => {
            const isActive = sortOrder === order

            return (
              <PopoverClose
                key={order}
                className={styles['popover-option']}
                data-active={isActive || undefined}
                onClick={() => onSortChange(order)}
              >
                <span>{t(SORT_TRANSLATION_KEYS[order])}</span>
                {isActive && <span className={cn('i-ph:check-bold', styles['check-icon'])} />}
              </PopoverClose>
            )
          })}
        </PopoverContent>
      </Popover>
    </div>
  )
}
