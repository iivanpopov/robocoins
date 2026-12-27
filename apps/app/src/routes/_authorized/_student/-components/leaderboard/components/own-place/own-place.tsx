import { useTranslate } from "@kanjou/react"
import { Card, Progress } from "@robocoins/ui"

import StarCircleBoldDuotoneIcon from "~icons/solar/star-circle-bold-duotone"

import { getPersonalRank } from "../../lib/personal-rank"

import styles from "./own-place.module.css"

const TOP_VISIBLE_RANK = 10

export interface OwnPlaceProps {
  rank: number
  balance: number
  neededCoins: number | null
}

const CoinIcon = () => (
  <span data-duotone className={styles.coin} aria-hidden="true">
    <StarCircleBoldDuotoneIcon />
  </span>
)

export const OwnPlace = ({ rank, balance }: OwnPlaceProps) => {
  const t = useTranslate()
  const isTopTen = rank <= TOP_VISIBLE_RANK
  const personalRank = getPersonalRank(balance)
  const currentRankLabel = t(personalRank.current)
  const nextRankLabel = personalRank.next ? t(personalRank.next) : null

  return (
    <Card.Root render={<article />} className={styles.own} aria-label={t("leaderboard.place")}>
      <div className={styles.top}>
        <strong className={styles.rankTitle}>{currentRankLabel}</strong>
        {isTopTen && (
          <span className={styles.place}>
            #{rank} {t("leaderboard.own.place")}
          </span>
        )}
      </div>
      {!!nextRankLabel && (
        <p className={styles.gap}>
          {t.rich(
            "leaderboard.own.rank.next",
            { count: personalRank.remaining, next: nextRankLabel },
            { components: { coin: CoinIcon } },
          )}
        </p>
      )}
      {!nextRankLabel && <p className={styles.gap}>{t("leaderboard.own.rank.max")}</p>}
      <Progress max={100} value={personalRank.progressPercent} aria-label={currentRankLabel} />
    </Card.Root>
  )
}
