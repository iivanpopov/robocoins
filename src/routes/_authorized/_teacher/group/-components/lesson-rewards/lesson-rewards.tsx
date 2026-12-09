import { useTranslate } from '@kanjou/react'

import { cn } from '#/lib/cn'

import { useLessonRewards } from './hooks/use-lesson-rewards'

import recencyStyles from '../reward-recency.module.css'
import styles from './lesson-rewards.module.css'

const REASON_ICONS: Record<string, string> = {
  theory: 'i-ph:book-open-bold',
  practice_completed: 'i-ph:wrench-bold',
  additional_task_completed: 'i-ph:lightning-bold',
  activity: 'i-ph:hand-bold',
  answer: 'i-ph:chat-circle-bold',
  homework: 'i-ph:house-bold',
  initiative: 'i-ph:lightbulb-bold',
  teamwork: 'i-ph:users-bold',
}

interface LessonRewardsProps {
  studentId: number
  now: number
}

export const LessonRewards = (props: LessonRewardsProps) => {
  const lessonRewards = useLessonRewards(props)
  const t = useTranslate()

  if (lessonRewards.isError) {
    return <span className={styles.error}>{t('group.rewards.error')}</span>
  }

  if (!lessonRewards.rewards.length) return null

  return (
    <span className={styles.root}>
      {lessonRewards.rewards.map((reward) => {
        const label = t('group.rewards.detail', {
          reason: t.unsafe(`reason.${reward.reason}`),
          count: reward.count,
          date: new Date(reward.latest),
        })

        return (
          <span
            key={reward.reason}
            className={cn(styles.reward, recencyStyles.marker)}
            data-recency={reward.recency}
            title={label}
            role="img"
            aria-label={label}
          >
            <span
              aria-hidden="true"
              className={cn(REASON_ICONS[reward.reason] ?? 'i-ph:star-bold', styles.icon)}
            />
            <span aria-hidden="true">{reward.count}</span>
          </span>
        )
      })}
    </span>
  )
}
