import { useTranslate } from '@kanjou/react'
import { Link } from '@tanstack/react-router'

import type { AchievementResponse } from '#/api/types'
import { Button } from '#/components/ui'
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
    <article className={styles.row}>
      <AchievementArtwork requiredCoins={achievement.required_coins} size="md" />
      <div className={styles.body}>
        <h2 className={styles.name}>{achievement.name}</h2>
        <p className={styles.description}>{achievement.description}</p>
        <p className={styles.meta}>
          <span>{t(`admin.achievements.form.type.${achievement.type}`)}</span>
          {achievement.required_coins !== null && <span>{t(tier.labelKey)}</span>}
          {achievement.required_coins !== null && (
            <span className={styles.threshold}>
              {t('achievements.required', { count: achievement.required_coins })}
            </span>
          )}
        </p>
      </div>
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
    </article>
  )
}
