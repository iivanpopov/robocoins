import { useTranslate } from '@kanjou/react'
import { Link } from '@tanstack/react-router'

import type { DailyTaskResponse, StreakResponse } from '#/api/types'
import { cn } from '#/lib/cn'
import { WEEKDAYS } from '#/routes/-constants'
import { SpaceBackground } from '#/routes/_authorized/-components/space-background'
import { getMissionWeek } from '#/routes/_authorized/-lib'

import { getWeeklyConstellation } from '../../lib'

import styles from '../../daily-mission.module.css'

interface MissionWeekProps {
  task?: DailyTaskResponse
  streak?: StreakResponse
}

export const MissionWeek = ({ task, streak }: MissionWeekProps) => {
  const t = useTranslate()

  const week = getMissionWeek(task, streak)
  const weekday = week.weekday
  const isCompleted = !!task?.completed_at
  const constellation = getWeeklyConstellation(task?.date)
  const todayStar = weekday === undefined ? undefined : constellation.stars[weekday]
  const todayLabelOffset = todayStar && todayStar.y > 340 ? -55 : 34

  return (
    <div className={styles.week}>
      <div
        className={styles.portal}
        style={{
          clipPath:
            'polygon(0% 7%, 32% 7%, 38% 2%, 90% 2%, 96% 7%, 100% 7%, 100% 93%, 68% 93%, 62% 98%, 10% 98%, 4% 93%, 0% 93%)',
        }}
      >
        <SpaceBackground className={styles.portalSpace} variant="home" />
        {!!todayStar && (
          <span
            className={styles.todayLabel}
            style={{
              left: `${(todayStar.x / 600) * 100}%`,
              top: `${((todayStar.y + todayLabelOffset * todayStar.scale) / 480) * 100}%`,
            }}
          >
            {t('daily-mission.today')}
          </span>
        )}
        <ol
          className={styles.stars}
          aria-label={t('daily-mission.constellation.label', {
            name: t(`daily-mission.constellation.${constellation.name}`),
          })}
        >
          {WEEKDAYS.map((day, i) => {
            const star = constellation.stars[i]
            if (!star) return null

            return (
              <li
                key={day}
                aria-current={i === weekday && 'date'}
                className={cn(
                  styles.constellationNode,
                  weekday !== undefined && i < weekday && styles.pastUnknown,
                  i === weekday && styles.today,
                  week.completedDays[i] && styles.starCompleted,
                )}
              >
                {star.satellites.map((satellite, j) => (
                  <span
                    key={j}
                    aria-hidden="true"
                    className={cn(styles.subStar, 'i-ph:star-four-bold')}
                    style={{
                      left: `${(satellite[0] / 600) * 100}%`,
                      top: `${(satellite[1] / 480) * 100}%`,
                    }}
                  />
                ))}
                <span
                  className={styles.constellationStar}
                  style={{
                    left: `${(star.x / 600) * 100}%`,
                    top: `${(star.y / 480) * 100}%`,
                    width: `${((62 * star.scale) / 600) * 100}%`,
                  }}
                >
                  <span
                    className={cn(styles.starDepth, 'i-ph:star-four-bold')}
                    aria-hidden="true"
                  />
                  <span
                    className={cn(styles.starBevel, 'i-ph:star-four-bold')}
                    aria-hidden="true"
                  />
                  <span
                    className={cn(styles.starSymbol, 'i-ph:star-four-bold')}
                    aria-hidden="true"
                  />
                </span>
                <span className={styles.dayLabel}>
                  {t(day)}
                  {i === weekday && t('daily-mission.day.today')}
                  {!!week.completedDays[i] && t('daily-mission.day.completed')}
                  {i === weekday && !isCompleted && t('daily-mission.day.pending')}
                  {i !== weekday && !week.completedDays[i] && t('daily-mission.day.unlit')}
                </span>
              </li>
            )
          })}
        </ol>
        <svg
          className={styles.portalDepth}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          fill="var(--foreground)"
          aria-hidden="true"
        >
          <path d="M0 7H32L38 2H90L96 7H100V9H95.5L89.5 4H38.5L32.5 9H0Z" />
          <path d="M0 91H4.5L10.5 96H61.5L67.5 91H100V93H68L62 98H10L4 93H0Z" />
        </svg>
        <Link
          to="/daily-mission"
          className={styles.portalLink}
          aria-label={t('daily-mission.start.label')}
        />
      </div>
      {!isCompleted && <p className={styles.hint}>{t('daily-mission.stars.hint')}</p>}
    </div>
  )
}
