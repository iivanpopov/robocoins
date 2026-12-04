import { useTranslate } from '@kanjou/react'
import { type ChangeEvent, useId } from 'react'

import { Field, InputGroup } from '#/components/ui'

import styles from './teacher-search.module.css'

export interface TeacherSearchProps {
  searchQuery: string
  onSearchChange: (query: string) => void
}

export const TeacherSearch = ({ onSearchChange, searchQuery }: TeacherSearchProps) => {
  const t = useTranslate()
  const searchId = useId()

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    onSearchChange(event.target.value)
  }

  const handleClearSearch = () => {
    onSearchChange('')
  }

  return (
    <Field className={styles.root}>
      <Field.Label htmlFor={searchId}>{t('admin.teachers.search.label')}</Field.Label>
      <InputGroup.Root>
        <InputGroup.Addon align="inline-start">
          <span className="i-ph:magnifying-glass-bold" aria-hidden="true" />
        </InputGroup.Addon>
        <InputGroup.Input
          id={searchId}
          type="search"
          placeholder={t('admin.teachers.search.placeholder')}
          value={searchQuery}
          onChange={handleInputChange}
        />
        {!!searchQuery && (
          <InputGroup.Addon align="inline-end">
            <InputGroup.Button onClick={handleClearSearch} title={t('action.clear-search.title')}>
              <span className="i-ph:x-bold" aria-hidden="true" />
            </InputGroup.Button>
          </InputGroup.Addon>
        )}
      </InputGroup.Root>
    </Field>
  )
}
