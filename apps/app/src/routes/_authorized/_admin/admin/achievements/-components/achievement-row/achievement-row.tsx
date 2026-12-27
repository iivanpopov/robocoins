import { useTranslate } from "@kanjou/react"
import { Card, IconButton } from "@robocoins/ui"
import { Link } from "@tanstack/react-router"

import CoinBoldIcon from "~icons/solar/star-circle-bold"
import TrashBoldIcon from "~icons/solar/trash-bin-trash-bold"

import type { AchievementResponse } from "#/api/types"
import { AchievementArtwork } from "#/routes/_authorized/-components/achievements"

import styles from "./achievement-row.module.css"

export interface AchievementRowProps {
  achievement: AchievementResponse
}

export const AchievementRow = ({ achievement }: AchievementRowProps) => {
  const t = useTranslate()

  return (
    <Card.Root render={<article />}>
      <Card.Row>
        <Card.Media>
          <AchievementArtwork requiredCoins={achievement.required_coins} size="md" />
        </Card.Media>
        <Card.Content>
          <Card.Title render={<h2 />}>{achievement.name}</Card.Title>
          {!!achievement.description && (
            <Card.Description>{achievement.description}</Card.Description>
          )}
        </Card.Content>
        <Card.Meta>
          {achievement.required_coins !== null && (
            <span className={styles.coins}>
              {t("coins.amount", { count: achievement.required_coins })}
              <CoinBoldIcon />
            </span>
          )}
          <IconButton
            variant="ghost"
            nativeButton={false}
            aria-label={t("admin.achievements.list.delete")}
            title={t("admin.achievements.list.delete")}
            render={
              <Link
                to="/admin/achievements/$achievementId/delete"
                params={{ achievementId: achievement.id }}
              />
            }
          >
            <TrashBoldIcon />
          </IconButton>
        </Card.Meta>
      </Card.Row>
    </Card.Root>
  )
}
