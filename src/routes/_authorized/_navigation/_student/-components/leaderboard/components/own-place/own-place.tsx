import { useTranslate } from '@kanjou/react'

import { cn } from '#/utils/cn'

import { getPersonalRank } from '../../utils'

import styles from './own-place.module.css'

const TOP_VISIBLE_RANK = 10

export interface OwnPlaceProps {
  rank: number
  balance: number
  neededCoins: number | null
}

const CoinIcon = () => {
  return <span aria-hidden="true" className={cn('i-ph:coin-bold', styles.coin)} />
}

export const OwnPlace = (props: OwnPlaceProps) => {
  const t = useTranslate()
  const isTopTen = props.rank <= TOP_VISIBLE_RANK
  const personalRank = getPersonalRank(props.balance)
  const currentRankLabel = t(personalRank.currentKey)
  const nextRankLabel = personalRank.nextKey ? t(personalRank.nextKey) : null

  return (
    <article className={styles.own} aria-label={t('leaderboard.place')}>
      <div className={styles.top}>
        <strong className={styles['rank-title']}>{currentRankLabel}</strong>
        {isTopTen && (
          <span className={styles.place}>
            #{props.rank} {t('leaderboard.own.place')}
          </span>
        )}
      </div>
      {nextRankLabel && (
        <p className={styles.gap}>
          {t.rich(
            'leaderboard.own.rank.next',
            { count: personalRank.remaining, next: nextRankLabel },
            { components: { coin: CoinIcon } },
          )}
        </p>
      )}
      {!nextRankLabel && <p className={styles.gap}>{t('leaderboard.own.rank.max')}</p>}
      <div
        className={styles.track}
        role="progressbar"
        aria-valuenow={personalRank.progressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={currentRankLabel}
      >
        <span
          className={styles.fill}
          data-active={personalRank.progressPercent > 0 || undefined}
          style={{ width: `${personalRank.progressPercent}%` }}
        />
      </div>
    </article>
  )
}
