import { useTranslate } from '@kanjou/react'
import { ChangeEvent } from 'react'

import { InputGroup } from '#/components/ui'

import styles from './teacher-search.module.css'

export interface TeacherSearchProps {
  searchQuery: string
  onSearchChange: (query: string) => void
}

export function TeacherSearch({ searchQuery, onSearchChange }: TeacherSearchProps) {
  const t = useTranslate()

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    onSearchChange(event.target.value)
  }

  function handleClearSearch() {
    onSearchChange('')
  }

  return (
    <InputGroup.Root className={styles.search}>
      <InputGroup.Addon align="inline-start">
        <span className="i-ph:magnifying-glass-bold" />
      </InputGroup.Addon>
      <InputGroup.Input
        type="search"
        placeholder={t('admin.teachers.search.placeholder')}
        value={searchQuery}
        onChange={handleInputChange}
      />
      {!!searchQuery && (
        <InputGroup.Addon align="inline-end">
          <InputGroup.Button onClick={handleClearSearch} title={t('action.clear-search.title')}>
            <span className="i-ph:x-bold" />
          </InputGroup.Button>
        </InputGroup.Addon>
      )}
    </InputGroup.Root>
  )
}
