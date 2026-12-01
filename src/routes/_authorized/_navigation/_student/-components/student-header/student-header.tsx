import { useTranslate } from '@kanjou/react'

import { UserAvatar } from '#/routes/-components/user-avatar'
import type { Avatar as AvatarName } from '#/routes/-constants'
import { cn } from '#/utils/cn'

import styles from './student-header.module.css'

export interface StudentHeaderProps {
  name: string
  avatar: AvatarName | null
  avatarRing: string | null
  balance: number
  streakDays: number
  hasStreak: boolean
  isStreakInactive: boolean
  hasNewReward: boolean
  greetingVariant: string
  captionVariant: string
  onOpenProfile: () => void
}

export const StudentHeader = (props: StudentHeaderProps) => {
  const t = useTranslate()

  return (
    <header className={styles.header}>
      <div className={styles.greeting}>
        <span className={styles['greeting-title']}>{t.unsafe(props.greetingVariant)}</span>
        <span className={styles['greeting-caption']}>{t.unsafe(props.captionVariant)}</span>
      </div>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.profile}
          onClick={props.onOpenProfile}
          title={t('student.profile.title')}
          aria-label={t('student.profile.title')}
        >
          <UserAvatar
            name={props.name}
            avatar={props.avatar}
            avatarRing={props.avatarRing}
            size="lg"
            className={styles.avatar}
          />
        </button>
        <div className={styles.stats}>
          {props.hasStreak && (
            <div
              className={styles.streak}
              data-inactive={props.isStreakInactive}
              title={t('daily-mission.streak', { count: props.streakDays })}
            >
              <span className="i-ph:flame-bold" aria-hidden="true" />
              <strong>{props.streakDays}</strong>
            </div>
          )}
          <div className={styles.balance} data-new={props.hasNewReward}>
            <span className={styles['balance-value']}>
              {t('coins.amount', { count: props.balance })}
            </span>
            <span aria-hidden="true" className={cn('i-ph:coin-bold', styles.coin)} />
          </div>
        </div>
      </div>
    </header>
  )
}
