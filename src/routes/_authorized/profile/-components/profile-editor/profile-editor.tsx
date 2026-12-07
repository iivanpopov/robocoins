import { useTranslate } from '@kanjou/react'

import { Button, Field, IconButton, Input, Loader } from '#/components/ui'
import { cn } from '#/lib/cn'
import { AvatarPicker, EffectPicker, InlineError } from '#/routes/-components'
import { UserAvatar } from '#/routes/-components/user-avatar'
import { type AvailableAvatarRing, type Avatar, type AvatarRing } from '#/routes/-constants'

import { type ProfileEditorTab, type ProfileField, type ProfileFieldSaveState } from '../../-lib'

import styles from './profile-editor.module.css'

export interface ProfileEditorProps {
  name: string
  nicknameDraft: string
  avatarDraft: Avatar
  ringDraft: AvatarRing
  persistedRing: AvatarRing
  activeTab: ProfileEditorTab
  fieldSaveStates: Record<ProfileField, ProfileFieldSaveState>
  isNicknameSaving: boolean
  isNicknameEmpty: boolean
  hasNicknameChanges: boolean
  onNicknameChange: (value: string) => void
  onSaveNickname: () => void
  onAvatarSelect: (avatar: Avatar) => void
  onRingSelect: (ring: AvailableAvatarRing) => void
  onTabChange: (tab: ProfileEditorTab) => void
}

export const ProfileEditor = (props: ProfileEditorProps) => {
  const t = useTranslate()

  const hasAvatarError = props.fieldSaveStates.avatar === 'error'
  const hasRingError = props.fieldSaveStates.ring === 'error'

  return (
    <div className={styles.root}>
      <article className={styles.identity}>
        <UserAvatar
          key={props.ringDraft}
          name={props.nicknameDraft || props.name}
          avatar={props.avatarDraft}
          avatarRing={props.ringDraft}
          className={styles.preview}
        />
        <form
          noValidate
          className={styles.identityInfo}
          onSubmit={(event) => {
            event.preventDefault()
            props.onSaveNickname()
          }}
        >
          <Field>
            <Field.Label htmlFor="profile-nickname">{t('profile.edit.nickname.label')}</Field.Label>
            <div className={styles.nicknameRow}>
              <Input
                id="profile-nickname"
                name="nickname"
                value={props.nicknameDraft}
                placeholder={t('profile.edit.nickname.placeholder')}
                maxLength={200}
                autoComplete="off"
                disabled={props.isNicknameSaving}
                aria-invalid={props.fieldSaveStates.nickname === 'error'}
                onChange={(event) => props.onNicknameChange(event.target.value)}
              />
              <IconButton
                type="submit"
                className={styles.nicknameSave}
                disabled={!props.hasNicknameChanges || props.isNicknameSaving}
                aria-busy={props.isNicknameSaving}
                aria-label={t('action.save-nickname')}
                title={t('action.save-nickname')}
              >
                {props.isNicknameSaving && <Loader />}
                {!props.isNicknameSaving && <span aria-hidden="true" className="i-ph:check-bold" />}
              </IconButton>
            </div>
          </Field>
          {props.fieldSaveStates.nickname === 'error' && (
            <InlineError>
              {props.isNicknameEmpty && t('profile.edit.nickname.required')}
              {!props.isNicknameEmpty && t('profile.edit.nickname.error')}
            </InlineError>
          )}
        </form>
      </article>

      <section className={styles.personalization} aria-label={t('profile.edit.personalization')}>
        <div className={styles.tabs} role="group" aria-label={t('profile.edit.personalization')}>
          <Button
            type="button"
            className={styles.tab}
            data-error={hasAvatarError || undefined}
            aria-pressed={props.activeTab === 'avatar'}
            onClick={() => props.onTabChange('avatar')}
          >
            {hasAvatarError && (
              <span aria-hidden="true" className={cn('i-ph:warning-circle-bold', styles.tabIcon)} />
            )}
            {t('profile.edit.tab.avatar')}
          </Button>
          <Button
            type="button"
            className={styles.tab}
            data-error={hasRingError || undefined}
            aria-pressed={props.activeTab === 'ring'}
            onClick={() => props.onTabChange('ring')}
          >
            {hasRingError && (
              <span aria-hidden="true" className={cn('i-ph:warning-circle-bold', styles.tabIcon)} />
            )}
            {t('profile.edit.tab.ring')}
          </Button>
        </div>

        {props.activeTab === 'avatar' && (
          <AvatarPicker
            value={props.avatarDraft}
            onChange={props.onAvatarSelect}
            name={props.nicknameDraft || props.name}
          />
        )}

        {props.activeTab === 'avatar' && props.fieldSaveStates.avatar === 'error' && (
          <InlineError>{t('profile.edit.avatar.error')}</InlineError>
        )}

        {props.activeTab === 'ring' && (
          <EffectPicker
            name={props.nicknameDraft || props.name}
            avatar={props.avatarDraft}
            value={props.ringDraft}
            persistedValue={props.persistedRing}
            onChange={props.onRingSelect}
          />
        )}

        {props.activeTab === 'ring' && props.fieldSaveStates.ring === 'error' && (
          <InlineError>{t('profile.edit.ring.error')}</InlineError>
        )}
      </section>
    </div>
  )
}
