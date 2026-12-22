import { useTranslate } from "@kanjou/react"

import CoinBoldIcon from "~icons/ph/coin-bold"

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
      <CoinBoldIcon className={styles.coin} />
    </strong>
  )
}
