import { useTranslate } from '@kanjou/react'
import { Link } from '@tanstack/react-router'

import CoinBoldIcon from '~icons/ph/coin-bold'
import CubeBoldIcon from '~icons/ph/cube-bold'
import StarFourBoldIcon from '~icons/ph/star-four-bold'

import type { RewardResponse } from '#/api/types'

import { Card } from '#/components/ui'

import { RewardCategoryName } from '../reward-category-name'

import styles from './reward-row.module.css'

export interface RewardRowProps {
  reward: RewardResponse
}

export const RewardRow = ({ reward }: RewardRowProps) => {
  const t = useTranslate()

  const Icon = reward.type === 'privilege' ? StarFourBoldIcon : CubeBoldIcon

  return (
    <Card.Root>
      <Card.Row render={<Link to="/admin/catalog/$rewardId" params={{ rewardId: reward.id }} />}>
        <Card.Media className={styles.icon} aria-hidden="true">
          <Icon className={styles.symbol} />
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
            <CoinBoldIcon />
          </span>
          <Card.Indicator kind="navigate" />
        </Card.Meta>
      </Card.Row>
    </Card.Root>
  )
}
