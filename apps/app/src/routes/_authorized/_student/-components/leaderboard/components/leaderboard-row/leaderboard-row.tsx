import { useTranslate } from "@kanjou/react"

import CoinBoldIcon from "~icons/solar/star-circle-bold"

import type { BalanceLeaderboardEntry } from "#/api/types"
import { UserAvatar } from "#/routes/-components/user-avatar"

import styles from "./leaderboard-row.module.css"

export interface LeaderboardRowProps {
  entry: BalanceLeaderboardEntry
  isCurrent: boolean
}

export const LeaderboardRow = ({ isCurrent, entry }: LeaderboardRowProps) => {
  const t = useTranslate()

  return (
    <div className={styles.row} data-current={isCurrent || undefined}>
      <span className={styles.rank} aria-label={t("ranking.place", { rank: entry.rank })}>
        {entry.rank <= 3 && <span aria-hidden="true">{["🥇", "🥈", "🥉"][entry.rank - 1]}</span>}
        {entry.rank > 3 && <span aria-hidden="true">#{entry.rank}</span>}
      </span>
      <UserAvatar name={entry.name} avatar={entry.avatar} />
      <span className={styles.name}>{entry.name}</span>
      <strong
        className={styles.points}
        aria-label={t("leaderboard.points.label", { count: entry.balance })}
      >
        {t("coins.amount", { count: entry.balance })}
        <CoinBoldIcon />
      </strong>
    </div>
  )
}
