import { useTranslate } from '@kanjou/react'
import { Link } from '@tanstack/react-router'

import type { AchievementResponse } from '#/api/types'
import { Button, Card } from '#/components/ui'
import {
  AchievementArtwork,
  getAchievementArtworkTier,
} from '#/routes/_authorized/-components/achievements'

import styles from './achievement-row.module.css'

export interface AchievementRowProps {
  achievement: AchievementResponse
}

export const AchievementRow = ({ achievement }: AchievementRowProps) => {
  const t = useTranslate()
  const tier = getAchievementArtworkTier(achievement.required_coins)

  return (
    <Card.Root render={<article />}>
      <Card.Row align="start">
        <Card.Media>
          <AchievementArtwork requiredCoins={achievement.required_coins} size="md" />
        </Card.Media>
        <Card.Content>
          <Card.Title render={<h2 />}>{achievement.name}</Card.Title>
          <Card.Description>{achievement.description}</Card.Description>
          <p className={styles.meta}>
            <span>{t(`admin.achievements.form.type.${achievement.type}`)}</span>
            {achievement.required_coins !== null && <span>{t(tier.label)}</span>}
            {achievement.required_coins !== null && (
              <span className={styles.threshold}>
                {t('achievements.required', { count: achievement.required_coins })}
              </span>
            )}
          </p>
        </Card.Content>
        <Button
          variant="ghost"
          nativeButton={false}
          render={
            <Link
              to="/admin/achievements/$achievementId/delete"
              params={{ achievementId: achievement.id }}
            />
          }
        >
          {t('admin.achievements.list.delete')}
        </Button>
      </Card.Row>
    </Card.Root>
  )
}
