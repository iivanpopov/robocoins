import { useTranslate } from '@kanjou/react'
import type { ReactNode } from 'react'

import type { RewardResponse } from '#/api/types'
import { Button } from '#/components/ui'
import { cn } from '#/lib/cn'

import styles from './goal-card.module.css'

export interface GoalCardProps {
  goal: RewardResponse | null
  balance: number
  remainingBalance: number
  progressPercent: number
  isCompleted: boolean
  onOpenShop: () => void
}

interface GoalCardRootProps {
  children: ReactNode
}

const Root = ({ children }: GoalCardRootProps) => (
  <article className={styles.root}>{children}</article>
)

const Content = (props: GoalCardProps) => {
  const t = useTranslate()

  if (!props.goal) {
    return (
      <div className={styles.content}>
        <h2 className={styles.title}>{t('profile.goal.none')}</h2>
        <p className={styles.remaining}>{t('profile.goal.shop')}</p>
        <Button className={styles.action} data-variant="info" onClick={props.onOpenShop}>
          {t('profile.goal.choose')}
          <span aria-hidden="true" className="i-ph:arrow-right-bold" />
        </Button>
      </div>
    )
  }

  const progress = Math.min(100, Math.max(0, props.progressPercent))

  return (
    <div className={styles.content}>
      <div className={styles.heading}>
        <h2 className={styles.title}>{props.goal.name}</h2>
        <Button className={styles.change} variant="link" onClick={props.onOpenShop}>
          {t('profile.goal.change')}
          <span aria-hidden="true" className="i-ph:caret-right-bold" />
        </Button>
      </div>
      <p className={styles.saved}>
        <strong>
          {t('profile.goal.progress', { saved: props.balance, price: props.goal.price })}
        </strong>
        <span aria-hidden="true" className={cn('i-ph:coin-bold', styles.coin)} />
      </p>
      <div
        className={styles.track}
        role="progressbar"
        aria-label={props.goal.name}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
      >
        <span
          className={styles.fill}
          data-active={progress > 0 || undefined}
          data-completed={props.isCompleted || undefined}
          style={{ width: `${progress}%` }}
        />
      </div>
      {!props.isCompleted && (
        <p className={styles.remaining}>
          {t('profile.goal.remaining', { count: props.remainingBalance })}
        </p>
      )}
      {props.isCompleted && <p className={styles.remaining}>{t('profile.goal.completed')}</p>}
    </div>
  )
}

const Snow = () => (
  <span className={styles.snow} aria-hidden="true">
    <svg className={styles.cap} focusable="false" viewBox="0 0 400 24" preserveAspectRatio="none">
      <path
        d="M0 13C0 8 3 5 9 5C42 5 65 2 106 2C158 2 186 5 232 5C271 5 299 3 335 4L391 5C397 5 400 8 400 13V15C389 16 375 14 355 14C325 14 306 21 279 21C254 21 246 13 216 13C178 13 153 23 122 23C100 23 94 16 71 16C48 16 30 19 13 18C6 18 0 17 0 15Z"
        stroke="var(--foreground)"
        strokeWidth="3"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
    <svg className={styles.snowballs} focusable="false" viewBox="0 0 26 12">
      <circle cx="6" cy="6" r="3.5" />
      <circle cx="16" cy="7" r="2.5" />
    </svg>
  </span>
)

export const GoalCard = { Root, Content, Snow }
