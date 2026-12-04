import { useTranslate } from '@kanjou/react'
import { useState } from 'react'

import { Drawer, Input, Loader } from '#/components/ui'
import { InlineError } from '#/routes/-components'
import type { GroupCardData } from '#/routes/_authorized/-components/group-card'
import { GroupCard } from '#/routes/_authorized/-components/group-card'

import type { GroupOptions, GroupSelection } from '../../lib'

import styles from './group-picker.module.css'

export interface GroupPickerProps {
  mode: GroupSelection['kind']
  options: GroupOptions
  onClose: () => void
  onRetry: () => void
  onSelect: (group: GroupCardData) => void
}

export const GroupPicker = ({ options, onClose, mode, onRetry, onSelect }: GroupPickerProps) => {
  const t = useTranslate()

  const [searchQuery, setSearchQuery] = useState('')

  const query = searchQuery.trim().toLowerCase()
  const filteredGroups = options.groups.filter(
    (group) =>
      !query ||
      group.name.toLowerCase().includes(query) ||
      group.courseName.toLowerCase().includes(query),
  )

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) onClose()
  }

  return (
    <Drawer.Root open onOpenChange={handleOpenChange} showSwipeHandle>
      <Drawer.Content>
        <div className={styles.sheet}>
          <Drawer.Header>
            <Drawer.Title className={styles['sheet-title']}>
              {t(`student.edit.groups.${mode}-picker-title`)}
            </Drawer.Title>
          </Drawer.Header>
          <Input
            value={searchQuery}
            placeholder={t('field.group-search.placeholder')}
            autoComplete="off"
            onChange={(event) => setSearchQuery(event.target.value)}
          />
          {options.isPending && <Loader className={styles.loader} />}
          {options.isError && (
            <InlineError onRetry={onRetry} isRetrying={options.isRetrying}>
              {t('group.error')}
            </InlineError>
          )}
          {!options.isPending && !options.isError && !options.groups.length && (
            <p className={styles.empty}>{t('student.edit.groups.target-empty')}</p>
          )}
          {!options.isPending &&
            !options.isError &&
            !!options.groups.length &&
            !filteredGroups.length && <p className={styles.empty}>{t('student.empty')}</p>}
          <div className={styles.options}>
            {filteredGroups.map((group) => (
              <GroupCard
                key={group.id}
                group={group}
                render={<button type="button" onClick={() => onSelect(group)} />}
              />
            ))}
          </div>
        </div>
      </Drawer.Content>
    </Drawer.Root>
  )
}
