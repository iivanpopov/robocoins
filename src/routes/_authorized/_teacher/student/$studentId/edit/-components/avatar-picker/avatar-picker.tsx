import { useTranslate } from '@kanjou/react'

import { Button, Drawer, Loader } from '#/components/ui'
import { AvatarPicker as TiledAvatarPicker, InlineError } from '#/routes/-components'
import { type Avatar as AvatarName } from '#/routes/-constants'

import styles from './avatar-picker.module.css'

export interface AvatarPickerProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  value: AvatarName
  name: string
  onSelect: (avatar: AvatarName) => void
  onSave: () => void
  isSaving: boolean
  isError: boolean
  onRetry: () => void
}

export const AvatarPicker = (props: AvatarPickerProps) => {
  const t = useTranslate()

  return (
    <Drawer.Root open={props.isOpen} onOpenChange={props.onOpenChange} showSwipeHandle>
      <Drawer.Content>
        <div className={styles.layout}>
          <Drawer.Header>
            <Drawer.Title>{t('step.avatar.title')}</Drawer.Title>
          </Drawer.Header>
          <TiledAvatarPicker
            value={props.value}
            onChange={props.onSelect}
            name={props.name}
            isDisabled={props.isSaving}
          />
          {props.isError && (
            <InlineError onRetry={props.onRetry} isRetrying={props.isSaving}>
              {t('student.edit.avatar.error')}
            </InlineError>
          )}
          <Button
            variant="contain"
            onClick={props.onSave}
            disabled={props.isSaving}
            aria-busy={props.isSaving}
          >
            {props.isSaving && <Loader />}
            {t('action.save-avatar')}
          </Button>
        </div>
      </Drawer.Content>
    </Drawer.Root>
  )
}
