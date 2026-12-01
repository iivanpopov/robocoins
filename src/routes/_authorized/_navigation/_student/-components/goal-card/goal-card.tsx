import { useTranslate } from '@kanjou/react'

import type { RewardResponse } from '#/api/types'
import { Button } from '#/components/ui'
import { cn } from '#/utils/cn'

import styles from './goal-card.module.css'

export interface GoalCardProps {
  goal: RewardResponse | null
  balance: number
  remainingBalance: number
  progressPercent: number
  isCompleted: boolean
  onOpenShop: () => void
}

export const GoalCard = (props: GoalCardProps) => {
  const t = useTranslate()

  if (!props.goal) {
    return (
      <article className={styles.card}>
        <div className={styles.content}>
          <span className={styles.kicker}>{t('profile.goal.kicker')}</span>
          <h2 className={styles.title}>{t('profile.goal.none')}</h2>
          <p className={styles.remaining}>{t('profile.goal.shop')}</p>
          <Button className={styles.action} data-variant="info" onClick={props.onOpenShop}>
            {t('profile.goal.choose')}
            <span aria-hidden="true" className="i-ph:arrow-right-bold" />
          </Button>
        </div>
      </article>
    )
  }

  const progress = Math.min(100, Math.max(0, props.progressPercent))

  return (
    <article className={cn(styles.card, props.isCompleted && styles.completed)}>
      <div className={styles.content}>
        <div className={styles.heading}>
          <span className={styles.kicker}>{t('profile.goal.kicker')}</span>
          <Button className={styles.change} variant="link" onClick={props.onOpenShop}>
            {t('profile.goal.change')}
            <span aria-hidden="true" className="i-ph:caret-right-bold" />
          </Button>
        </div>
        <h2 className={styles.title}>{props.goal.name}</h2>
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
          <span className={styles.fill} style={{ width: `${progress}%` }} />
        </div>
        {!props.isCompleted && (
          <p className={styles.remaining}>
            {t('profile.goal.remaining', { count: props.remainingBalance })}
          </p>
        )}
        {props.isCompleted && <p className={styles.remaining}>{t('profile.goal.completed')}</p>}
      </div>
    </article>
  )
}
