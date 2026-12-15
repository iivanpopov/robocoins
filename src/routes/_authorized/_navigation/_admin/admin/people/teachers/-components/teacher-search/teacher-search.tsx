import { useTranslate } from '@kanjou/react'
import { type ChangeEvent } from 'react'

import MagnifyingGlassBoldIcon from '~icons/ph/magnifying-glass-bold'
import XBoldIcon from '~icons/ph/x-bold'

import { InputGroup } from '#/components/ui'

import styles from './teacher-search.module.css'

export interface TeacherSearchProps {
  searchQuery: string
  onSearchChange: (query: string) => void
}

export const TeacherSearch = ({ onSearchChange, searchQuery }: TeacherSearchProps) => {
  const t = useTranslate()

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    onSearchChange(event.target.value)
  }

  const handleClearSearch = () => {
    onSearchChange('')
  }

  return (
    <InputGroup.Root className={styles.root}>
      <InputGroup.Addon align="inline-start">
        <MagnifyingGlassBoldIcon />
      </InputGroup.Addon>
      <InputGroup.Input
        type="search"
        aria-label={t('admin.teachers.search.label')}
        placeholder={t('admin.teachers.search.placeholder')}
        value={searchQuery}
        onChange={handleInputChange}
      />
      {!!searchQuery && (
        <InputGroup.Addon align="inline-end">
          <InputGroup.Button onClick={handleClearSearch} title={t('action.clear-search.title')}>
            <XBoldIcon />
          </InputGroup.Button>
        </InputGroup.Addon>
      )}
    </InputGroup.Root>
  )
}
