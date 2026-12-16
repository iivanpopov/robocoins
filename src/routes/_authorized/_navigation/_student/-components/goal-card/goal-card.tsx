import type { ReactNode } from 'react'

import { useTranslate } from '@kanjou/react'

import ArrowRightBoldIcon from '~icons/ph/arrow-right-bold'
import CaretRightBoldIcon from '~icons/ph/caret-right-bold'
import CoinBoldIcon from '~icons/ph/coin-bold'

import type { RewardResponse } from '#/api/types'

import { Button, Progress } from '#/components/ui'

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
          <ArrowRightBoldIcon />
        </Button>
      </div>
    )
  }

  const progress = Math.min(100, Math.max(0, props.progressPercent))
  const progressTone = props.isCompleted ? 'success' : 'brand'

  return (
    <div className={styles.content}>
      <div className={styles.heading}>
        <h2 className={styles.title}>{props.goal.name}</h2>
        <Button className={styles.change} variant="link" onClick={props.onOpenShop}>
          {t('profile.goal.change')}
          <CaretRightBoldIcon />
        </Button>
      </div>
      <p className={styles.saved}>
        <strong>
          {t('profile.goal.progress', { saved: props.balance, price: props.goal.price })}
        </strong>
        <CoinBoldIcon className={styles.coin} />
      </p>
      <Progress
        className={styles.track}
        max={100}
        value={Math.round(progress)}
        tone={progressTone}
        aria-label={props.goal.name}
      />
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
