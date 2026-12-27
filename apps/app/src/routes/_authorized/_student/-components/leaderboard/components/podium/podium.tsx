import { useTranslate } from "@kanjou/react"
import { Link } from "@tanstack/react-router"

import CrownBoldDuotoneIcon from "~icons/solar/crown-bold-duotone"

import type { BalanceLeaderboardEntry } from "#/api/types"
import { UserAvatar } from "#/routes/-components/user-avatar"

import { PodiumPoints } from "./components/podium-points"

import styles from "./podium.module.css"

export interface PodiumProps {
  entries: BalanceLeaderboardEntry[]
  studentId: number
}

export const Podium = ({ entries, studentId }: PodiumProps) => {
  const t = useTranslate()

  const podiumEntries = entries
    .filter((entry) => entry.rank >= 1 && entry.rank <= 3)
    .toSorted((entry, otherEntry) => entry.rank - otherEntry.rank)

  return (
    <ol className={styles.podium} aria-label={t("leaderboard.podium")}>
      {podiumEntries.map((entry) => (
        <li
          key={entry.student_id}
          className={styles.place}
          data-current={entry.student_id === studentId || undefined}
          data-place={entry.rank}
        >
          <span className={styles.srOnly}>{t("ranking.place", { rank: entry.rank })}</span>
          <span className={styles.figure}>
            <Link
              className={styles.avatarLink}
              to="/profile/$studentId"
              params={{ studentId: entry.student_id }}
              aria-label={t("profile.open-label", { name: entry.name })}
            >
              <UserAvatar
                name={entry.name}
                avatar={entry.avatar}
                size="lg"
                className={styles.avatar}
              />
            </Link>
            {entry.rank === 1 && (
              <span data-duotone className={styles.crown} aria-hidden="true">
                <CrownBoldDuotoneIcon />
              </span>
            )}
          </span>
          <span className={styles.meta}>
            <span className={styles.name}>{entry.name}</span>
          </span>
          <span aria-hidden="true" className={styles.step}>
            <PodiumPoints balance={entry.balance} />
          </span>
        </li>
      ))}
    </ol>
  )
}
