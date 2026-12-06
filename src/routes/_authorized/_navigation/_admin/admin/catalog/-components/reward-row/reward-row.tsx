import { useTranslate } from '@kanjou/react'
import { Link } from '@tanstack/react-router'

import type { RewardResponse } from '#/api/types'
import { Card } from '#/components/ui'
import { cn } from '#/lib/cn'

import { RewardCategoryName } from '../reward-category-name'

import styles from './reward-row.module.css'

export interface RewardRowProps {
  reward: RewardResponse
}

export const RewardRow = ({ reward }: RewardRowProps) => {
  const t = useTranslate()

  return (
    <Card.Root>
      <Card.Row render={<Link to="/admin/catalog/$rewardId" params={{ rewardId: reward.id }} />}>
        <Card.Media className={styles.icon} aria-hidden="true">
          <span
            className={cn(
              styles.symbol,
              reward.type === 'reward' && 'i-ph:cube-bold',
              reward.type === 'privilege' && 'i-ph:star-four-bold',
            )}
          />
        </Card.Media>
        <Card.Content>
          <Card.Title>{reward.name}</Card.Title>
          <Card.Description className={styles.meta}>
            <span>{t(`admin.catalog.type.${reward.type}`)},</span>
            <RewardCategoryName category={reward.course_category} />
          </Card.Description>
        </Card.Content>
        <Card.Meta>
          <span className={styles.price}>
            {t('coins.amount', { count: reward.price })}
            <span className="i-ph:coin-bold" aria-hidden="true" />
          </span>
          <Card.Indicator kind="navigate" />
        </Card.Meta>
      </Card.Row>
    </Card.Root>
  )
}
