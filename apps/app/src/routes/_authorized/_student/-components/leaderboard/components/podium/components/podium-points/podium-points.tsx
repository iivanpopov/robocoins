import { useTranslate } from "@kanjou/react"

import StarCircleBoldDuotoneIcon from "~icons/solar/star-circle-bold-duotone"

import styles from "./podium-points.module.css"

interface PodiumPointsProps {
  balance: number
}

export const PodiumPoints = ({ balance }: PodiumPointsProps) => {
  const t = useTranslate()

  return (
    <strong
      className={styles.points}
      aria-label={t("leaderboard.points.label", { count: balance })}
    >
      {t("coins.amount", { count: balance })}
      <span data-duotone className={styles.coin} aria-hidden="true">
        <StarCircleBoldDuotoneIcon />
      </span>
    </strong>
  )
}
